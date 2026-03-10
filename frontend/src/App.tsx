import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { App as AntApp } from 'antd'
import AnalisisPage from './pages/Analisis/AnalisisPage'
import NotificacionesPage from './pages/Notificaciones/NotificacionesPage'
import { useNotificaciones } from './hooks/useNotificaciones'

function AppContent() {
  const { noLeidas, recargar } = useNotificaciones()

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/analisis" />} />
        <Route path="/analisis" element={
          <AnalisisPage noLeidas={noLeidas} recargar={recargar} />
        } />
        <Route path="/notificaciones" element={
          <NotificacionesPage noLeidas={noLeidas} recargar={recargar} />
        } />
      </Routes>
    </BrowserRouter>
  )
}

export default function App() {
  return (
    <AntApp>
      <AppContent />
    </AntApp>
  )
}