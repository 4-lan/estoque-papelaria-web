import { ShieldAlert } from 'lucide-react'

import { Link } from 'react-router-dom'

import { useAuth } from '../hooks/useAuth'

import ThemeToggle from '../components/common/ThemeToggle'

function AcessoNegadoPage() {
  const { usuario } = useAuth()

  const rotaInicial =
    usuario?.perfil === 'ADMIN'
      ? '/dashboard'
      : '/vendas'

  return (
    <div
      className="
        flex min-h-dvh min-w-0 w-full
        flex-col items-center
        bg-gray-100 dark:bg-slate-900
        px-3 py-4 sm:p-6
        [@media(max-height:650px)]:py-3
      "
    >
      <div
        className="
          my-auto min-w-0 w-full
          max-w-sm shrink-0
          rounded-xl border
          border-gray-200
          dark:border-slate-700
          bg-white dark:bg-slate-800
          p-4 min-[360px]:p-5 sm:p-8
          text-center shadow-sm
          transition-colors
          [@media(max-height:650px)]:p-4
        "
      >
        {/* Alternância de tema */}

        <div
          className="
            mb-4 flex justify-end
            [@media(max-height:650px)]:mb-2
          "
        >
          <ThemeToggle />
        </div>

        {/* Ícone de acesso negado */}

        <div
          className="
            mx-auto mb-4 flex
            h-16 w-16
            sm:h-20 sm:w-20
            items-center justify-center
            rounded-full
            bg-red-50 dark:bg-red-950/50
            [@media(max-height:650px)]:h-14
            [@media(max-height:650px)]:w-14
          "
        >
          <ShieldAlert
            className="
              h-8 w-8 sm:h-10 sm:w-10
              text-red-600
              dark:text-red-400
            "
            aria-hidden="true"
          />
        </div>

        {/* Mensagem */}

        <h1
          className="
            text-xl sm:text-2xl
            font-bold wrap-anywhere
            text-slate-800
            dark:text-slate-100
          "
        >
          Acesso negado
        </h1>

        <p
          className="
            mt-3 text-sm wrap-anywhere
            leading-relaxed
            text-gray-500
            dark:text-slate-400
          "
        >
          Você não possui permissão para
          acessar esta página.
        </p>

        {/* Retorno à página inicial */}

        <Link
          to={rotaInicial}
          className="
            mt-5 sm:mt-6
            inline-flex min-h-11 w-full
            items-center justify-center
            rounded-lg
            bg-slate-800
            hover:bg-slate-700
            dark:bg-blue-600
            dark:hover:bg-blue-700
            px-4 py-2.5
            text-sm font-medium text-white
            transition-colors
            focus-visible:outline-2
            focus-visible:outline-offset-2
            focus-visible:outline-blue-500
          "
        >
          Voltar ao início
        </Link>
      </div>
    </div>
  )
}

export default AcessoNegadoPage