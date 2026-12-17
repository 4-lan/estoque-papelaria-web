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
} from 'lucide-react';

import type {
  UsuarioResponse,
} from '../../types/usuario';

import {
  obterIniciaisFuncionario,
} from '../../utils/funcionarioUtils';

interface FuncionarioTableProps {
  funcionarios: UsuarioResponse[];
  totalFuncionarios: number;
  carregando: boolean;
  erro: string;
  bloqueado?: boolean;
  onRetry: () => void;
  onEditar: (
    funcionario: UsuarioResponse,
  ) => void;
  onRedefinirSenha: (
    funcionario: UsuarioResponse,
  ) => void;
  onAlterarStatus: (
    funcionario: UsuarioResponse,
  ) => void;
}

const CLASSE_FOCO = `
  transition-colors
  focus-visible:outline-2
  focus-visible:outline-offset-2
  focus-visible:outline-blue-500
`;

const CLASSE_ACAO = `
  inline-flex h-9 w-9 shrink-0
  items-center justify-center
  rounded-lg border
  disabled:cursor-not-allowed
  disabled:opacity-50
  ${CLASSE_FOCO}
`;

const CLASSE_COLUNA = `
  px-5 py-3 font-medium
  text-slate-600 dark:text-slate-400
`;

export default function FuncionarioTable({
  funcionarios,
  totalFuncionarios,
  carregando,
  erro,
  bloqueado = false,
  onRetry,
  onEditar,
  onRedefinirSenha,
  onAlterarStatus,
}: FuncionarioTableProps) {
  const funcionariosVisiveis =
    funcionarios.filter(
      (usuario) =>
        usuario.perfil === 'FUNCIONARIO',
    );

  const acoesDesabilitadas =
    carregando || bloqueado || Boolean(erro);

  return (
    <div
      aria-busy={carregando}
      className="
        overflow-hidden rounded-xl
        border border-slate-200
        dark:border-slate-700
        bg-white dark:bg-slate-800
        shadow-sm transition-colors
      "
    >
      <div
        className="
          flex flex-wrap items-center
          justify-between gap-3
          border-b border-slate-200
          dark:border-slate-700
          px-5 py-4
        "
      >
        <div className="flex items-center gap-2">
          <Users
            size={20}
            className="
              text-blue-600 dark:text-blue-400
            "
          />

          <h2
            className="
              font-semibold
              text-slate-800 dark:text-slate-100
            "
          >
            Funcionários cadastrados
          </h2>
        </div>

        {!carregando && !erro && (
          <span
            className="
              text-sm text-slate-500
              dark:text-slate-400
            "
          >
            {funcionariosVisiveis.length}{' '}
            {funcionariosVisiveis.length === 1
              ? 'registro'
              : 'registros'}
          </span>
        )}
      </div>

      {carregando ? (
        <div
          role="status"
          className="
            flex flex-col items-center
            justify-center gap-3 px-5 py-16
          "
        >
          <LoaderCircle
            size={32}
            className="
              animate-spin text-blue-600
              dark:text-blue-400
            "
          />

          <p
            className="
              text-sm text-slate-500
              dark:text-slate-400
            "
          >
            Carregando funcionários...
          </p>
        </div>
      ) : erro ? (
        <div
          role="alert"
          className="
            flex flex-col items-center
            justify-center gap-3
            px-5 py-16 text-center
          "
        >
          <AlertCircle
            size={36}
            className="
              text-red-500 dark:text-red-400
            "
          />

          <h3
            className="
              font-semibold
              text-slate-800 dark:text-slate-100
            "
          >
            Não foi possível carregar os funcionários
          </h3>

          <p
            className="
              max-w-md text-sm
              text-slate-500 dark:text-slate-400
            "
          >
            {erro}
          </p>

          <button
            type="button"
            onClick={onRetry}
            disabled={carregando}
            className={`
              mt-2 inline-flex items-center
              gap-2 rounded-lg
              border border-slate-300
              dark:border-slate-600
              bg-white dark:bg-slate-800
              px-4 py-2 text-sm font-medium
              text-slate-700 dark:text-slate-200
              enabled:hover:bg-slate-50
              dark:enabled:hover:bg-slate-700
              disabled:cursor-not-allowed
              disabled:opacity-50
              ${CLASSE_FOCO}
            `}
          >
            <RefreshCw size={16} />
            Tentar novamente
          </button>
        </div>
      ) : funcionariosVisiveis.length === 0 ? (
        <div
          className="
            flex flex-col items-center
            justify-center gap-3
            px-5 py-16 text-center
          "
        >
          {totalFuncionarios === 0 ? (
            <Users
              size={40}
              className="
                text-slate-300 dark:text-slate-500
              "
            />
          ) : (
            <SearchX
              size={40}
              className="
                text-slate-300 dark:text-slate-500
              "
            />
          )}

          <h3
            className="
              font-semibold
              text-slate-800 dark:text-slate-100
            "
          >
            {totalFuncionarios === 0
              ? 'Nenhum funcionário cadastrado'
              : 'Nenhum funcionário encontrado'}
          </h3>

          <p
            className="
              text-sm text-slate-500
              dark:text-slate-400
            "
          >
            {totalFuncionarios === 0
              ? 'Cadastre um funcionário para começar.'
              : 'Tente alterar ou limpar os filtros aplicados.'}
          </p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead
                className="
                  border-b border-slate-200
                  dark:border-slate-700
                  bg-slate-50 dark:bg-slate-900/50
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
                    Funcionário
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
                {funcionariosVisiveis.map(
                  (funcionario) => (
                    <tr
                      key={funcionario.id}
                      className="
                        transition-colors
                        hover:bg-slate-50
                        dark:hover:bg-slate-700/50
                      "
                    >
                      <td
                        className="
                          whitespace-nowrap
                          px-5 py-4
                          text-slate-500
                          dark:text-slate-400
                        "
                      >
                        #{funcionario.id}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div
                            className="
                              flex h-10 w-10 shrink-0
                              items-center justify-center
                              rounded-full
                              bg-blue-100
                              dark:bg-blue-950/50
                              text-sm font-semibold
                              text-blue-700
                              dark:text-blue-300
                            "
                          >
                            {obterIniciaisFuncionario(
                              funcionario.nome,
                            )}
                          </div>

                          <div className="min-w-0">
                            <p
                              className="
                                break-words font-medium
                                text-slate-900
                                dark:text-slate-100
                              "
                            >
                              {funcionario.nome}
                            </p>

                            <p
                              className="
                                text-xs text-slate-500
                                dark:text-slate-400
                              "
                            >
                              Funcionário
                            </p>
                          </div>
                        </div>
                      </td>

                      <td
                        className="
                          break-all px-5 py-4
                          text-slate-600
                          dark:text-slate-300
                        "
                      >
                        {funcionario.username}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        <span
                          className={`
                            inline-flex items-center
                            gap-1.5 rounded-full
                            px-2.5 py-1
                            text-xs font-medium
                            ${
                              funcionario.ativo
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
                            className={`
                              h-2 w-2 rounded-full
                              ${
                                funcionario.ativo
                                  ? 'bg-green-500 dark:bg-green-400'
                                  : 'bg-red-500 dark:bg-red-400'
                              }
                            `}
                          />

                          {funcionario.ativo
                            ? 'Ativo'
                            : 'Inativo'}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              onEditar(funcionario)
                            }
                            disabled={acoesDesabilitadas}
                            title="Editar funcionário"
                            aria-label={`Editar ${funcionario.nome}`}
                            className={`
                              ${CLASSE_ACAO}
                              border-blue-200
                              dark:border-blue-900
                              text-blue-600
                              dark:text-blue-400
                              enabled:hover:bg-blue-50
                              dark:enabled:hover:bg-blue-950/50
                            `}
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              onRedefinirSenha(
                                funcionario,
                              )
                            }
                            disabled={acoesDesabilitadas}
                            title="Redefinir senha"
                            aria-label={`Redefinir senha de ${funcionario.nome}`}
                            className={`
                              ${CLASSE_ACAO}
                              border-amber-200
                              dark:border-amber-900
                              text-amber-600
                              dark:text-amber-400
                              enabled:hover:bg-amber-50
                              dark:enabled:hover:bg-amber-950/50
                            `}
                          >
                            <KeyRound size={16} />
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              onAlterarStatus(
                                funcionario,
                              )
                            }
                            disabled={acoesDesabilitadas}
                            title={
                              funcionario.ativo
                                ? 'Desativar funcionário'
                                : 'Reativar funcionário'
                            }
                            aria-label={`${
                              funcionario.ativo
                                ? 'Desativar'
                                : 'Reativar'
                            } ${funcionario.nome}`}
                            className={`
                              ${CLASSE_ACAO}
                              ${
                                funcionario.ativo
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
                            {funcionario.ativo ? (
                              <UserX size={16} />
                            ) : (
                              <UserCheck size={16} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ),
                )}
              </tbody>
            </table>
          </div>

          <div
            className="
              border-t border-slate-200
              dark:border-slate-700
              px-5 py-3 text-sm
              text-slate-500 dark:text-slate-400
            "
          >
            Exibindo {funcionariosVisiveis.length}{' '}
            de {totalFuncionarios} funcionários
          </div>
        </>
      )}
    </div>
  );
}