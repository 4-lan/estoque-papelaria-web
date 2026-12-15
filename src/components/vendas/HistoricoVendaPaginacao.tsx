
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
    border border-slate-300 bg-white p-2
    text-slate-600 transition hover:bg-slate-50
    disabled:cursor-not-allowed
    disabled:opacity-40
  `;

  return (
    <nav
      aria-label="Paginação do histórico de vendas"
      className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
    >
      <div className="flex flex-wrap items-center gap-4">
        <div className="text-sm text-slate-500">
          {totalElements === 0 ? (
            'Nenhuma venda encontrada'
          ) : numberOfElements === 0 ? (
            'Nenhum registro nesta página'
          ) : (
            <>
              Exibindo{' '}
              <strong className="text-slate-700">
                {primeiroRegistro}–{ultimoRegistro}
              </strong>{' '}
              de{' '}
              <strong className="text-slate-700">
                {totalElements}
              </strong>{' '}
              {totalElements === 1 ? 'venda' : 'vendas'}
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="historico-tamanho-pagina"
            className="text-sm text-slate-500"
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
            className="rounded-lg border border-slate-300 bg-white px-2 py-2 text-sm text-slate-700 outline-none focus:border-blue-500 disabled:opacity-50"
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
          className="min-w-24 px-2 text-center text-sm font-medium text-slate-700"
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
