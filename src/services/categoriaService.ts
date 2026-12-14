import api from './api';

import type { CategoriaResponse } from '../types/categoria';

export async function listarCategorias(): Promise<CategoriaResponse[]> {
    const response = await api.get<CategoriaResponse[]>(
        '/categorias'
    );

    return response.data;
}