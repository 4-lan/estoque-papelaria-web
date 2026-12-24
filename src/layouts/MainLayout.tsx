import {
  Store,
  LayoutDashboard,
  Package,
  Tags,
  Boxes,
  ShoppingCart,
  Receipt,
  Users,
  KeyRound,
  LogOut,
  CircleUserRound,
  AlertTriangle,
  ArrowRight,
  Menu,
  X,
} from 'lucide-react';

import {
  NavLink,
  Outlet,
  useLocation,
} from 'react-router-dom';

import {
  useEffect,
  useRef,
  useState,
} from 'react';

import type { MouseEvent } from 'react';

import { useAuth } from '../hooks/useAuth';

import {
  useProtecaoVenda,
} from '../hooks/useProtecaoVenda';

import {
  confirmarSaidaDuranteAlteracaoSenha,
} from '../utils/protecaoSenhaUtils';

import type { PerfilUsuario } from '../types/auth';

import ThemeToggle from '../components/common/ThemeToggle';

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
    perfis: ['ADMIN', 'FUNCIONARIO'],
  },
  {
    nome: 'Estoque',
    rota: '/estoque',
    icone: Boxes,
    perfis: ['ADMIN', 'FUNCIONARIO'],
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
    nome: 'Usuários',
    rota: '/funcionarios',
    icone: Users,
    perfis: ['ADMIN'],
  },
  {
    nome: 'Minha senha',
    rota: '/minha-senha',
    icone: KeyRound,
    perfis: ['ADMIN', 'FUNCIONARIO'],
  },
];

