
import type {
  FormaPagamento,
  StatusVenda,
} from './venda'

export type DashboardPeriodo =
  | 'HOJE'
  | 'ONTEM'
  | 'ULTIMOS_7_DIAS'
  | 'MES_ATUAL'
  | 'MES_ANTERIOR'
  | 'PERSONALIZADO'

export interface DashboardPeriodoParams {
  dataInicial: string
  dataFinal: string
}

export interface DashboardFiltros
  extends DashboardPeriodoParams {
  periodo: DashboardPeriodo
}

export interface EstoqueResumoResponse {
  totalProdutos: number
  totalProdutosAtivos: number
  produtosEstoqueBaixo: number
  valorTotalEstoque: number
}

export interface ResumoFormaPagamentoResponse {
  formaPagamento: FormaPagamento
  valorTotal: number
}

export interface ResumoVendasResponse {
  dataInicial: string
  dataFinal: string
  totalVendasConcluidas: number
  totalVendasCanceladas: number
  faturamentoBruto: number
  totalDescontos: number
  faturamentoLiquido: number
  custoMercadoriasVendidas: number
  lucroBruto: number
  margemBruta: number
  ticketMedio: number
  totalProdutosVendidos: number
  valorVendasCanceladas: number
  formasPagamento: ResumoFormaPagamentoResponse[]
}

export interface VendaRecente {
  id: number
  usuarioId: number
  usuarioNome: string
  dataHora: string
  valorTotal: number
  status: StatusVenda
}

export interface DashboardResponse {
  estoque: EstoqueResumoResponse
  vendas: ResumoVendasResponse
  vendasRecentes: VendaRecente[]
}
