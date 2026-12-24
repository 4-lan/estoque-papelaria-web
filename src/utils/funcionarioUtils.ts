
import axios from 'axios';

import type {
  PerfilUsuario,
  UsuarioResponse,
} from '../types/usuario';

// ==================================================
// LIMITES DE VALIDAÇÃO
// ==================================================

export const USUARIO_LIMITES = {
  nomeMaximo: 100,
  usernameMaximo: 50,
  senhaMinima: 8,
  senhaMaxima: 64,
  senhaMaximoBytes: 72,
} as const;

// ==================================================
// TIPOS DE FILTROS
// ==================================================

export type FiltroStatusUsuario =
  | 'TODOS'
  | 'ATIVOS'
  | 'INATIVOS';

export type FiltroPerfilUsuario =
  | 'TODOS'
  | PerfilUsuario;

export interface UsuarioFiltros {
  pesquisa: string;
  status: FiltroStatusUsuario;
  perfil: FiltroPerfilUsuario;
}

// ==================================================
// INDICADORES
// ==================================================

export interface UsuarioResumoDados {
  total: number;
  ativos: number;
  inativos: number;
  administradores: number;
  funcionarios: number;
  administradoresAtivos: number;
  funcionariosAtivos: number;
}

// ==================================================
// FILTROS INICIAIS
// ==================================================

export function criarFiltrosUsuario():
  UsuarioFiltros {

  return {
    pesquisa: '',
    status: 'TODOS',
    perfil: 'TODOS',
  };
}

// ==================================================
// PERFIS DE USUÁRIOS
// ==================================================

export function obterAdministradores(
  usuarios: UsuarioResponse[],
): UsuarioResponse[] {

  return usuarios.filter(
    (usuario) => usuario.perfil === 'ADMIN',
  );
}

export function obterFuncionarios(
  usuarios: UsuarioResponse[],
): UsuarioResponse[] {

  return usuarios.filter(
    (usuario) => usuario.perfil === 'FUNCIONARIO',
  );
}

export function obterAdministradoresAtivos(
  usuarios: UsuarioResponse[],
): UsuarioResponse[] {

  return usuarios.filter(
    (usuario) =>
      usuario.perfil === 'ADMIN' &&
      usuario.ativo,
  );
}

export function obterNomePerfilUsuario(
  perfil: PerfilUsuario,
): string {

  switch (perfil) {
    case 'ADMIN':
      return 'Administrador';

    case 'FUNCIONARIO':
      return 'Funcionário';

    default:
      return 'Perfil desconhecido';
  }
}

export function validarPerfilUsuario(
  perfil: unknown,
): perfil is PerfilUsuario {

  return (
    perfil === 'ADMIN' ||
    perfil === 'FUNCIONARIO'
  );
}

// ==================================================
// RESUMO DE USUÁRIOS
// ==================================================

export function calcularResumoUsuarios(
  usuarios: UsuarioResponse[],
): UsuarioResumoDados {

  const administradores =
    obterAdministradores(usuarios);

  const funcionarios =
    obterFuncionarios(usuarios);

  const ativos = usuarios.filter(
    (usuario) => usuario.ativo,
  ).length;

  const administradoresAtivos =
    administradores.filter(
      (usuario) => usuario.ativo,
    ).length;

  const funcionariosAtivos =
    funcionarios.filter(
      (usuario) => usuario.ativo,
    ).length;

  return {
    total: usuarios.length,
    ativos,
    inativos: usuarios.length - ativos,
    administradores: administradores.length,
    funcionarios: funcionarios.length,
    administradoresAtivos,
    funcionariosAtivos,
  };
}

// ==================================================
// PESQUISA E FILTRAGEM
// ==================================================

export function normalizarPesquisa(
  valor: string,
): string {

  return valor
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('pt-BR')
    .trim();
}

export function filtrarUsuarios(
  usuarios: UsuarioResponse[],
  filtros: UsuarioFiltros,
): UsuarioResponse[] {

  const pesquisa = normalizarPesquisa(
    filtros.pesquisa,
  );

  return usuarios
    .filter((usuario) => {

      const nome = normalizarPesquisa(
        usuario.nome,
      );

      const username = normalizarPesquisa(
        usuario.username,
      );

      const correspondePesquisa =
        !pesquisa ||
        nome.includes(pesquisa) ||
        username.includes(pesquisa);

      const correspondeStatus =
        filtros.status === 'TODOS' ||
        (
          filtros.status === 'ATIVOS' &&
          usuario.ativo
        ) ||
        (
          filtros.status === 'INATIVOS' &&
          !usuario.ativo
        );

      const correspondePerfil =
        filtros.perfil === 'TODOS' ||
        usuario.perfil === filtros.perfil;

      return (
        correspondePesquisa &&
        correspondeStatus &&
        correspondePerfil
      );
    })
    .sort((a, b) => {

      const comparacao = a.nome.localeCompare(
        b.nome,
        'pt-BR',
        { sensitivity: 'base' },
      );

      return comparacao || a.id - b.id;
    });
}