function MainLayout() {
  const { usuario, logout } = useAuth();

  const location = useLocation();

  const protecaoVenda = useProtecaoVenda();

  const [menuAberto, setMenuAberto] =
    useState(false);

  const botaoMenuRef =
    useRef<HTMLButtonElement>(null);

  const botaoFecharRef =
    useRef<HTMLButtonElement>(null);

  const menuRef =
    useRef<HTMLElement>(null);

  const estaNoPdv =
    location.pathname === '/vendas' ||
    location.pathname === '/vendas/';

  useEffect(() => {
    if (!menuAberto) {
      return;
    }

    botaoFecharRef.current?.focus();

    function tratarTeclado(
      event: KeyboardEvent,
    ) {
      if (event.key === 'Escape') {
        event.preventDefault();

        setMenuAberto(false);

        botaoMenuRef.current?.focus();

        return;
      }

      if (event.key !== 'Tab') {
        return;
      }

      const elementos =
        menuRef.current?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled])',
        );

      if (!elementos?.length) {
        return;
      }

      const primeiro = elementos[0];

      const ultimo =
        elementos[elementos.length - 1];

      if (
        event.shiftKey &&
        document.activeElement === primeiro
      ) {
        event.preventDefault();

        ultimo.focus();
      } else if (
        !event.shiftKey &&
        document.activeElement === ultimo
      ) {
        event.preventDefault();

        primeiro.focus();
      }
    }

    const mediaQuery = window.matchMedia(
      '(min-width: 1024px)',
    );

    function tratarRedimensionamento(
      event: MediaQueryListEvent,
    ) {
      if (event.matches) {
        setMenuAberto(false);
      }
    }

    window.addEventListener(
      'keydown',
      tratarTeclado,
    );

    mediaQuery.addEventListener(
      'change',
      tratarRedimensionamento,
    );

    return () => {
      window.removeEventListener(
        'keydown',
        tratarTeclado,
      );

      mediaQuery.removeEventListener(
        'change',
        tratarRedimensionamento,
      );
    };
  }, [menuAberto]);

  function fecharMenu(): void {
    setMenuAberto(false);

    botaoMenuRef.current?.focus();
  }

  function possuiPermissao(
    perfis: PerfilUsuario[] | string[],
  ): boolean {
    return (
      usuario !== null &&
      perfis.includes(usuario.perfil)
    );
  }

  function tratarNavegacao(
    event: MouseEvent<HTMLAnchorElement>,
    rotaDestino: string,
  ): void {
    if (event.defaultPrevented) {
      return;
    }

    // Abrir em outra aba não abandona
    // a operação da aba atual.

    if (
      event.button !== 0 ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    // Impede a saída durante o processamento
    // de uma alteração de senha.

    if (
      !confirmarSaidaDuranteAlteracaoSenha()
    ) {
      event.preventDefault();

      return;
    }

    // Preserva a proteção existente do PDV.

    if (
      estaNoPdv &&
      rotaDestino !== '/vendas'
    ) {
      const permitido =
        protecaoVenda.confirmarNavegacao();

      if (!permitido) {
        event.preventDefault();

        return;
      }
    }

    if (menuAberto) {
      fecharMenu();
    }
  }

  function tratarLogout(): void {
    // Impede o logout manual enquanto
    // a alteração de senha está em andamento.

    if (
      !confirmarSaidaDuranteAlteracaoSenha()
    ) {
      return;
    }

    const permitido =
      protecaoVenda.confirmarLogout();

    if (!permitido) {
      return;
    }

    setMenuAberto(false);

    logout();
  }

  return (
    <div
      className="
        h-dvh w-full
        flex overflow-hidden
        bg-gray-100
        dark:bg-slate-900
      "
    >

      {/* Fundo do menu mobile */}

      {menuAberto && (
        <div
          aria-hidden="true"
          onClick={fecharMenu}
          className="
            fixed inset-0 z-40
            bg-black/60
            lg:hidden
          "
        />
      )}

      {/* Menu lateral */}

      <aside
        ref={menuRef}
        id="menu-principal"
        role={
          menuAberto
            ? 'dialog'
            : undefined
        }
        aria-modal={
          menuAberto
            ? true
            : undefined
        }
        aria-label="Menu principal"
        className={`
          fixed inset-y-0 left-0 z-50
          w-72 max-w-[85vw]
          h-dvh shrink-0
          bg-slate-800
          dark:bg-slate-950
          text-white
          flex-col overflow-hidden
          shadow-xl
          lg:static lg:z-auto
          lg:flex lg:w-64
          lg:max-w-none lg:h-full
          lg:shadow-none
          ${menuAberto ? 'flex' : 'hidden'}
        `}
      >

        {/* Identidade visual */}

        <div
          className="
            shrink-0 p-4 lg:p-5
            border-b border-slate-700
            dark:border-slate-800
          "
        >
          <div className="flex items-center gap-3">

            <Store
              size={28}
              className="shrink-0"
            />

            <div className="min-w-0 flex-1">

              <h1 className="font-bold text-lg">
                Papel e Carinho
              </h1>

              <p className="text-xs text-slate-400">
                Sistema de Gestão
              </p>

            </div>

            {/* Fechar menu no celular */}

            <button
              ref={botaoFecharRef}
              type="button"
              onClick={fecharMenu}
              aria-label="Fechar menu"
              className="
                lg:hidden
                shrink-0
                inline-flex
                items-center justify-center
                rounded-md p-2
                text-slate-300
                hover:bg-slate-700
                hover:text-white
                cursor-pointer
                focus-visible:outline-2
                focus-visible:outline-blue-500
              "
            >
              <X size={22} />
            </button>

          </div>
        </div>

        {/* Identificação mobile */}

        <div
          className="
            lg:hidden
            shrink-0
            flex items-center gap-3
            px-4 py-4
            border-b border-slate-700
            dark:border-slate-800
          "
        >
          <CircleUserRound
            size={32}
            className="shrink-0 text-slate-400"
          />

          <div className="min-w-0">

            <p className="truncate text-sm font-medium">
              {usuario?.nome}
            </p>

            <p className="text-xs text-slate-400">
              {usuario?.perfil === 'ADMIN'
                ? 'Administrador'
                : 'Funcionário'}
            </p>

          </div>
        </div>

        {/* Navegação */}

        <nav
          className="
            flex-1 min-h-0
            overflow-y-auto
            overscroll-contain
            p-4 space-y-1
          "
        >
          <p
            className="
              text-xs text-slate-400
              font-semibold mb-4 px-3
            "
          >
            MENU PRINCIPAL
          </p>

          {menuItems
            .filter((item) =>
              possuiPermissao(item.perfis),
            )
            .map((item) => {
              const Icone = item.icone;

              const destacarPendencia =
                item.rota === '/vendas' &&
                protecaoVenda.existePendencia;

              return (
                <NavLink
                  key={item.rota}
                  to={item.rota}
                  end
                  onClick={(event) =>
                    tratarNavegacao(
                      event,
                      item.rota,
                    )
                  }
                  className={({ isActive }) =>
                    `
                      flex items-center
                      gap-3 px-3 py-3
                      rounded-md text-sm
                      transition-colors
                      ${
                        isActive
                          ? 'bg-slate-700 dark:bg-slate-800 text-white font-medium'
                          : 'text-slate-300 hover:bg-slate-700 dark:hover:bg-slate-800 hover:text-white'
                      }
                    `
                  }
                >

                  <Icone
                    size={19}
                    className="shrink-0"
                  />

                  <span className="flex-1 min-w-0">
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

        {/* Logout */}

        <div
          className="
            shrink-0 p-4
            border-t border-slate-700
            dark:border-slate-800
          "
        >
          <button
            type="button"
            onClick={tratarLogout}
            className="
              w-full flex items-center
              gap-3 px-3 py-3
              rounded-md text-sm
              text-slate-300
              hover:bg-slate-700
              dark:hover:bg-slate-800
              hover:text-white
              cursor-pointer
              transition-colors
            "
          >
            <LogOut
              size={19}
              className="shrink-0"
            />

            Sair

          </button>
        </div>

      </aside>

      {/* Área principal */}

      <div
        inert={menuAberto}
        className="
          flex-1 min-w-0 min-h-0
          flex flex-col
          overflow-hidden
        "
      >

        {/* Cabeçalho */}

        <header
          className="
            h-16 shrink-0
            bg-white
            dark:bg-slate-800
            border-b border-gray-200
            dark:border-slate-700
            flex items-center
            justify-between
            gap-2 sm:gap-4
            px-3 sm:px-4 lg:px-6
          "
        >
          <div
            className="
              flex flex-1 min-w-0
              items-center gap-2 sm:gap-3
            "
          >

            {/* Botão do menu mobile */}

            <button
              ref={botaoMenuRef}
              type="button"
              onClick={() =>
                setMenuAberto(true)
              }
              aria-label="Abrir menu"
              aria-expanded={menuAberto}
              aria-controls="menu-principal"
              className="
                lg:hidden
                shrink-0
                inline-flex
                items-center justify-center
                rounded-md border
                border-gray-200
                dark:border-slate-700
                p-2.5
                text-slate-600
                dark:text-slate-200
                hover:bg-gray-100
                dark:hover:bg-slate-700
                cursor-pointer
                transition-colors
                focus-visible:outline-2
                focus-visible:outline-blue-500
              "
            >
              <Menu size={22} />
            </button>

            {/* Nome da papelaria */}

            <span
              className="
                min-w-0 truncate
                text-sm sm:text-base
                font-medium
                text-slate-700
                dark:text-slate-200
              "
            >
              <span className="lg:hidden">
                Papel e Carinho
              </span>

              <span className="hidden lg:inline">
                Papelaria Papel e Carinho
              </span>
            </span>

          </div>

          {/* Tema e usuário */}

          <div
            className="
              flex items-center
              gap-2 sm:gap-4
              shrink-0
            "
          >

            <ThemeToggle />

            <div
              className="
                hidden sm:block
                h-8 w-px
                bg-gray-200
                dark:bg-slate-700
              "
            />

            <div
              className="
                flex items-center
                gap-2 lg:gap-3
              "
            >

              <CircleUserRound
                size={30}
                className="
                  shrink-0
                  text-slate-500
                  dark:text-slate-400
                "
              />

              <div className="hidden sm:block min-w-0">

                <p
                  className="
                    text-sm font-medium
                    text-slate-700
                    dark:text-slate-200
                    max-w-28 lg:max-w-48
                    truncate
                  "
                >
                  {usuario?.nome}
                </p>

                <p
                  className="
                    text-xs text-gray-500
                    dark:text-slate-400
                  "
                >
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
                max-h-[40dvh]
                overflow-y-auto
                border-b border-amber-200
                dark:border-amber-900
                bg-amber-50
                dark:bg-amber-950/50
                px-3 py-3
                sm:px-4
                lg:px-6 lg:py-4
              "
            >
              <div
                className="
                  flex flex-col
                  sm:flex-row sm:flex-wrap
                  sm:items-center
                  sm:justify-between
                  gap-3 sm:gap-4
                "
              >
                <div
                  className="
                    flex min-w-0 flex-1
                    items-start gap-3
                  "
                >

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

                    <h2
                      className="
                        text-sm font-semibold
                        text-amber-900
                        dark:text-amber-200
                      "
                    >
                      Atenção: operação de venda pendente
                    </h2>

                    <p
                      role="status"
                      className="
                        mt-1 text-sm
                        wrap-break-word
                        text-amber-800
                        dark:text-amber-300
                      "
                    >
                      {protecaoVenda.mensagemPendencia}
                    </p>

                  </div>
                </div>

                <NavLink
                  to="/vendas"
                  onClick={(event) =>
                    tratarNavegacao(
                      event,
                      '/vendas',
                    )
                  }
                  className="
                    inline-flex shrink-0
                    items-center justify-center
                    gap-2
                    w-full sm:w-auto
                    rounded-lg
                    bg-blue-600
                    px-4 py-2.5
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

        <main
          className="
            flex-1 min-w-0 min-h-0
            w-full overflow-auto
            p-3 sm:p-4 lg:p-6
          "
        >
          <Outlet />
        </main>

      </div>
    </div>
  );
}

export default MainLayout;