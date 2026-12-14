import api from './api';

import type {
    CategoriaResponse,
    CategoriaRequest
} from '../types/categoria';

export async function listarCategorias():
    Promise<CategoriaResponse[]> {

    const response = await api.get<CategoriaResponse[]>(
        '/categorias'
    );

    return response.data;
}

export async function buscarCategoriaPorId(
    id: number
): Promise<CategoriaResponse> {

    const response = await api.get<CategoriaResponse>(
        `/categorias/${id}`
    );

    return response.data;
}

export async function criarCategoria(
    dados: CategoriaRequest
): Promise<CategoriaResponse> {

    const response = await api.post<CategoriaResponse>(
        '/categorias',
        dados
    );

    return response.data;
}

export async function excluirCategoria(
    id: number
): Promise<void> {

    await api.delete(`/categorias/${id}`);
}