// ==================================================
// IDENTIFICAÇÃO DO USUÁRIO
// ==================================================

export function obterIniciaisUsuario(
  nome: string,
): string {

  const partes = nome
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (partes.length === 0) {
    return '?';
  }

  if (partes.length === 1) {
    return partes[0]
      .slice(0, 2)
      .toLocaleUpperCase('pt-BR');
  }

  return (
    partes[0][0] +
    partes[partes.length - 1][0]
  ).toLocaleUpperCase('pt-BR');
}

export function ehProprioUsuario(
  usuario: UsuarioResponse,
  usuarioAutenticadoId:
    number | null | undefined,
): boolean {

  return (
    usuarioAutenticadoId != null &&
    usuario.id === usuarioAutenticadoId
  );
}

export function ehUltimoAdministradorAtivo(
  usuario: UsuarioResponse,
  usuarios: UsuarioResponse[],
): boolean {

  if (
    usuario.perfil !== 'ADMIN' ||
    !usuario.ativo
  ) {
    return false;
  }

  const existeOutroAdministradorAtivo =
    usuarios.some(
      (outroUsuario) =>
        outroUsuario.id !== usuario.id &&
        outroUsuario.perfil === 'ADMIN' &&
        outroUsuario.ativo,
    );

  return !existeOutroAdministradorAtivo;
}

// ==================================================
// PROTEÇÕES ADMINISTRATIVAS
// ==================================================

export function podeEditarUsuario(
  perfilAutenticado:
    PerfilUsuario | null | undefined,
): boolean {

  return perfilAutenticado === 'ADMIN';
}

export function podeRedefinirSenhaUsuario(
  usuario: UsuarioResponse,
  usuarioAutenticadoId:
    number | null | undefined,
  perfilAutenticado:
    PerfilUsuario | null | undefined,
): boolean {

  return (
    perfilAutenticado === 'ADMIN' &&
    usuarioAutenticadoId != null &&
    !ehProprioUsuario(
      usuario,
      usuarioAutenticadoId,
    )
  );
}

export function podeAlterarStatusUsuario(
  usuario: UsuarioResponse,
  usuarios: UsuarioResponse[],
  usuarioAutenticadoId:
    number | null | undefined,
  perfilAutenticado:
    PerfilUsuario | null | undefined,
): boolean {

  if (
    perfilAutenticado !== 'ADMIN' ||
    usuarioAutenticadoId == null
  ) {
    return false;
  }

  if (
    ehProprioUsuario(
      usuario,
      usuarioAutenticadoId,
    )
  ) {
    return false;
  }

  if (
    usuario.ativo &&
    ehUltimoAdministradorAtivo(
      usuario,
      usuarios,
    )
  ) {
    return false;
  }

  return true;
}

export function podeAlterarPerfilUsuario(
  usuario: UsuarioResponse,
  novoPerfil: PerfilUsuario,
  usuarios: UsuarioResponse[],
  usuarioAutenticadoId:
    number | null | undefined,
  perfilAutenticado:
    PerfilUsuario | null | undefined,
): boolean {

  if (
    perfilAutenticado !== 'ADMIN' ||
    usuarioAutenticadoId == null
  ) {
    return false;
  }

  if (!validarPerfilUsuario(novoPerfil)) {
    return false;
  }

  if (usuario.perfil === novoPerfil) {
    return true;
  }

  if (
    ehProprioUsuario(
      usuario,
      usuarioAutenticadoId,
    )
  ) {
    return false;
  }

  if (
    novoPerfil === 'FUNCIONARIO' &&
    ehUltimoAdministradorAtivo(
      usuario,
      usuarios,
    )
  ) {
    return false;
  }

  return true;
}

// ==================================================
// VALIDAÇÃO DE NOME
// ==================================================

export function validarNomeUsuario(
  nome: string,
): string | null {

  if (!nome.trim()) {
    return 'O nome é obrigatório.';
  }

  if (
    nome.trim().length >
    USUARIO_LIMITES.nomeMaximo
  ) {
    return 'O nome não pode ultrapassar 100 caracteres.';
  }

  return null;
}

// ==================================================
// VALIDAÇÃO DE USERNAME
// ==================================================

export function validarUsernameUsuario(
  username: string,
): string | null {

  if (!username.trim()) {
    return 'O usuário é obrigatório.';
  }

  if (
    username.trim().length >
    USUARIO_LIMITES.usernameMaximo
  ) {
    return 'O usuário não pode ultrapassar 50 caracteres.';
  }

  return null;
}

