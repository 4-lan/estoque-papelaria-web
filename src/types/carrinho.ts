export interface ItemCarrinho {
    produtoId: number;
    produtoNome: string;
    codigo: string | null;
    precoUnitarioCentavos: number;
    quantidade: number;
    estoqueDisponivel: number;
}