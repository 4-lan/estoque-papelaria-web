
import { useEffect, useState } from 'react'

import {
  Package,
  PackageCheck,
  AlertTriangle,
  Boxes,
  ShoppingCart,
  Wallet,
  RefreshCw,
  LoaderCircle,
} from 'lucide-react'

import { buscarDashboard } from '../services/dashboardService'
import type { DashboardResponse } from '../types/dashboard'

function formatarMoeda(valor: number): string {
  return valor.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  })
}

function formatarData(data: string): string {
  return new Date(data).toLocaleString('pt-BR')
}

function DashboardPage() {
  const [dados, setDados] =
    useState<DashboardResponse | null>(null)

  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [atualizacao, setAtualizacao] = useState(0)

  useEffect(() => {
    let ativo = true

    async function carregarDashboard() {
      try {
        const response = await buscarDashboard()

        if (ativo) {
          setDados(response)
          setErro('')
        }
      } catch {
        if (ativo) {
          setErro('Não foi possível carregar os dados do dashboard.')
        }
      } finally {
        if (ativo) {
          setCarregando(false)
        }
      }
    }

    void carregarDashboard()

    return () => {
      ativo = false
    }
  }, [atualizacao])

  function atualizarDashboard() {
    setCarregando(true)
    setErro('')
    setAtualizacao((valor) => valor + 1)
  }

  const indicadores = dados
    ? [
        {
          titulo: 'Produtos cadastrados',
          valor: dados.estoque.totalProdutos,
          icone: Package,
          cor: 'text-slate-600',
        },
        {
          titulo: 'Produtos ativos',
          valor: dados.estoque.totalProdutosAtivos,
          icone: PackageCheck,
          cor: 'text-green-600',
        },
        {
          titulo: 'Estoque baixo',
          valor: dados.estoque.produtosEstoqueBaixo,
          icone: AlertTriangle,
          cor: 'text-amber-600',
        },
        {
          titulo: 'Valor do estoque',
          valor: formatarMoeda(
            dados.estoque.valorTotalEstoque
          ),
          icone: Boxes,
          cor: 'text-slate-600',
        },
        {
          titulo: 'Vendas de hoje',
          valor: dados.vendas.totalVendasConcluidas,
          icone: ShoppingCart,
          cor: 'text-blue-600',
        },
        {
          titulo: 'Faturamento de hoje',
          valor: formatarMoeda(
            dados.vendas.faturamentoLiquido
          ),
          icone: Wallet,
          cor: 'text-green-600',
        },
      ]
    : []

  return (
    <div className="space-y-6">

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Dashboard
          </h1>

          <p className="text-sm text-gray-500 mt-1">
            Visão geral da Papelaria Papel e Carinho.
          </p>
        </div>

        <button
          type="button"
          onClick={atualizarDashboard}
          disabled={carregando}
          className="flex items-center gap-2 bg-white border border-gray-300 rounded-md px-4 py-2 text-sm text-slate-700 hover:bg-gray-50 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <RefreshCw
            size={16}
            className={carregando ? 'animate-spin' : ''}
          />

          Atualizar
        </button>

      </div>

      {carregando && (
        <div className="bg-white border border-gray-200 rounded-lg p-12 flex items-center justify-center gap-3 text-gray-500">

          <LoaderCircle
            size={24}
            className="animate-spin"
          />

          Carregando informações...

        </div>
      )}

      {!carregando && erro && (
        <div
          role="alert"
          className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4 text-sm"
        >
          {erro}
        </div>
      )}

      {!carregando && !erro && dados && (
        <>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">

            {indicadores.map((indicador) => {
              const Icone = indicador.icone

              return (
                <div
                  key={indicador.titulo}
                  className="bg-white border border-gray-200 rounded-lg p-5 shadow-sm"
                >

                  <div className="flex items-center justify-between gap-3">

                    <p className="text-sm font-medium text-gray-500">
                      {indicador.titulo}
                    </p>

                    <Icone
                      size={22}
                      className={indicador.cor}
                    />

                  </div>

                  <p className="text-2xl font-bold text-slate-800 mt-4">
                    {indicador.valor}
                  </p>

                </div>
              )
            })}

          </div>

          <div className="bg-white border border-gray-200 rounded-lg shadow-sm">

            <div className="p-5 border-b border-gray-200">

              <h2 className="text-lg font-semibold text-slate-800">
                Vendas recentes
              </h2>

              <p className="text-sm text-gray-500 mt-1">
                Últimas cinco vendas registradas.
              </p>

            </div>

            <div className="overflow-x-auto">

              <table className="w-full text-sm text-left">

                <thead className="bg-gray-50 text-gray-600">

                  <tr>
                    <th className="px-5 py-3 font-medium">
                      Venda
                    </th>

                    <th className="px-5 py-3 font-medium">
                      Funcionário
                    </th>

                    <th className="px-5 py-3 font-medium">
                      Data e hora
                    </th>

                    <th className="px-5 py-3 font-medium">
                      Valor
                    </th>

                    <th className="px-5 py-3 font-medium">
                      Status
                    </th>
                  </tr>

                </thead>

                <tbody className="divide-y divide-gray-200">

                  {dados.vendasRecentes.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-5 py-10 text-center text-gray-500"
                      >
                        Nenhuma venda registrada.
                      </td>
                    </tr>
                  ) : (
                    dados.vendasRecentes.map((venda) => (
                      <tr
                        key={venda.id}
                        className="hover:bg-gray-50"
                      >

                        <td className="px-5 py-4 font-medium text-slate-700">
                          #{venda.id}
                        </td>

                        <td className="px-5 py-4 text-gray-600">
                          {venda.usuarioNome}
                        </td>

                        <td className="px-5 py-4 text-gray-600 whitespace-nowrap">
                          {formatarData(venda.dataHora)}
                        </td>

                        <td className="px-5 py-4 font-medium text-slate-700 whitespace-nowrap">
                          {formatarMoeda(venda.valorTotal)}
                        </td>

                        <td className="px-5 py-4">

                          <span
                            className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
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
                    ))
                  )}

                </tbody>

              </table>

            </div>

          </div>

        </>
      )}

    </div>
  )
}

export default DashboardPage
