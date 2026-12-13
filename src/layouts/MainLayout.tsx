
import {
  Store,
  LayoutDashboard,
  Package,
  Tags,
  Boxes,
  ShoppingCart,
  Receipt,
  Users,
  LogOut,
  CircleUserRound,
} from 'lucide-react'

import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import type { PerfilUsuario } from '../types/auth'

const menuItems = [
  {
    nome: 'Dashboard',
    rota: '/dashboard',
    icone: LayoutDashboard,
    perfis: ['ADMIN'],
  },
  {
    nome: 'Produtos',
    rota: '/produtos',
    icone: Package,
    perfis: ['ADMIN', 'FUNCIONARIO'],
  },
  {
    nome: 'Categorias',
    rota: '/categorias',
    icone: Tags,
    perfis: ['ADMIN'],
  },
  {
    nome: 'Estoque',
    rota: '/estoque',
    icone: Boxes,
    perfis: ['ADMIN'],
  },
  {
    nome: 'Nova venda',
    rota: '/vendas',
    icone: ShoppingCart,
    perfis: ['ADMIN', 'FUNCIONARIO'],
  },
  {
    nome: 'Histórico de vendas',
    rota: '/vendas/historico',
    icone: Receipt,
    perfis: ['ADMIN'],
  },
  {
    nome: 'Funcionários',
    rota: '/funcionarios',
    icone: Users,
    perfis: ['ADMIN'],
  },
]

function MainLayout() {
  const { usuario, logout } = useAuth()

  function possuiPermissao(perfis: PerfilUsuario[] | string[]) {
    return usuario !== null && perfis.includes(usuario.perfil)
  }

  return (
    <div className="min-h-screen flex bg-gray-100">

      <aside className="w-64 shrink-0 bg-slate-800 text-white flex flex-col">

        <div className="p-5 border-b border-slate-700">

          <div className="flex items-center gap-3">

            <Store size={28} />

            <div>
              <h1 className="font-bold text-lg">
                Papel e Carinho
              </h1>

              <p className="text-xs text-slate-400">
                Sistema de Gestão
              </p>
            </div>

          </div>

        </div>

        <nav className="flex-1 p-4 space-y-1">

          <p className="text-xs text-slate-400 font-semibold mb-4 px-3">
            MENU PRINCIPAL
          </p>

          {menuItems
            .filter((item) => possuiPermissao(item.perfis))
            .map((item) => {

              const Icone = item.icone

              return (
                <NavLink
                  key={item.rota}
                  to={item.rota}
                  end
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-3 rounded-md text-sm transition-colors ${
                      isActive
                        ? 'bg-slate-700 text-white font-medium'
                        : 'text-slate-300 hover:bg-slate-700 hover:text-white'
                    }`
                  }
                >
                  <Icone size={19} />

                  {item.nome}
                </NavLink>
              )
            })}

        </nav>

        <div className="p-4 border-t border-slate-700">

          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center gap-3 px-3 py-3 rounded-md text-sm text-slate-300 hover:bg-slate-700 hover:text-white cursor-pointer"
          >
            <LogOut size={19} />

            Sair
          </button>

        </div>

      </aside>

      <div className="flex-1 min-w-0 flex flex-col">

        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6">

          <span className="font-medium text-slate-700">
            Papelaria Papel e Carinho
          </span>

          <div className="flex items-center gap-3">

            <CircleUserRound
              size={32}
              className="text-slate-500"
            />

            <div>
              <p className="text-sm font-medium text-slate-700">
                {usuario?.nome}
              </p>

              <p className="text-xs text-gray-500">
                {usuario?.perfil === 'ADMIN'
                  ? 'Administrador'
                  : 'Funcionário'}
              </p>
            </div>

          </div>

        </header>

        <main className="flex-1 p-6">

          <Outlet />

        </main>

      </div>

    </div>
  )
}

export default MainLayout
