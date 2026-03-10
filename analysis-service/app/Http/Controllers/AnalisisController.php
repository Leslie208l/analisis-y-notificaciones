<?php

namespace App\Http\Controllers;

use App\Models\AnalisisFinanciero;
use App\Models\ConsejoIa;
use App\Models\AlertaGasto;
use App\Services\OpenAIService;
use Illuminate\Http\Request;

class AnalisisController extends Controller
{
    private $openAI;

    public function __construct()
    {
        $this->openAI = new OpenAIService();
    }

    // GET /api/analisis/{user_id}
    public function show($user_id)
    {
        $analisis = AnalisisFinanciero::where('user_id', $user_id)
            ->orderBy('created_at', 'desc')
            ->with('consejos')
            ->first();

        if (!$analisis) {
            return response()->json([
                'mensaje' => 'No hay análisis disponible'
            ], 404);
        }

        return response()->json($analisis);
    }

    // POST /api/analisis
    public function store(Request $request)
    {
        $request->validate([
            'user_id'        => 'required|integer',
            'periodo_mes'    => 'required|string',
            'total_ingresos' => 'required|numeric',
            'total_gastos'   => 'required|numeric',
        ]);

        // Calcular campos automáticamente
        $balance         = $request->total_ingresos - $request->total_gastos;
        $tasa_ahorro     = $request->total_ingresos > 0
            ? (($balance / $request->total_ingresos) * 100) : 0;
        $uso_presupuesto = $request->total_ingresos > 0
            ? (($request->total_gastos / $request->total_ingresos) * 100) : 0;

        $puntuacion = 100 - ($uso_presupuesto * 0.5) + ($tasa_ahorro * 0.3);
        $puntuacion = max(0, min(100, $puntuacion));

        $nivel_riesgo = 'bajo';
        if ($uso_presupuesto > 90) $nivel_riesgo = 'alto';
        elseif ($uso_presupuesto > 70) $nivel_riesgo = 'medio';

        // Crear análisis
        $analisis = AnalisisFinanciero::create([
            'user_id'          => $request->user_id,
            'periodo_mes'      => $request->periodo_mes,
            'total_ingresos'   => $request->total_ingresos,
            'total_gastos'     => $request->total_gastos,
            'balance'          => $balance,
            'tasa_ahorro'      => round($tasa_ahorro, 2),
            'uso_presupuesto'  => round($uso_presupuesto, 2),
            'consistencia'     => $request->consistencia ?? 0,
            'nivel_riesgo'     => $nivel_riesgo,
            'puntuacion_salud' => round($puntuacion, 2),
        ]);

        // Generar consejos con IA
        try {
            $resultado = $this->openAI->generarConsejos([
                'total_ingresos'  => $request->total_ingresos,
                'total_gastos'    => $request->total_gastos,
                'balance'         => $balance,
                'tasa_ahorro'     => round($tasa_ahorro, 2),
                'uso_presupuesto' => round($uso_presupuesto, 2),
                'consistencia'    => $request->consistencia ?? 0,
                'nivel_riesgo'    => $nivel_riesgo,
                'puntuacion_salud'=> round($puntuacion, 2),
            ]);

            // Guardar cada consejo generado por la IA
            if (!empty($resultado['consejos'])) {
                foreach ($resultado['consejos'] as $consejo) {
                    ConsejoIa::create([
                        'user_id'     => $request->user_id,
                        'analisis_id' => $analisis->id,
                        'tipo'        => $consejo['tipo'],
                        'titulo'      => $consejo['titulo'],
                        'descripcion' => $consejo['descripcion'],
                    ]);
                }
            }
        } catch (\Exception $e) {
            // Si la IA falla, el análisis igual se guarda
            \Log::error('Error OpenAI: ' . $e->getMessage());
        }

        // Generar notificación automática según el resultado del análisis
try {
    $titulo_noti  = '';
    $mensaje_noti = '';
    $tipo_noti    = 'analisis';

    if ($nivel_riesgo === 'alto') {
        $titulo_noti  = '⚠️ Alerta: Salud Financiera en Riesgo';
        $mensaje_noti = "Tu análisis de {$request->periodo_mes} muestra gastos superiores a tus ingresos. Balance: $" . number_format($balance, 2) . ". Revisa tus recomendaciones.";
        $tipo_noti    = 'alerta';
    } elseif ($nivel_riesgo === 'medio') {
        $titulo_noti  = '📊 Análisis Listo: Atención Requerida';
        $mensaje_noti = "Tu análisis de {$request->periodo_mes} está listo. Uso de presupuesto: " . round($uso_presupuesto, 1) . "%. Tienes consejos para mejorar.";
        $tipo_noti    = 'analisis';
    } else {
        $titulo_noti  = '✅ ¡Excelente Salud Financiera!';
        $mensaje_noti = "Tu análisis de {$request->periodo_mes} muestra una puntuación de " . round($puntuacion, 0) . "/100. ¡Sigue así!";
        $tipo_noti    = 'logro';
    }

    $client = new \GuzzleHttp\Client();
    $client->post('http://127.0.0.1:8004/api/notificaciones', [
        'json' => [
            'user_id' => $request->user_id,
            'tipo'    => $tipo_noti,
            'titulo'  => $titulo_noti,
            'mensaje' => $mensaje_noti,
        ]
    ]);
} catch (\Exception $e) {
    \Log::error('Error al crear notificación: ' . $e->getMessage());
}

        // Retornar análisis con consejos
        return response()->json(
            $analisis->load('consejos'),
            201
        );
    }
}