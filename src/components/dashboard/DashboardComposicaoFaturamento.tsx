import {
  ChartNoAxesCombined,
  Info,
  AlertTriangle,
} from 'lucide-react'

import type {
  ResumoVendasResponse,
} from '../../types/dashboard'

import {
  formatarMoeda,
  formatarPercentual,
} from '../../utils/dashboardUtils'

interface DashboardComposicaoFaturamentoProps {
  resumo: ResumoVendasResponse
}

function DashboardComposicaoFaturamento({
  resumo,
}: DashboardComposicaoFaturamentoProps) {
  const {
    faturamentoBruto,
    totalDescontos,
    faturamentoLiquido,
    custoMercadoriasVendidas,
    lucroBruto,
    margemBruta,
  } = resumo

  const possuiFaturamento =
    faturamentoLiquido > 0

  const possuiPrejuizo = lucroBruto < 0

  const percentualDescontos =
    faturamentoBruto > 0
      ? (totalDescontos / faturamentoBruto) * 100
      : 0

  const percentualCusto =
    possuiFaturamento
      ? (
          custoMercadoriasVendidas /
          faturamentoLiquido
        ) * 100
      : null

  const podeExibirDistribuicao =
    possuiFaturamento &&
    !possuiPrejuizo &&
    custoMercadoriasVendidas >= 0 &&
    custoMercadoriasVendidas <= faturamentoLiquido

  const larguraCusto = Math.min(
    100,
    Math.max(0, percentualCusto ?? 0),
  )

  const larguraLucro = 100 - larguraCusto

  return (
    <section
      aria-labelledby="dashboard-composicao-titulo"
      className="min-w-0 w-full bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg shadow-sm p-4 sm:p-5 space-y-4 sm:space-y-6"
    >

      <div className="flex items-start justify-between gap-3">

        <div className="min-w-0">

          <h2
            id="dashboard-composicao-titulo"
            className="text-base sm:text-lg font-semibold text-slate-800 dark:text-slate-100"
          >
            Composição do faturamento
          </h2>

          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">
            Entenda a distribuição dos resultados
            financeiros.
          </p>

        </div>

        <div className="bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 rounded-lg p-2.5 shrink-0">
          <ChartNoAxesCombined size={22} />
        </div>

      </div>

      <div className="space-y-4">

        <div className="flex flex-wrap items-center justify-between gap-2">

          <span className="text-sm text-gray-500 dark:text-slate-400">
            Faturamento bruto
          </span>

          <span className="min-w-0 font-semibold text-slate-800 dark:text-slate-100 tabular-nums wrap-anywhere">
            {formatarMoeda(faturamentoBruto)}
          </span>

        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">

          <span className="text-sm text-gray-500 dark:text-slate-400">
            Descontos concedidos
          </span>

          <span
            className={`min-w-0 font-semibold tabular-nums wrap-anywhere ${
              totalDescontos > 0
                ? 'text-red-600 dark:text-red-400'
                : 'text-slate-800 dark:text-slate-100'
            }`}
          >
            {totalDescontos > 0 ? '− ' : ''}

            {formatarMoeda(totalDescontos)}
          </span>

        </div>

        <div className="border-t border-gray-200 dark:border-slate-700 pt-4 flex flex-wrap items-center justify-between gap-2">

          <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            Faturamento líquido
          </span>

          <span className="min-w-0 text-lg sm:text-xl font-bold text-slate-800 dark:text-slate-100 tabular-nums wrap-anywhere">
            {formatarMoeda(faturamentoLiquido)}
          </span>

        </div>

      </div>

      <div className="border-t border-gray-200 dark:border-slate-700 pt-4 sm:pt-5 space-y-4">

        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">
          Distribuição do faturamento líquido
        </h3>

        {podeExibirDistribuicao && (
          <div
            role="img"
            aria-label={`Distribuição do faturamento: custo das mercadorias ${formatarPercentual(
              percentualCusto ?? 0,
            )}, margem bruta ${formatarPercentual(
              margemBruta,
            )}`}
            className="flex h-8 w-full rounded-md overflow-hidden bg-gray-100 dark:bg-slate-700"
          >

            {larguraCusto > 0 && (
              <div
                className="bg-slate-600 dark:bg-slate-500 flex items-center justify-center overflow-hidden transition-all duration-300"
                style={{
                  width: `${larguraCusto}%`,
                }}
              >
                {larguraCusto >= 15 && (
                  <span className="hidden sm:inline text-xs font-medium text-white whitespace-nowrap">
                    {formatarPercentual(
                      percentualCusto ?? 0,
                    )}
                  </span>
                )}

              </div>
            )}

            {larguraLucro > 0 && (
              <div
                className="bg-green-700 dark:bg-green-700 flex items-center justify-center overflow-hidden transition-all duration-300"
                style={{
                  width: `${larguraLucro}%`,
                }}
              >
                {larguraLucro >= 15 && (
                  <span className="hidden sm:inline text-xs font-medium text-white whitespace-nowrap">
                    {formatarPercentual(margemBruta)}
                  </span>
                )}

              </div>
            )}

          </div>
        )}

        {possuiPrejuizo && (
          <div
            role="status"
            className="flex items-start gap-3 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 rounded-md p-3 text-sm text-red-700 dark:text-red-300"
          >

            <AlertTriangle
              size={20}
              className="shrink-0"
            />

            <div className="min-w-0">

              <p className="font-medium">
                Resultado bruto negativo
              </p>

              <p className="mt-1">
                O custo das mercadorias superou
                o faturamento líquido do período.
              </p>

            </div>

          </div>
        )}

        {!possuiFaturamento && !possuiPrejuizo && (
          <div
            role="status"
            className="flex items-start gap-2 bg-gray-50 dark:bg-slate-900/50 border border-gray-200 dark:border-slate-700 rounded-md p-3 text-sm text-gray-500 dark:text-slate-400"
          >

            <Info
              size={18}
              className="shrink-0"
            />

            <span className="min-w-0">
              Não há faturamento líquido positivo
              para apresentar a distribuição.
            </span>

          </div>
        )}

        {possuiFaturamento &&
          !possuiPrejuizo &&
          !podeExibirDistribuicao && (
            <div
              role="status"
              className="flex items-start gap-2 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-900 rounded-md p-3 text-sm text-amber-800 dark:text-amber-300"
            >

              <AlertTriangle
                size={18}
                className="shrink-0"
              />

              <span className="min-w-0">
                Não foi possível representar
                a distribuição dos valores.
              </span>

            </div>
          )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

          <div className="min-w-0 space-y-2">

            <div className="flex items-center gap-2">

              <span className="w-3 h-3 rounded-sm bg-slate-600 dark:bg-slate-500 shrink-0" />

              <span className="text-sm text-gray-500 dark:text-slate-400">
                Custo das mercadorias
              </span>

            </div>

            <p className="text-lg sm:text-xl font-bold text-slate-800 dark:text-slate-100 wrap-anywhere tabular-nums">
              {formatarMoeda(
                custoMercadoriasVendidas,
              )}
            </p>

            <p className="text-xs text-gray-500 dark:text-slate-400">
              {percentualCusto !== null
                ? `${formatarPercentual(
                    percentualCusto,
                  )} do faturamento líquido`
                : 'Percentual não aplicável'}
            </p>

          </div>

          <div className="min-w-0 space-y-2">

            <div className="flex items-center gap-2">

              <span
                className={`w-3 h-3 rounded-sm shrink-0 ${
                  possuiPrejuizo
                    ? 'bg-red-600 dark:bg-red-400'
                    : 'bg-green-700'
                }`}
              />

              <span className="text-sm text-gray-500 dark:text-slate-400">
                {possuiPrejuizo
                  ? 'Prejuízo bruto'
                  : 'Lucro bruto'}
              </span>

            </div>

            <p
              className={`text-lg sm:text-xl font-bold wrap-anywhere tabular-nums ${
                possuiPrejuizo
                  ? 'text-red-700 dark:text-red-400'
                  : lucroBruto > 0
                    ? 'text-green-700 dark:text-green-400'
                    : 'text-slate-800 dark:text-slate-100'
              }`}
            >
              {formatarMoeda(lucroBruto)}
            </p>

            <p className="text-xs text-gray-500 dark:text-slate-400">
              {possuiFaturamento
                ? `${formatarPercentual(
                    margemBruta,
                  )} do faturamento líquido`
                : 'Percentual não aplicável'}
            </p>

          </div>

        </div>

      </div>

      <div className="border-t border-gray-200 dark:border-slate-700 pt-4 space-y-3">

        <div className="flex flex-wrap items-center justify-between gap-2">

          <span className="text-sm text-gray-500 dark:text-slate-400">
            Percentual de descontos concedidos
          </span>

          <span className="min-w-0 text-sm font-semibold text-slate-700 dark:text-slate-200 tabular-nums wrap-anywhere">
            {faturamentoBruto > 0
              ? formatarPercentual(
                  percentualDescontos,
                )
              : '—'}
          </span>

        </div>

        <div className="flex items-start gap-2 text-xs text-gray-500 dark:text-slate-400">

          <Info
            size={16}
            className="shrink-0 mt-0.5"
          />

          <p className="min-w-0">
            Os valores consideram as vendas
            concluídas no período. Vendas
            canceladas não compõem o faturamento.
          </p>

        </div>

      </div>

    </section>
  )
}

export default DashboardComposicaoFaturamento