// ==================================================
// VALIDAÇÃO DE SENHA
// ==================================================

export function calcularBytesSenha(
  senha: string,
): number {

  return new TextEncoder()
    .encode(senha)
    .length;
}

export function validarSenhaUsuario(
  senha: string,
): string | null {

  if (!senha.trim()) {
    return 'A senha é obrigatória.';
  }

  if (
    senha.length <
    USUARIO_LIMITES.senhaMinima
  ) {
    return 'A senha deve possuir pelo menos 8 caracteres.';
  }

  if (
    senha.length >
    USUARIO_LIMITES.senhaMaxima
  ) {
    return 'A senha não pode ultrapassar 64 caracteres.';
  }

  if (
    calcularBytesSenha(senha) >
    USUARIO_LIMITES.senhaMaximoBytes
  ) {
    return 'A senha não pode ultrapassar 72 bytes.';
  }

  return null;
}

export function validarConfirmacaoSenha(
  senha: string,
  confirmacao: string,
): string | null {

  if (!confirmacao) {
    return 'Confirme a senha informada.';
  }

  if (senha !== confirmacao) {
    return 'As senhas não coincidem.';
  }

  return null;
}

// ==================================================
// TRATAMENTO DE ERROS
// ==================================================

export function obterMensagemErroUsuario(
  erro: unknown,
  mensagemPadrao =
    'Não foi possível concluir a operação.',
): string {

  if (axios.isAxiosError(erro)) {

    if (!erro.response) {
      return 'Não foi possível estabelecer comunicação com o servidor.';
    }

    const status = erro.response.status;

    const dados: unknown =
      erro.response.data;

    if (status === 401) {
      return 'Sua sessão é inválida ou expirou. Realize o login novamente.';
    }

    if (status === 403) {
      return 'Você não possui permissão para realizar esta operação.';
    }

    if (status >= 500) {
      return 'Ocorreu um erro interno no servidor.';
    }

    if (
      typeof dados === 'string' &&
      dados.trim()
    ) {
      return dados;
    }

    if (
      typeof dados === 'object' &&
      dados !== null
    ) {

      if (
        'mensagem' in dados &&
        typeof dados.mensagem === 'string' &&
        dados.mensagem.trim()
      ) {
        return dados.mensagem;
      }

      if (
        'message' in dados &&
        typeof dados.message === 'string' &&
        dados.message.trim()
      ) {
        return dados.message;
      }
    }

    switch (status) {

      case 400:
        return 'Verifique os dados informados.';

      case 404:
        return 'Usuário não encontrado.';

      case 409:
        return 'Já existe um registro com os dados informados.';

      default:
        return mensagemPadrao;
    }
  }

  if (
    erro instanceof Error &&
    erro.message.trim()
  ) {
    return erro.message;
  }

  return mensagemPadrao;
}

// ==================================================
// COMPATIBILIDADE TEMPORÁRIA
// ==================================================
// Estas funções e tipos preservam o comportamento
// da página Funcionários até sua atualização completa.

export const FUNCIONARIO_LIMITES =
  USUARIO_LIMITES;

export type FiltroStatusFuncionario =
  FiltroStatusUsuario;

export interface FuncionarioFiltros {
  pesquisa: string;
  status: FiltroStatusFuncionario;
}

export interface FuncionarioResumoDados {
  total: number;
  ativos: number;
  inativos: number;
}

export function criarFiltrosFuncionario():
  FuncionarioFiltros {

  return {
    pesquisa: '',
    status: 'TODOS',
  };
}

export function calcularResumoFuncionarios(
  usuarios: UsuarioResponse[],
): FuncionarioResumoDados {

  const funcionarios =
    obterFuncionarios(usuarios);

  const resumo =
    calcularResumoUsuarios(funcionarios);

  return {
    total: resumo.total,
    ativos: resumo.ativos,
    inativos: resumo.inativos,
  };
}

export function filtrarFuncionarios(
  usuarios: UsuarioResponse[],
  filtros: FuncionarioFiltros,
): UsuarioResponse[] {

  return filtrarUsuarios(
    usuarios,
    {
      ...filtros,
      perfil: 'FUNCIONARIO',
    },
  );
}

export const obterIniciaisFuncionario =
  obterIniciaisUsuario;

export const validarNomeFuncionario =
  validarNomeUsuario;

export const validarUsernameFuncionario =
  validarUsernameUsuario;

export const validarSenhaFuncionario =
  validarSenhaUsuario;

export const obterMensagemErroFuncionario =
  obterMensagemErroUsuario;
