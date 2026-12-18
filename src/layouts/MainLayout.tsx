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
    AlertTriangle,
    ArrowRight
} from 'lucide-react';

import {
    NavLink,
    Outlet,
    useLocation
} from 'react-router-dom';

import type {
    MouseEvent
} from 'react';

import { useAuth } from '../hooks/useAuth';

import {
    useProtecaoVenda
} from '../hooks/useProtecaoVenda';

import type {
    PerfilUsuario
} from '../types/auth';

import ThemeToggle from '../components/common/ThemeToggle';

const menuItems = [
    {
        nome: 'Dashboard',
        rota: '/dashboard',
        icone: LayoutDashboard,
        perfis: ['ADMIN']
    },
    {
        nome: 'Produtos',
        rota: '/produtos',
        icone: Package,
        perfis: ['ADMIN', 'FUNCIONARIO']
    },
    {
        nome: 'Categorias',
        rota: '/categorias',
        icone: Tags,
        perfis: ['ADMIN']
    },
    {
        nome: 'Estoque',
        rota: '/estoque',
        icone: Boxes,
        perfis: ['ADMIN']
    },
    {
        nome: 'Nova venda',
        rota: '/vendas',
        icone: ShoppingCart,
        perfis: ['ADMIN', 'FUNCIONARIO']
    },
    {
        nome: 'Histórico de vendas',
        rota: '/vendas/historico',
        icone: Receipt,
        perfis: ['ADMIN']
    },
    {
        nome: 'Funcionários',
        rota: '/funcionarios',
        icone: Users,
        perfis: ['ADMIN']
    }
];

