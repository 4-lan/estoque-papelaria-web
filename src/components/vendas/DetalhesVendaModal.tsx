import {
  X,
  Receipt,
  Package,
  CreditCard,
  Printer,
  AlertTriangle,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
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

import {
  obterRotuloFormaPagamento,
} from '../../utils/pagamentoUtils';

interface DetalhesVendaModalProps {
  vendaId: number;
  venda: VendaResponse | null;
  carregando: boolean;
  erro: string;
  onClose: () => void;
  onRetry: () => void;
  onReimprimir: (venda: VendaResponse) => void;
}

const CLASSE_FOCO = `
  transition-colors
  focus-visible:outline-2
  focus-visible:outline-offset-2
  focus-visible:outline-blue-500
`;

export default function DetalhesVendaModal({
  vendaId,
  venda,
  carregando,
  erro,
  onClose,
  onRetry,
  onReimprimir,
}: DetalhesVendaModalProps) {
  const cancelada = venda?.status === 'CANCELADA';

  const totalUnidades =
    venda?.itens.reduce(
      (total, item) => total + item.quantidade,
      0,
    ) ?? 0;

  const classeInformacao = `
    min-w-0 rounded-lg border border-slate-200
    dark:border-slate-700
    bg-slate-50 dark:bg-slate-900/50
    p-3
  `;

  const classeRotulo = `
    mb-1 text-xs font-medium
    text-slate-500 dark:text-slate-400
    wrap-anywhere
  `;

  const classeValor = `
    min-w-0 text-sm font-semibold
    text-slate-800 dark:text-slate-100
    wrap-anywhere
  `;

  const classeLinhaFinanceira = `
    flex min-w-0 flex-wrap items-center
    justify-between gap-2 sm:gap-3
  `;

  const classeRotuloFinanceiro = `
    text-slate-500 dark:text-slate-400
  `;

  const classeValorFinanceiro = `
    min-w-0 font-medium tabular-nums
    text-slate-800 dark:text-slate-100
    wrap-anywhere
  `;

  return (
    <div
      className="
        fixed inset-0 z-50 flex items-center
        justify-center bg-black/50
        dark:bg-black/70 p-2 sm:p-4
      "
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="detalhes-venda-titulo"
        aria-busy={carregando}
        className="
          flex min-w-0 w-full max-w-4xl
          max-h-[calc(100dvh-1rem)]
          sm:max-h-[90dvh]
          flex-col overflow-hidden rounded-xl
          bg-white dark:bg-slate-800
          shadow-2xl
        "
      >
        {/* Cabeçalho */}

        <header
          className="
            flex min-w-0 shrink-0 items-center
            justify-between gap-2 sm:gap-3
            border-b border-slate-200
            dark:border-slate-700
            p-3 sm:p-5
          "
        >
          <div className="flex min-w-0 items-center gap-3">
            <div
              className="
                shrink-0 rounded-lg bg-blue-50
                dark:bg-blue-950/50
                p-2.5 sm:p-3 text-blue-600
                dark:text-blue-400
              "
            >
              <Receipt size={24} />
            </div>

            <div className="min-w-0">
              <h2
                id="detalhes-venda-titulo"
                className="
                  text-lg sm:text-xl font-semibold
                  text-slate-800 dark:text-slate-100
                  wrap-anywhere
                "
              >
                Venda {formatarNumeroVenda(vendaId)}
              </h2>

              <p
                className="
                  mt-1 text-xs sm:text-sm
                  text-slate-500 dark:text-slate-400
                "
              >
                Detalhes da venda registrada
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar detalhes da venda"
            className={`
              flex h-11 w-11 shrink-0
              items-center justify-center rounded-lg
              text-slate-500 dark:text-slate-400
              hover:bg-slate-100
              dark:hover:bg-slate-700
              dark:hover:text-slate-100
              ${CLASSE_FOCO}
            `}
          >
            <X size={22} />
          </button>
        </header>

        {/* Conteúdo com rolagem interna */}

        <div
          className="
            min-h-0 min-w-0 flex-1
            overflow-y-auto overscroll-contain
            p-3 sm:p-5
          "
        >
          {carregando ? (
            <div
              role="status"
              className="
                flex min-h-48 sm:min-h-64
                flex-col items-center
                justify-center gap-3 text-center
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
                Carregando detalhes da venda...
              </p>
            </div>
          ) : erro || !venda ? (
            <div
              role="alert"
              className="
                flex min-h-48 sm:min-h-64
                min-w-0 flex-col items-center
                justify-center gap-3 text-center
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
                Não foi possível carregar a venda
              </h3>

              <p
                className="
                  max-w-full text-sm text-slate-500
                  dark:text-slate-400 wrap-anywhere
                "
              >
                {erro || 'Dados da venda indisponíveis.'}
              </p>

              <button
                type="button"
                onClick={onRetry}
                className={`
                  flex min-h-11 w-full sm:w-auto
                  items-center justify-center gap-2
                  rounded-lg bg-blue-600 px-4 py-2
                  text-sm font-medium text-white
                  hover:bg-blue-700
                  ${CLASSE_FOCO}
                `}
              >
                <RefreshCw size={16} className="shrink-0" />
                Tentar novamente
              </button>
            </div>
          ) : (
            <div className="min-w-0 space-y-4 sm:space-y-6">

              {/* Informações gerais */}

              <div
                className="
                  grid min-w-0 grid-cols-1 gap-3
                  min-[360px]:grid-cols-2
                  lg:grid-cols-4
                "
              >
                <div className={classeInformacao}>
                  <p className={classeRotulo}>
                    Atendente
                  </p>

                  <p className={classeValor}>
                    {venda.usuarioNome}
                  </p>
                </div>

                <div className={classeInformacao}>
                  <p className={classeRotulo}>
                    Data e hora
                  </p>

                  <p className={classeValor}>
                    {formatarDataHoraVenda(venda.dataHora)}
                  </p>
                </div>

                <div className={classeInformacao}>
                  <p className={classeRotulo}>
                    Total de unidades
                  </p>

                  <p className={classeValor}>
                    {totalUnidades}
                  </p>
                </div>

                <div className={classeInformacao}>
                  <p className={classeRotulo}>
                    Status
                  </p>

                  <span
                    className={`
                      inline-flex max-w-full rounded-full
                      px-2.5 py-1 text-xs font-semibold
                      ${
                        cancelada
                          ? 'bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-300'
                          : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                      }
                    `}
                  >
                    {obterRotuloStatusVenda(venda.status)}
                  </span>
                </div>
              </div>

              {/* Informações de cancelamento */}

              {cancelada && (
                <section
                  className="
                    min-w-0 rounded-xl border border-red-200
                    dark:border-red-900
                    bg-red-50 dark:bg-red-950/50
                    p-3 sm:p-4
                  "
                >
                  <div
                    className="
                      mb-3 flex min-w-0 items-center gap-2
                      text-red-700 dark:text-red-300
                    "
                  >
                    <AlertTriangle
                      size={20}
                      className="shrink-0"
                    />

                    <h3 className="font-semibold">
                      Venda cancelada
                    </h3>
                  </div>

                  <p
                    className="
                      mb-4 text-sm text-red-700
                      dark:text-red-300
                    "
                  >
                    Esta venda foi cancelada e não
                    compõe o faturamento das vendas
                    concluídas.
                  </p>

                  <div
                    className="
                      grid min-w-0 grid-cols-1
                      gap-3 sm:grid-cols-2 sm:gap-4
                    "
                  >
                    <div className="min-w-0">
                      <p
                        className="
                          text-xs font-medium
                          text-red-600 dark:text-red-400
                        "
                      >
                        Data do cancelamento
                      </p>

                      <p
                        className="
                          mt-1 text-sm font-medium
                          text-red-900 dark:text-red-200
                          wrap-anywhere
                        "
                      >
                        {venda.dataHoraCancelamento
                          ? formatarDataHoraVenda(
                              venda.dataHoraCancelamento,
                            )
                          : 'Não informada'}
                      </p>
                    </div>

                    <div className="min-w-0">
                      <p
                        className="
                          text-xs font-medium
                          text-red-600 dark:text-red-400
                        "
                      >
                        Responsável pelo cancelamento
                      </p>

                      <p
                        className="
                          mt-1 text-sm font-medium
                          text-red-900 dark:text-red-200
                          wrap-anywhere
                        "
                      >
                        {venda.canceladoPorId !== null
                          ? `Usuário #${venda.canceladoPorId}`
                          : 'Não informado'}
                      </p>
                    </div>

                    <div className="min-w-0 sm:col-span-2">
                      <p
                        className="
                          text-xs font-medium
                          text-red-600 dark:text-red-400
                        "
                      >
                        Motivo do cancelamento
                      </p>

                      <p
                        className="
                          mt-1 whitespace-pre-wrap
                          wrap-anywhere text-sm
                          text-red-900 dark:text-red-200
                        "
                      >
                        {venda.motivoCancelamento ||
                          'Não informado'}
                      </p>
                    </div>
                  </div>
                </section>
              )}

              {/* Produtos vendidos */}

              <section className="min-w-0">
                <div className="mb-3 flex min-w-0 items-center gap-2">
                  <Package
                    size={20}
                    className="
                      shrink-0 text-slate-500
                      dark:text-slate-400
                    "
                  />

                  <h3
                    className="
                      font-semibold text-slate-800
                      dark:text-slate-100
                    "
                  >
                    Produtos vendidos
                  </h3>
                </div>

                {/* Cards dos produtos — celular */}

                <div className="min-w-0 space-y-3 md:hidden">
                  {venda.itens.map((item) => (
                    <article
                      key={item.id}
                      className="
                        min-w-0 space-y-3 rounded-lg
                        border border-slate-200
                        dark:border-slate-700
                        bg-slate-50 dark:bg-slate-900/50
                        p-3
                      "
                    >
                      <div className="min-w-0">
                        <p
                          className="
                            text-sm font-semibold
                            text-slate-800 dark:text-slate-100
                            wrap-anywhere
                          "
                        >
                          {item.produtoNome}
                        </p>

                        <p
                          className="
                            mt-1 text-xs text-slate-400
                            dark:text-slate-400
                          "
                        >
                          Produto #{item.produtoId}
                        </p>
                      </div>

                      <dl
                        className="
                          grid min-w-0 grid-cols-1
                          min-[360px]:grid-cols-2 gap-3
                        "
                      >
                        <div className="min-w-0">
                          <dt className={classeRotulo}>
                            Quantidade
                          </dt>

                          <dd className={classeValor}>
                            {item.quantidade}
                          </dd>
                        </div>

                        <div className="min-w-0">
                          <dt className={classeRotulo}>
                            Valor unitário
                          </dt>

                          <dd className={classeValor}>
                            {formatarMoedaComprovante(
                              item.precoUnitario,
                            )}
                          </dd>
                        </div>

                        <div
                          className="
                            min-w-0 min-[360px]:col-span-2
                            flex flex-wrap items-center
                            justify-between gap-2
                            border-t border-slate-200
                            dark:border-slate-700 pt-3
                          "
                        >
                          <dt className={classeRotulo}>
                            Subtotal
                          </dt>

                          <dd
                            className="
                              min-w-0 font-semibold
                              text-slate-800 dark:text-slate-100
                              tabular-nums wrap-anywhere
                            "
                          >
                            {formatarMoedaComprovante(
                              item.subtotal,
                            )}
                          </dd>
                        </div>
                      </dl>
                    </article>
                  ))}
                </div>

                {/* Tabela dos produtos — telas maiores */}

                <div
                  role="region"
                  aria-label="Tabela de produtos vendidos"
                  tabIndex={0}
                  className="
                    hidden min-w-0 w-full
                    overflow-x-auto rounded-lg
                    border border-slate-200
                    dark:border-slate-700
                    md:block
                  "
                >
                  <table className="w-full min-w-[550px]">
                    <thead
                      className="
                        bg-slate-50 dark:bg-slate-900/50
                      "
                    >
                      <tr
                        className="
                          text-xs font-semibold uppercase
                          text-slate-500 dark:text-slate-400
                        "
                      >
                        <th
                          scope="col"
                          className="px-4 py-3 text-left"
                        >
                          Produto
                        </th>

                        <th
                          scope="col"
                          className="px-4 py-3 text-center"
                        >
                          Qtd.
                        </th>

                        <th
                          scope="col"
                          className="px-4 py-3 text-right"
                        >
                          Valor unitário
                        </th>

                        <th
                          scope="col"
                          className="px-4 py-3 text-right"
                        >
                          Subtotal
                        </th>
                      </tr>
                    </thead>

                    <tbody
                      className="
                        divide-y divide-slate-100
                        dark:divide-slate-700
                      "
                    >
                      {venda.itens.map((item) => (
                        <tr
                          key={item.id}
                          className="
                            text-sm text-slate-700
                            dark:text-slate-200
                          "
                        >
                          <td className="px-4 py-3">
                            <p className="font-medium wrap-anywhere">
                              {item.produtoNome}
                            </p>

                            <p
                              className="
                                mt-1 text-xs text-slate-400
                                dark:text-slate-400
                              "
                            >
                              Produto #{item.produtoId}
                            </p>
                          </td>

                          <td className="px-4 py-3 text-center">
                            {item.quantidade}
                          </td>

                          <td
                            className="
                              whitespace-nowrap px-4 py-3
                              text-right tabular-nums
                            "
                          >
                            {formatarMoedaComprovante(
                              item.precoUnitario,
                            )}
                          </td>

                          <td
                            className="
                              whitespace-nowrap px-4 py-3
                              text-right font-semibold
                              tabular-nums
                            "
                          >
                            {formatarMoedaComprovante(
                              item.subtotal,
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* Pagamentos */}

              <section className="min-w-0">
                <div className="mb-3 flex min-w-0 items-center gap-2">
                  <CreditCard
                    size={20}
                    className="
                      shrink-0 text-slate-500
                      dark:text-slate-400
                    "
                  />

                  <h3
                    className="
                      font-semibold text-slate-800
                      dark:text-slate-100
                    "
                  >
                    Pagamentos registrados
                  </h3>
                </div>

                <div
                  className="
                    min-w-0 divide-y divide-slate-100
                    dark:divide-slate-700
                    rounded-lg border border-slate-200
                    dark:border-slate-700
                  "
                >
                  {venda.pagamentos.map((pagamento) => (
                    <div
                      key={pagamento.id}
                      className="
                        flex min-w-0 flex-wrap items-center
                        justify-between gap-2 sm:gap-3
                        px-3 py-3 sm:px-4
                      "
                    >
                      <span
                        className="
                          min-w-0 text-sm text-slate-600
                          dark:text-slate-300 wrap-anywhere
                        "
                      >
                        {obterRotuloFormaPagamento(
                          pagamento.formaPagamento,
                        )}
                      </span>

                      <span
                        className="
                          min-w-0 text-sm font-semibold
                          text-slate-800 dark:text-slate-100
                          tabular-nums wrap-anywhere
                        "
                      >
                        {formatarMoedaComprovante(
                          pagamento.valor,
                        )}
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              {/* Resumo financeiro */}

              <section
                className="
                  min-w-0 rounded-xl border border-slate-200
                  dark:border-slate-700
                  bg-slate-50 dark:bg-slate-900/50
                  p-3 sm:p-5
                "
              >
                <h3
                  className="
                    mb-4 font-semibold text-slate-800
                    dark:text-slate-100
                  "
                >
                  Resumo financeiro
                </h3>

                <div className="min-w-0 space-y-3 text-sm">
                  <div className={classeLinhaFinanceira}>
                    <span className={classeRotuloFinanceiro}>
                      Subtotal
                    </span>

                    <span className={classeValorFinanceiro}>
                      {formatarMoedaComprovante(
                        venda.valorSubtotal,
                      )}
                    </span>
                  </div>

                  <div className={classeLinhaFinanceira}>
                    <span className={classeRotuloFinanceiro}>
                      Desconto
                    </span>

                    <span
                      className="
                        min-w-0 font-medium text-amber-600
                        dark:text-amber-400
                        tabular-nums wrap-anywhere
                      "
                    >
                      {formatarMoedaComprovante(
                        venda.desconto,
                      )}
                    </span>
                  </div>

                  <div className={classeLinhaFinanceira}>
                    <span className={classeRotuloFinanceiro}>
                      Valor recebido
                    </span>

                    <span className={classeValorFinanceiro}>
                      {formatarMoedaComprovante(
                        venda.valorRecebido,
                      )}
                    </span>
                  </div>

                  <div className={classeLinhaFinanceira}>
                    <span className={classeRotuloFinanceiro}>
                      Troco
                    </span>

                    <span className={classeValorFinanceiro}>
                      {formatarMoedaComprovante(venda.troco)}
                    </span>
                  </div>
                </div>

                <div
                  className="
                    mt-4 flex min-w-0 flex-wrap
                    items-center justify-between gap-3
                    border-t border-slate-200
                    dark:border-slate-700 pt-4
                  "
                >
                  <span
                    className="
                      min-w-0 font-semibold text-slate-800
                      dark:text-slate-100 wrap-anywhere
                    "
                  >
                    {cancelada
                      ? 'Valor original da venda'
                      : 'Valor total da venda'}
                  </span>

                  <span
                    className={`
                      min-w-0 text-xl sm:text-2xl
                      font-bold tabular-nums wrap-anywhere
                      ${
                        cancelada
                          ? 'text-red-700 dark:text-red-400'
                          : 'text-emerald-700 dark:text-emerald-400'
                      }
                    `}
                  >
                    {formatarMoedaComprovante(
                      venda.valorTotal,
                    )}
                  </span>
                </div>

                {cancelada && (
                  <p
                    className="
                      mt-3 text-xs text-slate-500
                      dark:text-slate-400
                    "
                  >
                    Os valores originais foram preservados
                    para consulta e auditoria. O cancelamento
                    não comprova a devolução financeira
                    ao cliente.
                  </p>
                )}
              </section>
            </div>
          )}
        </div>

        {/* Rodapé fixo dentro do modal */}

        <footer
          className="
            flex min-w-0 shrink-0 flex-col-reverse
            gap-2 sm:flex-row sm:flex-wrap
            sm:justify-end sm:gap-3
            border-t border-slate-200
            dark:border-slate-700
            bg-white dark:bg-slate-900/50
            p-3 sm:p-4
          "
        >
          <button
            type="button"
            disabled={carregando || Boolean(erro) || !venda}
            onClick={() => {
              if (venda && !carregando && !erro) {
                onReimprimir(venda);
              }
            }}
            className={`
              flex min-h-11 min-w-0 w-full sm:w-auto
              items-center justify-center gap-2
              rounded-lg border border-slate-300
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
            <Printer size={17} className="shrink-0" />

            <span className="min-w-0 wrap-anywhere">
              Reimprimir comprovante
            </span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className={`
              min-h-11 w-full sm:w-auto
              rounded-lg bg-slate-800
              dark:bg-slate-700
              px-5 py-2.5 text-sm font-medium
              text-white hover:bg-slate-900
              dark:hover:bg-slate-600
              ${CLASSE_FOCO}
            `}
          >
            Fechar
          </button>
        </footer>
      </section>
    </div>
  );
}