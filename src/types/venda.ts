// Formas de pagamento

export type FormaPagamento =
    | 'DINHEIRO'
    | 'PIX'
    | 'CARTAO_DEBITO'
    | 'CARTAO_CREDITO';

// Status da venda

export type StatusVenda =
    | 'CONCLUIDA'
    | 'CANCELADA';

// DTOs de requisição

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

// DTOs de resposta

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

// Cancelamento de venda

export interface CancelamentoVendaRequest {
    motivo: string;
}

// Parâmetros de paginação

export interface VendaPaginacaoParams {
    page?: number;
    size?: number;
    sort?: string[];
}

// Parâmetros de consulta por período

export interface VendaPeriodoParams
    extends VendaPaginacaoParams {

    dataInicial: string;
    dataFinal: string;
}

// Resposta paginada do Spring Boot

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