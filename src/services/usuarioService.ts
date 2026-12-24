
import api from './api';

import type {
  UsuarioResponse,
  UsuarioRequest,
  UsuarioUpdate,
  UsuarioSenhaUpdate,
} from '../types/usuario';

// ==================================================
// CONSULTA DE USUÁRIOS
// ==================================================

export async function listarUsuarios():
  Promise<UsuarioResponse[]> {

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

// ==================================================
// CADASTRO DE USUÁRIOS
// ==================================================

export async function cadastrarUsuario(
  dados: UsuarioRequest,
): Promise<UsuarioResponse> {

  const response = await api.post<UsuarioResponse>(
    '/usuarios',
    {
      ...dados,
      perfil: dados.perfil ?? 'FUNCIONARIO',
    },
  );

  return response.data;
}

// ==================================================
// ATUALIZAÇÃO DE USUÁRIOS
// ==================================================

export async function atualizarUsuario(
  id: number,
  dados: UsuarioUpdate,
): Promise<UsuarioResponse> {

  const response = await api.put<UsuarioResponse>(
    `/usuarios/${id}`,
    dados,
  );

  return response.data;
}

// ==================================================
// SITUAÇÃO DO USUÁRIO
// ==================================================

export async function reativarUsuario(
  id: number,
): Promise<void> {

  await api.patch(
    `/usuarios/${id}/ativar`,
  );
}

export async function desativarUsuario(
  id: number,
): Promise<void> {

  await api.patch(
    `/usuarios/${id}/desativar`,
  );
}

// ==================================================
// REDEFINIÇÃO ADMINISTRATIVA DE SENHA
// ==================================================

export async function redefinirSenhaUsuario(
  id: number,
  dados: UsuarioSenhaUpdate,
): Promise<void> {

  await api.patch(
    `/usuarios/${id}/senha`,
    dados,
  );
}

// ==================================================
// COMPATIBILIDADE TEMPORÁRIA
// ==================================================
// Mantida até a atualização dos componentes
// da página de gerenciamento de usuários.

export const cadastrarFuncionario =
  cadastrarUsuario;

export const atualizarFuncionario =
  atualizarUsuario;

export const reativarFuncionario =
  reativarUsuario;

export const desativarFuncionario =
  desativarUsuario;

export const redefinirSenhaFuncionario =
  redefinirSenhaUsuario;
