
import {
  Users,
  Pencil,
  KeyRound,
  UserCheck,
  UserX,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
  SearchX,
  ShieldCheck,
  UserRound,
  Lock,
} from 'lucide-react';

import type {
  PerfilUsuario,
  UsuarioResponse,
} from '../../types/usuario';

import {
  obterIniciaisUsuario,
  obterNomePerfilUsuario,
  ehProprioUsuario,
  ehUltimoAdministradorAtivo,
  podeEditarUsuario,
  podeRedefinirSenhaUsuario,
  podeAlterarStatusUsuario,
} from '../../utils/funcionarioUtils';

// ==================================================
// TIPOS
// ==================================================

interface FuncionarioTableProps {
  funcionarios: UsuarioResponse[];
  totalFuncionarios: number;
  todosUsuarios: UsuarioResponse[];
  usuarioAutenticadoId?: number | null;
  perfilAutenticado?: PerfilUsuario | null;
  carregando: boolean;
  erro: string;
  bloqueado?: boolean;
  onRetry: () => void;
  onEditar: (usuario: UsuarioResponse) => void;
  onRedefinirSenha: (usuario: UsuarioResponse) => void;
  onAlterarStatus: (usuario: UsuarioResponse) => void;
}

interface UsuarioIdentificacaoProps {
  usuario: UsuarioResponse;
  propriaConta: boolean;
}

interface UsuarioPerfilProps {
  perfil: PerfilUsuario;
}

interface UsuarioStatusProps {
  ativo: boolean;
}

interface UsuarioAcoesProps {
  usuario: UsuarioResponse;
  todosUsuarios: UsuarioResponse[];
  usuarioAutenticadoId?: number | null;
  perfilAutenticado?: PerfilUsuario | null;
  desabilitado: boolean;
  mobile?: boolean;
  onEditar: (usuario: UsuarioResponse) => void;
  onRedefinirSenha: (usuario: UsuarioResponse) => void;
  onAlterarStatus: (usuario: UsuarioResponse) => void;
}

// ==================================================
// ESTILOS COMPARTILHADOS
// ==================================================

const CLASSE_FOCO = `
  transition-colors
  focus-visible:outline-2
  focus-visible:outline-offset-2
  focus-visible:outline-blue-500
`;

const CLASSE_ACAO = `
  inline-flex min-w-0
  items-center justify-center
  gap-2 rounded-lg border
  text-sm font-medium
  disabled:cursor-not-allowed
  disabled:opacity-50
  ${CLASSE_FOCO}
`;

const CLASSE_COLUNA = `
  px-4 py-3 font-medium
  text-slate-600 dark:text-slate-400
`;

const CLASSE_ROTULO_CARD = `
  mb-1 text-xs font-medium
  text-slate-500 dark:text-slate-400
`;

const CLASSE_VALOR_CARD = `
  min-w-0 text-sm font-medium
  text-slate-800 dark:text-slate-100
  wrap-anywhere
`;

// ==================================================
// IDENTIFICAÇÃO DO USUÁRIO
// ==================================================

function UsuarioIdentificacao({
  usuario,
  propriaConta,
}: UsuarioIdentificacaoProps) {
  const administrador =
    usuario.perfil === 'ADMIN';

  return (
    <div className="flex min-w-0 items-center gap-3">
      <div
        className={`
          flex h-10 w-10 shrink-0
          items-center justify-center
          rounded-full text-sm font-semibold
          ${
            administrador
              ? `
                bg-purple-100
                dark:bg-purple-950/50
                text-purple-700
                dark:text-purple-300
              `
              : `
                bg-blue-100
                dark:bg-blue-950/50
                text-blue-700
                dark:text-blue-300
              `
          }
        `}
      >
        {obterIniciaisUsuario(usuario.nome)}
      </div>

      <div className="min-w-0 flex-1">
        <p
          className="
            font-medium wrap-anywhere
            text-slate-900
            dark:text-slate-100
          "
        >
          {usuario.nome}
        </p>

        {propriaConta && (
          <span
            className="
              mt-1 inline-flex max-w-full
              items-center gap-1
              rounded-full px-2 py-0.5
              text-xs font-medium
              bg-blue-100 text-blue-700
              dark:bg-blue-950/50
              dark:text-blue-300
            "
          >
            <UserRound
              size={12}
              className="shrink-0"
            />

            Sua conta
          </span>
        )}
      </div>
    </div>
  );
}

