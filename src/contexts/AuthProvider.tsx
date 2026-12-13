
import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { jwtDecode } from 'jwt-decode'

import { AuthContext } from './authContext'
import { login as realizarLogin } from '../services/authService'
import api, { definirToken } from '../services/api'

import type {
  JwtPayload,
  LoginRequest,
  UsuarioAutenticado,
} from '../types/auth'

interface AuthProviderProps {
  children: ReactNode
}

function obterUsuario(token: string): UsuarioAutenticado {
  const payload = jwtDecode<JwtPayload>(token)

  if (
    !Number.isFinite(payload.exp) ||
    payload.exp * 1000 <= Date.now()
  ) {
    throw new Error('Token expirado ou inválido.')
  }

  if (
    payload.perfil !== 'ADMIN' &&
    payload.perfil !== 'FUNCIONARIO'
  ) {
    throw new Error('Perfil de usuário inválido.')
  }

  return {
    id: payload.userId,
    nome: payload.name,
    username: payload.username,
    perfil: payload.perfil,
  }
}

function AuthProvider({ children }: AuthProviderProps) {
  const [usuario, setUsuario] =
    useState<UsuarioAutenticado | null>(null)

  const [token, setToken] =
    useState<string | null>(null)

  async function login(dados: LoginRequest): Promise<void> {
    const response = await realizarLogin(dados)

    const usuarioAutenticado = obterUsuario(response.token)

    definirToken(response.token)
    setToken(response.token)
    setUsuario(usuarioAutenticado)
  }

  function logout() {
    definirToken(null)
    setToken(null)
    setUsuario(null)
  }

  useEffect(() => {
    if (!token) return

    const payload = jwtDecode<JwtPayload>(token)

    const tempoRestante = payload.exp * 1000 - Date.now()

    const timeout = window.setTimeout(() => {
      definirToken(null)
      setToken(null)
      setUsuario(null)
    }, Math.max(0, tempoRestante))

    return () => window.clearTimeout(timeout)
  }, [token])

  useEffect(() => {
    const interceptor = api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (
          token &&
          error.response?.status === 401 &&
          error.config?.headers?.Authorization === `Bearer ${token}`
        ) {
          definirToken(null)
          setToken(null)
          setUsuario(null)
        }

        return Promise.reject(error)
      }
    )

    return () => {
      api.interceptors.response.eject(interceptor)
    }
  }, [token])

  return (
    <AuthContext.Provider
      value={{
        usuario,
        token,
        autenticado: usuario !== null && token !== null,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export default AuthProvider
