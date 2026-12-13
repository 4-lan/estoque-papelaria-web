
import { useState } from 'react'
import { Store, Eye, EyeOff, LoaderCircle } from 'lucide-react'
import type { FormEvent } from 'react'
import axios from 'axios'
import { useAuth } from '../hooks/useAuth'
import { listarProdutos } from '../services/produtoService'

function LoginPage() {
  const { login, usuario, autenticado, logout } = useAuth()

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
        console.error('Status da consulta:', error.response?.status)
      }

      alert('Não foi possível consultar os produtos.')
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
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
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">

        <div className="w-full max-w-sm bg-white border border-gray-200 rounded-lg shadow-sm p-8 text-center">

          <h1 className="text-2xl font-bold text-slate-800">
            Bem-vindo, {usuario.nome}!
          </h1>

          <p className="text-green-600 font-medium mt-4">
            Login realizado com sucesso!
          </p>

          <p className="text-sm text-gray-600 mt-2">
            Usuário: {usuario.username}
          </p>

          <p className="text-sm text-gray-600 mt-1">
            Perfil: {usuario.perfil}
          </p>

          <button
            type="button"
            onClick={testarProdutos}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-md cursor-pointer mt-6"
          >
            Testar consulta de produtos
          </button>

          <button
            type="button"
            onClick={logout}
            className="w-full bg-slate-800 hover:bg-slate-700 text-white font-medium py-2.5 rounded-md cursor-pointer mt-3"
          >
            Sair
          </button>

        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center p-4">

      <div className="w-full max-w-sm bg-white border border-gray-200 rounded-lg shadow-sm p-8">

        <div className="flex flex-col items-center mb-6">

          <div className="bg-slate-800 text-white p-3 rounded-lg mb-3">
            <Store size={28} />
          </div>

          <h1 className="text-2xl font-bold text-slate-800 text-center">
            Papelaria Papel e Carinho
          </h1>

          <p className="text-sm text-gray-500 mt-1">
            Sistema de Gestão Comercial
          </p>

        </div>

        <hr className="border-gray-200 mb-6" />

        <h2 className="font-semibold text-slate-700 mb-4">
          Acesse sua conta
        </h2>

        {erro && (
          <div
            role="alert"
            className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-md p-3 mb-4"
          >
            {erro}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">

          <div>
            <label
              htmlFor="username"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Usuário
            </label>

            <input
              id="username"
              type="text"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              placeholder="Digite seu usuário"
              autoComplete="username"
              required
              disabled={carregando}
              className="w-full border border-gray-300 rounded-md px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Senha
            </label>

            <div className="relative">

              <input
                id="password"
                type={mostrarSenha ? 'text' : 'password'}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Digite sua senha"
                autoComplete="current-password"
                required
                disabled={carregando}
                className="w-full border border-gray-300 rounded-md pl-3 pr-10 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500"
              />

              <button
                type="button"
                onClick={() => setMostrarSenha(!mostrarSenha)}
                aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 cursor-pointer"
              >
                {mostrarSenha ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>

            </div>
          </div>

          <button
            type="submit"
            disabled={carregando}
            className="w-full bg-slate-800 hover:bg-slate-700 text-white font-medium py-2.5 rounded-md cursor-pointer transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {carregando ? (
              <>
                <LoaderCircle size={18} className="animate-spin" />
                Entrando...
              </>
            ) : (
              'Entrar'
            )}
          </button>

        </form>

        <p className="text-xs text-gray-500 text-center mt-6">
          Acesso restrito a usuários autorizados.
        </p>

      </div>

      <p className="text-xs text-gray-500 mt-6">
        Sistema de Gestão • v1.0.0
      </p>

    </div>
  )
}

export default LoginPage
