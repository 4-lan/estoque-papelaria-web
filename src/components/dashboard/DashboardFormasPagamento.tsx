import {
  CreditCard,
  Banknote,
  QrCode,
  Info,
  AlertTriangle,
} from 'lucide-react'

import type { LucideIcon } from 'lucide-react'

import type {
  ResumoVendasResponse,
} from '../../types/dashboard'

import type {
  FormaPagamento,
} from '../../types/venda'

import {
  formatarMoeda,
  formatarPercentual,
  obterNomeFormaPagamento,
} from '../../utils/dashboardUtils'

interface DashboardFormasPagamentoProps {
  resumo: ResumoVendasResponse
}

interface ConfiguracaoPagamento {
  forma: FormaPagamento
  icone: LucideIcon
  cor: string
  corIcone: string
  corFundo: string
}

const configuracoes: ConfiguracaoPagamento[] = [
  {
    forma: 'PIX',
    icone: QrCode,
    cor: '#0d9488',
    corIcone: 'text-teal-600 dark:text-teal-400',
    corFundo: 'bg-teal-50 dark:bg-teal-950/50',
  },
  {
    forma: 'DINHEIRO',
    icone: Banknote,
    cor: '#16a34a',
    corIcone: 'text-green-600 dark:text-green-400',
    corFundo: 'bg-green-50 dark:bg-green-950/50',
  },
  {
    forma: 'CARTAO_DEBITO',
    icone: CreditCard,
    cor: '#2563eb',
    corIcone: 'text-blue-600 dark:text-blue-400',
    corFundo: 'bg-blue-50 dark:bg-blue-950/50',
  },
  {
    forma: 'CARTAO_CREDITO',
    icone: CreditCard,
    cor: '#8b5cf6',
    corIcone: 'text-violet-600 dark:text-violet-400',
    corFundo: 'bg-violet-50 dark:bg-violet-950/50',
  },
]

const RAIO = 78
const CIRCUNFERENCIA = 2 * Math.PI * RAIO

