
import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import type { PerfilUsuario } from '../types/auth'

interface ProtectedRouteProps {
  perfisPermitidos?: PerfilUsuario[]
}

function ProtectedRoute({
  perfisPermitidos,
}: ProtectedRouteProps) {

  const { autenticado, usuario } = useAuth()

  if (!autenticado || !usuario) {
    return <Navigate to="/login" replace />
  }

  if (
    perfisPermitidos &&
    !perfisPermitidos.includes(usuario.perfil)
  ) {
    return <Navigate to="/acesso-negado" replace />
  }

  return <Outlet />
}

export default ProtectedRoute
