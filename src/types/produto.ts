export interface ProdutoResponse {
    id: number;
    nome: string;
    descricao: string | null;
    codigo: string | null;
    precoVenda: number;
    quantidadeEstoque: number;
    estoqueMinimo: number;
    ativo: boolean;
    categoriaId: number;
    categoriaNome: string;
}

export interface ProdutoAdminResponse extends ProdutoResponse {
    precoCusto: number;
}

export interface ProdutoRequest {
    nome: string;
    descricao: string | null;
    codigo: string | null;
    precoCusto: number;
    precoVenda: number;
    estoqueMinimo: number;
    categoriaId: number;
}

export type ProdutoUpdate = ProdutoRequest;