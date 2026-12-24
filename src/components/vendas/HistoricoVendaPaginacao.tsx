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
    flex h-11 w-11 shrink-0
    items-center justify-center rounded-lg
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
      aria-busy={carregando}
      className="
        flex min-w-0 w-full flex-col gap-4
        xl:flex-row xl:flex-wrap
        xl:items-center xl:justify-between
        rounded-xl border border-slate-200
        dark:border-slate-700
        bg-white dark:bg-slate-800
        p-3 sm:p-4 shadow-sm
      "
    >
      {/* Informações e tamanho da página */}

      <div
        className="
          flex min-w-0 flex-col gap-3
          sm:flex-row sm:flex-wrap
          sm:items-center sm:gap-4
        "
      >
        {/* Quantidade de registros */}

        <div
          className="
            min-w-0 text-sm text-slate-500
            dark:text-slate-400 wrap-anywhere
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
                  tabular-nums
                "
              >
                {primeiroRegistro}–{ultimoRegistro}
              </strong>

              {' '}de{' '}

              <strong
                className="
                  text-slate-700 dark:text-slate-100
                  tabular-nums
                "
              >
                {totalElements}
              </strong>

              {' '}

              {totalElements === 1 ? 'venda' : 'vendas'}
            </>
          )}
        </div>

        {/* Seletor de tamanho */}

        <div
          className="
            flex min-w-0 w-full items-center
            justify-between gap-3
            sm:w-auto sm:justify-start sm:gap-2
          "
        >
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
              min-h-11 min-w-0 w-24 max-w-full
              rounded-lg border border-slate-300
              dark:border-slate-600
              bg-white dark:bg-slate-900
              px-3 py-2 text-base sm:text-sm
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

      {/* Controles de navegação */}

      <div
        className="
          flex min-w-0 w-full flex-col
          items-center gap-3
          border-t border-slate-100
          dark:border-slate-700 pt-3
          sm:flex-row sm:flex-wrap
          sm:justify-center sm:gap-2
          xl:w-auto xl:border-t-0 xl:pt-0
        "
      >
        {/* Indicador da página — celular */}

        <span
          aria-live="polite"
          className="
            min-w-0 max-w-full text-center
            text-sm font-medium tabular-nums
            text-slate-700 dark:text-slate-200
            wrap-anywhere sm:hidden
          "
        >
          Página {paginaExibida} de {totalPages}
        </span>

        {/* Botões */}

        <div
          className="
            flex min-w-0 max-w-full flex-wrap
            items-center justify-center gap-2
          "
        >
          {/* Primeira página */}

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

          {/* Página anterior */}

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

          {/* Indicador da página — desktop e tablet */}

          <span
            aria-live="polite"
            className="
              hidden min-w-24 px-2 text-center
              text-sm font-medium tabular-nums
              text-slate-700 dark:text-slate-200
              sm:inline-block
            "
          >
            Página {paginaExibida} de {totalPages}
          </span>

          {/* Próxima página */}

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

          {/* Última página */}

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
      </div>
    </nav>
  );
}