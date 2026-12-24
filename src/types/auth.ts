
export type PerfilUsuario = 'ADMIN' | 'FUNCIONARIO'

export interface LoginRequest {
  username: string
  senha: string
}

export interface LoginResponse {
  token: string
  tipo: string
}

export interface JwtPayload {
  userId: number
  name: string
  username: string
  perfil: PerfilUsuario
  versaoToken: number
  exp: number
  iat: number
  iss: string
}

export interface UsuarioAutenticado {
  id: number
  nome: string
  username: string
  perfil: PerfilUsuario
}

export interface MinhaSenhaUpdate {
  senhaAtual: string
  novaSenha: string
}
