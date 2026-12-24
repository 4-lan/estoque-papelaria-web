import {
  Routes,
  Route,
  Navigate,
} from 'react-router-dom';

import {
  Store,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
  LogIn,
} from 'lucide-react';

import { useAuth } from '../hooks/useAuth';

import {
  useProtecaoVenda,
} from '../hooks/useProtecaoVenda';

import ProtectedRoute from './ProtectedRoute';

import MainLayout from '../layouts/MainLayout';

import LoginPage from '../pages/LoginPage';
import AcessoNegadoPage from '../pages/AcessoNegadoPage';
import DashboardPage from '../pages/DashboardPage';
import ProdutosPage from '../pages/ProdutosPage';
import CategoriasPage from '../pages/CategoriasPage';
import EstoquePage from '../pages/EstoquePage';
import VendasPage from '../pages/VendasPage';
import HistoricoVendasPage from '../pages/HistoricoVendasPage';
import FuncionariosPage from '../pages/FuncionariosPage';
import MinhaSenhaPage from '../pages/MinhaSenhaPage';

interface RestauracaoSessaoPageProps {
  restaurando: boolean;
  erro: string | null;

  onTentarNovamente: () => void;
  onVoltarLogin: () => void;
}

function RestauracaoSessaoPage({
  restaurando,
  erro,
  onTentarNovamente,
  onVoltarLogin,
}: RestauracaoSessaoPageProps) {
  return (
    <div
      className="
        flex min-h-dvh w-full min-w-0
        items-center justify-center
        bg-slate-100 p-4
        dark:bg-slate-950
      "
    >
      <section
        aria-busy={restaurando}
        className="
          w-full max-w-sm min-w-0
          rounded-xl border
          border-slate-200
          bg-white p-5
          text-center shadow-sm
          sm:p-8
          dark:border-slate-700
          dark:bg-slate-900
        "
      >

        <div
          className="
            mx-auto mb-4 flex
            h-14 w-14 items-center
            justify-center rounded-xl
            bg-blue-100
            text-blue-600
            dark:bg-blue-950
            dark:text-blue-400
          "
        >
          <Store size={28} />
        </div>

        <h1
          className="
            text-lg font-bold
            text-slate-900
            dark:text-slate-100
          "
        >
          Papelaria Papel e Carinho
        </h1>

        <p
          className="
            mt-1 text-sm
            text-slate-500
            dark:text-slate-400
          "
        >
          Sistema de Gestão
        </p>

        {restaurando ? (
          <div
            role="status"
            className="
              mt-6 flex flex-col
              items-center gap-3
            "
          >

            <LoaderCircle
              size={32}
              className="
                animate-spin
                text-blue-600
                dark:text-blue-400
              "
            />

            <p
              className="
                text-sm font-medium
                text-slate-700
                dark:text-slate-200
              "
            >
              Restaurando sua sessão...
            </p>

            <p
              className="
                text-xs
                text-slate-500
                dark:text-slate-400
              "
            >
              Aguarde um instante.
            </p>

          </div>
        ) : (
          <div className="mt-6 space-y-4">

            <div
              role="alert"
              className="
                rounded-lg border
                border-amber-200
                bg-amber-50 p-3
                text-amber-800
                dark:border-amber-800
                dark:bg-amber-950/40
                dark:text-amber-300
              "
            >

              <AlertCircle
                size={26}
                className="mx-auto mb-2"
              />

              <p className="text-sm font-semibold">
                Sessão não verificada
              </p>

              <p
                className="
                  mt-2 text-sm
                  wrap-anywhere
                "
              >
                {erro}
              </p>

            </div>

            <button
              type="button"
              onClick={onTentarNovamente}
              className="
                flex min-h-11 w-full
                items-center
                justify-center gap-2
                rounded-lg bg-blue-600
                px-4 py-2 text-sm
                font-semibold text-white
                transition-colors
                hover:bg-blue-700
                focus-visible:outline-2
                focus-visible:outline-offset-2
                focus-visible:outline-blue-500
              "
            >

              <RefreshCw size={18} />

              Tentar novamente

            </button>

            <button
              type="button"
              onClick={onVoltarLogin}
              className="
                flex min-h-11 w-full
                items-center
                justify-center gap-2
                rounded-lg border
                border-slate-300
                px-4 py-2 text-sm
                font-medium text-slate-700
                transition-colors
                hover:bg-slate-100
                dark:border-slate-600
                dark:text-slate-200
                dark:hover:bg-slate-800
              "
            >

              <LogIn size={18} />

              Voltar ao login

            </button>

          </div>
        )}
      </section>
    </div>
  );
}

function AppRoutes() {
  const {
    autenticado,
    usuario,
    restaurandoSessao,
    erroRestauracao,
    tentarRestaurarSessao,
    logout,
  } = useAuth();

  const {
    existePendencia,
  } = useProtecaoVenda();

  if (
    restaurandoSessao ||
    erroRestauracao !== null
  ) {
    return (
      <RestauracaoSessaoPage
        restaurando={restaurandoSessao}
        erro={erroRestauracao}
        onTentarNovamente={
          tentarRestaurarSessao
        }
        onVoltarLogin={logout}
      />
    );
  }

  const rotaInicial = !autenticado
    ? '/login'
    : existePendencia
      ? '/vendas'
      : usuario?.perfil === 'ADMIN'
        ? '/dashboard'
        : '/vendas';

  return (
    <Routes>

      {/* Rota inicial */}

      <Route
        path="/"
        element={
          <Navigate
            to={rotaInicial}
            replace
          />
        }
      />

      {/* Login */}

      <Route
        path="/login"
        element={
          autenticado
            ? (
              <Navigate
                to={rotaInicial}
                replace
              />
            )
            : <LoginPage />
        }
      />

      {/* Rotas autenticadas */}

      <Route element={<ProtectedRoute />}>

        <Route
          path="/acesso-negado"
          element={<AcessoNegadoPage />}
        />

        <Route element={<MainLayout />}>

          {/* Rotas compartilhadas */}

          <Route
            element={
              <ProtectedRoute
                perfisPermitidos={[
                  'ADMIN',
                  'FUNCIONARIO',
                ]}
              />
            }
          >

            <Route
              path="/produtos"
              element={<ProdutosPage />}
            />

            <Route
              path="/categorias"
              element={<CategoriasPage />}
            />

            <Route
              path="/estoque"
              element={<EstoquePage />}
            />

            <Route
              path="/vendas"
              element={<VendasPage />}
            />

            <Route
              path="/minha-senha"
              element={<MinhaSenhaPage />}
            />

          </Route>

          {/* Rotas administrativas */}

          <Route
            element={
              <ProtectedRoute
                perfisPermitidos={[
                  'ADMIN',
                ]}
              />
            }
          >

            <Route
              path="/dashboard"
              element={<DashboardPage />}
            />

            <Route
              path="/vendas/historico"
              element={<HistoricoVendasPage />}
            />

            <Route
              path="/funcionarios"
              element={<FuncionariosPage />}
            />

          </Route>

        </Route>
      </Route>

      {/* Rotas inexistentes */}

      <Route
        path="*"
        element={
          <Navigate
            to={rotaInicial}
            replace
          />
        }
      />

    </Routes>
  );
}

export default AppRoutes;