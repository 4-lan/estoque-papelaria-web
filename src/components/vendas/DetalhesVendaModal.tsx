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
    rounded-lg border border-slate-200
    dark:border-slate-700
    bg-slate-50 dark:bg-slate-900/50
    p-3
  `;

  const classeRotulo = `
    mb-1 text-xs font-medium
    text-slate-500 dark:text-slate-400
  `;

  const classeValor = `
    text-sm font-semibold
    text-slate-800 dark:text-slate-100
  `;

  return (
    <div
      className="
        fixed inset-0 z-50 flex items-center
        justify-center bg-black/50
        dark:bg-black/70 p-4
      "
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="detalhes-venda-titulo"
        className="
          flex max-h-[90vh] w-full max-w-4xl
          flex-col overflow-hidden rounded-xl
          bg-white dark:bg-slate-800
          shadow-2xl
        "
      >
        {/* Cabeçalho */}
        <header
          className="
            flex shrink-0 items-center
            justify-between gap-3
            border-b border-slate-200
            dark:border-slate-700
            p-5
          "
        >
          <div className="flex items-center gap-3">
            <div
              className="
                rounded-lg bg-blue-50
                dark:bg-blue-950/50
                p-3 text-blue-600
                dark:text-blue-400
              "
            >
              <Receipt size={24} />
            </div>

            <div>
              <h2
                id="detalhes-venda-titulo"
                className="
                  text-xl font-semibold
                  text-slate-800 dark:text-slate-100
                "
              >
                Venda {formatarNumeroVenda(vendaId)}
              </h2>

              <p
                className="
                  mt-1 text-sm text-slate-500
                  dark:text-slate-400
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
              rounded-lg p-2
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

        {/* Conteúdo */}
        <div className="min-h-0 flex-1 overflow-y-auto p-5">
          {carregando ? (
            <div
              role="status"
              className="
                flex min-h-64 flex-col items-center
                justify-center gap-3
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
                flex min-h-64 flex-col items-center
                justify-center gap-3 text-center
              "
            >
              <AlertCircle
                size={36}
                className="
                  text-red-500 dark:text-red-400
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
                  text-sm text-slate-500
                  dark:text-slate-400
                "
              >
                {erro || 'Dados da venda indisponíveis.'}
              </p>

              <button
                type="button"
                onClick={onRetry}
                className={`
                  flex items-center gap-2 rounded-lg
                  bg-blue-600 px-4 py-2
                  text-sm font-medium text-white
                  hover:bg-blue-700
                  ${CLASSE_FOCO}
                `}
              >
                <RefreshCw size={16} />
                Tentar novamente
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Informações gerais */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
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
                      inline-flex rounded-full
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
                    rounded-xl border border-red-200
                    dark:border-red-900
                    bg-red-50 dark:bg-red-950/50
                    p-4
                  "
                >
                  <div
                    className="
                      mb-3 flex items-center gap-2
                      text-red-700 dark:text-red-300
                    "
                  >
                    <AlertTriangle size={20} />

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

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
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
                        "
                      >
                        {venda.dataHoraCancelamento
                          ? formatarDataHoraVenda(
                              venda.dataHoraCancelamento,
                            )
                          : 'Não informada'}
                      </p>
                    </div>

                    <div>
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
                        "
                      >
                        {venda.canceladoPorId !== null
                          ? `Usuário #${venda.canceladoPorId}`
                          : 'Não informado'}
                      </p>
                    </div>

                    <div className="sm:col-span-2">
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
                          break-words text-sm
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
              <section>
                <div className="mb-3 flex items-center gap-2">
                  <Package
                    size={20}
                    className="
                      text-slate-500 dark:text-slate-400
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

                <div
                  className="
                    overflow-x-auto rounded-lg
                    border border-slate-200
                    dark:border-slate-700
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
                            <p className="font-medium">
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

                          <td className="whitespace-nowrap px-4 py-3 text-right">
                            {formatarMoedaComprovante(
                              item.precoUnitario,
                            )}
                          </td>

                          <td className="whitespace-nowrap px-4 py-3 text-right font-medium">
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
              <section>
                <div className="mb-3 flex items-center gap-2">
                  <CreditCard
                    size={20}
                    className="
                      text-slate-500 dark:text-slate-400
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
                    divide-y divide-slate-100
                    dark:divide-slate-700
                    rounded-lg border border-slate-200
                    dark:border-slate-700
                  "
                >
                  {venda.pagamentos.map((pagamento) => (
                    <div
                      key={pagamento.id}
                      className="flex items-center justify-between gap-3 px-4 py-3"
                    >
                      <span
                        className="
                          text-sm text-slate-600
                          dark:text-slate-300
                        "
                      >
                        {obterRotuloFormaPagamento(
                          pagamento.formaPagamento,
                        )}
                      </span>

                      <span
                        className="
                          text-sm font-semibold
                          text-slate-800 dark:text-slate-100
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
                  rounded-xl border border-slate-200
                  dark:border-slate-700
                  bg-slate-50 dark:bg-slate-900/50
                  p-5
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

                <div className="space-y-3 text-sm">
                  <div className="flex justify-between gap-3">
                    <span
                      className="
                        text-slate-500 dark:text-slate-400
                      "
                    >
                      Subtotal
                    </span>

                    <span
                      className="
                        font-medium text-slate-800
                        dark:text-slate-100
                      "
                    >
                      {formatarMoedaComprovante(
                        venda.valorSubtotal,
                      )}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span
                      className="
                        text-slate-500 dark:text-slate-400
                      "
                    >
                      Desconto
                    </span>

                    <span
                      className="
                        font-medium text-amber-600
                        dark:text-amber-400
                      "
                    >
                      {formatarMoedaComprovante(
                        venda.desconto,
                      )}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span
                      className="
                        text-slate-500 dark:text-slate-400
                      "
                    >
                      Valor recebido
                    </span>

                    <span
                      className="
                        font-medium text-slate-800
                        dark:text-slate-100
                      "
                    >
                      {formatarMoedaComprovante(
                        venda.valorRecebido,
                      )}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span
                      className="
                        text-slate-500 dark:text-slate-400
                      "
                    >
                      Troco
                    </span>

                    <span
                      className="
                        font-medium text-slate-800
                        dark:text-slate-100
                      "
                    >
                      {formatarMoedaComprovante(venda.troco)}
                    </span>
                  </div>
                </div>

                <div
                  className="
                    mt-4 flex flex-wrap items-center
                    justify-between gap-3
                    border-t border-slate-200
                    dark:border-slate-700
                    pt-4
                  "
                >
                  <span
                    className="
                      font-semibold text-slate-800
                      dark:text-slate-100
                    "
                  >
                    {cancelada
                      ? 'Valor original da venda'
                      : 'Valor total da venda'}
                  </span>

                  <span
                    className={`text-2xl font-bold ${
                      cancelada
                        ? 'text-red-700 dark:text-red-400'
                        : 'text-emerald-700 dark:text-emerald-400'
                    }`}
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

        {/* Rodapé */}
        <footer
          className="
            flex shrink-0 flex-wrap justify-end gap-3
            border-t border-slate-200
            dark:border-slate-700
            bg-white dark:bg-slate-900/50
            p-4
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
              flex items-center gap-2 rounded-lg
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
            <Printer size={17} />
            Reimprimir comprovante
          </button>

          <button
            type="button"
            onClick={onClose}
            className={`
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