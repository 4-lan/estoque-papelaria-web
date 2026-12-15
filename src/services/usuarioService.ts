
import api from './api';

import type {
  UsuarioResponse,
  UsuarioRequest,
  UsuarioUpdate,
  UsuarioSenhaUpdate,
} from '../types/usuario';

export async function listarUsuarios(): Promise<UsuarioResponse[]> {
  const response = await api.get<UsuarioResponse[]>(
    '/usuarios',
  );

  return response.data;
}

export async function buscarUsuarioPorId(
  id: number,
): Promise<UsuarioResponse> {
  const response = await api.get<UsuarioResponse>(
    `/usuarios/${id}`,
  );

  return response.data;
}

export async function cadastrarFuncionario(
  dados: UsuarioRequest,
): Promise<UsuarioResponse> {
  const response = await api.post<UsuarioResponse>(
    '/usuarios',
    dados,
  );

  return response.data;
}

export async function atualizarFuncionario(
  id: number,
  dados: UsuarioUpdate,
): Promise<UsuarioResponse> {
  const response = await api.put<UsuarioResponse>(
    `/usuarios/${id}`,
    dados,
  );

  return response.data;
}

export async function reativarFuncionario(
  id: number,
): Promise<void> {
  await api.patch(
    `/usuarios/${id}/ativar`,
  );
}

export async function desativarFuncionario(
  id: number,
): Promise<void> {
  await api.patch(
    `/usuarios/${id}/desativar`,
  );
}

export async function redefinirSenhaFuncionario(
  id: number,
  dados: UsuarioSenhaUpdate,
): Promise<void> {
  await api.patch(
    `/usuarios/${id}/senha`,
    dados,
  );
}
