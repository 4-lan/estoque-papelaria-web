
import {
  Search,
  ListFilter,
  X,
  RefreshCw,
  LoaderCircle,
} from 'lucide-react';

import {
  criarFiltrosUsuario,
  type UsuarioFiltros,
  type FiltroStatusUsuario,
  type FiltroPerfilUsuario,
} from '../../utils/funcionarioUtils';

interface FuncionarioFiltrosProps {
  filtros: UsuarioFiltros;
  carregando?: boolean;
  bloqueado?: boolean;
  onChange: (filtros: UsuarioFiltros) => void;
  onAtualizar: () => void;
}

const CLASSE_FOCO = `
  transition-colors
  focus-visible:outline-2
  focus-visible:outline-offset-2
  focus-visible:outline-blue-500
`;

const CLASSE_CAMPO = `
  min-w-0 w-full max-w-full min-h-11
  rounded-lg border border-slate-300
  dark:border-slate-600
  bg-white dark:bg-slate-900
  text-base sm:text-sm
  text-slate-900 dark:text-slate-100
  placeholder:text-slate-400
  dark:placeholder:text-slate-400
  outline-none transition-colors
  focus:border-blue-500
  focus:ring-2 focus:ring-blue-100
  dark:focus:ring-blue-500/40
  disabled:cursor-not-allowed
  disabled:bg-slate-100
  disabled:text-slate-500
  dark:disabled:bg-slate-700
  dark:disabled:text-slate-400
`;

const CLASSE_LABEL = `
  mb-2 block text-sm font-medium
  text-slate-700 dark:text-slate-200
`;

const CLASSE_BOTAO = `
  inline-flex min-h-11 min-w-0
  w-full items-center justify-center
  gap-2 rounded-lg
  px-3 py-2.5 sm:px-4
  text-sm font-medium
  disabled:cursor-not-allowed
  disabled:opacity-50
  ${CLASSE_FOCO}
`;

