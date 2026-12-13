
import { Routes, Route, Navigate } from 'react-router-dom'

import { useAuth } from '../hooks/useAuth'

import ProtectedRoute from './ProtectedRoute'
import MainLayout from '../layouts/MainLayout'

import LoginPage from '../pages/LoginPage'
import AcessoNegadoPage from '../pages/AcessoNegadoPage'
import PlaceholderPage from '../pages/PlaceholderPage'
import DashboardPage from '../pages/DashboardPage'
import ProdutosPage from '../pages/ProdutosPage'

function AppRoutes() {
  const { autenticado, usuario } = useAuth()

  const rotaInicial = !autenticado
    ? '/login'
    : usuario?.perfil === 'ADMIN'
      ? '/dashboard'
      : '/vendas'

  return (
    <Routes>

      <Route
        path="/"
        element={<Navigate to={rotaInicial} replace />}
      />

      <Route
        path="/login"
        element={
          autenticado
            ? <Navigate to={rotaInicial} replace />
            : <LoginPage />
        }
      />

      <Route element={<ProtectedRoute />}>

        <Route
          path="/acesso-negado"
          element={<AcessoNegadoPage />}
        />

        <Route element={<MainLayout />}>

          <Route
            element={
              <ProtectedRoute
                perfisPermitidos={['ADMIN', 'FUNCIONARIO']}
              />
            }
          >

            <Route
              path="/produtos"
              element={<ProdutosPage />}
            />

            <Route
              path="/vendas"
              element={
                <PlaceholderPage
                  titulo="Nova venda"
                  descricao="Registre uma nova venda."
                />
              }
            />

          </Route>

          <Route
            element={
              <ProtectedRoute
                perfisPermitidos={['ADMIN']}
              />
            }
          >

            <Route
              path="/dashboard"
              element={<DashboardPage />}
            />

            <Route
              path="/categorias"
              element={
                <PlaceholderPage
                  titulo="Categorias"
                  descricao="Gerencie as categorias dos produtos."
                />
              }
            />

            <Route
              path="/estoque"
              element={
                <PlaceholderPage
                  titulo="Estoque"
                  descricao="Gerencie as movimentações de estoque."
                />
              }
            />

            <Route
              path="/vendas/historico"
              element={
                <PlaceholderPage
                  titulo="Histórico de vendas"
                  descricao="Consulte as vendas realizadas."
                />
              }
            />

            <Route
              path="/funcionarios"
              element={
                <PlaceholderPage
                  titulo="Funcionários"
                  descricao="Gerencie os funcionários da papelaria."
                />
              }
            />

          </Route>

        </Route>

      </Route>

      <Route
        path="*"
        element={<Navigate to={rotaInicial} replace />}
      />

    </Routes>
  )
}

export default AppRoutes
