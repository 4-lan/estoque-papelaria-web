import { createContext } from 'react'

import type {
    LoginRequest,
    UsuarioAutenticado,
} from '../types/auth'

export interface AuthContextData {

    usuario: UsuarioAutenticado | null
    token: string | null
    autenticado: boolean

    restaurandoSessao: boolean
    erroRestauracao: string | null

    login: (dados: LoginRequest) => Promise<void>
    logout: () => void

    tentarRestaurarSessao: () => void
}

export const AuthContext =
    createContext<AuthContextData | undefined>(undefined)