import {
  useRef,
  useState,
} from 'react'

import {
  Store,
  Eye,
  EyeOff,
  LoaderCircle,
  AlertCircle,
} from 'lucide-react'

import type { FormEvent } from 'react'

import axios from 'axios'

import { useAuth } from '../hooks/useAuth'

import ThemeToggle from '../components/common/ThemeToggle'

const CLASSE_CONTAINER = `
  flex min-h-dvh min-w-0 w-full
  flex-col items-center
  bg-gray-100 dark:bg-slate-900
  px-3 py-4 sm:p-6
  [@media(max-height:650px)]:py-3
`

const CLASSE_CARD = `
  min-w-0 w-full max-w-sm shrink-0
  rounded-xl border
  border-gray-200 dark:border-slate-700
  bg-white dark:bg-slate-800
  p-4 min-[360px]:p-5 sm:p-8
  shadow-sm transition-colors
  [@media(max-height:650px)]:p-4
`

const CLASSE_FOCO = `
  focus-visible:outline-2
  focus-visible:outline-offset-2
  focus-visible:outline-blue-500
`

const CLASSE_CAMPO = `
  min-w-0 w-full max-w-full min-h-11
  rounded-lg border
  border-gray-300 dark:border-slate-600
  bg-white dark:bg-slate-900
  py-2.5 text-base sm:text-sm
  text-slate-800 dark:text-slate-100
  placeholder:text-gray-500
  dark:placeholder:text-slate-400
  outline-none transition-colors
  focus:border-blue-500
  focus:ring-2 focus:ring-blue-100
  dark:focus:ring-blue-500/40
  disabled:opacity-60
  disabled:cursor-not-allowed
`

const CLASSE_BOTAO = `
  inline-flex min-h-11 w-full
  items-center justify-center gap-2
  rounded-lg px-4 py-2.5
  text-sm font-medium text-white
  transition-colors
  disabled:opacity-60
  disabled:cursor-not-allowed
  ${CLASSE_FOCO}
`

