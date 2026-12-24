import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Package,
  Percent,
  ShoppingCart,
  Receipt,
  Boxes,
  CircleX,
  Info,
} from 'lucide-react'

import type { LucideIcon } from 'lucide-react'

import type {
  ResumoVendasResponse,
} from '../../types/dashboard'

import {
  formatarMoeda,
  formatarNumero,
  formatarPercentual,
  formatarPeriodoDashboard,
} from '../../utils/dashboardUtils'

interface DashboardIndicadoresFinanceirosProps {
  resumo: ResumoVendasResponse
}

interface IndicadorFinanceiro {
  titulo: string
  valor: string
  descricao: string
  icone: LucideIcon
  corIcone: string
  corValor?: string
}

function DashboardIndicadoresFinanceiros({
  resumo,
}: DashboardIndicadoresFinanceirosProps) {
  const lucroNegativo = resumo.lucroBruto < 0
  const margemNegativa = resumo.margemBruta < 0

  const indicadores: IndicadorFinanceiro[] = [
    {
      titulo: 'Faturamento líquido',
      valor: formatarMoeda(
        resumo.faturamentoLiquido,
      ),
      descricao: 'Após os descontos concedidos',
      icone: Wallet,
      corIcone: 'text-blue-600 dark:text-blue-400',
    },
    {
      titulo: 'Lucro bruto',
      valor: formatarMoeda(resumo.lucroBruto),
      descricao: 'Faturamento líquido menos CMV',
      icone: lucroNegativo
        ? TrendingDown
        : TrendingUp,
      corIcone: lucroNegativo
        ? 'text-red-600 dark:text-red-400'
        : 'text-green-600 dark:text-green-400',
      corValor: lucroNegativo
        ? 'text-red-700 dark:text-red-400'
        : resumo.lucroBruto > 0
          ? 'text-green-700 dark:text-green-400'
          : 'text-slate-800 dark:text-slate-100',
    },
    {
      titulo: 'Custo das mercadorias',
      valor: formatarMoeda(
        resumo.custoMercadoriasVendidas,
      ),
      descricao: 'Custo dos produtos vendidos',
      icone: Package,
      corIcone: 'text-slate-600 dark:text-slate-300',
    },
    {
      titulo: 'Margem bruta',
      valor: formatarPercentual(
        resumo.margemBruta,
      ),
      descricao: 'Percentual de lucro bruto',
      icone: Percent,
      corIcone: margemNegativa
        ? 'text-red-600 dark:text-red-400'
        : 'text-green-600 dark:text-green-400',
      corValor: margemNegativa
        ? 'text-red-700 dark:text-red-400'
        : resumo.margemBruta > 0
          ? 'text-green-700 dark:text-green-400'
          : 'text-slate-800 dark:text-slate-100',
    },
    {
      titulo: 'Vendas concluídas',
      valor: formatarNumero(
        resumo.totalVendasConcluidas,
      ),
      descricao: 'Vendas válidas no período',
      icone: ShoppingCart,
      corIcone: 'text-blue-600 dark:text-blue-400',
    },
    {
      titulo: 'Ticket médio',
      valor: formatarMoeda(resumo.ticketMedio),
      descricao: 'Valor médio por venda concluída',
      icone: Receipt,
      corIcone: 'text-blue-600 dark:text-blue-400',
    },
    {
      titulo: 'Unidades vendidas',
      valor: formatarNumero(
        resumo.totalProdutosVendidos,
      ),
      descricao: 'Quantidade de produtos vendidos',
      icone: Boxes,
      corIcone: 'text-slate-600 dark:text-slate-300',
    },
    {
      titulo: 'Vendas canceladas',
      valor: formatarNumero(
        resumo.totalVendasCanceladas,
      ),
      descricao: `Valor original: ${formatarMoeda(
        resumo.valorVendasCanceladas,
      )}`,
      icone: CircleX,
      corIcone:
        resumo.totalVendasCanceladas > 0
          ? 'text-red-600 dark:text-red-400'
          : 'text-slate-400 dark:text-slate-400',
    },
  ]

  return (
    <section
      aria-labelledby="dashboard-financeiro-titulo"
      className="min-w-0 w-full space-y-3 sm:space-y-4"
    >

      <div>

        <h2
          id="dashboard-financeiro-titulo"
          className="text-base sm:text-lg font-semibold text-slate-800 dark:text-slate-100"
        >
          Desempenho financeiro
        </h2>

        <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">
          Resultados de{' '}
          {formatarPeriodoDashboard(resumo)}
        </p>

      </div>

      {resumo.totalVendasConcluidas === 0 && (
        <div
          role="status"
          className="flex items-start gap-3 bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-900 rounded-lg p-3 sm:p-4 text-sm text-blue-800 dark:text-blue-300"
        >

          <Info
            size={20}
            className="shrink-0"
          />

          <div className="min-w-0">

            <p className="font-medium">
              Nenhuma venda concluída no período.
            </p>

            <p className="mt-1">
              Selecione outro período para consultar
              os resultados financeiros.
            </p>

          </div>

        </div>
      )}

      <div className="grid grid-cols-1 min-[360px]:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-3 sm:gap-4">

        {indicadores.map((indicador) => {
          const Icone = indicador.icone

          return (
            <div
              key={indicador.titulo}
              className="min-w-0 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg p-3 sm:p-5 shadow-sm flex flex-col"
            >

              <div className="flex flex-col-reverse items-start gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">

                <p className="min-w-0 text-xs sm:text-sm font-medium text-gray-500 dark:text-slate-300 wrap-break-word">
                  {indicador.titulo}
                </p>

                <Icone
                  size={22}
                  className={`shrink-0 ${indicador.corIcone}`}
                />

              </div>

              <p
                className={`text-lg sm:text-2xl font-bold mt-3 sm:mt-4 wrap-anywhere tabular-nums ${
                  indicador.corValor ??
                  'text-slate-800 dark:text-slate-100'
                }`}
              >
                {indicador.valor}
              </p>

              <p className="text-xs text-gray-500 dark:text-slate-400 mt-2 wrap-anywhere">
                {indicador.descricao}
              </p>

            </div>
          )
        })}

      </div>

      <div className="flex items-start gap-2 text-xs text-gray-500 dark:text-slate-400">

        <Info
          size={16}
          className="shrink-0 mt-0.5"
        />

        <p className="min-w-0">
          O lucro bruto não considera despesas
          operacionais, como aluguel, energia,
          salários, taxas e impostos não
          contabilizados no custo das mercadorias.
        </p>

      </div>

    </section>
  )
}

export default DashboardIndicadoresFinanceiros