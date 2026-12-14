import api from './api';

import type {
    EstoqueResumoResponse
} from '../types/dashboard';

export async function buscarResumoEstoque():
    Promise<EstoqueResumoResponse> {

    const response = await api.get<EstoqueResumoResponse>(
        '/produtos/resumo-estoque'
    );

    return response.data;
}