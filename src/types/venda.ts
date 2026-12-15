
export type FormaPagamento =
  | 'DINHEIRO'
  | 'PIX'
  | 'CARTAO_DEBITO'
  | 'CARTAO_CREDITO';

export type StatusVenda = 'CONCLUIDA' | 'CANCELADA';

export interface ItemVendaRequest {
  produtoId: number;
  quantidade: number;
}

export interface PagamentoVendaRequest {
  formaPagamento: FormaPagamento;
  valor: number;
}

export interface VendaRequest {
  itens: ItemVendaRequest[];
  pagamentos: PagamentoVendaRequest[];
  desconto: number | null;
}

export interface ItemVendaResponse {
  id: number;
  produtoId: number;
  produtoNome: string;
  quantidade: number;
  precoUnitario: number;
  subtotal: number;
}

export interface PagamentoVendaResponse {
  id: number;
  formaPagamento: FormaPagamento;
  valor: number;
}

export interface VendaResponse {
  id: number;
  usuarioId: number;
  usuarioNome: string;
  dataHora: string;
  valorSubtotal: number;
  desconto: number;
  valorTotal: number;
  valorRecebido: number;
  troco: number;
  status: StatusVenda;
  dataHoraCancelamento: string | null;
  motivoCancelamento: string | null;
  canceladoPorId: number | null;
  itens: ItemVendaResponse[];
  pagamentos: PagamentoVendaResponse[];
}

export interface CancelamentoVendaRequest {
  motivo: string;
}

export interface VendaPaginacaoParams {
  page?: number;
  size?: number;
  sort?: string[];
}

export interface VendaPeriodoParams
  extends VendaPaginacaoParams {
  dataInicial: string;
  dataFinal: string;
}

export interface VendaFiltroParams
  extends VendaPaginacaoParams {
  dataInicial?: string;
  dataFinal?: string;
  usuarioId?: number;
  status?: StatusVenda;
}

export interface VendaFiltros {
  dataInicial: string;
  dataFinal: string;
  usuarioId: string;
  status: StatusVenda | 'TODOS';
}

export interface VendaPageResponse {
  content: VendaResponse[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  numberOfElements: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}
