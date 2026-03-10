import { useEffect, useState } from 'react'
import { Layout, Card, Row, Col, Spin, Alert } from 'antd'
import Sidebar from '../../components/Layout/Sidebar'
import { analisisService } from '../../services/analisisService'
import type { AnalisisFinanciero, AlertaGasto } from '../../types'

const { Content } = Layout
const USER_ID = 4

interface AnalisisPageProps {
  noLeidas: number
  recargar: () => void
}

export default function AnalisisPage({ noLeidas, recargar }: AnalisisPageProps) {
  const [analisis, setAnalisis] = useState<AnalisisFinanciero | null>(null)
  const [alertas, setAlertas] = useState<AlertaGasto[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => { cargarDatos() }, [])

  const cargarDatos = async () => {
    try {
      setLoading(true)
      const [analisisData, alertasData] = await Promise.all([
        analisisService.getAnalisis(USER_ID),
        analisisService.getAlertas(USER_ID),
      ])
      setAnalisis(analisisData)
      setAlertas(Array.isArray(alertasData) ? alertasData : [])
      setTimeout(() => recargar(), 500)
    } catch {
      setError('Error al cargar el análisis')
    } finally {
      setLoading(false)
    }
  }

  // Configuración de colores según puntuación
  const getPuntuacionInfo = (score: number) => {
    if (score >= 80) return {
      mensaje: 'Excelente',
      submensaje: 'Vas por buen camino. Pequeños ajustes pueden mejorar tu situación.',
      color: '#f7f8f7',
      bgGradient: 'from-emerald-500/10 via-transparent to-transparent'
    }
    if (score >= 70) return {
      mensaje: 'Bueno',
      submensaje: 'Buen progreso. Sigue así y alcanzarás tus metas.',
      color: '#D2F7D8',
      bgGradient: 'from-indigo-500/10 via-transparent to-transparent'
    }
    if (score >= 40) return {
      mensaje: 'Regular',
      submensaje: 'Revisa tus gastos para mejorar tu salud financiera.',
      color: '#f59e0b',
      bgGradient: 'from-amber-500/10 via-transparent to-transparent'
    }
    return {
      mensaje: 'Por mejorar',
      submensaje: 'Es momento de hacer cambios en tus hábitos financieros.',
      color: '#ef4444',
      bgGradient: 'from-red-500/10 via-transparent to-transparent'
    }
  }

  const colorRiesgo: Record<string, { bg: string; color: string; label: string }> = {
    bajo:  { bg: 'rgba(16,185,129,0.15)', color: '#10b981', label: 'Estable' },
    medio: { bg: 'rgba(245,158,11,0.15)', color: '#f59e0b', label: 'Moderado' },
    alto:  { bg: 'rgba(239,68,68,0.15)',  color: '#ef4444', label: 'Alto' },
  }

  const consejoConfig: Record<string, { bg: string; color: string; icon: string }> = {
    logro:   { bg: 'rgba(16,185,129,0.2)',  color: '#10b981', icon: '📈' },
    alerta:  { bg: 'rgba(245,158,11,0.2)',  color: '#f59e0b', icon: '⚠️' },
    consejo: { bg: 'rgba(6,182,212,0.2)',   color: '#06b6d4', icon: '💡' },
    meta:    { bg: 'rgba(168,85,247,0.2)',  color: '#a855f7', icon: '🎯' },
  }

  const score = analisis?.puntuacion_salud ?? 0
  const puntuacionInfo = getPuntuacionInfo(score)
  const radius = 54
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (score / 100) * circumference

  // Estadísticas para las cards
  const stats = [
  { 
    label: 'Tasa de Ahorro', 
    value: `${analisis?.tasa_ahorro}%`, 
    trend: '+5.2%', 
    trendUp: true,
    icon: (
     <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white" width="20">
  <path fillRule="evenodd" d="M3 6a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6Zm4.5 7.5a.75.75 0 0 1 .75.75v2.25a.75.75 0 0 1-1.5 0v-2.25a.75.75 0 0 1 .75-.75Zm3.75-1.5a.75.75 0 0 0-1.5 0v4.5a.75.75 0 0 0 1.5 0V12Zm2.25-3a.75.75 0 0 1 .75.75v6.75a.75.75 0 0 1-1.5 0V9.75A.75.75 0 0 1 13.5 9Zm3.75-1.5a.75.75 0 0 0-1.5 0v9a.75.75 0 0 0 1.5 0v-9Z" clipRule="evenodd"/>
</svg>
    ),
    bgColor: 'bg-emerald-500/10',
    color: 'text-emerald-400'
  },

  { 
    label: 'Gastos vs Presupuesto', 
    value: `${analisis?.uso_presupuesto}%`, 
    trend: '-3.1%', 
    trendUp: false,
    icon: (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white" width="20">
  <path fillRule="evenodd" d="M3 6a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6Zm4.5 7.5a.75.75 0 0 1 .75.75v2.25a.75.75 0 0 1-1.5 0v-2.25a.75.75 0 0 1 .75-.75Zm3.75-1.5a.75.75 0 0 0-1.5 0v4.5a.75.75 0 0 0 1.5 0V12Zm2.25-3a.75.75 0 0 1 .75.75v6.75a.75.75 0 0 1-1.5 0V9.75A.75.75 0 0 1 13.5 9Zm3.75-1.5a.75.75 0 0 0-1.5 0v9a.75.75 0 0 0 1.5 0v-9Z" clipRule="evenodd"/>
</svg>
    ),
    bgColor: 'bg-amber-500/10',
    color: 'text-amber-400'
  },

  { 
    label: 'Consistencia', 
    value: `${analisis?.consistencia}%`, 
    trend: '+2.8%', 
    trendUp: true,
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white" width="24">
  <path fillRule="evenodd" d="M4.5 9.75a6 6 0 0 1 11.573-2.226 3.75 3.75 0 0 1 4.133 4.303A4.5 4.5 0 0 1 18 20.25H6.75a5.25 5.25 0 0 1-2.23-10.004 6.072 6.072 0 0 1-.02-.496Z" clipRule="evenodd" />
</svg>
    ),
    bgColor: 'bg-blue-500/10',
    color: 'text-blue-400'
  },

  { 
    label: 'Riesgo Financiero', 
    value: analisis?.nivel_riesgo 
      ? analisis.nivel_riesgo.charAt(0).toUpperCase() + analisis.nivel_riesgo.slice(1) 
      : "Sin datos",
    trend: colorRiesgo[analisis?.nivel_riesgo ?? 'bajo']?.label ?? 'Estable',
    isRisk: true,
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white" style={{width:20}}>
        <path fillRule="evenodd" d="M14.615 1.595a.75.75 0 0 1 .359.852L12.982 9.75h7.268a.75.75 0 0 1 .548 1.262l-10.5 11.25a.75.75 0 0 1-1.272-.71l1.992-7.302H3.75a.75.75 0 0 1-.548-1.262l10.5-11.25a.75.75 0 0 1 .913-.143Z" clipRule="evenodd"/>
      </svg>
    ),
    bgColor: `bg-${colorRiesgo[analisis?.nivel_riesgo ?? 'bajo']?.color.replace('#', '')}/10`,
    color: colorRiesgo[analisis?.nivel_riesgo ?? 'bajo']?.color,
  },
]

  return (
    <Layout style={{ minHeight: '100vh', background: '#0a0d14' }}>
      <Sidebar notificacionesNoLeidas={noLeidas} />
      <Layout style={{ background: '#0a0d14' }}>
        <Content style={{ padding: '32px 40px', background: '#0a0d14' }}>

          {/* Header con botón de notificaciones */}
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between',
            marginBottom: 32 
          }}>
           <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
  
