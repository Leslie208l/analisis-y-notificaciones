<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AnalisisFinanciero extends Model
{
    protected $table = 'analisis_financiero';

    protected $fillable = [
        'user_id',
        'periodo_mes',
        'total_ingresos',
        'total_gastos',
        'balance',
        'tasa_ahorro',
        'uso_presupuesto',
        'consistencia',
        'nivel_riesgo',
        'puntuacion_salud',
    ];

    // Relación: un análisis tiene muchos consejos
    public function consejos()
    {
        return $this->hasMany(ConsejoIa::class, 'analisis_id');
    }
}