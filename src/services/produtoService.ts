
import api from './api'
import type { ProdutoResponse } from '../types/produto'

export async function listarProdutos(): Promise<ProdutoResponse[]> {
  const response = await api.get<ProdutoResponse[]>('/produtos')

  return response.data
}
