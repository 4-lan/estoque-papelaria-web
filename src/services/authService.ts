
import api from './api'

import type {
    LoginRequest,
    LoginResponse,
    UsuarioAutenticado,
    MinhaSenhaUpdate,
} from '../types/auth'

// Realizar login

export async function login(
    dados: LoginRequest
): Promise<LoginResponse> {

    const response = await api.post<LoginResponse>(
        '/auth/login',
        dados
    )

    return response.data
}

// Consultar sessão autenticada

export async function consultarSessao(
    token: string,
    signal?: AbortSignal
): Promise<UsuarioAutenticado> {

    const response = await api.get<UsuarioAutenticado>(
        '/auth/me',
        {
            headers: {
                Authorization: `Bearer ${token}`,
            },
            signal,
        }
    )

    return response.data
}

// Alterar a própria senha

export async function alterarMinhaSenha(
    dados: MinhaSenhaUpdate,
    token: string
): Promise<void> {

    const response = await api.patch<void>(
        '/auth/minha-senha',
        dados,
        {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        }
    )

    if (response.status !== 204) {

        throw new Error(
            'Resposta inesperada ao alterar a senha.'
        )
    }
}
