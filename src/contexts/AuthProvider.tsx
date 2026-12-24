import {
    useCallback,
    useEffect,
    useRef,
    useState,
} from 'react'

import type { ReactNode } from 'react'

import axios from 'axios'
import { jwtDecode } from 'jwt-decode'

import { AuthContext } from './authContext'

import {
    login as realizarLogin,
    consultarSessao,
} from '../services/authService'

import api, {
    definirToken,
    sessaoCorrespondeAoToken,
} from '../services/api'

import type {
    JwtPayload,
    LoginRequest,
    UsuarioAutenticado,
} from '../types/auth'

interface AuthProviderProps {
    children: ReactNode
}

interface SessaoAutenticada {
    token: string
    usuario: UsuarioAutenticado
}

const CHAVE_SESSAO =
    'papelaria-auth-token'

const MENSAGEM_ERRO_RESTAURACAO =
    'Não foi possível validar sua sessão. ' +
    'Verifique sua conexão e tente novamente.'

function lerTokenArmazenado(): string | null {

    try {

        return window.sessionStorage.getItem(
            CHAVE_SESSAO
        )

    } catch {

        return null
    }
}

function armazenarToken(token: string): void {

    try {

        window.sessionStorage.setItem(
            CHAVE_SESSAO,
            token
        )

    } catch {

        console.warn(
            'Não foi possível persistir a sessão.'
        )
    }
}

function removerTokenArmazenado(): void {

    try {

        window.sessionStorage.removeItem(
            CHAVE_SESSAO
        )

    } catch {

        console.warn(
            'Não foi possível remover a sessão armazenada.'
        )
    }
}

function validarTokenLocal(
    token: string
): JwtPayload {

    if (!token.trim()) {

        throw new Error('Token inválido.')
    }

    const payload = jwtDecode<JwtPayload>(token)

    if (
        !Number.isFinite(payload.exp) ||
        payload.exp * 1000 <= Date.now()
    ) {

        throw new Error(
            'Token expirado ou inválido.'
        )
    }

    if (payload.iss !== 'API Estoque') {

        throw new Error(
            'Emissor do token inválido.'
        )
    }

    if (
        !Number.isSafeInteger(payload.userId) ||
        payload.userId <= 0
    ) {

        throw new Error(
            'Identificador do usuário inválido.'
        )
    }

    if (
        payload.perfil !== 'ADMIN' &&
        payload.perfil !== 'FUNCIONARIO'
    ) {

        throw new Error(
            'Perfil de usuário inválido.'
        )
    }

    return payload
}

function obterUsuario(
    token: string
): UsuarioAutenticado {

    const payload = validarTokenLocal(token)

    if (
        typeof payload.name !== 'string' ||
        !payload.name.trim() ||
        typeof payload.username !== 'string' ||
        !payload.username.trim()
    ) {

        throw new Error(
            'Dados do usuário inválidos.'
        )
    }

    return {
        id: payload.userId,
        nome: payload.name,
        username: payload.username,
        perfil: payload.perfil,
    }
}

function validarUsuarioRestaurado(
    usuario: UsuarioAutenticado,
    token: string
): UsuarioAutenticado {

    const payload = validarTokenLocal(token)

    if (
        !usuario ||
        !Number.isSafeInteger(usuario.id) ||
        usuario.id !== payload.userId ||
        typeof usuario.nome !== 'string' ||
        !usuario.nome.trim() ||
        typeof usuario.username !== 'string' ||
        !usuario.username.trim() ||
        (
            usuario.perfil !== 'ADMIN' &&
            usuario.perfil !== 'FUNCIONARIO'
        )
    ) {

        throw new Error(
            'Dados da sessão restaurada inválidos.'
        )
    }

    return usuario
}

