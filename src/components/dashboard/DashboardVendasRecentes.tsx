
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
      className="min-w-0 bg-white border border-gray-200 rounded-lg shadow-sm"
    >
      <div className="p-5 flex flex-wrap items-center justify-between gap-4 border-b border-gray-200">
        <div className="flex items-start gap-3">
          <div className="bg-blue-50 text-blue-600 rounded-lg p-2.5">
            <Receipt size={22} />
          </div>

          <div>
            <h2
              id="dashboard-vendas-recentes-titulo"
              className="text-lg font-semibold text-slate-800"
            >
              Vendas recentes
            </h2>

            <p className="text-sm text-gray-500 mt-1">
              Últimas cinco vendas registradas
              no sistema.
            </p>
          </div>
        </div>

        <Link
          to="/vendas/historico"
          className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-800"
        >
          Ver histórico completo

          <ArrowRight size={16} />
        </Link>
      </div>

      {vendas.length === 0 ? (
        <div className="flex flex-col items-center justify-center text-center p-10">
          <ShoppingCart
            size={36}
            className="text-gray-300 mb-3"
          />

          <p className="text-sm font-medium text-slate-700">
            Nenhuma venda registrada
          </p>

          <p className="text-sm text-gray-500 mt-1">
            As vendas aparecerão aqui após
            serem registradas no sistema.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-500">
              <tr>
                <th
                  scope="col"
                  className="px-5 py-3 font-medium"
                >
                  Venda
                </th>

                <th
                  scope="col"
                  className="px-5 py-3 font-medium"
                >
                  Funcionário
                </th>

                <th
                  scope="col"
                  className="px-5 py-3 font-medium"
                >
                  Data e hora
                </th>

                <th
                  scope="col"
                  className="px-5 py-3 font-medium text-right"
                >
                  Valor total
                </th>

                <th
                  scope="col"
                  className="px-5 py-3 font-medium"
                >
                  Status
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {vendas.map((venda) => (
                <tr
                  key={venda.id}
                  className="hover:bg-gray-50"
                >
                  <td className="px-5 py-4 font-semibold text-slate-700 whitespace-nowrap">
                    #{venda.id}
                  </td>

                  <td className="px-5 py-4 text-slate-700">
                    {venda.usuarioNome}
                  </td>

                  <td className="px-5 py-4 text-gray-500 whitespace-nowrap">
                    {formatarDataHora(
                      venda.dataHora,
                    )}
                  </td>

                  <td className="px-5 py-4 text-right font-semibold text-slate-800 whitespace-nowrap tabular-nums">
                    {formatarMoeda(
                      venda.valorTotal,
                    )}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
                        venda.status === 'CONCLUIDA'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-red-100 text-red-700'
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
      )}

      <div className="px-5 py-4 border-t border-gray-200">
        <p className="text-xs text-gray-500">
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
