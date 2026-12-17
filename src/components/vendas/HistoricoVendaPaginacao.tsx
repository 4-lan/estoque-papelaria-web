import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react';

import type {
  VendaPageResponse,
} from '../../types/venda';

interface HistoricoVendaPaginacaoProps {
  pagina: VendaPageResponse;
  carregando?: boolean;
  bloqueado?: boolean;
  onAlterarPagina: (page: number) => void;
  onAlterarTamanho: (size: number) => void;
}

const CLASSE_FOCO = `
  transition-colors
  focus-visible:outline-2
  focus-visible:outline-offset-2
  focus-visible:outline-blue-500
`;

export default function HistoricoVendaPaginacao({
  pagina,
  carregando = false,
  bloqueado = false,
  onAlterarPagina,
  onAlterarTamanho,
}: HistoricoVendaPaginacaoProps) {
  const {
    number,
    size,
    totalElements,
    totalPages,
    numberOfElements,
  } = pagina;

  const controlesBloqueados =
    carregando || bloqueado;

  const primeiroRegistro =
    numberOfElements === 0
      ? 0
      : number * size + 1;

  const ultimoRegistro =
    numberOfElements === 0
      ? 0
      : Math.min(
          number * size + numberOfElements,
          totalElements,
        );

  const podeVoltar =
    number > 0 && !controlesBloqueados;

  const podeAvancar =
    number + 1 < totalPages &&
    !controlesBloqueados;

  const paginaExibida =
    totalPages === 0 ? 0 : number + 1;

  const tamanhosDisponiveis = Array.from(
    new Set([5, 10, 20, 50, size]),
  ).sort((a, b) => a - b);

  const classeBotao = `
    flex items-center justify-center rounded-lg
    border border-slate-300
    dark:border-slate-600
    bg-white dark:bg-slate-800
    p-2 text-slate-600 dark:text-slate-200
    enabled:hover:bg-slate-50
    dark:enabled:hover:bg-slate-700
    disabled:cursor-not-allowed
    disabled:opacity-40
    ${CLASSE_FOCO}
  `;

  return (
    <nav
      aria-label="Paginação do histórico de vendas"
      className="
        flex flex-wrap items-center
        justify-between gap-4 rounded-xl
        border border-slate-200
        dark:border-slate-700
        bg-white dark:bg-slate-800
        p-4 shadow-sm
      "
    >
      <div className="flex flex-wrap items-center gap-4">
        <div
          className="
            text-sm text-slate-500
            dark:text-slate-400
          "
        >
          {totalElements === 0 ? (
            'Nenhuma venda encontrada'
          ) : numberOfElements === 0 ? (
            'Nenhum registro nesta página'
          ) : (
            <>
              Exibindo{' '}
              <strong
                className="
                  text-slate-700 dark:text-slate-100
                "
              >
                {primeiroRegistro}–{ultimoRegistro}
              </strong>{' '}
              de{' '}
              <strong
                className="
                  text-slate-700 dark:text-slate-100
                "
              >
                {totalElements}
              </strong>{' '}
              {totalElements === 1 ? 'venda' : 'vendas'}
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="historico-tamanho-pagina"
            className="
              text-sm text-slate-500
              dark:text-slate-400
            "
          >
            Por página:
          </label>

          <select
            id="historico-tamanho-pagina"
            value={size}
            disabled={controlesBloqueados}
            onChange={(event) =>
              onAlterarTamanho(
                Number(event.target.value),
              )
            }
            className="
              rounded-lg border border-slate-300
              dark:border-slate-600
              bg-white dark:bg-slate-900
              px-2 py-2 text-sm
              text-slate-700 dark:text-slate-100
              outline-none transition-colors
              focus:border-blue-500 focus:ring-2
              focus:ring-blue-100
              dark:focus:ring-blue-500/40
              disabled:cursor-not-allowed
              disabled:bg-slate-100
              dark:disabled:bg-slate-700
              disabled:opacity-50
            "
          >
            {tamanhosDisponiveis.map((tamanho) => (
              <option
                key={tamanho}
                value={tamanho}
              >
                {tamanho}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          title="Primeira página"
          aria-label="Primeira página"
          disabled={!podeVoltar}
          onClick={() => onAlterarPagina(0)}
          className={classeBotao}
        >
          <ChevronsLeft size={18} />
        </button>

        <button
          type="button"
          title="Página anterior"
          aria-label="Página anterior"
          disabled={!podeVoltar}
          onClick={() =>
            onAlterarPagina(number - 1)
          }
          className={classeBotao}
        >
          <ChevronLeft size={18} />
        </button>

        <span
          aria-live="polite"
          className="
            min-w-24 px-2 text-center
            text-sm font-medium
            text-slate-700 dark:text-slate-200
          "
        >
          Página {paginaExibida} de {totalPages}
        </span>

        <button
          type="button"
          title="Próxima página"
          aria-label="Próxima página"
          disabled={!podeAvancar}
          onClick={() =>
            onAlterarPagina(number + 1)
          }
          className={classeBotao}
        >
          <ChevronRight size={18} />
        </button>

        <button
          type="button"
          title="Última página"
          aria-label="Última página"
          disabled={!podeAvancar}
          onClick={() =>
            onAlterarPagina(totalPages - 1)
          }
          className={classeBotao}
        >
          <ChevronsRight size={18} />
        </button>
      </div>
    </nav>
  );
}