function MainLayout() {

    const { usuario, logout } = useAuth();

    const location = useLocation();

    const protecaoVenda =
        useProtecaoVenda();

    const estaNoPdv =
        location.pathname === '/vendas' ||
        location.pathname === '/vendas/';

    function possuiPermissao(
        perfis: PerfilUsuario[] | string[]
    ): boolean {

        return (
            usuario !== null &&
            perfis.includes(usuario.perfil)
        );
    }

    function tratarNavegacao(
        event: MouseEvent<HTMLAnchorElement>,
        rotaDestino: string
    ): void {

        if (event.defaultPrevented) {
            return;
        }

        // Abrir em outra aba não abandona
        // o atendimento da aba atual.

        if (
            event.button !== 0 ||
            event.ctrlKey ||
            event.metaKey ||
            event.shiftKey ||
            event.altKey
        ) {
            return;
        }

        if (
            !estaNoPdv ||
            rotaDestino === '/vendas'
        ) {
            return;
        }

        const permitido =
            protecaoVenda.confirmarNavegacao();

        if (!permitido) {
            event.preventDefault();
        }
    }

    function tratarLogout(): void {

        const permitido =
            protecaoVenda.confirmarLogout();

        if (!permitido) {
            return;
        }

        logout();
    }

    return (

        <div className="h-dvh flex overflow-hidden bg-gray-100 dark:bg-slate-900">

            {/* Menu lateral */}

            <aside className="w-64 h-full shrink-0 bg-slate-800 dark:bg-slate-950 text-white flex flex-col overflow-hidden">

                <div className="shrink-0 p-5 border-b border-slate-700 dark:border-slate-800">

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

                <nav className="flex-1 min-h-0 overflow-y-auto p-4 space-y-1">

                    <p className="text-xs text-slate-400 font-semibold mb-4 px-3">
                        MENU PRINCIPAL
                    </p>

                    {menuItems
                        .filter(item =>
                            possuiPermissao(item.perfis)
                        )
                        .map(item => {

                            const Icone = item.icone;

                            const destacarPendencia =
                                item.rota === '/vendas' &&
                                protecaoVenda.existePendencia;

                            return (

                                <NavLink

                                    key={item.rota}

                                    to={item.rota}

                                    end

                                    onClick={event =>
                                        tratarNavegacao(
                                            event,
                                            item.rota
                                        )
                                    }

                                    className={({ isActive }) =>
                                        `flex items-center gap-3 px-3 py-3 rounded-md text-sm transition-colors ${
                                            isActive
                                                ? 'bg-slate-700 dark:bg-slate-800 text-white font-medium'
                                                : 'text-slate-300 hover:bg-slate-700 dark:hover:bg-slate-800 hover:text-white'
                                        }`
                                    }

                                >

                                    <Icone
                                        size={19}
                                        className="shrink-0"
                                    />

                                    <span className="flex-1">
                                        {item.nome}
                                    </span>

                                    {destacarPendencia && (

                                        <AlertTriangle

                                            size={17}

                                            aria-label="Venda pendente"

                                            className="
                                                shrink-0
                                                text-amber-400
                                            "

                                        />

                                    )}

                                </NavLink>

                            );
                        })}

                </nav>

                <div className="shrink-0 p-4 border-t border-slate-700 dark:border-slate-800">

                    <button

                        type="button"

                        onClick={tratarLogout}

                        className="w-full flex items-center gap-3 px-3 py-3 rounded-md text-sm text-slate-300 hover:bg-slate-700 dark:hover:bg-slate-800 hover:text-white cursor-pointer transition-colors"

                    >

                        <LogOut size={19} />

                        Sair

                    </button>

                </div>

            </aside>

            {/* Área principal */}

            <div className="flex-1 min-w-0 min-h-0 flex flex-col overflow-hidden">

                {/* Cabeçalho */}

                <header className="h-16 shrink-0 bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 flex items-center justify-between gap-4 px-6">

                    <span className="min-w-0 truncate font-medium text-slate-700 dark:text-slate-200">
                        Papelaria Papel e Carinho
                    </span>

                    <div className="flex items-center gap-4 shrink-0">

                        <ThemeToggle />

                        <div className="h-8 w-px bg-gray-200 dark:bg-slate-700" />

                        <div className="flex items-center gap-3">

                            <CircleUserRound

                                size={32}

                                className="text-slate-500 dark:text-slate-400 shrink-0"

                            />

                            <div className="min-w-0">

                                <p className="text-sm font-medium text-slate-700 dark:text-slate-200 max-w-48 truncate">
                                    {usuario?.nome}
                                </p>

                                <p className="text-xs text-gray-500 dark:text-slate-400">

                                    {usuario?.perfil === 'ADMIN'
                                        ? 'Administrador'
                                        : 'Funcionário'}

                                </p>

                            </div>

                        </div>

                    </div>

                </header>

                {/* Aviso global de venda pendente */}

                {protecaoVenda.existePendencia &&
                    !estaNoPdv && (

                        <section

                            aria-label="Aviso de venda pendente"

                            className="
                                shrink-0
                                border-b border-amber-200
                                dark:border-amber-900
                                bg-amber-50
                                dark:bg-amber-950/50
                                px-6 py-4
                            "

                        >

                            <div className="flex flex-wrap items-center justify-between gap-4">

                                <div className="flex min-w-0 flex-1 items-start gap-3">

                                    <AlertTriangle

                                        size={23}

                                        aria-hidden="true"

                                        className="
                                            shrink-0
                                            text-amber-700
                                            dark:text-amber-400
                                        "

                                    />

                                    <div className="min-w-0">

                                        <h2 className="text-sm font-semibold text-amber-900 dark:text-amber-200">

                                            Atenção: operação de venda pendente

                                        </h2>

                                        <p

                                            role="status"

                                            className="
                                                mt-1 text-sm
                                                text-amber-800
                                                dark:text-amber-300
                                            "

                                        >

                                            {
                                                protecaoVenda
                                                    .mensagemPendencia
                                            }

                                        </p>

                                    </div>

                                </div>

                                <NavLink

                                    to="/vendas"

                                    className="
                                        inline-flex shrink-0
                                        items-center gap-2
                                        rounded-lg
                                        bg-blue-600
                                        px-4 py-2
                                        text-sm font-medium
                                        text-white
                                        transition-colors
                                        hover:bg-blue-700
                                        focus-visible:outline-2
                                        focus-visible:outline-offset-2
                                        focus-visible:outline-blue-500
                                    "

                                >

                                    Ir para o PDV

                                    <ArrowRight size={17} />

                                </NavLink>

                            </div>

                        </section>

                    )}

                {/* Conteúdo da rota */}

                <main className="flex-1 min-h-0 overflow-y-auto p-6">

                    <Outlet />

                </main>

            </div>

        </div>
    );
}

export default MainLayout;