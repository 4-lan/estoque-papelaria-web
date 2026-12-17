
import { ShieldAlert } from "lucide-react";

import { Link } from "react-router-dom";

import { useAuth } from "../hooks/useAuth";

import ThemeToggle from "../components/common/ThemeToggle";

function AcessoNegadoPage() {
  const { usuario } = useAuth();

  const rotaInicial =
    usuario?.perfil === "ADMIN"
      ? "/dashboard"
      : "/vendas";

  return (
    <div className="min-h-dvh bg-gray-100 dark:bg-slate-900 flex items-center justify-center p-4">

      <div className="w-full max-w-sm bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg shadow-sm p-8 text-center">

        <div className="flex justify-end mb-4">
          <ThemeToggle />
        </div>

        <div className="w-20 h-20 mx-auto mb-4 flex items-center justify-center rounded-full bg-red-50 dark:bg-red-950/50">

          <ShieldAlert
            size={40}
            className="text-red-600 dark:text-red-400"
            aria-hidden="true"
          />

        </div>

        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
          Acesso negado
        </h1>

        <p className="text-sm text-gray-500 dark:text-slate-400 mt-3">
          Você não possui permissão para acessar esta página.
        </p>

        <Link
          to={rotaInicial}
          className="block w-full bg-slate-800 hover:bg-slate-700 dark:bg-blue-600 dark:hover:bg-blue-700 text-white font-medium py-2.5 rounded-md mt-6 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
        >
          Voltar ao início
        </Link>

      </div>

    </div>
  );
}

export default AcessoNegadoPage;
