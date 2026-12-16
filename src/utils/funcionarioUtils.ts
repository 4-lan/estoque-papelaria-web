import axios from 'axios';

import type {
  UsuarioResponse,
} from '../types/usuario';

export const FUNCIONARIO_LIMITES = {
  nomeMaximo: 100,
  usernameMaximo: 50,
  senhaMinima: 8,
  senhaMaxima: 64,
  senhaMaximoBytes: 72,
} as const;

export type FiltroStatusFuncionario =
  | 'TODOS'
  | 'ATIVOS'
  | 'INATIVOS';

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

export function obterFuncionarios(
  usuarios: UsuarioResponse[],
): UsuarioResponse[] {
  return usuarios.filter(
    (usuario) => usuario.perfil === 'FUNCIONARIO',
  );
}

export function calcularResumoFuncionarios(
  usuarios: UsuarioResponse[],
): FuncionarioResumoDados {
  const funcionarios = obterFuncionarios(usuarios);

  const ativos = funcionarios.filter(
    (funcionario) => funcionario.ativo,
  ).length;

  return {
    total: funcionarios.length,
    ativos,
    inativos: funcionarios.length - ativos,
  };
}

export function normalizarPesquisa(
  valor: string,
): string {
  return valor
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('pt-BR')
    .trim();
}

export function filtrarFuncionarios(
  usuarios: UsuarioResponse[],
  filtros: FuncionarioFiltros,
): UsuarioResponse[] {
  const pesquisa = normalizarPesquisa(
    filtros.pesquisa,
  );

  return obterFuncionarios(usuarios)
    .filter((funcionario) => {
      const nome = normalizarPesquisa(
        funcionario.nome,
      );

      const username = normalizarPesquisa(
        funcionario.username,
      );

      const correspondePesquisa =
        !pesquisa ||
        nome.includes(pesquisa) ||
        username.includes(pesquisa);

      const correspondeStatus =
        filtros.status === 'TODOS' ||
        (
          filtros.status === 'ATIVOS' &&
          funcionario.ativo
        ) ||
        (
          filtros.status === 'INATIVOS' &&
          !funcionario.ativo
        );

      return (
        correspondePesquisa &&
        correspondeStatus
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

export function obterIniciaisFuncionario(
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

export function validarNomeFuncionario(
  nome: string,
): string | null {
  if (!nome.trim()) {
    return 'O nome é obrigatório.';
  }

  if (
    nome.trim().length >
    FUNCIONARIO_LIMITES.nomeMaximo
  ) {
    return 'O nome não pode ultrapassar 100 caracteres.';
  }

  return null;
}

export function validarUsernameFuncionario(
  username: string,
): string | null {
  if (!username.trim()) {
    return 'O usuário é obrigatório.';
  }

  if (
    username.trim().length >
    FUNCIONARIO_LIMITES.usernameMaximo
  ) {
    return 'O usuário não pode ultrapassar 50 caracteres.';
  }

  return null;
}

export function calcularBytesSenha(
  senha: string,
): number {
  return new TextEncoder()
    .encode(senha)
    .length;
}

export function validarSenhaFuncionario(
  senha: string,
): string | null {
  if (!senha.trim()) {
    return 'A senha é obrigatória.';
  }

  if (
    senha.length <
    FUNCIONARIO_LIMITES.senhaMinima
  ) {
    return 'A senha deve possuir pelo menos 8 caracteres.';
  }

  if (
    senha.length >
    FUNCIONARIO_LIMITES.senhaMaxima
  ) {
    return 'A senha não pode ultrapassar 64 caracteres.';
  }

  if (
    calcularBytesSenha(senha) >
    FUNCIONARIO_LIMITES.senhaMaximoBytes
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

export function obterMensagemErroFuncionario(
  erro: unknown,
  mensagemPadrao = 'Não foi possível concluir a operação.',
): string {
  if (axios.isAxiosError(erro)) {
    if (!erro.response) {
      return 'Não foi possível estabelecer comunicação com o servidor.';
    }

    const status = erro.response.status;
    const dados: unknown = erro.response.data;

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
        return 'Funcionário não encontrado.';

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