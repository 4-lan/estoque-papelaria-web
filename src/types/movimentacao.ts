export type TipoMovimentacao = 'ENTRADA' | 'SAIDA';

export interface MovimentacaoResponse {
    id: number;
    produtoId: number;
    produtoNome: string;
    tipoMovimentacao: TipoMovimentacao;
    quantidade: number;
    dataHora: string;
    observacao: string | null;
}

export interface MovimentacaoRequest {
    produtoId: number;
    tipoMovimentacao: TipoMovimentacao;
    quantidade: number;
    observacao: string | null;
}

export interface AjusteEstoqueRequest {
    quantidadeContada: number;
    observacao: string | null;
}

export interface MovimentacaoPeriodoParams {
    dataInicial: string;
    dataFinal: string;
}

export interface MovimentacaoFiltros {
    produtoId: string;
    tipoMovimentacao: TipoMovimentacao | 'TODOS';
    dataInicial: string;
    dataFinal: string;
}