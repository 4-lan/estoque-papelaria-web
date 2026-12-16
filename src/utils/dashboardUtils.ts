
import type {
  DashboardFiltros,
  DashboardPeriodo,
  DashboardPeriodoParams,
} from '../types/dashboard'

import type { FormaPagamento } from '../types/venda'

export function formatarDataISO(data: Date): string {
  const ano = data.getFullYear()
  const mes = String(data.getMonth() + 1).padStart(2, '0')
  const dia = String(data.getDate()).padStart(2, '0')

  return `${ano}-${mes}-${dia}`
}

export function obterDataAtual(): string {
  return formatarDataISO(new Date())
}

export function obterPeriodoDashboard(
  periodo: Exclude<DashboardPeriodo, 'PERSONALIZADO'>,
  referencia: Date = new Date(),
): DashboardFiltros {
  const hoje = new Date(
    referencia.getFullYear(),
    referencia.getMonth(),
    referencia.getDate(),
  )

  let inicio = new Date(hoje)
  let fim = new Date(hoje)

  switch (periodo) {
    case 'HOJE':
      break

    case 'ONTEM':
      inicio.setDate(inicio.getDate() - 1)
      fim = new Date(inicio)
      break

    case 'ULTIMOS_7_DIAS':
      inicio.setDate(inicio.getDate() - 6)
      break

    case 'MES_ATUAL':
      inicio = new Date(
        hoje.getFullYear(),
        hoje.getMonth(),
        1,
      )
      break

    case 'MES_ANTERIOR':
      inicio = new Date(
        hoje.getFullYear(),
        hoje.getMonth() - 1,
        1,
      )

      fim = new Date(
        hoje.getFullYear(),
        hoje.getMonth(),
        0,
      )
      break
  }

  return {
    periodo,
    dataInicial: formatarDataISO(inicio),
    dataFinal: formatarDataISO(fim),
  }
}

export function criarFiltrosDashboard(): DashboardFiltros {
  return obterPeriodoDashboard('HOJE')
}

export function dataISOValida(valor: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) {
    return false
  }

  const data = new Date(`${valor}T12:00:00`)

  return (
    !Number.isNaN(data.getTime()) &&
    formatarDataISO(data) === valor
  )
}

export function validarPeriodoDashboard(
  periodo: DashboardPeriodoParams,
): string | null {
  const { dataInicial, dataFinal } = periodo

  if (!dataInicial || !dataFinal) {
    return 'Informe a data inicial e a data final.'
  }

  if (
    !dataISOValida(dataInicial) ||
    !dataISOValida(dataFinal)
  ) {
    return 'Informe datas válidas.'
  }

  if (dataInicial > dataFinal) {
    return 'A data inicial não pode ser posterior à data final.'
  }

  if (dataFinal > obterDataAtual()) {
    return 'A data final não pode ser posterior à data atual.'
  }

  return null
}

export function formatarMoeda(valor: number): string {
  return valor.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  })
}

export function formatarNumero(valor: number): string {
  return valor.toLocaleString('pt-BR')
}

export function formatarPercentual(valor: number): string {
  return `${valor.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}%`
}

export function formatarDataCurta(data: string): string {
  if (!dataISOValida(data)) {
    return '—'
  }

  const [ano, mes, dia] = data.split('-')

  return `${dia}/${mes}/${ano}`
}

export function formatarDataHora(data: string): string {
  const valor = new Date(data)

  if (Number.isNaN(valor.getTime())) {
    return '—'
  }

  return valor.toLocaleString('pt-BR')
}

export function formatarPeriodoDashboard(
  periodo: DashboardPeriodoParams,
): string {
  const inicio = formatarDataCurta(periodo.dataInicial)
  const fim = formatarDataCurta(periodo.dataFinal)

  return periodo.dataInicial === periodo.dataFinal
    ? inicio
    : `${inicio} a ${fim}`
}

export function obterNomeFormaPagamento(
  forma: FormaPagamento,
): string {
  const nomes: Record<FormaPagamento, string> = {
    DINHEIRO: 'Dinheiro',
    PIX: 'Pix',
    CARTAO_DEBITO: 'Cartão de débito',
    CARTAO_CREDITO: 'Cartão de crédito',
  }

  return nomes[forma] ?? forma
}
