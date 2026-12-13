
import api from './api'

import type {
  EstoqueResumoResponse,
  ResumoVendasResponse,
  VendaRecente,
  DashboardResponse,
} from '../types/dashboard'

function obterDataAtual(): string {
  const data = new Date()

  const ano = data.getFullYear()
  const mes = String(data.getMonth() + 1).padStart(2, '0')
  const dia = String(data.getDate()).padStart(2, '0')

  return `${ano}-${mes}-${dia}`
}

export async function buscarDashboard(): Promise<DashboardResponse> {
  const hoje = obterDataAtual()

  const [estoque, vendas, vendasRecentes] = await Promise.all([
    api.get<EstoqueResumoResponse>(
      '/produtos/resumo-estoque'
    ),

    api.get<ResumoVendasResponse>(
      '/vendas/resumo',
      {
        params: {
          dataInicial: hoje,
          dataFinal: hoje,
        },
      }
    ),

    api.get<{ content: VendaRecente[] }>(
      '/vendas',
      {
        params: {
          page: 0,
          size: 5,
          sort: ['dataHora,desc', 'id,desc'],
        },
        paramsSerializer: {
          indexes: null,
        },
      }
    ),
  ])

  return {
    estoque: estoque.data,
    vendas: vendas.data,
    vendasRecentes: vendasRecentes.data.content,
  }
}