// ==================================================
// PERFIL DO USUÁRIO
// ==================================================

function UsuarioPerfil({
  perfil,
}: UsuarioPerfilProps) {
  const administrador =
    perfil === 'ADMIN';

  const Icone = administrador
    ? ShieldCheck
    : UserRound;

  return (
    <span
      className={`
        inline-flex max-w-full
        items-center gap-1.5
        rounded-full px-2.5 py-1
        text-xs font-medium
        ${
          administrador
            ? `
              bg-purple-100
              text-purple-700
              dark:bg-purple-950/50
              dark:text-purple-300
            `
            : `
              bg-blue-100
              text-blue-700
              dark:bg-blue-950/50
              dark:text-blue-300
            `
        }
      `}
    >
      <Icone
        size={14}
        className="shrink-0"
      />

      <span className="min-w-0 wrap-anywhere">
        {obterNomePerfilUsuario(perfil)}
      </span>
    </span>
  );
}

// ==================================================
// SITUAÇÃO DO USUÁRIO
// ==================================================

function UsuarioStatus({
  ativo,
}: UsuarioStatusProps) {
  return (
    <span
      className={`
        inline-flex max-w-full
        items-center gap-1.5
        rounded-full px-2.5 py-1
        text-xs font-medium
        ${
          ativo
            ? `
              bg-green-100
              text-green-700
              dark:bg-green-950/50
              dark:text-green-300
            `
            : `
              bg-red-100
              text-red-700
              dark:bg-red-950/50
              dark:text-red-300
            `
        }
      `}
    >
      <span
        aria-hidden="true"
        className={`
          h-2 w-2 shrink-0 rounded-full
          ${
            ativo
              ? 'bg-green-500 dark:bg-green-400'
              : 'bg-red-500 dark:bg-red-400'
          }
        `}
      />

      {ativo ? 'Ativo' : 'Inativo'}
    </span>
  );
}

// ==================================================
// AÇÕES ADMINISTRATIVAS
// ==================================================

