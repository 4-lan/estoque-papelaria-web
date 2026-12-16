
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
      corIcone: 'text-slate-600',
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
      corIcone: 'text-green-600',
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
        ? 'text-amber-600'
        : 'text-green-600',
      corValor: possuiEstoqueBaixo
        ? 'text-amber-700'
        : 'text-slate-800',
    },
    {
      titulo: 'Valor do estoque',
      valor: formatarMoeda(
        resumo.valorTotalEstoque,
      ),
      descricao:
        'Valor calculado pelo preço de custo',
      icone: Boxes,
      corIcone: 'text-blue-600',
    },
  ]

  return (
    <section
      aria-labelledby="dashboard-estoque-titulo"
      className="space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="dashboard-estoque-titulo"
            className="text-lg font-semibold text-slate-800"
          >
            Visão geral do estoque
          </h2>

          <p className="text-sm text-gray-500 mt-1">
            Posição atual dos produtos cadastrados.
          </p>
        </div>

        <span className="text-xs font-medium text-slate-600 bg-white border border-gray-200 rounded-md px-3 py-1.5">
          Posição atual
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-4 gap-4">
        {indicadores.map((indicador) => {
          const Icone = indicador.icone

          return (
            <div
              key={indicador.titulo}
              className="min-w-0 bg-white border border-gray-200 rounded-lg p-5 shadow-sm flex flex-col"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-medium text-gray-500">
                  {indicador.titulo}
                </p>

                <Icone
                  size={22}
                  className={`shrink-0 ${indicador.corIcone}`}
                />
              </div>

              <p
                className={`text-2xl font-bold mt-4 break-words tabular-nums ${
                  indicador.corValor ??
                  'text-slate-800'
                }`}
              >
                {indicador.valor}
              </p>

              <p className="text-xs text-gray-500 mt-2">
                {indicador.descricao}
              </p>
            </div>
          )
        })}
      </div>

      {possuiEstoqueBaixo ? (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-4 bg-amber-50 border border-amber-200 rounded-lg p-4"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle
              size={24}
              className="text-amber-600 shrink-0"
            />

            <div>
              <p className="text-sm font-semibold text-amber-800">
                Atenção ao estoque
              </p>

              <p className="text-sm text-amber-700 mt-1">
                {resumo.produtosEstoqueBaixo === 1
                  ? 'Existe 1 produto com estoque baixo.'
                  : `Existem ${formatarNumero(
                      resumo.produtosEstoqueBaixo,
                    )} produtos com estoque baixo.`}
              </p>

              <p className="text-xs text-amber-700 mt-1">
                Consulte os produtos e avalie
                a necessidade de reposição.
              </p>
            </div>
          </div>

          <Link
            to="/estoque"
            className="inline-flex items-center justify-center gap-2 bg-white border border-amber-300 rounded-md px-4 py-2 text-sm font-medium text-amber-800 hover:bg-amber-100 transition-colors"
          >
            Consultar estoque

            <ArrowRight size={16} />
          </Link>
        </div>
      ) : possuiProdutosAtivos ? (
        <div
          role="status"
          className="flex items-start gap-3 bg-green-50 border border-green-200 rounded-lg p-4"
        >
          <CheckCircle2
            size={22}
            className="text-green-600 shrink-0"
          />

          <div>
            <p className="text-sm font-medium text-green-800">
              Nenhum produto com estoque baixo
            </p>

            <p className="text-xs text-green-700 mt-1">
              Não há alertas de estoque baixo
              entre os produtos ativos.
            </p>
          </div>
        </div>
      ) : (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-4 bg-gray-50 border border-gray-200 rounded-lg p-4"
        >
          <div className="flex items-start gap-3">
            <Info
              size={22}
              className="text-slate-500 shrink-0"
            />

            <div>
              <p className="text-sm font-medium text-slate-700">
                Nenhum produto ativo
              </p>

              <p className="text-xs text-gray-500 mt-1">
                Cadastre ou consulte os produtos
                para iniciar o controle de estoque.
              </p>
            </div>
          </div>

          <Link
            to="/produtos"
            className="inline-flex items-center justify-center gap-2 bg-white border border-gray-300 rounded-md px-4 py-2 text-sm font-medium text-slate-700 hover:bg-gray-100 transition-colors"
          >
            Consultar produtos

            <ArrowRight size={16} />
          </Link>
        </div>
      )}

      <div className="flex items-start gap-2 text-xs text-gray-500">
        <Info
          size={16}
          className="shrink-0 mt-0.5"
        />

        <p>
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
