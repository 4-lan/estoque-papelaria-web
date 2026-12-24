import {
  Receipt,
  ArrowRight,
  ShoppingCart,
} from 'lucide-react'

import { Link } from 'react-router-dom'

import type {
  VendaRecente,
} from '../../types/dashboard'

import {
  formatarMoeda,
  formatarDataHora,
} from '../../utils/dashboardUtils'

interface DashboardVendasRecentesProps {
  vendas: VendaRecente[]
}

function DashboardVendasRecentes({
  vendas,
}: DashboardVendasRecentesProps) {
  return (
    <section
      aria-labelledby="dashboard-vendas-recentes-titulo"
      className="min-w-0 w-full bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg shadow-sm"
    >

      <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-3 sm:gap-4 border-b border-gray-200 dark:border-slate-700">

        <div className="flex min-w-0 items-start gap-3">

          <div className="bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 rounded-lg p-2.5 shrink-0">
            <Receipt size={22} />
          </div>

          <div className="min-w-0">

            <h2
              id="dashboard-vendas-recentes-titulo"
              className="text-base sm:text-lg font-semibold text-slate-800 dark:text-slate-100"
            >
              Vendas recentes
            </h2>

            <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">
              Últimas cinco vendas registradas
              no sistema.
            </p>

          </div>

        </div>

        <Link
          to="/vendas/historico"
          className="min-h-11 inline-flex items-center justify-center sm:justify-start gap-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 rounded-md transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
        >
          Ver histórico completo

          <ArrowRight
            size={16}
            className="shrink-0"
          />
        </Link>

      </div>

      {vendas.length === 0 ? (
        <div className="flex flex-col items-center justify-center text-center p-6 sm:p-10">

          <ShoppingCart
            size={36}
            className="text-gray-300 dark:text-slate-500 mb-3"
          />

          <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
            Nenhuma venda registrada
          </p>

          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">
            As vendas aparecerão aqui após
            serem registradas no sistema.
          </p>

        </div>
      ) : (
        <>

          <div className="sm:hidden px-4 py-2 text-xs text-gray-500 dark:text-slate-400 bg-gray-50 dark:bg-slate-900/50 border-b border-gray-200 dark:border-slate-700">
            Deslize a tabela para os lados para visualizar todas as informações.
          </div>

          <div
            className="w-full min-w-0 overflow-x-auto focus-visible:outline-2 focus-visible:outline-blue-500"
            role="region"
            aria-label="Tabela de vendas recentes"
            tabIndex={0}
          >

            <table className="w-full min-w-[640px] text-sm text-left">

              <thead className="bg-gray-50 dark:bg-slate-900/50 text-gray-500 dark:text-slate-300">

                <tr>

                  <th
                    scope="col"
                    className="px-4 sm:px-5 py-3 font-medium"
                  >
                    Venda
                  </th>

                  <th
                    scope="col"
                    className="px-4 sm:px-5 py-3 font-medium"
                  >
                    Funcionário
                  </th>

                  <th
                    scope="col"
                    className="px-4 sm:px-5 py-3 font-medium whitespace-nowrap"
                  >
                    Data e hora
                  </th>

                  <th
                    scope="col"
                    className="px-4 sm:px-5 py-3 font-medium text-right whitespace-nowrap"
                  >
                    Valor total
                  </th>

                  <th
                    scope="col"
                    className="px-4 sm:px-5 py-3 font-medium"
                  >
                    Status
                  </th>

                </tr>

              </thead>

              <tbody className="divide-y divide-gray-100 dark:divide-slate-700">

                {vendas.map((venda) => (
                  <tr
                    key={venda.id}
                    className="hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors"
                  >

                    <td className="px-4 sm:px-5 py-3 sm:py-4 font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap">
                      #{venda.id}
                    </td>

                    <td className="px-4 sm:px-5 py-3 sm:py-4 text-slate-700 dark:text-slate-200 wrap-anywhere">
                      {venda.usuarioNome}
                    </td>

                    <td className="px-4 sm:px-5 py-3 sm:py-4 text-gray-500 dark:text-slate-400 whitespace-nowrap">
                      {formatarDataHora(
                        venda.dataHora,
                      )}
                    </td>

                    <td className="px-4 sm:px-5 py-3 sm:py-4 text-right font-semibold text-slate-800 dark:text-slate-100 whitespace-nowrap tabular-nums">
                      {formatarMoeda(
                        venda.valorTotal,
                      )}
                    </td>

                    <td className="px-4 sm:px-5 py-3 sm:py-4">

                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
                          venda.status === 'CONCLUIDA'
                            ? 'bg-green-100 dark:bg-green-950/50 text-green-700 dark:text-green-300'
                            : 'bg-red-100 dark:bg-red-950/50 text-red-700 dark:text-red-300'
                        }`}
                      >
                        {venda.status === 'CONCLUIDA'
                          ? 'Concluída'
                          : 'Cancelada'}
                      </span>

                    </td>

                  </tr>
                ))}

              </tbody>

            </table>

          </div>

        </>
      )}

      <div className="px-4 sm:px-5 py-4 border-t border-gray-200 dark:border-slate-700">

        <p className="text-xs text-gray-500 dark:text-slate-400">
          As vendas recentes não são afetadas
          pelo período de análise financeira.
          Os valores apresentados correspondem
          aos valores originais das vendas.
        </p>

      </div>

    </section>
  )
}

export default DashboardVendasRecentes