function UsuarioAcoes({
  usuario,
  todosUsuarios,
  usuarioAutenticadoId,
  perfilAutenticado,
  desabilitado,
  mobile = false,
  onEditar,
  onRedefinirSenha,
  onAlterarStatus,
}: UsuarioAcoesProps) {
  const propriaConta =
    ehProprioUsuario(
      usuario,
      usuarioAutenticadoId,
    );

  const ultimoAdministradorAtivo =
    ehUltimoAdministradorAtivo(
      usuario,
      todosUsuarios,
    );

  const podeEditar =
    usuarioAutenticadoId != null &&
    podeEditarUsuario(
      perfilAutenticado,
    );

  const podeRedefinirSenha =
    podeRedefinirSenhaUsuario(
      usuario,
      usuarioAutenticadoId,
      perfilAutenticado,
    );

  const podeAlterarStatus =
    podeAlterarStatusUsuario(
      usuario,
      todosUsuarios,
      usuarioAutenticadoId,
      perfilAutenticado,
    );

  const tituloEditar =
    propriaConta
      ? 'Editar minha conta'
      : 'Editar usuário';

  const tituloSenha =
    propriaConta
      ? 'Utilize a funcionalidade de alteração da própria senha'
      : !podeRedefinirSenha
        ? 'Operação não permitida'
        : 'Redefinir senha';

  const tituloStatus =
    propriaConta
      ? 'Não é permitido desativar a própria conta'
      : ultimoAdministradorAtivo
        ? 'O sistema deve possuir pelo menos um administrador ativo'
        : !podeAlterarStatus
          ? 'Operação não permitida'
          : usuario.ativo
            ? 'Desativar usuário'
            : 'Reativar usuário';

  const classeTamanho = mobile
    ? 'min-h-11 w-full px-2 py-2.5'
    : 'h-11 w-11 shrink-0';

  return (
    <div className="min-w-0">
      <div
        className={
          mobile
            ? `
              grid min-w-0 grid-cols-1
              gap-2 min-[360px]:grid-cols-2
            `
            : `
              flex items-center
              justify-end gap-2
            `
        }
      >
        {/* Editar usuário */}

        <button
          type="button"
          onClick={() => {
            if (
              !desabilitado &&
              podeEditar
            ) {
              onEditar(usuario);
            }
          }}
          disabled={
            desabilitado ||
            !podeEditar
          }
          title={tituloEditar}
          aria-label={`Editar ${usuario.nome}`}
          className={`
            ${CLASSE_ACAO}
            ${classeTamanho}
            border-blue-200
            dark:border-blue-900
            text-blue-600
            dark:text-blue-400
            enabled:hover:bg-blue-50
            dark:enabled:hover:bg-blue-950/50
          `}
        >
          <Pencil
            size={16}
            className="shrink-0"
          />

          {mobile && (
            <span className="min-w-0 wrap-anywhere">
              Editar
            </span>
          )}
        </button>

        {/* Redefinir senha */}

        <button
          type="button"
          onClick={() => {
            if (
              !desabilitado &&
              podeRedefinirSenha
            ) {
              onRedefinirSenha(usuario);
            }
          }}
          disabled={
            desabilitado ||
            !podeRedefinirSenha
          }
          title={tituloSenha}
          aria-label={`Redefinir senha de ${usuario.nome}: ${tituloSenha}`}
          className={`
            ${CLASSE_ACAO}
            ${classeTamanho}
            border-amber-200
            dark:border-amber-900
            text-amber-600
            dark:text-amber-400
            enabled:hover:bg-amber-50
            dark:enabled:hover:bg-amber-950/50
          `}
        >
          {podeRedefinirSenha ? (
            <KeyRound
              size={16}
              className="shrink-0"
            />
          ) : (
            <Lock
              size={16}
              className="shrink-0"
            />
          )}

          {mobile && (
            <span className="min-w-0 wrap-anywhere">
              Redefinir senha
            </span>
          )}
        </button>

        {/* Ativar ou desativar usuário */}

        <button
          type="button"
          onClick={() => {
            if (
              !desabilitado &&
              podeAlterarStatus
            ) {
              onAlterarStatus(usuario);
            }
          }}
          disabled={
            desabilitado ||
            !podeAlterarStatus
          }
          title={tituloStatus}
          aria-label={`${
            usuario.ativo
              ? 'Desativar'
              : 'Reativar'
          } ${usuario.nome}: ${tituloStatus}`}
          className={`
            ${CLASSE_ACAO}
            ${classeTamanho}
            ${
              mobile
                ? 'min-[360px]:col-span-2'
                : ''
            }
            ${
              usuario.ativo
                ? `
                  border-red-200
                  dark:border-red-900
                  text-red-600
                  dark:text-red-400
                  enabled:hover:bg-red-50
                  dark:enabled:hover:bg-red-950/50
                `
                : `
                  border-green-200
                  dark:border-green-900
                  text-green-600
                  dark:text-green-400
                  enabled:hover:bg-green-50
                  dark:enabled:hover:bg-green-950/50
                `
            }
          `}
        >
          {!podeAlterarStatus ? (
            <Lock
              size={16}
              className="shrink-0"
            />
          ) : usuario.ativo ? (
            <UserX
              size={16}
              className="shrink-0"
            />
          ) : (
            <UserCheck
              size={16}
              className="shrink-0"
            />
          )}

          {mobile && (
            <span className="min-w-0 wrap-anywhere">
              {usuario.ativo
                ? 'Desativar'
                : 'Reativar'}
            </span>
          )}
        </button>
      </div>

      {/* Explicação das ações protegidas */}

      {propriaConta && (
        <p
          className={`
            mt-2 text-xs wrap-anywhere
            text-slate-500
            dark:text-slate-400
            ${mobile ? '' : 'text-right'}
          `}
        >
          Sua conta possui ações protegidas.
        </p>
      )}

      {!propriaConta &&
        ultimoAdministradorAtivo && (
          <p
            className={`
              mt-2 text-xs wrap-anywhere
              text-amber-700
              dark:text-amber-400
              ${mobile ? '' : 'text-right'}
            `}
          >
            Último administrador ativo.
          </p>
        )}
    </div>
  );
}