export default function FuncionarioFiltros({
  filtros,
  carregando = false,
  bloqueado = false,
  onChange,
  onAtualizar,
}: FuncionarioFiltrosProps) {
  const desabilitado =
    carregando || bloqueado;

  const possuiFiltros =
    filtros.pesquisa !== '' ||
    filtros.status !== 'TODOS' ||
    filtros.perfil !== 'TODOS';

  function alterarPesquisa(
    pesquisa: string,
  ) {
    onChange({
      ...filtros,
      pesquisa,
    });
  }

  function alterarStatus(
    status: FiltroStatusUsuario,
  ) {
    onChange({
      ...filtros,
      status,
    });
  }

  function alterarPerfil(
    perfil: FiltroPerfilUsuario,
  ) {
    onChange({
      ...filtros,
      perfil,
    });
  }

  function limparFiltros() {
    onChange(criarFiltrosUsuario());
  }

  return (
    <section
      aria-labelledby="usuario-filtros-titulo"
      className="
        min-w-0 w-full rounded-xl
        border border-slate-200
        dark:border-slate-700
        bg-white dark:bg-slate-800
        p-3 sm:p-5 shadow-sm
        transition-colors
      "
    >
      <div className="mb-4 flex min-w-0 items-center gap-2">
        <ListFilter
          size={20}
          className="
            shrink-0
            text-blue-600 dark:text-blue-400
          "
        />

        <h2
          id="usuario-filtros-titulo"
          className="
            font-semibold
            text-slate-800 dark:text-slate-100
          "
        >
          Filtros
        </h2>
      </div>

      <div
        className="
          grid min-w-0 grid-cols-1
          items-end gap-3 sm:gap-4
          sm:grid-cols-2
          xl:grid-cols-[minmax(0,1fr)_minmax(0,160px)_minmax(0,140px)]
        "
      >
        {/* Pesquisa */}

        <div className="min-w-0 sm:col-span-2 xl:col-span-1">
          <label
            htmlFor="pesquisa-usuario"
            className={CLASSE_LABEL}
          >
            Pesquisar usuário
          </label>

          <div className="relative min-w-0">
            <Search
              size={18}
              className="
                pointer-events-none absolute
                left-3 top-1/2 -translate-y-1/2
                text-slate-400
              "
            />

            <input
              id="pesquisa-usuario"
              type="text"
              value={filtros.pesquisa}
              onChange={(event) =>
                alterarPesquisa(
                  event.target.value,
                )
              }
              placeholder="Pesquisar nome ou usuário..."
              disabled={desabilitado}
              className={`
                ${CLASSE_CAMPO}
                py-2.5 pl-10 pr-12
              `}
            />

            {filtros.pesquisa && (
              <button
                type="button"
                onClick={() =>
                  alterarPesquisa('')
                }
                disabled={desabilitado}
                aria-label="Limpar pesquisa"
                title="Limpar pesquisa"
                className={`
                  absolute right-1 top-1/2
                  flex h-10 w-10
                  -translate-y-1/2
                  items-center justify-center
                  rounded-lg text-slate-400
                  enabled:hover:bg-slate-100
                  enabled:hover:text-slate-700
                  dark:enabled:hover:bg-slate-700
                  dark:enabled:hover:text-slate-200
                  disabled:cursor-not-allowed
                  disabled:opacity-50
                  ${CLASSE_FOCO}
                `}
              >
                <X size={16} />
              </button>
            )}
          </div>
        </div>

        {/* Perfil */}

        <div className="min-w-0 w-full">
          <label
            htmlFor="perfil-usuario"
            className={CLASSE_LABEL}
          >
            Perfil de acesso
          </label>

          <select
            id="perfil-usuario"
            value={filtros.perfil}
            onChange={(event) =>
              alterarPerfil(
                event.target.value as FiltroPerfilUsuario,
              )
            }
            disabled={desabilitado}
            className={`
              ${CLASSE_CAMPO}
              px-3 py-2.5
            `}
          >
            <option value="TODOS">
              Todos os perfis
            </option>

            <option value="ADMIN">
              Administrador
            </option>

            <option value="FUNCIONARIO">
              Funcionário
            </option>
          </select>
        </div>

        {/* Situação */}

        <div className="min-w-0 w-full">
          <label
            htmlFor="status-usuario"
            className={CLASSE_LABEL}
          >
            Situação
          </label>

          <select
            id="status-usuario"
            value={filtros.status}
            onChange={(event) =>
              alterarStatus(
                event.target.value as FiltroStatusUsuario,
              )
            }
            disabled={desabilitado}
            className={`
              ${CLASSE_CAMPO}
              px-3 py-2.5
            `}
          >
            <option value="TODOS">
              Todos
            </option>

            <option value="ATIVOS">
              Ativos
            </option>

            <option value="INATIVOS">
              Inativos
            </option>
          </select>
        </div>

        {/* Botões */}

        <div
          className="
            grid min-w-0 grid-cols-1 gap-2
            min-[360px]:grid-cols-2
            sm:col-span-2
            xl:col-span-3
            xl:flex xl:items-center
            xl:justify-end
          "
        >
          <button
            type="button"
            onClick={limparFiltros}
            disabled={
              desabilitado ||
              !possuiFiltros
            }
            className={`
              ${CLASSE_BOTAO}
              border border-slate-300
              dark:border-slate-600
              bg-white dark:bg-slate-800
              text-slate-700 dark:text-slate-200
              enabled:hover:bg-slate-50
              dark:enabled:hover:bg-slate-700
              xl:w-auto
            `}
          >
            <X
              size={16}
              className="shrink-0"
            />

            <span>Limpar filtros</span>
          </button>

          <button
            type="button"
            onClick={onAtualizar}
            disabled={desabilitado}
            className={`
              ${CLASSE_BOTAO}
              bg-blue-600 text-white
              enabled:hover:bg-blue-700
              xl:w-auto
            `}
          >
            {carregando ? (
              <LoaderCircle
                size={16}
                className="shrink-0 animate-spin"
              />
            ) : (
              <RefreshCw
                size={16}
                className="shrink-0"
              />
            )}

            <span>
              {carregando
                ? 'Atualizando...'
                : 'Atualizar'}
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
