import {
  Package,
  PackageCheck,
  AlertTriangle,
  Boxes,
  Info,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react'

import type { LucideIcon } from 'lucide-react'

import { Link } from 'react-router-dom'

import type {
  EstoqueResumoResponse,
} from '../../types/dashboard'

import {
  formatarMoeda,
  formatarNumero,
} from '../../utils/dashboardUtils'

interface DashboardIndicadoresEstoqueProps {
  resumo: EstoqueResumoResponse
}

interface IndicadorEstoque {
  titulo: string
  valor: string
  descricao: string
  icone: LucideIcon
  corIcone: string
  corValor?: string
}

function DashboardIndicadoresEstoque({
  resumo,
}: DashboardIndicadoresEstoqueProps) {
  const totalInativos = Math.max(
    0,
    resumo.totalProdutos -
      resumo.totalProdutosAtivos,
  )

  const possuiEstoqueBaixo =
    resumo.produtosEstoqueBaixo > 0

  const possuiProdutosAtivos =
    resumo.totalProdutosAtivos > 0

  const indicadores: IndicadorEstoque[] = [
    {
      titulo: 'Produtos cadastrados',
      valor: formatarNumero(
        resumo.totalProdutos,
      ),
      descricao: 'Total de produtos no sistema',
      icone: Package,
      corIcone: 'text-slate-600 dark:text-slate-300',
    },
    {
      titulo: 'Produtos ativos',
      valor: formatarNumero(
        resumo.totalProdutosAtivos,
      ),
      descricao: `${
        formatarNumero(totalInativos)
      } ${
        totalInativos === 1
          ? 'produto inativo'
          : 'produtos inativos'
      }`,
      icone: PackageCheck,
      corIcone: 'text-green-600 dark:text-green-400',
    },
    {
      titulo: 'Estoque baixo',
      valor: formatarNumero(
        resumo.produtosEstoqueBaixo,
      ),
      descricao:
        'Produtos que precisam de atenção',
      icone: AlertTriangle,
      corIcone: possuiEstoqueBaixo
        ? 'text-amber-600 dark:text-amber-400'
        : 'text-green-600 dark:text-green-400',
      corValor: possuiEstoqueBaixo
        ? 'text-amber-700 dark:text-amber-400'
        : 'text-slate-800 dark:text-slate-100',
    },
    {
      titulo: 'Valor do estoque',
      valor: formatarMoeda(
        resumo.valorTotalEstoque,
      ),
      descricao:
        'Valor calculado pelo preço de custo',
      icone: Boxes,
      corIcone: 'text-blue-600 dark:text-blue-400',
    },
  ]

  return (
    <section
      aria-labelledby="dashboard-estoque-titulo"
      className="min-w-0 w-full space-y-3 sm:space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">

        <div className="min-w-0">

          <h2
            id="dashboard-estoque-titulo"
            className="text-base sm:text-lg font-semibold text-slate-800 dark:text-slate-100"
          >
            Visão geral do estoque
          </h2>

          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">
            Posição atual dos produtos cadastrados.
          </p>

        </div>

        <span className="text-xs font-medium text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-md px-3 py-1.5">
          Posição atual
        </span>

      </div>

      <div className="grid grid-cols-1 min-[360px]:grid-cols-2 2xl:grid-cols-4 gap-3 sm:gap-4">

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

      {possuiEstoqueBaixo ? (
        <div
          role="status"
          className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-4 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-900 rounded-lg p-3 sm:p-4"
        >

          <div className="flex min-w-0 items-start gap-3">

            <AlertTriangle
              size={24}
              className="text-amber-600 dark:text-amber-400 shrink-0"
            />

            <div className="min-w-0">

              <p className="text-sm font-semibold text-amber-800 dark:text-amber-200">
                Atenção ao estoque
              </p>

              <p className="text-sm text-amber-700 dark:text-amber-300 mt-1">
                {resumo.produtosEstoqueBaixo === 1
                  ? 'Existe 1 produto com estoque baixo.'
                  : `Existem ${formatarNumero(
                      resumo.produtosEstoqueBaixo,
                    )} produtos com estoque baixo.`}
              </p>

              <p className="text-xs text-amber-700 dark:text-amber-300 mt-1">
                Consulte os produtos e avalie
                a necessidade de reposição.
              </p>

            </div>

          </div>

          <Link
            to="/estoque"
            className="w-full sm:w-auto min-h-11 inline-flex items-center justify-center gap-2 bg-white dark:bg-amber-950 border border-amber-300 dark:border-amber-800 rounded-md px-4 py-2 text-sm font-medium text-amber-800 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
          >
            Consultar estoque

            <ArrowRight
              size={16}
              className="shrink-0"
            />
          </Link>

        </div>
      ) : possuiProdutosAtivos ? (
        <div
          role="status"
          className="flex items-start gap-3 bg-green-50 dark:bg-green-950/50 border border-green-200 dark:border-green-900 rounded-lg p-3 sm:p-4"
        >

          <CheckCircle2
            size={22}
            className="text-green-600 dark:text-green-400 shrink-0"
          />

          <div className="min-w-0">

            <p className="text-sm font-medium text-green-800 dark:text-green-200">
              Nenhum produto com estoque baixo
            </p>

            <p className="text-xs text-green-700 dark:text-green-300 mt-1">
              Não há alertas de estoque baixo
              entre os produtos ativos.
            </p>

          </div>

        </div>
      ) : (
        <div
          role="status"
          className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-4 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg p-3 sm:p-4"
        >

          <div className="flex min-w-0 items-start gap-3">

            <Info
              size={22}
              className="text-slate-500 dark:text-slate-400 shrink-0"
            />

            <div className="min-w-0">

              <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                Nenhum produto ativo
              </p>

              <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">
                Cadastre ou consulte os produtos
                para iniciar o controle de estoque.
              </p>

            </div>

          </div>

          <Link
            to="/produtos"
            className="w-full sm:w-auto min-h-11 inline-flex items-center justify-center gap-2 bg-white dark:bg-slate-900 border border-gray-300 dark:border-slate-600 rounded-md px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
          >
            Consultar produtos

            <ArrowRight
              size={16}
              className="shrink-0"
            />
          </Link>

        </div>
      )}

      <div className="flex items-start gap-2 text-xs text-gray-500 dark:text-slate-400">

        <Info
          size={16}
          className="shrink-0 mt-0.5"
        />

        <p className="min-w-0">
          Os indicadores de estoque representam
          a posição atual dos produtos e não são
          afetados pelo período de análise financeira.
          O valor do estoque considera o custo dos
          produtos ativos.
        </p>

      </div>

    </section>
  )
}

export default DashboardIndicadoresEstoque