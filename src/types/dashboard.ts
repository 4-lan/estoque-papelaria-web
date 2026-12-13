
export interface EstoqueResumoResponse {
  totalProdutos: number
  totalProdutosAtivos: number
  produtosEstoqueBaixo: number
  valorTotalEstoque: number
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
}

export interface VendaRecente {
  id: number
  usuarioId: number
  usuarioNome: string
  dataHora: string
  valorTotal: number
  status: 'CONCLUIDA' | 'CANCELADA'
}

export interface DashboardResponse {
  estoque: EstoqueResumoResponse
  vendas: ResumoVendasResponse
  vendasRecentes: VendaRecente[]
}
