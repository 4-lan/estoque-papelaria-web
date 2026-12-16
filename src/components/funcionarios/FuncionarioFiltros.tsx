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
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-2">
        <ListFilter
          size={20}
          className="text-blue-600"
        />

        <h2 className="font-semibold text-slate-800">
          Filtros
        </h2>
      </div>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
        <div className="flex-1">
          <label
            htmlFor="pesquisa-funcionario"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            Pesquisar funcionário
          </label>

          <div className="relative">
            <Search
              size={18}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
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
              className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-10 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-100"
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
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <X size={16} />
              </button>
            )}
          </div>
        </div>

        <div className="w-full lg:w-48">
          <label
            htmlFor="status-funcionario"
            className="mb-2 block text-sm font-medium text-slate-700"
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
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-100"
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
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X size={16} />
            Limpar filtros
          </button>

          <button
            type="button"
            onClick={onAtualizar}
            disabled={desabilitado}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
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