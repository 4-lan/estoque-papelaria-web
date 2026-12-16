
import api from './api'

import type {
  EstoqueResumoResponse,
  ResumoVendasResponse,
  VendaRecente,
  DashboardResponse,
  DashboardPeriodoParams,
} from '../types/dashboard'

import {
  obterDataAtual,
  validarPeriodoDashboard,
} from '../utils/dashboardUtils'

export async function buscarResumoEstoque():
  Promise<EstoqueResumoResponse> {
  const response = await api.get<EstoqueResumoResponse>(
    '/produtos/resumo-estoque',
  )

  return response.data
}

export async function buscarResumoFinanceiro(
  periodo: DashboardPeriodoParams,
): Promise<ResumoVendasResponse> {
  const erro = validarPeriodoDashboard(periodo)

  if (erro) {
    throw new Error(erro)
  }

  const response = await api.get<ResumoVendasResponse>(
    '/vendas/resumo',
    {
      params: {
        dataInicial: periodo.dataInicial,
        dataFinal: periodo.dataFinal,
      },
    },
  )

  return response.data
}

export async function buscarVendasRecentes():
  Promise<VendaRecente[]> {
  const response = await api.get<{
    content: VendaRecente[]
  }>(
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
    },
  )

  return response.data.content
}

export async function buscarDashboard(
  periodo?: DashboardPeriodoParams,
): Promise<DashboardResponse> {
  const hoje = obterDataAtual()

  const periodoConsulta = periodo ?? {
    dataInicial: hoje,
    dataFinal: hoje,
  }

  const erro = validarPeriodoDashboard(periodoConsulta)

  if (erro) {
    throw new Error(erro)
  }

  const [estoque, vendas, vendasRecentes] =
    await Promise.all([
      buscarResumoEstoque(),
      buscarResumoFinanceiro(periodoConsulta),
      buscarVendasRecentes(),
    ])

  return {
    estoque,
    vendas,
    vendasRecentes,
  }
}