function LoginPage() {
  const {
    login,
    usuario,
    autenticado,
    logout,
  } = useAuth()

  const [username, setUsername] =
    useState('')

  const [password, setPassword] =
    useState('')

  const [mostrarSenha, setMostrarSenha] =
    useState(false)

  const [carregando, setCarregando] =
    useState(false)

  const [erro, setErro] =
    useState('')

  const loginEmAndamento =
    useRef(false)

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault()

    if (
      carregando ||
      loginEmAndamento.current
    ) {
      return
    }

    loginEmAndamento.current = true

    setErro('')
    setCarregando(true)
    setMostrarSenha(false)

    try {
      await login({
        username: username.trim(),
        senha: password,
      })

      setPassword('')
      setMostrarSenha(false)
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (!error.response) {
          setErro(
            'Não foi possível conectar ao servidor.',
          )
        } else if (
          error.response.status === 401 ||
          error.response.status === 403
        ) {
          setErro(
            'Usuário ou senha inválidos.',
          )
        } else if (
          error.response.status === 400
        ) {
          setErro(
            'Verifique os dados informados.',
          )
        } else {
          setErro(
            'Erro ao realizar login. Tente novamente.',
          )
        }
      } else {
        setErro(
          'Não foi possível iniciar a sessão.',
        )
      }
    } finally {
      loginEmAndamento.current = false
      setCarregando(false)
    }
  }

  // Tela alternativa para usuários
  // que já possuem uma sessão autenticada.

  if (autenticado && usuario) {
    return (
      <div className={CLASSE_CONTAINER}>
        <div
          className={`
            ${CLASSE_CARD}
            my-auto text-center
          `}
        >
          <div className="mb-4 flex justify-end">
            <ThemeToggle />
          </div>

          <h1
            className="
              text-xl sm:text-2xl
              font-bold wrap-anywhere
              text-slate-800
              dark:text-slate-100
            "
          >
            Bem-vindo, {usuario.nome}!
          </h1>

          <p
            className="
              mt-4 font-medium
              text-green-600
              dark:text-green-400
            "
          >
            Login realizado com sucesso!
          </p>

          <p
            className="
              mt-2 text-sm wrap-anywhere
              text-gray-600
              dark:text-slate-300
            "
          >
            Usuário: {usuario.username}
          </p>

          <p
            className="
              mt-1 text-sm
              text-gray-600
              dark:text-slate-300
            "
          >
            Perfil: {usuario.perfil}
          </p>

          <button
            type="button"
            onClick={logout}
            className={`
              ${CLASSE_BOTAO}
              mt-6 bg-slate-800
              hover:bg-slate-700
              dark:bg-slate-700
              dark:hover:bg-slate-600
            `}
          >
            Sair
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className={CLASSE_CONTAINER}>
      <div
        className="
          my-auto flex min-w-0 w-full
          max-w-sm shrink-0
          flex-col items-center
        "
      >
        <div className={CLASSE_CARD}>

          {/* Alternância de tema */}

          <div
            className="
              mb-2 flex justify-end
              [@media(max-height:650px)]:mb-1
            "
          >
            <ThemeToggle />
          </div>

          {/* Identificação da papelaria */}

          <div
            className="
              mb-5 flex min-w-0
              flex-col items-center
              sm:mb-6
              [@media(max-height:650px)]:mb-3
            "
          >
            <div
              className="
                mb-3 rounded-xl
                bg-slate-800
                dark:bg-slate-700
                p-3 text-white
                [@media(max-height:650px)]:p-2
                [@media(max-height:650px)]:mb-2
              "
            >
              <Store
                className="
                  size-7
                  [@media(max-height:650px)]:size-6
                "
                aria-hidden="true"
              />
            </div>

            <h1
              className="
                text-center text-xl
                sm:text-2xl font-bold
                wrap-anywhere
                text-slate-800
                dark:text-slate-100
              "
            >
              Papelaria Papel e Carinho
            </h1>

            <p
              className="
                mt-1 text-center text-sm
                text-gray-500
                dark:text-slate-400
              "
            >
              Sistema de Gestão Comercial
            </p>
          </div>

          <hr
            className="
              mb-5 sm:mb-6
              border-gray-200
              dark:border-slate-700
              [@media(max-height:650px)]:mb-3
            "
          />

          <h2
            className="
              mb-4 font-semibold
              text-slate-700
              dark:text-slate-200
              [@media(max-height:650px)]:mb-3
            "
          >
            Acesse sua conta
          </h2>

          {/* Mensagem de erro */}

          {erro && (
            <div
              role="alert"
              className="
                mb-4 flex min-w-0
                items-start gap-2
                rounded-lg border
                border-red-200
                dark:border-red-900
                bg-red-50
                dark:bg-red-950/50
                p-3 text-sm
                text-red-700
                dark:text-red-300
                [@media(max-height:650px)]:mb-3
              "
            >
              <AlertCircle
                size={18}
                className="mt-0.5 shrink-0"
              />

              <p className="min-w-0 wrap-anywhere">
                {erro}
              </p>
            </div>
          )}

          {/* Formulário de autenticação */}

          <form
            onSubmit={handleSubmit}
            aria-busy={carregando}
            className="
              min-w-0 space-y-4
              [@media(max-height:650px)]:space-y-3
            "
          >
            {/* Usuário */}

            <div className="min-w-0">
              <label
                htmlFor="username"
                className="
                  mb-1 block text-sm
                  font-medium text-gray-700
                  dark:text-slate-300
                "
              >
                Usuário
              </label>

              <input
                id="username"
                name="username"
                type="text"
                value={username}
                onChange={(event) =>
                  setUsername(
                    event.target.value,
                  )
                }
                placeholder="Digite seu usuário"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                required
                disabled={carregando}
                className={`
                  ${CLASSE_CAMPO}
                  px-3
                `}
              />
            </div>

            {/* Senha */}

            <div className="min-w-0">
              <label
                htmlFor="password"
                className="
                  mb-1 block text-sm
                  font-medium text-gray-700
                  dark:text-slate-300
                "
              >
                Senha
              </label>

              <div className="relative min-w-0">
                <input
                  id="password"
                  name="password"
                  type={
                    mostrarSenha && !carregando
                      ? 'text'
                      : 'password'
                  }
                  value={password}
                  onChange={(event) =>
                    setPassword(
                      event.target.value,
                    )
                  }
                  placeholder="Digite sua senha"
                  autoComplete="current-password"
                  required
                  disabled={carregando}
                  className={`
                    ${CLASSE_CAMPO}
                    pl-3 pr-12
                  `}
                />

                <button
                  type="button"
                  onClick={() =>
                    setMostrarSenha(
                      (anterior) => !anterior,
                    )
                  }
                  aria-label={
                    mostrarSenha
                      ? 'Ocultar senha'
                      : 'Mostrar senha'
                  }
                  disabled={carregando}
                  className={`
                    absolute right-1 top-1/2
                    flex h-10 w-10
                    -translate-y-1/2
                    items-center justify-center
                    rounded-lg
                    text-gray-500
                    dark:text-slate-400
                    enabled:hover:bg-slate-100
                    enabled:hover:text-slate-700
                    dark:enabled:hover:bg-slate-700
                    dark:enabled:hover:text-slate-200
                    disabled:opacity-60
                    disabled:cursor-not-allowed
                    ${CLASSE_FOCO}
                  `}
                >
                  {mostrarSenha ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            {/* Entrar */}

            <button
              type="submit"
              disabled={carregando}
              className={`
                ${CLASSE_BOTAO}
                bg-slate-800
                enabled:hover:bg-slate-700
                dark:bg-blue-600
                dark:enabled:hover:bg-blue-700
              `}
            >
              {carregando ? (
                <>
                  <LoaderCircle
                    size={18}
                    className="shrink-0 animate-spin"
                  />

                  Entrando...
                </>
              ) : (
                'Entrar'
              )}
            </button>
          </form>

          <p
            className="
              mt-5 sm:mt-6
              text-center text-xs
              text-gray-500
              dark:text-slate-400
              [@media(max-height:650px)]:mt-3
            "
          >
            Acesso restrito a usuários autorizados.
          </p>
        </div>

        {/* Versão do sistema */}

        <p
          className="
            mt-4 sm:mt-6
            text-center text-xs
            text-gray-500
            dark:text-slate-400
            [@media(max-height:650px)]:mt-3
          "
        >
          Sistema de Gestão • v1.0.0
        </p>
      </div>
    </div>
  )
}

export default LoginPage