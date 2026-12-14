import api from './api';

import type {
    ProdutoResponse,
    ProdutoAdminResponse,
    ProdutoRequest,
    ProdutoUpdate
} from '../types/produto';

export async function listarProdutos(): Promise<ProdutoResponse[]> {
    const response = await api.get<ProdutoResponse[]>('/produtos');

    return response.data;
}

export async function buscarProdutoPorId(
    id: number
): Promise<ProdutoResponse> {
    const response = await api.get<ProdutoResponse>(
        `/produtos/${id}`
    );

    return response.data;
}

export async function buscarProdutoAdminPorId(
    id: number
): Promise<ProdutoAdminResponse> {
    const response = await api.get<ProdutoAdminResponse>(
        `/produtos/${id}/admin`
    );

    return response.data;
}

export async function cadastrarProduto(
    dados: ProdutoRequest
): Promise<ProdutoResponse> {
    const response = await api.post<ProdutoResponse>(
        '/produtos',
        dados
    );

    return response.data;
}

export async function atualizarProduto(
    id: number,
    dados: ProdutoUpdate
): Promise<ProdutoResponse> {
    const response = await api.put<ProdutoResponse>(
        `/produtos/${id}`,
        dados
    );

    return response.data;
}

export async function desativarProduto(
    id: number
): Promise<void> {
    await api.patch(`/produtos/${id}/desativar`);
}