
import api from './api';

import type {
  VendaRequest,
  VendaResponse,
  VendaPaginacaoParams,
  VendaPeriodoParams,
  VendaFiltroParams,
  VendaPageResponse,
  CancelamentoVendaRequest,
} from '../types/venda';

export async function registrarVenda(
  dados: VendaRequest,
): Promise<VendaResponse> {
  const response = await api.post<VendaResponse>(
    '/vendas',
    dados,
  );

  return response.data;
}

export async function buscarVendaPorId(
  id: number,
): Promise<VendaResponse> {
  const response = await api.get<VendaResponse>(
    `/vendas/${id}`,
  );

  return response.data;
}

export async function listarVendas(
  params: VendaFiltroParams = {},
): Promise<VendaPageResponse> {
  const response = await api.get<VendaPageResponse>(
    '/vendas',
    {
      params,
      paramsSerializer: {
        indexes: null,
      },
    },
  );

  return response.data;
}

export async function listarVendasPorPeriodo(
  params: VendaPeriodoParams,
): Promise<VendaPageResponse> {
  const response = await api.get<VendaPageResponse>(
    '/vendas/periodo',
    {
      params,
      paramsSerializer: {
        indexes: null,
      },
    },
  );

  return response.data;
}

export async function listarVendasPorUsuario(
  usuarioId: number,
  params: VendaPaginacaoParams = {},
): Promise<VendaPageResponse> {
  const response = await api.get<VendaPageResponse>(
    `/vendas/usuario/${usuarioId}`,
    {
      params,
      paramsSerializer: {
        indexes: null,
      },
    },
  );

  return response.data;
}

export async function cancelarVenda(
  id: number,
  dados: CancelamentoVendaRequest,
): Promise<VendaResponse> {
  const response = await api.patch<VendaResponse>(
    `/vendas/${id}/cancelar`,
    dados,
  );

  return response.data;
}
