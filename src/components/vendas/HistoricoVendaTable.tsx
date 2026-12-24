import {
  Receipt,
  Eye,
  Printer,
  Ban,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
  Inbox,
} from 'lucide-react';

import type { VendaResponse } from '../../types/venda';

import {
  formatarMoedaComprovante,
  formatarNumeroVenda,
  formatarDataHoraVenda,
} from '../../utils/comprovanteUtils';

import {
  obterRotuloStatusVenda,
} from '../../utils/historicoVendaUtils';

interface HistoricoVendaTableProps {
  vendas: VendaResponse[];
  carregando: boolean;
  erro: string;
  bloqueado?: boolean;
  onRetry: () => void;
  onDetalhes: (venda: VendaResponse) => void;
  onReimprimir: (venda: VendaResponse) => void;
  onCancelar: (venda: VendaResponse) => void;
}

interface VendaAcoesProps {
  venda: VendaResponse;
  bloqueado: boolean;
  mobile?: boolean;
  onDetalhes: (venda: VendaResponse) => void;
  onReimprimir: (venda: VendaResponse) => void;
  onCancelar: (venda: VendaResponse) => void;
}

const CLASSE_FOCO = `
  transition-colors
  focus-visible:outline-2
  focus-visible:outline-offset-2
  focus-visible:outline-blue-500
`;

const CLASSE_CABECALHO = `
  px-4 py-3 text-left text-xs font-semibold
  uppercase tracking-wide
  text-slate-500 dark:text-slate-400
`;

const CLASSE_CELULA = `
  px-4 py-4 text-sm
  text-slate-700 dark:text-slate-200
`;

const CLASSE_ROTULO_CARD = `
  text-xs font-medium
  text-slate-500 dark:text-slate-400
`;

const CLASSE_VALOR_CARD = `
  mt-1 text-sm font-semibold
  text-slate-700 dark:text-slate-200
  wrap-anywhere
`;

function VendaStatus({
  venda,
}: {
  venda: VendaResponse;
}) {
  const cancelada = venda.status === 'CANCELADA';

  return (
    <span
      className={`
        inline-flex max-w-full rounded-full
        px-2.5 py-1 text-xs font-medium
        ${
          cancelada
            ? 'bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-300'
            : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
        }
      `}
    >
      {obterRotuloStatusVenda(venda.status)}
    </span>
  );
}

function VendaAcoes({
  venda,
  bloqueado,
  mobile = false,
  onDetalhes,
  onReimprimir,
  onCancelar,
}: VendaAcoesProps) {
  const cancelada = venda.status === 'CANCELADA';

  const numeroVenda = formatarNumeroVenda(venda.id);

  const classeAcao = `
    flex min-w-0 items-center justify-center
    gap-2 rounded-lg
    border border-slate-200
    dark:border-slate-600
    disabled:cursor-not-allowed
    disabled:opacity-40
    ${
      mobile
        ? 'min-h-11 w-full px-2 py-2.5 text-xs font-medium'
        : 'h-9 w-9 shrink-0 p-2'
    }
    ${CLASSE_FOCO}
  `;

  return (
    <div
      className={
        mobile
          ? 'grid min-w-0 grid-cols-1 gap-2 min-[360px]:grid-cols-2'
          : 'flex items-center gap-2'
      }
    >
      {/* Detalhes */}

      <button
        type="button"
        title="Visualizar detalhes"
        aria-label={`Visualizar venda ${numeroVenda}`}
        disabled={bloqueado}
        onClick={() => onDetalhes(venda)}
        className={`
          ${classeAcao}
          text-blue-600 dark:text-blue-400
          enabled:hover:bg-blue-50
          dark:enabled:hover:bg-blue-950/50
        `}
      >
        <Eye size={17} className="shrink-0" />

        {mobile && (
          <span className="min-w-0 wrap-anywhere">
            Detalhes
          </span>
        )}
      </button>

      {/* Reimpressão */}

      <button
        type="button"
        title="Reimprimir comprovante"
        aria-label={`Reimprimir venda ${numeroVenda}`}
        disabled={bloqueado}
        onClick={() => onReimprimir(venda)}
        className={`
          ${classeAcao}
          text-slate-600 dark:text-slate-300
          enabled:hover:bg-slate-100
          dark:enabled:hover:bg-slate-700
        `}
      >
        <Printer size={17} className="shrink-0" />

        {mobile && (
          <span className="min-w-0 wrap-anywhere">
            Reimprimir
          </span>
        )}
      </button>

      {/* Cancelamento */}

      <button
        type="button"
        title={
          cancelada
            ? 'Venda já cancelada'
            : 'Cancelar venda'
        }
        aria-label={`Cancelar venda ${numeroVenda}`}
        disabled={
          bloqueado ||
          venda.status !== 'CONCLUIDA'
        }
        onClick={() => onCancelar(venda)}
        className={`
          ${classeAcao}
          ${mobile ? 'min-[360px]:col-span-2' : ''}
          text-red-600 dark:text-red-400
          enabled:hover:bg-red-50
          dark:enabled:hover:bg-red-950/50
        `}
      >
        <Ban size={17} className="shrink-0" />

        {mobile && (
          <span className="min-w-0 wrap-anywhere">
            {cancelada
              ? 'Venda já cancelada'
              : 'Cancelar venda'}
          </span>
        )}
      </button>
    </div>
  );
}

