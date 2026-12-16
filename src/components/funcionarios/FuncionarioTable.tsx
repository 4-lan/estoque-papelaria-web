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
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
        <div className="flex items-center gap-2">
          <Users
            size={20}
            className="text-blue-600"
          />

          <h2 className="font-semibold text-slate-800">
            Funcionários cadastrados
          </h2>
        </div>

        {!carregando && !erro && (
          <span className="text-sm text-slate-500">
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
          className="flex flex-col items-center justify-center gap-3 px-5 py-16"
        >
          <LoaderCircle
            size={32}
            className="animate-spin text-blue-600"
          />

          <p className="text-sm text-slate-500">
            Carregando funcionários...
          </p>
        </div>
      ) : erro ? (
        <div
          role="alert"
          className="flex flex-col items-center justify-center gap-3 px-5 py-16 text-center"
        >
          <AlertCircle
            size={36}
            className="text-red-500"
          />

          <h3 className="font-semibold text-slate-800">
            Não foi possível carregar os funcionários
          </h3>

          <p className="max-w-md text-sm text-slate-500">
            {erro}
          </p>

          <button
            type="button"
            onClick={onRetry}
            disabled={carregando}
            className="mt-2 inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Tentar novamente
          </button>
        </div>
      ) : funcionariosVisiveis.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 px-5 py-16 text-center">
          {totalFuncionarios === 0 ? (
            <Users
              size={40}
              className="text-slate-300"
            />
          ) : (
            <SearchX
              size={40}
              className="text-slate-300"
            />
          )}

          <h3 className="font-semibold text-slate-800">
            {totalFuncionarios === 0
              ? 'Nenhum funcionário cadastrado'
              : 'Nenhum funcionário encontrado'}
          </h3>

          <p className="text-sm text-slate-500">
            {totalFuncionarios === 0
              ? 'Cadastre um funcionário para começar.'
              : 'Tente alterar ou limpar os filtros aplicados.'}
          </p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr>
                  <th
                    scope="col"
                    className="px-5 py-3 font-medium text-slate-600"
                  >
                    ID
                  </th>

                  <th
                    scope="col"
                    className="px-5 py-3 font-medium text-slate-600"
                  >
                    Funcionário
                  </th>

                  <th
                    scope="col"
                    className="px-5 py-3 font-medium text-slate-600"
                  >
                    Usuário
                  </th>

                  <th
                    scope="col"
                    className="px-5 py-3 font-medium text-slate-600"
                  >
                    Situação
                  </th>

                  <th
                    scope="col"
                    className="px-5 py-3 text-right font-medium text-slate-600"
                  >
                    Ações
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {funcionariosVisiveis.map(
                  (funcionario) => (
                    <tr
                      key={funcionario.id}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                        #{funcionario.id}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700">
                            {obterIniciaisFuncionario(
                              funcionario.nome,
                            )}
                          </div>

                          <div className="min-w-0">
                            <p className="break-words font-medium text-slate-900">
                              {funcionario.nome}
                            </p>

                            <p className="text-xs text-slate-500">
                              Funcionário
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="break-all px-5 py-4 text-slate-600">
                        {funcionario.username}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
                            funcionario.ativo
                              ? 'bg-green-100 text-green-700'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          <span
                            className={`h-2 w-2 rounded-full ${
                              funcionario.ativo
                                ? 'bg-green-500'
                                : 'bg-red-500'
                            }`}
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
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-blue-200 text-blue-600 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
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
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-amber-200 text-amber-600 transition hover:bg-amber-50 disabled:cursor-not-allowed disabled:opacity-50"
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
                            className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition disabled:cursor-not-allowed disabled:opacity-50 ${
                              funcionario.ativo
                                ? 'border-red-200 text-red-600 hover:bg-red-50'
                                : 'border-green-200 text-green-600 hover:bg-green-50'
                            }`}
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

          <div className="border-t border-slate-200 px-5 py-3 text-sm text-slate-500">
            Exibindo {funcionariosVisiveis.length}{' '}
            de {totalFuncionarios} funcionários
          </div>
        </>
      )}
    </div>
  );
}