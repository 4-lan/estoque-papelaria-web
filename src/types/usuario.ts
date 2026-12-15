
export type PerfilUsuario =
  | 'ADMIN'
  | 'FUNCIONARIO';

export interface UsuarioResponse {
  id: number;
  nome: string;
  username: string;
  perfil: PerfilUsuario;
  ativo: boolean;
}

export interface UsuarioRequest {
  nome: string;
  username: string;
  senha: string;
}

export interface UsuarioUpdate {
  nome: string;
  username: string;
}

export interface UsuarioSenhaUpdate {
  novaSenha: string;
}
