
import { useState } from 'react'

import {
  Store,
  Eye,
  EyeOff,
  LoaderCircle,
} from 'lucide-react'

import type { FormEvent } from 'react'

import axios from 'axios'

import { useAuth } from '../hooks/useAuth'

import { listarProdutos } from '../services/produtoService'

import ThemeToggle from '../components/common/ThemeToggle'

const CLASSE_CONTAINER =
  'min-h-dvh w-full bg-gray-100 dark:bg-slate-900 flex flex-col items-center p-4 [@media(max-height:650px)]:py-3'

const CLASSE_CARD =
  'w-full max-w-sm shrink-0 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg shadow-sm p-8 [@media(max-height:650px)]:p-5'

const CLASSE_FOCO =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500'

const CLASSE_CAMPO =
  'w-full bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 placeholder:text-gray-500 dark:placeholder:text-slate-400 border border-gray-300 dark:border-slate-600 rounded-md py-2.5 [@media(max-height:650px)]:py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 dark:focus:ring-blue-500 disabled:opacity-60 disabled:cursor-not-allowed'

function LoginPage() {
  const {
    login,
    usuario,
    autenticado,
    logout,
  } = useAuth()

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [mostrarSenha, setMostrarSenha] = useState(false)
  const [carregando, setCarregando] = useState(false)
  const [erro, setErro] = useState('')

  async function testarProdutos() {
    try {
      const produtos = await listarProdutos()

      console.log('Produtos recebidos:', produtos)

      alert('Consulta de produtos realizada com sucesso!')
    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.error(
          'Status da consulta:',
          error.response?.status,
        )
      }

      alert('Não foi possível consultar os produtos.')
    }
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault()

    if (carregando) return

    setErro('')
    setCarregando(true)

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
          setErro('Não foi possível conectar ao servidor.')
        } else if (
          error.response.status === 401 ||
          error.response.status === 403
        ) {
          setErro('Usuário ou senha inválidos.')
        } else if (error.response.status === 400) {
          setErro('Verifique os dados informados.')
        } else {
          setErro('Erro ao realizar login. Tente novamente.')
        }
      } else {
        setErro('Não foi possível iniciar a sessão.')
      }
    } finally {
      setCarregando(false)
    }
  }

  if (autenticado && usuario) {
    return (
      <div className={CLASSE_CONTAINER}>

        <div className={`${CLASSE_CARD} my-auto text-center`}>

          <div className="flex justify-end mb-4 [@media(max-height:650px)]:mb-2">
            <ThemeToggle />
          </div>

          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100 break-words">
            Bem-vindo, {usuario.nome}!
          </h1>

          <p className="text-green-600 dark:text-green-400 font-medium mt-4">
            Login realizado com sucesso!
          </p>

          <p className="text-sm text-gray-600 dark:text-slate-300 mt-2 break-words">
            Usuário: {usuario.username}
          </p>

          <p className="text-sm text-gray-600 dark:text-slate-300 mt-1">
            Perfil: {usuario.perfil}
          </p>

          <button
            type="button"
            onClick={testarProdutos}
            className={`w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-md cursor-pointer mt-6 ${CLASSE_FOCO}`}
          >
            Testar consulta de produtos
          </button>

          <button
            type="button"
            onClick={logout}
            className={`w-full bg-slate-800 hover:bg-slate-700 dark:bg-slate-700 dark:hover:bg-slate-600 text-white font-medium py-2.5 rounded-md cursor-pointer mt-3 ${CLASSE_FOCO}`}
          >
            Sair
          </button>

        </div>

      </div>
    )
  }

  return (
    <div className={CLASSE_CONTAINER}>

      <div className="w-full max-w-sm shrink-0 my-auto flex flex-col items-center">

        <div className={CLASSE_CARD}>

          <div className="flex justify-end mb-2 [@media(max-height:650px)]:mb-1">
            <ThemeToggle />
          </div>

          <div className="flex flex-col items-center mb-6 [@media(max-height:650px)]:mb-3">

            <div className="bg-slate-800 dark:bg-slate-700 text-white p-3 rounded-lg mb-3 [@media(max-height:650px)]:p-2 [@media(max-height:650px)]:mb-2">
              <Store className="size-7 [@media(max-height:650px)]:size-6" />
            </div>

            <h1 className="text-2xl [@media(max-height:650px)]:text-xl font-bold text-slate-800 dark:text-slate-100 text-center">
              Papelaria Papel e Carinho
            </h1>

            <p className="text-sm text-gray-500 dark:text-slate-400 mt-1 text-center">
              Sistema de Gestão Comercial
            </p>

          </div>

          <hr className="border-gray-200 dark:border-slate-700 mb-6 [@media(max-height:650px)]:mb-3" />

          <h2 className="font-semibold text-slate-700 dark:text-slate-200 mb-4 [@media(max-height:650px)]:mb-3">
            Acesse sua conta
          </h2>

          {erro && (
            <div
              role="alert"
              className="bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300 text-sm rounded-md p-3 mb-4 [@media(max-height:650px)]:p-2 [@media(max-height:650px)]:mb-3"
            >
              {erro}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            aria-busy={carregando}
            className="space-y-4 [@media(max-height:650px)]:space-y-3"
          >

            <div>

              <label
                htmlFor="username"
                className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1"
              >
                Usuário
              </label>

              <input
                id="username"
                type="text"
                value={username}
                onChange={(event) =>
                  setUsername(event.target.value)
                }
                placeholder="Digite seu usuário"
                autoComplete="username"
                required
                disabled={carregando}
                className={`${CLASSE_CAMPO} px-3`}
              />

            </div>

            <div>

              <label
                htmlFor="password"
                className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1"
              >
                Senha
              </label>

              <div className="relative">

                <input
                  id="password"
                  type={mostrarSenha ? 'text' : 'password'}
                  value={password}
                  onChange={(event) =>
                    setPassword(event.target.value)
                  }
                  placeholder="Digite sua senha"
                  autoComplete="current-password"
                  required
                  disabled={carregando}
                  className={`${CLASSE_CAMPO} pl-3 pr-10`}
                />

                <button
                  type="button"
                  onClick={() =>
                    setMostrarSenha((anterior) => !anterior)
                  }
                  aria-label={
                    mostrarSenha
                      ? 'Ocultar senha'
                      : 'Mostrar senha'
                  }
                  disabled={carregando}
                  className={`absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer rounded-sm disabled:opacity-60 disabled:cursor-not-allowed ${CLASSE_FOCO}`}
                >
                  {mostrarSenha
                    ? <EyeOff size={18} />
                    : <Eye size={18} />}
                </button>

              </div>

            </div>

            <button
              type="submit"
              disabled={carregando}
              className={`w-full bg-slate-800 hover:bg-slate-700 dark:bg-blue-600 dark:hover:bg-blue-700 text-white font-medium py-2.5 [@media(max-height:650px)]:py-2 rounded-md cursor-pointer transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 ${CLASSE_FOCO}`}
            >
              {carregando ? (
                <>
                  <LoaderCircle
                    size={18}
                    className="animate-spin"
                  />

                  Entrando...
                </>
              ) : (
                'Entrar'
              )}
            </button>

          </form>

          <p className="text-xs text-gray-500 dark:text-slate-400 text-center mt-6 [@media(max-height:650px)]:mt-3">
            Acesso restrito a usuários autorizados.
          </p>

        </div>

        <p className="text-xs text-gray-500 dark:text-slate-400 text-center mt-6 [@media(max-height:650px)]:mt-3">
          Sistema de Gestão • v1.0.0
        </p>

      </div>

    </div>
  )
}

export default LoginPage