// ==================================================
// COMPONENTE PRINCIPAL
// ==================================================

export default function FuncionarioTable({
  funcionarios,
  totalFuncionarios,
  todosUsuarios,
  usuarioAutenticadoId,
  perfilAutenticado,
  carregando,
  erro,
  bloqueado = false,
  onRetry,
  onEditar,
  onRedefinirSenha,
  onAlterarStatus,
}: FuncionarioTableProps) {
  // A página principal já realiza os filtros.
  // Não devemos excluir administradores aqui.

  const usuariosVisiveis = funcionarios;

  const acoesDesabilitadas =
    carregando ||
    bloqueado ||
    Boolean(erro) ||
    perfilAutenticado !== 'ADMIN' ||
    usuarioAutenticadoId == null;

  return (
    <section
      aria-labelledby="usuarios-listagem-titulo"
      aria-busy={carregando}
      className="
        min-w-0 w-full overflow-hidden
        rounded-xl
        border border-slate-200
        dark:border-slate-700
        bg-white dark:bg-slate-800
        shadow-sm transition-colors
      "
    >
      {/* Cabeçalho da listagem */}

      <div
        className="
          flex min-w-0 flex-wrap
          items-center justify-between
          gap-2 sm:gap-3
          border-b border-slate-200
          dark:border-slate-700
          px-3 py-4 sm:px-5
        "
      >
        <div className="flex min-w-0 items-center gap-2">
          <Users
            size={20}
            className="
              shrink-0
              text-blue-600
              dark:text-blue-400
            "
          />

          <h2
            id="usuarios-listagem-titulo"
            className="
              min-w-0 font-semibold
              wrap-anywhere
              text-slate-800
              dark:text-slate-100
            "
          >
            Usuários cadastrados
          </h2>
        </div>

        {!carregando && !erro && (
          <span
            className="
              text-sm tabular-nums
              text-slate-500
              dark:text-slate-400
            "
          >
            {usuariosVisiveis.length}{' '}
            {usuariosVisiveis.length === 1
              ? 'registro'
              : 'registros'}
          </span>
        )}
      </div>

      {/* Estado de carregamento */}

      {carregando ? (
        <div
          role="status"
          className="
            flex min-w-0 flex-col
            items-center justify-center
            gap-3 px-3 py-12
            sm:px-5 sm:py-16
            text-center
          "
        >
          <LoaderCircle
            size={32}
            className="
              shrink-0 animate-spin
              text-blue-600
              dark:text-blue-400
            "
          />

          <p
            className="
              text-sm text-slate-500
              dark:text-slate-400
            "
          >
            Carregando usuários...
          </p>
        </div>

      /* Estado de erro */

      ) : erro ? (
        <div
          role="alert"
          className="
            flex min-w-0 flex-col
            items-center justify-center
            gap-3 px-3 py-12
            sm:px-5 sm:py-16
            text-center
          "
        >
          <AlertCircle
            size={36}
            className="
              shrink-0 text-red-500
              dark:text-red-400
            "
          />

          <h3
            className="
              font-semibold wrap-anywhere
              text-slate-800
              dark:text-slate-100
            "
          >
            Não foi possível carregar os usuários
          </h3>

          <p
            className="
              w-full max-w-md
              text-sm wrap-anywhere
              text-slate-500
              dark:text-slate-400
            "
          >
            {erro}
          </p>

          <button
            type="button"
            onClick={onRetry}
            disabled={
              carregando ||
              perfilAutenticado !== 'ADMIN' ||
              usuarioAutenticadoId == null
            }
            className={`
              mt-2 inline-flex min-h-11
              w-full sm:w-auto
              items-center justify-center
              gap-2 rounded-lg
              border border-slate-300
              dark:border-slate-600
              bg-white dark:bg-slate-800
              px-4 py-2.5
              text-sm font-medium
              text-slate-700
              dark:text-slate-200
              enabled:hover:bg-slate-50
              dark:enabled:hover:bg-slate-700
              disabled:cursor-not-allowed
              disabled:opacity-50
              ${CLASSE_FOCO}
            `}
          >
            <RefreshCw
              size={16}
              className="shrink-0"
            />

            Tentar novamente
          </button>
        </div>

      /* Estado vazio */

      ) : usuariosVisiveis.length === 0 ? (
        <div
          className="
            flex min-w-0 flex-col
            items-center justify-center
            gap-3 px-3 py-12
            sm:px-5 sm:py-16
            text-center
          "
        >
          {totalFuncionarios === 0 ? (
            <Users
              size={40}
              className="
                shrink-0 text-slate-300
                dark:text-slate-500
              "
            />
          ) : (
            <SearchX
              size={40}
              className="
                shrink-0 text-slate-300
                dark:text-slate-500
              "
            />
          )}

          <h3
            className="
              font-semibold wrap-anywhere
              text-slate-800
              dark:text-slate-100
            "
          >
            {totalFuncionarios === 0
              ? 'Nenhum usuário cadastrado'
              : 'Nenhum usuário encontrado'}
          </h3>

          <p
            className="
              max-w-md text-sm wrap-anywhere
              text-slate-500
              dark:text-slate-400
            "
          >
            {totalFuncionarios === 0
              ? 'Cadastre um usuário para começar.'
              : 'Tente alterar ou limpar os filtros aplicados.'}
          </p>
        </div>
      ) : (
        <>
          {/* Cards — celular e tablet */}

          <div
            className="
              grid min-w-0 grid-cols-1
              gap-3 p-3
              sm:grid-cols-2 sm:gap-4 sm:p-4
              lg:hidden
            "
          >
            {usuariosVisiveis.map((usuario) => {
              const propriaConta =
                ehProprioUsuario(
                  usuario,
                  usuarioAutenticadoId,
                );

              return (
                <article
                  key={usuario.id}
                  className={`
                    flex min-w-0 flex-col
                    gap-4 rounded-xl border
                    bg-white
                    dark:bg-slate-900/30
                    p-3 sm:p-4
                    ${
                      propriaConta
                        ? `
                          border-blue-300
                          dark:border-blue-800
                        `
                        : `
                          border-slate-200
                          dark:border-slate-700
                        `
                    }
                  `}
                >
                  {/* Identificação e situação */}

                  <div
                    className="
                      flex min-w-0 flex-wrap
                      items-start
                      justify-between gap-3
                    "
                  >
                    <div className="min-w-0 flex-1">
                      <UsuarioIdentificacao
                        usuario={usuario}
                        propriaConta={propriaConta}
                      />
                    </div>

                    <div className="shrink-0">
                      <UsuarioStatus
                        ativo={usuario.ativo}
                      />
                    </div>
                  </div>

                  {/* Perfil */}

                  <div className="min-w-0">
                    <UsuarioPerfil
                      perfil={usuario.perfil}
                    />
                  </div>

                  {/* Informações cadastrais */}

                  <dl
                    className="
                      grid min-w-0 grid-cols-1
                      min-[360px]:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]
                      gap-3 rounded-lg
                      bg-slate-50
                      dark:bg-slate-900/50
                      p-3
                    "
                  >
                    <div className="min-w-0">
                      <dt className={CLASSE_ROTULO_CARD}>
                        ID
                      </dt>

                      <dd className={CLASSE_VALOR_CARD}>
                        #{usuario.id}
                      </dd>
                    </div>

                    <div className="min-w-0">
                      <dt className={CLASSE_ROTULO_CARD}>
                        Usuário
                      </dt>

                      <dd className={CLASSE_VALOR_CARD}>
                        {usuario.username}
                      </dd>
                    </div>
                  </dl>

                  {/* Ações */}

                  <div
                    className="
                      mt-auto min-w-0
                      border-t border-slate-200
                      dark:border-slate-700
                      pt-3
                    "
                  >
                    <UsuarioAcoes
                      usuario={usuario}
                      todosUsuarios={todosUsuarios}
                      usuarioAutenticadoId={
                        usuarioAutenticadoId
                      }
                      perfilAutenticado={
                        perfilAutenticado
                      }
                      desabilitado={
                        acoesDesabilitadas
                      }
                      mobile
                      onEditar={onEditar}
                      onRedefinirSenha={
                        onRedefinirSenha
                      }
                      onAlterarStatus={
                        onAlterarStatus
                      }
                    />
                  </div>
                </article>
              );
            })}
          </div>

          {/* Tabela — desktop */}

          <div
            role="region"
            aria-label="Tabela de usuários cadastrados"
            tabIndex={0}
            className="
              hidden min-w-0 w-full
              overflow-x-auto
              lg:block
            "
          >
            <table
              className="
                w-full min-w-[850px]
                text-left text-sm
              "
            >
              <thead
                className="
                  border-b border-slate-200
                  dark:border-slate-700
                  bg-slate-50
                  dark:bg-slate-900/50
                "
              >
                <tr>
                  <th
                    scope="col"
                    className={CLASSE_COLUNA}
                  >
                    ID
                  </th>

                  <th
                    scope="col"
                    className={CLASSE_COLUNA}
                  >
                    Nome
                  </th>

                  <th
                    scope="col"
                    className={CLASSE_COLUNA}
                  >
                    Usuário
                  </th>

                  <th
                    scope="col"
                    className={CLASSE_COLUNA}
                  >
                    Perfil
                  </th>

                  <th
                    scope="col"
                    className={CLASSE_COLUNA}
                  >
                    Situação
                  </th>

                  <th
                    scope="col"
                    className={`
                      ${CLASSE_COLUNA}
                      text-right
                    `}
                  >
                    Ações
                  </th>
                </tr>
              </thead>

              <tbody
                className="
                  divide-y divide-slate-100
                  dark:divide-slate-700
                "
              >
                {usuariosVisiveis.map((usuario) => {
                  const propriaConta =
                    ehProprioUsuario(
                      usuario,
                      usuarioAutenticadoId,
                    );

                  return (
                    <tr
                      key={usuario.id}
                      className={`
                        transition-colors
                        ${
                          propriaConta
                            ? `
                              bg-blue-50/50
                              dark:bg-blue-950/20
                              hover:bg-blue-50
                              dark:hover:bg-blue-950/30
                            `
                            : `
                              hover:bg-slate-50
                              dark:hover:bg-slate-700/50
                            `
                        }
                      `}
                    >
                      {/* ID */}

                      <td
                        className="
                          whitespace-nowrap
                          px-4 py-4 tabular-nums
                          text-slate-500
                          dark:text-slate-400
                        "
                      >
                        #{usuario.id}
                      </td>

                      {/* Nome */}

                      <td className="px-4 py-4">
                        <UsuarioIdentificacao
                          usuario={usuario}
                          propriaConta={propriaConta}
                        />
                      </td>

                      {/* Username */}

                      <td
                        className="
                          px-4 py-4 wrap-anywhere
                          text-slate-600
                          dark:text-slate-300
                        "
                      >
                        {usuario.username}
                      </td>

                      {/* Perfil */}

                      <td className="px-4 py-4">
                        <UsuarioPerfil
                          perfil={usuario.perfil}
                        />
                      </td>

                      {/* Situação */}

                      <td
                        className="
                          whitespace-nowrap
                          px-4 py-4
                        "
                      >
                        <UsuarioStatus
                          ativo={usuario.ativo}
                        />
                      </td>

                      {/* Ações */}

                      <td className="px-4 py-4">
                        <UsuarioAcoes
                          usuario={usuario}
                          todosUsuarios={todosUsuarios}
                          usuarioAutenticadoId={
                            usuarioAutenticadoId
                          }
                          perfilAutenticado={
                            perfilAutenticado
                          }
                          desabilitado={
                            acoesDesabilitadas
                          }
                          onEditar={onEditar}
                          onRedefinirSenha={
                            onRedefinirSenha
                          }
                          onAlterarStatus={
                            onAlterarStatus
                          }
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Rodapé da listagem */}

          <div
            className="
              min-w-0 border-t border-slate-200
              dark:border-slate-700
              px-3 py-3 sm:px-5
              text-sm tabular-nums wrap-anywhere
              text-slate-500
              dark:text-slate-400
            "
          >
            Exibindo {usuariosVisiveis.length}{' '}
            de {totalFuncionarios}{' '}
            {totalFuncionarios === 1
              ? 'usuário'
              : 'usuários'}
          </div>
        </>
      )}
    </section>
  );
}
