import api from './api';

import type {
    MovimentacaoResponse,
    MovimentacaoRequest,
    AjusteEstoqueRequest,
    MovimentacaoPeriodoParams
} from '../types/movimentacao';

// Registrar entrada ou saída de estoque

export async function registrarMovimentacao(
    dados: MovimentacaoRequest
): Promise<MovimentacaoResponse> {

    const response = await api.post<MovimentacaoResponse>(
        '/movimentacoes',
        dados
    );

    return response.data;
}

// Listar todas as movimentações

export async function listarMovimentacoes():
    Promise<MovimentacaoResponse[]> {

    const response = await api.get<MovimentacaoResponse[]>(
        '/movimentacoes'
    );

    return response.data;
}

// Buscar movimentação pelo ID

export async function buscarMovimentacaoPorId(
    id: number
): Promise<MovimentacaoResponse> {

    const response = await api.get<MovimentacaoResponse>(
        `/movimentacoes/${id}`
    );

    return response.data;
}

// Listar movimentações de um produto

export async function listarMovimentacoesPorProduto(
    produtoId: number
): Promise<MovimentacaoResponse[]> {

    const response = await api.get<MovimentacaoResponse[]>(
        `/movimentacoes/produto/${produtoId}`
    );

    return response.data;
}

// Listar movimentações por período

export async function listarMovimentacoesPorPeriodo(
    params: MovimentacaoPeriodoParams
): Promise<MovimentacaoResponse[]> {

    const response = await api.get<MovimentacaoResponse[]>(
        '/movimentacoes/periodo',
        { params }
    );

    return response.data;
}

// Ajustar estoque após contagem física

export async function ajustarEstoque(
    produtoId: number,
    dados: AjusteEstoqueRequest
): Promise<MovimentacaoResponse> {

    const response = await api.patch<MovimentacaoResponse>(
        `/movimentacoes/produto/${produtoId}/ajuste`,
        dados
    );

    return response.data;
}