function DashboardFormasPagamento({
  resumo,
}: DashboardFormasPagamentoProps) {
  const listaValida = Array.isArray(
    resumo.formasPagamento,
  )

  const pagamentos = listaValida
    ? resumo.formasPagamento
    : []

  const valoresValidos =
    listaValida &&
    pagamentos.every(
      (pagamento) =>
        pagamento !== null &&
        typeof pagamento === 'object' &&
        Number.isFinite(pagamento.valorTotal) &&
        pagamento.valorTotal >= 0 &&
        Number.isSafeInteger(
          Math.round(pagamento.valorTotal * 100),
        ) &&
        configuracoes.some(
          (configuracao) =>
            configuracao.forma ===
            pagamento.formaPagamento,
        ),
    )

  const pagamentosValidos = valoresValidos
    ? pagamentos
    : []

  const valores = configuracoes.map(
    (configuracao) => {
      const valorCentavos = pagamentosValidos
        .filter(
          (pagamento) =>
            pagamento.formaPagamento ===
            configuracao.forma,
        )
        .reduce(
          (total, pagamento) =>
            total +
            Math.round(
              pagamento.valorTotal * 100,
            ),
          0,
        )

      return {
        ...configuracao,
        nome: obterNomeFormaPagamento(
          configuracao.forma,
        ),
        valorCentavos,
        valor: valorCentavos / 100,
      }
    },
  )

  const totalCentavos = valores.reduce(
    (total, pagamento) =>
      total + pagamento.valorCentavos,
    0,
  )

  const total = totalCentavos / 100

  const faturamentoCentavos = Math.round(
    resumo.faturamentoLiquido * 100,
  )

  const faturamentoValido =
    Number.isFinite(resumo.faturamentoLiquido) &&
    resumo.faturamentoLiquido >= 0 &&
    Number.isSafeInteger(faturamentoCentavos)

  const possuiDivergencia =
    !valoresValidos ||
    !faturamentoValido ||
    !Number.isSafeInteger(totalCentavos) ||
    totalCentavos !== faturamentoCentavos

  const possuiPagamentos =
    !possuiDivergencia && totalCentavos > 0

  const pagamentosComPercentual = valores.map(
    (pagamento) => ({
      ...pagamento,
      percentual: possuiPagamentos
        ? (
            pagamento.valorCentavos /
            totalCentavos
          ) * 100
        : 0,
    }),
  )

  const segmentos = pagamentosComPercentual.map(
    (pagamento, indice) => {
      const percentualAnterior =
        pagamentosComPercentual
          .slice(0, indice)
          .reduce(
            (acumulado, anterior) =>
              acumulado + anterior.percentual,
            0,
          )

      return {
        ...pagamento,
        comprimento:
          (
            pagamento.percentual / 100
          ) * CIRCUNFERENCIA,
        deslocamento:
          -(
            percentualAnterior / 100
          ) * CIRCUNFERENCIA,
      }
    },
  )

  return (
    <section
      aria-labelledby="dashboard-pagamentos-titulo"
      className="min-w-0 w-full bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg shadow-sm p-4 sm:p-5 space-y-4 sm:space-y-6"
    >

      <div className="flex items-start justify-between gap-3">

        <div className="min-w-0">

          <h2
            id="dashboard-pagamentos-titulo"
            className="text-base sm:text-lg font-semibold text-slate-800 dark:text-slate-100"
          >
            Formas de pagamento
          </h2>

          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">
            Distribuição dos valores recebidos
            nas vendas.
          </p>

        </div>

        <div className="bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 rounded-lg p-2.5 shrink-0">
          <CreditCard size={22} />
        </div>

      </div>

      {possuiDivergencia && (
        <div
          role="alert"
          className="flex items-start gap-3 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-900 rounded-md p-3 text-sm text-amber-800 dark:text-amber-300"
        >

          <AlertTriangle
            size={20}
            className="shrink-0"
          />

          <div className="min-w-0">

            <p className="font-medium">
              Divergência nos pagamentos
            </p>

            <p className="mt-1">
              Os valores retornados não correspondem
              ao resumo financeiro esperado.
              Atualize o dashboard para conferir
              novamente.
            </p>

          </div>

        </div>
      )}

      {!possuiDivergencia && (
        <>
          <div className="relative mx-auto w-full max-w-[200px] sm:max-w-[220px] aspect-square">

            <svg
              viewBox="0 0 200 200"
              role="img"
              aria-label={
                possuiPagamentos
                  ? `Distribuição por forma de pagamento: ${
                      pagamentosComPercentual
                        .map(
                          (pagamento) =>
                            `${pagamento.nome}: ${formatarPercentual(
                              pagamento.percentual,
                            )}`,
                        )
                        .join(', ')
                    }`
                  : 'Nenhum valor recebido no período'
              }
              className="w-full h-full"
            >

              <circle
                cx="100"
                cy="100"
                r={RAIO}
                fill="none"
                className="stroke-gray-200 dark:stroke-slate-700"
                strokeWidth="26"
              />

              {possuiPagamentos &&
                segmentos
                  .filter(
                    (segmento) =>
                      segmento.valorCentavos > 0,
                  )
                  .map((segmento) => (
                    <circle
                      key={segmento.forma}
                      cx="100"
                      cy="100"
                      r={RAIO}
                      fill="none"
                      stroke={segmento.cor}
                      strokeWidth="26"
                      strokeDasharray={
                        `${segmento.comprimento} ${CIRCUNFERENCIA}`
                      }
                      strokeDashoffset={
                        segmento.deslocamento
                      }
                      transform="rotate(-90 100 100)"
                    />
                  ))}

            </svg>

            <div
              aria-hidden="true"
              className="absolute inset-0 flex flex-col items-center justify-center px-[24%] text-center pointer-events-none"
            >

              <span className="text-xs text-gray-500 dark:text-slate-400">
                Total recebido
              </span>

              <span className="text-sm sm:text-lg font-bold text-slate-800 dark:text-slate-100 mt-1 wrap-anywhere tabular-nums">
                {formatarMoeda(total)}
              </span>

            </div>

          </div>

          {!possuiPagamentos && (
            <div
              role="status"
              className="flex items-start gap-2 bg-gray-50 dark:bg-slate-900/50 border border-gray-200 dark:border-slate-700 rounded-md p-3 text-sm text-gray-500 dark:text-slate-400"
            >

              <Info
                size={18}
                className="shrink-0"
              />

              <span className="min-w-0">
                Nenhum valor recebido no período.
              </span>

            </div>
          )}

          <div className="space-y-4 sm:space-y-5">

            {pagamentosComPercentual.map(
              (pagamento) => {
                const Icone = pagamento.icone

                return (
                  <div
                    key={pagamento.forma}
                    className="min-w-0 space-y-2"
                  >

                    <div className="flex flex-wrap items-center gap-2 sm:gap-3">

                      <div
                        className={`p-2 sm:p-2.5 rounded-lg shrink-0 ${pagamento.corFundo} ${pagamento.corIcone}`}
                      >
                        <Icone size={20} />
                      </div>

                      <div className="flex-1 min-w-0">

                        <p className="text-sm font-medium text-slate-700 dark:text-slate-200 wrap-break-word">
                          {pagamento.nome}
                        </p>

                        <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">
                          {formatarPercentual(
                            pagamento.percentual,
                          )}{' '}
                          do total
                        </p>

                      </div>

                      <p className="w-full sm:w-auto min-w-0 text-sm font-semibold text-slate-800 dark:text-slate-100 text-right tabular-nums wrap-anywhere">
                        {formatarMoeda(
                          pagamento.valor,
                        )}
                      </p>

                    </div>

                    <div
                      aria-hidden="true"
                      className="h-2 w-full rounded-full bg-gray-100 dark:bg-slate-700 overflow-hidden"
                    >

                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          backgroundColor:
                            pagamento.cor,
                          width: `${
                            Math.min(
                              100,
                              Math.max(
                                0,
                                pagamento.percentual,
                              ),
                            )
                          }%`,
                        }}
                      />

                    </div>

                  </div>
                )
              },
            )}

          </div>

          <div className="border-t border-gray-200 dark:border-slate-700 pt-4 flex flex-wrap items-center justify-between gap-2">

            <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              Total dos pagamentos
            </span>

            <span className="min-w-0 text-lg sm:text-xl font-bold text-slate-800 dark:text-slate-100 tabular-nums wrap-anywhere">
              {formatarMoeda(total)}
            </span>

          </div>
        </>
      )}

      <div className="flex items-start gap-2 text-xs text-gray-500 dark:text-slate-400">

        <Info
          size={16}
          className="shrink-0 mt-0.5"
        />

        <p className="min-w-0">
          Os valores consideram as vendas concluídas,
          descontando o troco e excluindo vendas
          canceladas. Representam os pagamentos
          registrados no sistema, não o saldo
          bancário ou o valor disponível em caixa.
        </p>

      </div>

    </section>
  )
}

export default DashboardFormasPagamento