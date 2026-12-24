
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
  perfil?: PerfilUsuario;
}

export interface UsuarioUpdate {
  nome: string;
  username: string;
  perfil?: PerfilUsuario;
}

export interface UsuarioSenhaUpdate {
  novaSenha: string;
}