<div
  style={{
    width: 52,
    height: 52,
    borderRadius: 16,
    background: 'linear-gradient(135deg, #a855f7, #7c3aed)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 0 20px rgba(168,85,247,0.4)',
  }}
>
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white" width="24">
    <path fillRule="evenodd" d="M4.5 9.75a6 6 0 0 1 11.573-2.226 3.75 3.75 0 0 1 4.133 4.303A4.5 4.5 0 0 1 18 20.25H6.75a5.25 5.25 0 0 1-2.23-10.004 6.072 6.072 0 0 1-.02-.496Z" clipRule="evenodd" />
  </svg>
</div>

  <div>
    <h1 style={{ color: '#fff', margin: 0 }}>Análisis IA</h1>
    <p style={{ color: '#888', margin: 0 }}>
      Recomendaciones basadas en tus hábitos financieros
    </p>
  </div>

</div>

            {/* Botón de notificaciones */}
            <a
              href="/notificaciones"
              style={{
                position: 'relative',
                padding: '12px',
                borderRadius: '12px',
                background: 'rgba(39, 39, 42, 0.5)',
                border: '1px solid rgba(63, 63, 70, 0.5)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                transition: 'all 0.2s',
                textDecoration: 'none',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#27272a';
                e.currentTarget.style.borderColor = '#52525b';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(39, 39, 42, 0.5)';
                e.currentTarget.style.borderColor = 'rgba(63, 63, 70, 0.5)';
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#a1a1aa" strokeWidth="2">
                <path d="M18 8C18 6.4087 17.3679 4.88258 16.2426 3.75736C15.1174 2.63214 13.5913 2 12 2C10.4087 2 8.88258 2.63214 7.75736 3.75736C6.63214 4.88258 6 6.4087 6 8C6 15 3 17 3 17H21C21 17 18 15 18 8Z" />
                <path d="M13.73 21C13.5542 21.3031 13.3019 21.5547 12.9982 21.7295C12.6946 21.9044 12.3504 21.9965 12 21.9965C11.6496 21.9965 11.3054 21.9044 11.0018 21.7295C10.6982 21.5547 10.4458 21.3031 10.27 21" />
              </svg>
              {noLeidas > 0 && (
                <span style={{
                  position: 'absolute',
                  top: '-4px',
                  right: '-4px',
                  width: '20px',
                  height: '20px',
                  background: '#ef4444',
                  borderRadius: '50%',
                  fontSize: '10px',
                  fontWeight: 'bold',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                  {noLeidas > 9 ? "9+" : noLeidas}
                </span>
              )}
            </a>
          </div>

          {loading && (
            <div style={{ textAlign: 'center', padding: 60 }}>
              <Spin size="large" />
            </div>
          )}

          {error && <Alert type="error" message={error} style={{ marginBottom: 24 }} />}

          {!loading && analisis && (
            <>
              {/* Tarjeta de Puntuación - Nuevo diseño */}
              <div style={{
                position: 'relative',
                overflow: 'hidden',
                borderRadius: '24px',
                background: 'linear-gradient(135deg, #0B1E33 0%, #0A2A3A 50%, #0B1E33 100%)',
                border: '1px solid #1e2440',
                padding: '32px',
                marginBottom: '24px',
                boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
              }}>
                {/* Efectos de fondo */}
                <div style={{
                  position: 'absolute',
                  top: 0,
                  right: 0,
                  width: '384px',
                  height: '384px',
                  background: `linear-gradient(to bottom right, ${puntuacionInfo.color}15, transparent)`,
                  borderRadius: '50%',
                  filter: 'blur(64px)',
                  pointerEvents: 'none',
                }} />
                <div style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  width: '256px',
                  height: '256px',
                  background: `linear-gradient(to top right, ${puntuacionInfo.color}15, transparent)`,
                  borderRadius: '50%',
                  filter: 'blur(64px)',
                  pointerEvents: 'none',
                }} />

                <div style={{
                  position: 'relative',
                  display: 'flex',
                  flexDirection: window.innerWidth < 768 ? 'column' : 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '24px',
                }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#818cf8" strokeWidth="2">
                        <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2z" />
                      </svg>
                      <h2 style={{ color: '#fff', margin: 0, fontSize: '20px', fontWeight: 700 }}>
                        Puntuación de Salud Financiera
                      </h2>
                    </div>
                    <p style={{ color: '#a1a1aa', margin: '0 0 24px 0', fontSize: '14px', maxWidth: '440px' }}>
                      Análisis en tiempo real de tu situación financiera basado en tus ingresos, gastos y hábitos.
                    </p>

                    {/* Mensaje dinámico */}
                    <div style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '8px 16px',
                      borderRadius: '12px',
                      border: `1px solid ${puntuacionInfo.color}30`,
                      backgroundColor: `${puntuacionInfo.color}15`,
                    }}>
                      <div style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        backgroundColor: puntuacionInfo.color,
                      }} />
                      <span style={{ color: puntuacionInfo.color, fontSize: '14px', fontWeight: 500 }}>
                        {puntuacionInfo.submensaje}
                      </span>
                    </div>
                  </div>

                  {/* Círculo de puntuación */}
                  <div style={{ position: 'relative', width: '160px', height: '160px', flexShrink: 0 }}>
                    <svg width="160" height="160" viewBox="0 0 140 140" style={{ transform: 'rotate(-90deg)' }}>
                      {/* Track */}
                      <circle
                        cx="70"
                        cy="70"
                        r={radius}
                        fill="none"
                        stroke="rgba(255,255,255,0.1)"
                        strokeWidth="10"
                      />
                      {/* Progress */}
                      <circle
                        cx="70"
                        cy="70"
                        r={radius}
                        fill="none"
                        stroke={`url(#scoreGradient)`}
                        strokeWidth="10"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        strokeDashoffset={offset}
                        style={{ transition: 'stroke-dashoffset 1s ease' }}
                      />
                      <defs>
                        <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#06b6d4" />
                          <stop offset="50%" stopColor="#8b5cf6" />
                          <stop offset="100%" stopColor="#a855f7" />
                        </linearGradient>
                      </defs>
                    </svg>
                    <div style={{
                      position: 'absolute',
                      inset: 0,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                      <span style={{ color: '#fff', fontSize: '36px', fontWeight: 700, lineHeight: 1 }}>
                        {score}
                      </span>
                      <span style={{ color: puntuacionInfo.color, fontSize: '14px', fontWeight: 500 }}>
                        {puntuacionInfo.mensaje}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Estadísticas - Nuevo diseño en grid */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: '16px',
                marginBottom: '32px',
              }}>
                {stats.map((stat, i) => (
                  <div
                    key={i}
                    style={{
                      position: 'relative',
                      overflow: 'hidden',
                      borderRadius: '16px',
                      background: '#0f1117',
                      border: '1px solid #1e2440',
                      padding: '20px',
                      transition: 'all 0.2s',
                      cursor: 'default',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = '#3f3f46';
                      e.currentTarget.style.background = '#11131a';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = '#1e2440';
                      e.currentTarget.style.background = '#0f1117';
                    }}
                  >
                    {/* Efecto de brillo */}
                    <div style={{
                      position: 'absolute',
                      top: 0,
                      right: 0,
                      width: '96px',
                      height: '96px',
                      background: 'linear-gradient(to bottom right, rgba(255,255,255,0.05), transparent)',
                      borderRadius: '50%',
                      filter: 'blur(32px)',
                      opacity: 0,
                      transition: 'opacity 0.2s',
                      pointerEvents: 'none',
                    }} className="group-hover:opacity-100" />

                    <div style={{ position: 'relative' }}>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginBottom: '12px',
                      }}>
                        <div style={{
                          padding: '8px',
                          borderRadius: '10px',
                          background: stat.bgColor,
                        }}>
                          <div style={{ color: stat.color }}>
  {stat.icon}
</div>
                        </div>
                        <span style={{
                          fontSize: '12px',
                          fontWeight: 600,
                          padding: '4px 8px',
                          borderRadius: '9999px',
                          ...(stat.isRisk
                            ? {
                                background: `${stat.color}20`,
                                color: stat.color,
                              }
                            : stat.trendUp
                              ? {
                                  background: 'rgba(16,185,129,0.15)',
                                  color: '#10b981',
                                }
                              : {
                                  background: 'rgba(239,68,68,0.15)',
                                  color: '#ef4444',
                                }
                          ),
                        }}>
                          {stat.trend}
                        </span>
                      </div>
                      <div style={{ fontSize: '24px', fontWeight: 700, color: '#fff', marginBottom: '4px' }}>
                        {stat.value}
                      </div>
                      <div style={{ color: '#71717a', fontSize: '14px' }}>
                        {stat.label}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Consejos IA */}
              {analisis?.consejos?.length > 0 && (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
                    <span style={{ color: '#6366f1', fontSize: 20 }}>✦</span>
                    <h2 style={{ color: '#fff', margin: 0, fontSize: 20, fontWeight: 700 }}>
                      Recomendaciones Personalizadas
                    </h2>
                  </div>
                  <Row gutter={16}>
                    {analisis?.consejos?.map(consejo => {
                      const cfg = consejoConfig[consejo.tipo] ?? consejoConfig.consejo
                      return (
                        <Col span={12} key={consejo.id} style={{ marginBottom: 16 }}>
                          <div style={{
                            background: '#0f1117',
                            border: '1px solid #1e2440',
                            borderRadius: 16,
                            padding: '20px 24px',
                            display: 'flex',
                            gap: 16,
                            alignItems: 'flex-start',
                          }}>
                            <div style={{
                              width: 44, height: 44, borderRadius: 12, flexShrink: 0,
                              background: cfg.bg,
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              fontSize: 20,
                            }}>
                              {cfg.icon}
                            </div>
                            <div>
                              <h3 style={{ color: '#fff', margin: '0 0 6px', fontSize: 15, fontWeight: 600 }}>
                                {consejo.titulo}
                              </h3>
                              <p style={{ color: '#666', margin: 0, fontSize: 13, lineHeight: 1.5 }}>
                                {consejo.descripcion}
                              </p>
                            </div>
                          </div>
                        </Col>
                      )
                    })}
                  </Row>
                </>
              )}

              {/* Alertas */}
              {alertas.length > 0 && (
                <>
                  <h2 style={{ color: '#fff', marginBottom: 16, marginTop: 8, fontSize: 20, fontWeight: 700 }}>
                    ⚠️ Alertas de Gasto
                  </h2>
                  {alertas.map(alerta => (
                    <Alert
                      key={alerta.id}
                      type="warning"
                      message={alerta.categoria}
                      description={alerta.mensaje}
                      style={{ marginBottom: 12, background: '#1a1200', border: '1px solid #3d2e00' }}
                      showIcon
                    />
                  ))}
                </>
              )}
            </>
          )}

          {!loading && !analisis && !error && (
            <Card style={{ background: '#0f1117', border: '1px solid #1e2440', textAlign: 'center', borderRadius: 16 }}>
              <p style={{ color: '#555' }}>No hay análisis disponible aún.</p>
            </Card>
          )}

        </Content>
      </Layout>
    </Layout>
  )
}