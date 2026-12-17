import {
  Search,
  ListFilter,
  X,
  RefreshCw,
  LoaderCircle,
} from 'lucide-react';

import {
  criarFiltrosFuncionario,
  type FuncionarioFiltros as FuncionarioFiltrosDados,
  type FiltroStatusFuncionario,
} from '../../utils/funcionarioUtils';

interface FuncionarioFiltrosProps {
  filtros: FuncionarioFiltrosDados;
  carregando?: boolean;
  bloqueado?: boolean;
  onChange: (
    filtros: FuncionarioFiltrosDados,
  ) => void;
  onAtualizar: () => void;
}

const CLASSE_FOCO = `
  transition-colors
  focus-visible:outline-2
  focus-visible:outline-offset-2
  focus-visible:outline-blue-500
`;

const CLASSE_CAMPO = `
  w-full rounded-lg border border-slate-300
  dark:border-slate-600
  bg-white dark:bg-slate-900
  text-sm text-slate-900 dark:text-slate-100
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
    filtros.status !== 'TODOS';

  function alterarPesquisa(
    pesquisa: string,
  ) {
    onChange({
      ...filtros,
      pesquisa,
    });
  }

  function alterarStatus(
    status: FiltroStatusFuncionario,
  ) {
    onChange({
      ...filtros,
      status,
    });
  }

  function limparFiltros() {
    onChange(
      criarFiltrosFuncionario(),
    );
  }

  return (
    <div
      className="
        rounded-xl border border-slate-200
        dark:border-slate-700
        bg-white dark:bg-slate-800
        p-5 shadow-sm transition-colors
      "
    >
      <div className="mb-4 flex items-center gap-2">
        <ListFilter
          size={20}
          className="
            text-blue-600 dark:text-blue-400
          "
        />

        <h2
          className="
            font-semibold
            text-slate-800 dark:text-slate-100
          "
        >
          Filtros
        </h2>
      </div>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
        <div className="flex-1">
          <label
            htmlFor="pesquisa-funcionario"
            className="
              mb-2 block text-sm font-medium
              text-slate-700 dark:text-slate-200
            "
          >
            Pesquisar funcionário
          </label>

          <div className="relative">
            <Search
              size={18}
              className="
                pointer-events-none absolute
                left-3 top-1/2 -translate-y-1/2
                text-slate-400
              "
            />

            <input
              id="pesquisa-funcionario"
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
                py-2.5 pl-10 pr-10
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
                  absolute right-3 top-1/2
                  -translate-y-1/2 rounded
                  text-slate-400
                  enabled:hover:text-slate-700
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

        <div className="w-full lg:w-48">
          <label
            htmlFor="status-funcionario"
            className="
              mb-2 block text-sm font-medium
              text-slate-700 dark:text-slate-200
            "
          >
            Situação
          </label>

          <select
            id="status-funcionario"
            value={filtros.status}
            onChange={(event) =>
              alterarStatus(
                event.target.value as FiltroStatusFuncionario,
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

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={limparFiltros}
            disabled={
              desabilitado ||
              !possuiFiltros
            }
            className={`
              inline-flex items-center
              justify-center gap-2 rounded-lg
              border border-slate-300
              dark:border-slate-600
              bg-white dark:bg-slate-800
              px-4 py-2.5 text-sm font-medium
              text-slate-700 dark:text-slate-200
              enabled:hover:bg-slate-50
              dark:enabled:hover:bg-slate-700
              disabled:cursor-not-allowed
              disabled:opacity-50
              ${CLASSE_FOCO}
            `}
          >
            <X size={16} />
            Limpar filtros
          </button>

          <button
            type="button"
            onClick={onAtualizar}
            disabled={desabilitado}
            className={`
              inline-flex items-center
              justify-center gap-2 rounded-lg
              bg-blue-600 px-4 py-2.5
              text-sm font-medium text-white
              enabled:hover:bg-blue-700
              disabled:cursor-not-allowed
              disabled:opacity-50
              ${CLASSE_FOCO}
            `}
          >
            {carregando ? (
              <LoaderCircle
                size={16}
                className="animate-spin"
              />
            ) : (
              <RefreshCw size={16} />
            )}

            {carregando
              ? 'Atualizando...'
              : 'Atualizar'}
          </button>
        </div>
      </div>
    </div>
  );
}