export default function HistoricoVendaTable({
  vendas,
  carregando,
  erro,
  bloqueado = false,
  onRetry,
  onDetalhes,
  onReimprimir,
  onCancelar,
}: HistoricoVendaTableProps) {
  return (
    <section
      aria-busy={carregando}
      className="
        min-w-0 w-full overflow-hidden
        rounded-xl border border-slate-200
        dark:border-slate-700
        bg-white dark:bg-slate-800
        shadow-sm
      "
    >
      {/* Cabeçalho */}

      <div
        className="
          flex min-w-0 items-start gap-3
          sm:items-center
          border-b border-slate-200
          dark:border-slate-700
          p-3 sm:p-5
        "
      >
        <div
          className="
            shrink-0 rounded-lg bg-blue-50
            dark:bg-blue-950/50
            p-2.5 text-blue-600
            dark:text-blue-400
          "
        >
          <Receipt size={21} />
        </div>

        <div className="min-w-0">
          <h2
            className="
              text-lg font-semibold
              text-slate-800 dark:text-slate-100
            "
          >
            Histórico de vendas
          </h2>

          <p
            className="
              mt-1 text-sm text-slate-500
              dark:text-slate-400
            "
          >
            Consulte os registros e detalhes das vendas.
          </p>
        </div>
      </div>

      {/* Carregamento */}

      {carregando ? (
        <div
          role="status"
          className="
            flex min-h-64 flex-col items-center
            justify-center gap-3 p-4 sm:p-6
            text-center
          "
        >
          <LoaderCircle
            size={32}
            className="
              animate-spin text-blue-600
              dark:text-blue-400
            "
          />

          <p
            className="
              text-sm text-slate-500
              dark:text-slate-400
            "
          >
            Carregando vendas...
          </p>
        </div>

      /* Erro */

      ) : erro ? (
        <div
          role="alert"
          className="
            flex min-h-64 min-w-0 flex-col
            items-center justify-center
            gap-3 p-4 sm:p-6 text-center
          "
        >
          <AlertCircle
            size={36}
            className="
              shrink-0 text-red-500
              dark:text-red-400
            "
          />

          <h3
            className="
              font-semibold text-slate-800
              dark:text-slate-100
            "
          >
            Não foi possível carregar as vendas
          </h3>

          <p
            className="
              max-w-full text-sm text-slate-500
              dark:text-slate-400 wrap-anywhere
            "
          >
            {erro}
          </p>

          <button
            type="button"
            onClick={onRetry}
            disabled={bloqueado}
            className={`
              flex min-h-11 w-full items-center
              justify-center gap-2 rounded-lg
              sm:w-auto
              bg-blue-600 px-4 py-2
              text-sm font-medium text-white
              hover:bg-blue-700
              disabled:cursor-not-allowed
              disabled:opacity-50
              ${CLASSE_FOCO}
            `}
          >
            <RefreshCw size={16} className="shrink-0" />
            Tentar novamente
          </button>
        </div>

      /* Lista vazia */

      ) : vendas.length === 0 ? (
        <div
          className="
            flex min-h-64 flex-col items-center
            justify-center gap-3
            p-4 sm:p-6 text-center
          "
        >
          <div
            className="
              rounded-full bg-slate-100
              dark:bg-slate-700 p-4
            "
          >
            <Inbox
              size={32}
              className="
                text-slate-400 dark:text-slate-300
              "
            />
          </div>

          <h3
            className="
              font-semibold text-slate-800
              dark:text-slate-100
            "
          >
            Nenhuma venda encontrada
          </h3>

          <p
            className="
              text-sm text-slate-500
              dark:text-slate-400
            "
          >
            Não existem vendas para os filtros selecionados.
          </p>
        </div>
      ) : (
        <>
          {/* Cards — celular e tablet */}

          <div
            className="
              grid min-w-0 grid-cols-1 gap-3
              bg-slate-50/50 dark:bg-slate-900/20
              p-3 sm:grid-cols-2 sm:gap-4
              sm:p-4 lg:hidden
            "
          >
            {vendas.map((venda) => {
              const totalUnidades = venda.itens.reduce(
                (total, item) =>
                  total + item.quantidade,
                0,
              );

              const numeroVenda =
                formatarNumeroVenda(venda.id);

              return (
                <article
                  key={venda.id}
                  className="
                    flex min-w-0 flex-col gap-4
                    rounded-xl border border-slate-200
                    dark:border-slate-700
                    bg-white dark:bg-slate-800
                    p-3 sm:p-4 shadow-sm
                  "
                >
                  {/* Número e status */}

                  <div
                    className="
                      flex min-w-0 flex-wrap
                      items-start justify-between gap-2
                    "
                  >
                    <div className="min-w-0">
                      <p className={CLASSE_ROTULO_CARD}>
                        Venda
                      </p>

                      <h3
                        className="
                          mt-1 text-base font-bold
                          text-slate-800 dark:text-slate-100
                          wrap-anywhere
                        "
                      >
                        {numeroVenda}
                      </h3>
                    </div>

                    <VendaStatus venda={venda} />
                  </div>

                  {/* Informações gerais */}

                  <dl
                    className="
                      grid min-w-0 grid-cols-1 gap-3
                      min-[360px]:grid-cols-2
                    "
                  >
                    <div className="min-w-0 min-[360px]:col-span-2">
                      <dt className={CLASSE_ROTULO_CARD}>
                        Data e hora
                      </dt>

                      <dd className={CLASSE_VALOR_CARD}>
                        {formatarDataHoraVenda(
                          venda.dataHora,
                        )}
                      </dd>
                    </div>

                    <div className="min-w-0 min-[360px]:col-span-2">
                      <dt className={CLASSE_ROTULO_CARD}>
                        Atendente
                      </dt>

                      <dd className={CLASSE_VALOR_CARD}>
                        {venda.usuarioNome}
                      </dd>
                    </div>

                    <div className="min-w-0">
                      <dt className={CLASSE_ROTULO_CARD}>
                        Unidades
                      </dt>

                      <dd className={CLASSE_VALOR_CARD}>
                        {totalUnidades}
                      </dd>
                    </div>

                    <div className="min-w-0">
                      <dt className={CLASSE_ROTULO_CARD}>
                        Desconto
                      </dt>

                      <dd
                        className={`
                          mt-1 text-sm font-medium
                          wrap-anywhere tabular-nums
                          ${
                            venda.desconto > 0
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-slate-400 dark:text-slate-400'
                          }
                        `}
                      >
                        {formatarMoedaComprovante(
                          venda.desconto,
                        )}
                      </dd>
                    </div>
                  </dl>

                  {/* Valor total */}

                  <div
                    className="
                      flex min-w-0 flex-wrap
                      items-center justify-between gap-2
                      rounded-lg border border-slate-200
                      dark:border-slate-700
                      bg-slate-50 dark:bg-slate-900/50
                      p-3
                    "
                  >
                    <span
                      className="
                        text-sm font-medium
                        text-slate-600 dark:text-slate-300
                      "
                    >
                      Total da venda
                    </span>

                    <strong
                      className="
                        min-w-0 text-lg font-bold
                        text-slate-800 dark:text-slate-100
                        tabular-nums wrap-anywhere
                      "
                    >
                      {formatarMoedaComprovante(
                        venda.valorTotal,
                      )}
                    </strong>
                  </div>

                  {/* Ações */}

                  <div
                    className="
                      mt-auto border-t border-slate-100
                      dark:border-slate-700 pt-3
                    "
                  >
                    <VendaAcoes
                      venda={venda}
                      bloqueado={bloqueado}
                      mobile
                      onDetalhes={onDetalhes}
                      onReimprimir={onReimprimir}
                      onCancelar={onCancelar}
                    />
                  </div>
                </article>
              );
            })}
          </div>

          {/* Tabela — desktop */}

          <div
            role="region"
            aria-label="Tabela do histórico de vendas"
            tabIndex={0}
            className="
              hidden min-w-0 w-full
              overflow-x-auto lg:block
            "
          >
            <table className="w-full min-w-[1000px]">
              <thead
                className="
                  border-b border-slate-200
                  dark:border-slate-700
                  bg-slate-50 dark:bg-slate-900/50
                "
              >
                <tr>
                  <th scope="col" className={CLASSE_CABECALHO}>
                    Venda
                  </th>

                  <th scope="col" className={CLASSE_CABECALHO}>
                    Data e hora
                  </th>

                  <th scope="col" className={CLASSE_CABECALHO}>
                    Atendente
                  </th>

                  <th scope="col" className={CLASSE_CABECALHO}>
                    Unidades
                  </th>

                  <th scope="col" className={CLASSE_CABECALHO}>
                    Desconto
                  </th>

                  <th scope="col" className={CLASSE_CABECALHO}>
                    Total
                  </th>

                  <th scope="col" className={CLASSE_CABECALHO}>
                    Status
                  </th>

                  <th scope="col" className={CLASSE_CABECALHO}>
                    Ações
                  </th>
                </tr>
              </thead>

              <tbody
                className="
                  divide-y divide-slate-100
                  dark:divide-slate-700
                "
              >
                {vendas.map((venda) => {
                  const totalUnidades = venda.itens.reduce(
                    (total, item) =>
                      total + item.quantidade,
                    0,
                  );

                  const numeroVenda =
                    formatarNumeroVenda(venda.id);

                  return (
                    <tr
                      key={venda.id}
                      className="
                        transition-colors
                        hover:bg-slate-50
                        dark:hover:bg-slate-700/50
                      "
                    >
                      <td className={CLASSE_CELULA}>
                        <span
                          className="
                            font-semibold text-slate-800
                            dark:text-slate-100
                          "
                        >
                          {numeroVenda}
                        </span>
                      </td>

                      <td className={CLASSE_CELULA}>
                        <span className="whitespace-nowrap">
                          {formatarDataHoraVenda(
                            venda.dataHora,
                          )}
                        </span>
                      </td>

                      <td className={CLASSE_CELULA}>
                        <span className="wrap-anywhere">
                          {venda.usuarioNome}
                        </span>
                      </td>

                      <td className={CLASSE_CELULA}>
                        {totalUnidades}
                      </td>

                      <td className={CLASSE_CELULA}>
                        <span
                          className={
                            venda.desconto > 0
                              ? 'font-medium text-amber-600 dark:text-amber-400'
                              : 'text-slate-400 dark:text-slate-400'
                          }
                        >
                          {formatarMoedaComprovante(
                            venda.desconto,
                          )}
                        </span>
                      </td>

                      <td className={CLASSE_CELULA}>
                        <span
                          className="
                            whitespace-nowrap font-semibold
                            text-slate-800 dark:text-slate-100
                            tabular-nums
                          "
                        >
                          {formatarMoedaComprovante(
                            venda.valorTotal,
                          )}
                        </span>
                      </td>

                      <td className={CLASSE_CELULA}>
                        <VendaStatus venda={venda} />
                      </td>

                      <td className={CLASSE_CELULA}>
                        <VendaAcoes
                          venda={venda}
                          bloqueado={bloqueado}
                          onDetalhes={onDetalhes}
                          onReimprimir={onReimprimir}
                          onCancelar={onCancelar}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}