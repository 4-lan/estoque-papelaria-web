import { createContext } from 'react'
import type {
  LoginRequest,
  UsuarioAutenticado,
} from '../types/auth'

export interface AuthContextData {
  usuario: UsuarioAutenticado | null
  token: string | null
  autenticado: boolean
  login: (dados: LoginRequest) => Promise<void>
  logout: () => void
}

export const AuthContext =
  createContext<AuthContextData | undefined>(undefined)