function AuthProvider({
    children,
}: AuthProviderProps) {

    const [sessao, setSessao] =
        useState<SessaoAutenticada | null>(null)

    const [
        restaurandoSessao,
        setRestaurandoSessao,
    ] = useState(true)

    const [
        erroRestauracao,
        setErroRestauracao,
    ] = useState<string | null>(null)

    const [
        tentativaRestauracao,
        setTentativaRestauracao,
    ] = useState(0)

    const tokenAtualRef =
        useRef<string | null>(null)

    const operacaoAtualRef =
        useRef(0)

    const restauracaoRef =
        useRef<AbortController | null>(null)

    const loginEmAndamentoRef =
        useRef(false)

    const token = sessao?.token ?? null

    const usuario = sessao?.usuario ?? null

    const encerrarSessao = useCallback(() => {

        operacaoAtualRef.current += 1

        restauracaoRef.current?.abort()

        restauracaoRef.current = null

        tokenAtualRef.current = null

        definirToken(null)

        removerTokenArmazenado()

        setSessao(null)

        setErroRestauracao(null)

        setRestaurandoSessao(false)

    }, [])

    const logout = useCallback(() => {

        encerrarSessao()

    }, [encerrarSessao])

    const tentarRestaurarSessao =
        useCallback(() => {

            setErroRestauracao(null)

            setRestaurandoSessao(true)

            setTentativaRestauracao(
                anterior => anterior + 1
            )

        }, [])

    async function login(
        dados: LoginRequest
    ): Promise<void> {

        if (
            loginEmAndamentoRef.current ||
            restaurandoSessao
        ) {

            throw new Error(
                'Já existe uma operação de autenticação em andamento.'
            )
        }

        loginEmAndamentoRef.current = true

        const operacao =
            ++operacaoAtualRef.current

        try {

            const response =
                await realizarLogin(dados)

            if (
                operacaoAtualRef.current !== operacao
            ) {

                throw new Error(
                    'A operação de login foi interrompida.'
                )
            }

            const usuarioAutenticado =
                obterUsuario(response.token)

            tokenAtualRef.current =
                response.token

            definirToken(response.token)

            armazenarToken(response.token)

            setSessao({
                token: response.token,
                usuario: usuarioAutenticado,
            })

            setErroRestauracao(null)

            setRestaurandoSessao(false)

        } finally {

            loginEmAndamentoRef.current = false
        }
    }

    // Interceptor de respostas não autorizadas.
    // Verifica sempre o token atual da sessão.

    useEffect(() => {

        const interceptor =
            api.interceptors.response.use(

                response => response,

                error => {

                    const tokenAtual =
                        tokenAtualRef.current

                    const autorizacao =
                        error.config?.headers?.Authorization

                    if (
                        tokenAtual &&
                        error.response?.status === 401 &&
                        autorizacao === `Bearer ${tokenAtual}` &&
                        sessaoCorrespondeAoToken(tokenAtual)
                    ) {

                        encerrarSessao()
                    }

                    return Promise.reject(error)
                }
            )

        return () => {

            api.interceptors.response.eject(
                interceptor
            )
        }

    }, [encerrarSessao])

    // Restauração da sessão ao iniciar a aplicação.

    useEffect(() => {

        const controller =
            new AbortController()

        restauracaoRef.current = controller

        const operacao =
            ++operacaoAtualRef.current

        function operacaoValida(): boolean {

            return (
                !controller.signal.aborted &&
                operacaoAtualRef.current === operacao
            )
        }

        async function restaurarSessao() {

            const tokenArmazenado =
                lerTokenArmazenado()

            if (!tokenArmazenado) {

                if (operacaoValida()) {

                    encerrarSessao()
                }

                return
            }

            try {

                validarTokenLocal(tokenArmazenado)

            } catch {

                if (operacaoValida()) {

                    encerrarSessao()
                }

                return
            }

            if (!operacaoValida()) {

                return
            }

            tokenAtualRef.current =
                tokenArmazenado

            definirToken(tokenArmazenado)

            try {

                const resposta =
                    await consultarSessao(
                        tokenArmazenado,
                        controller.signal
                    )

                if (
                    !operacaoValida() ||
                    !sessaoCorrespondeAoToken(
                        tokenArmazenado
                    )
                ) {

                    return
                }

                let usuarioRestaurado:
                    UsuarioAutenticado

                try {

                    usuarioRestaurado =
                        validarUsuarioRestaurado(
                            resposta,
                            tokenArmazenado
                        )

                } catch {

                    encerrarSessao()

                    return
                }

                setSessao({
                    token: tokenArmazenado,
                    usuario: usuarioRestaurado,
                })

                setErroRestauracao(null)

                setRestaurandoSessao(false)

            } catch (error) {

                if (!operacaoValida()) {

                    return
                }

                if (
                    axios.isAxiosError(error) &&
                    (
                        error.response?.status === 401 ||
                        error.response?.status === 403
                    )
                ) {

                    encerrarSessao()

                    return
                }

                // Falhas temporárias de comunicação
                // não removem o token armazenado.

                tokenAtualRef.current = null

                definirToken(null)

                setSessao(null)

                setErroRestauracao(
                    MENSAGEM_ERRO_RESTAURACAO
                )

                setRestaurandoSessao(false)
            }
        }

        void restaurarSessao()

        return () => {

            controller.abort()

            if (
                restauracaoRef.current === controller
            ) {

                restauracaoRef.current = null
            }
        }

    }, [
        tentativaRestauracao,
        encerrarSessao,
    ])

    // Expiração automática da sessão.

    useEffect(() => {

        if (!token) {

            return
        }

        let payload: JwtPayload

        try {

            payload = validarTokenLocal(token)

        } catch {

            encerrarSessao()

            return
        }

        function verificarExpiracao() {

            if (
                tokenAtualRef.current === token &&
                payload.exp * 1000 <= Date.now()
            ) {

                encerrarSessao()
            }
        }

        const tempoRestante =
            payload.exp * 1000 - Date.now()

        const timeout = window.setTimeout(

            verificarExpiracao,

            Math.max(0, tempoRestante)
        )

        window.addEventListener(
            'focus',
            verificarExpiracao
        )

        window.addEventListener(
            'pageshow',
            verificarExpiracao
        )

        document.addEventListener(
            'visibilitychange',
            verificarExpiracao
        )

        return () => {

            window.clearTimeout(timeout)

            window.removeEventListener(
                'focus',
                verificarExpiracao
            )

            window.removeEventListener(
                'pageshow',
                verificarExpiracao
            )

            document.removeEventListener(
                'visibilitychange',
                verificarExpiracao
            )
        }

    }, [
        token,
        encerrarSessao,
    ])

    return (

        <AuthContext.Provider
            value={{
                usuario,
                token,
                autenticado:
                    usuario !== null &&
                    token !== null,

                restaurandoSessao,
                erroRestauracao,

                login,
                logout,
                tentarRestaurarSessao,
            }}
        >

            {children}

        </AuthContext.Provider>
    )
}

export default AuthProvider