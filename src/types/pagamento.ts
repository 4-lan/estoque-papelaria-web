import type { FormaPagamento } from './venda';

export interface PagamentoCarrinho {
    id: number;
    formaPagamento: FormaPagamento;
    valorCentavos: number;
}

export interface ResumoPagamentos {
    totalRecebidoCentavos: number;
    totalDinheiroCentavos: number;
    restanteCentavos: number;
    trocoCentavos: number;
    pagamentoValido: boolean;
    erro: string;
}