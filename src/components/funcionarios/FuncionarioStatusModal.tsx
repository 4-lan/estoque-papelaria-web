
import { useRef, useState } from 'react';
import type { FormEvent } from 'react';

import {
  X,
  UserCheck,
  UserX,
  UserRound,
  ShieldCheck,
  LoaderCircle,
  AlertCircle,
  AlertTriangle,
  Info,
  Lock,
} from 'lucide-react';

import { useAuth } from '../../hooks/useAuth';

import type {
  UsuarioResponse,
} from '../../types/usuario';

import {
  obterIniciaisUsuario,
  obterNomePerfilUsuario,
  ehProprioUsuario,
  ehUltimoAdministradorAtivo,
  podeAlterarStatusUsuario,
} from '../../utils/funcionarioUtils';

// ==================================================
// TIPOS
// ==================================================

interface FuncionarioStatusModalProps {
  funcionario: UsuarioResponse;
  todosUsuarios: UsuarioResponse[];
  salvando: boolean;
  erro: string;
  resultadoIncerto?: boolean;
  onClose: () => void;
  onConfirmar: (ativo: boolean) => Promise<void>;
}

// ==================================================
// ESTILOS
// ==================================================

const CLASSE_FOCO = `
  transition-colors
  focus-visible:outline-2
  focus-visible:outline-offset-2
  focus-visible:outline-blue-500
`;

const CLASSE_ALERTA_ERRO = `
  flex min-w-0 items-start gap-2
  rounded-lg border border-red-200
  dark:border-red-900
  bg-red-50 dark:bg-red-950/50
  p-3 text-sm wrap-anywhere
  text-red-700 dark:text-red-300
`;

const CLASSE_ALERTA_AVISO = `
  flex min-w-0 items-start gap-2
  rounded-lg border border-amber-200
  dark:border-amber-900
  bg-amber-50 dark:bg-amber-950/50
  p-3 text-sm wrap-anywhere
  text-amber-800 dark:text-amber-300
`;

const CLASSE_ALERTA_INFO = `
  flex min-w-0 items-start gap-2
  rounded-lg border border-blue-200
  dark:border-blue-900
  bg-blue-50 dark:bg-blue-950/50
  p-3 text-sm wrap-anywhere
  text-blue-700 dark:text-blue-300
`;

// ==================================================
// COMPONENTE AUXILIAR — SITUAÇÃO
// ==================================================

function SituacaoUsuario({
  ativo,
}: {
  ativo: boolean;
}) {
  return (
    <span
      className={`
        inline-flex items-center gap-1.5
        rounded-full px-2.5 py-1
        text-xs font-medium
        ${
          ativo
            ? `
              bg-green-100 text-green-700
              dark:bg-green-950/50
              dark:text-green-300
            `
            : `
              bg-red-100 text-red-700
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
// COMPONENTE PRINCIPAL
// ==================================================

export default function FuncionarioStatusModal({
  funcionario,
  todosUsuarios,
  salvando,
  erro,
  resultadoIncerto = false,
  onClose,
  onConfirmar,
}: FuncionarioStatusModalProps) {
  const { usuario: usuarioAutenticado } = useAuth();

  const [confirmado, setConfirmado] =
    useState(false);

  const [enviando, setEnviando] =
    useState(false);

  const [erroLocal, setErroLocal] =
    useState('');

  const [falhaIncertaLocal, setFalhaIncertaLocal] =
    useState(false);

  const operacaoEmAndamento = useRef(false);

  // ==================================================
  // DADOS DA OPERAÇÃO
  // ==================================================

  const desativando = funcionario.ativo;

  const novoStatus = !funcionario.ativo;

  const usuarioAdministrador =
    funcionario.perfil === 'ADMIN';

  const IconeOperacao = desativando
    ? UserX
    : UserCheck;

  const IconePerfil = usuarioAdministrador
    ? ShieldCheck
    : UserRound;

  const titulo = desativando
    ? 'Desativar usuário'
    : 'Reativar usuário';

  // ==================================================
  // PERMISSÕES E PROTEÇÕES
  // ==================================================

  const propriaConta =
    ehProprioUsuario(
      funcionario,
      usuarioAutenticado?.id,
    );

  const ultimoAdministradorAtivo =
    ehUltimoAdministradorAtivo(
      funcionario,
      todosUsuarios,
    );

  const usuarioAtual = todosUsuarios.find(
    (usuario) => usuario.id === funcionario.id,
  );

  const dadosAtualizados =
    usuarioAtual !== undefined &&
    usuarioAtual.nome === funcionario.nome &&
    usuarioAtual.username === funcionario.username &&
    usuarioAtual.perfil === funcionario.perfil &&
    usuarioAtual.ativo === funcionario.ativo;

  const autorizado =
    usuarioAutenticado != null &&
    dadosAtualizados &&
    podeAlterarStatusUsuario(
      funcionario,
      todosUsuarios,
      usuarioAutenticado.id,
      usuarioAutenticado.perfil,
    );

  const processando =
    salvando || enviando;

  const operacaoIncerta =
    resultadoIncerto || falhaIncertaLocal;

  const bloqueado =
    processando ||
    operacaoIncerta ||
    !autorizado;

  const podeConfirmar =
    !bloqueado && confirmado;

  const motivoBloqueio = propriaConta
    ? 'Não é permitido alterar a situação da própria conta.'
    : ultimoAdministradorAtivo
      ? 'O sistema deve possuir pelo menos um administrador ativo.'
      : !dadosAtualizados
        ? 'Os dados deste usuário foram alterados. Feche o modal e consulte a listagem atualizada.'
        : 'Você não possui autorização para alterar a situação deste usuário.';

  // ==================================================
  // FUNÇÕES AUXILIARES
  // ==================================================

  function fecharModal() {
    if (
      processando ||
      operacaoEmAndamento.current
    ) {
      return;
    }

    setConfirmado(false);
    setErroLocal('');

    onClose();
  }

  // ==================================================
  // CONFIRMAÇÃO DA OPERAÇÃO
  // ==================================================

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (
      bloqueado ||
      operacaoEmAndamento.current
    ) {
      return;
    }

    if (!confirmado) {
      setErroLocal(
        'Confirme a alteração da situação do usuário.',
      );

      return;
    }

    operacaoEmAndamento.current = true;

    setEnviando(true);
    setErroLocal('');

    try {
      await onConfirmar(novoStatus);
    } catch {
      setFalhaIncertaLocal(true);

      setErroLocal(
        'Não foi possível confirmar o resultado da operação. Consulte a situação atualizada do usuário antes de tentar novamente.',
      );
    } finally {
      operacaoEmAndamento.current = false;

      setEnviando(false);
      setConfirmado(false);
    }
  }

  // ==================================================
  // INTERFACE
  // ==================================================

  return (
    <div
      className="
        fixed inset-0 z-50 flex
        items-center justify-center
        bg-slate-900/50 dark:bg-black/70
        p-2 sm:p-4
      "
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="usuario-status-titulo"
        aria-busy={processando}
        className="
          flex min-w-0 w-full max-w-lg
          max-h-[calc(100dvh-1rem)]
          sm:max-h-[90dvh]
          flex-col overflow-hidden
          rounded-xl
          bg-white dark:bg-slate-800
          shadow-xl
        "
      >
        {/* Cabeçalho */}

        <div
          className="
            flex min-w-0 shrink-0
            items-start justify-between
            gap-2 sm:gap-4
            border-b border-slate-200
            dark:border-slate-700
            p-3 sm:p-5
          "
        >
          <div className="flex min-w-0 items-center gap-3">
            <div
              className={`
                flex h-10 w-10 shrink-0
                sm:h-11 sm:w-11
                items-center justify-center
                rounded-xl
                ${
                  desativando
                    ? `
                      bg-red-100 text-red-600
                      dark:bg-red-950/50
                      dark:text-red-400
                    `
                    : `
                      bg-green-100 text-green-600
                      dark:bg-green-950/50
                      dark:text-green-400
                    `
                }
              `}
            >
              <IconeOperacao size={23} />
            </div>

            <div className="min-w-0">
              <h2
                id="usuario-status-titulo"
                className="
                  text-base sm:text-lg
                  font-semibold wrap-anywhere
                  text-slate-900
                  dark:text-slate-100
                "
              >
                {titulo}
              </h2>

              <p
                className="
                  mt-1 text-xs sm:text-sm
                  wrap-anywhere
                  text-slate-500
                  dark:text-slate-400
                "
              >
                {desativando
                  ? 'Suspenda o acesso deste usuário.'
                  : 'Restabeleça o acesso deste usuário.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={fecharModal}
            disabled={processando}
            aria-label="Fechar modal"
            className={`
              flex h-11 w-11 shrink-0
              items-center justify-center
              rounded-lg text-slate-400
              enabled:hover:bg-slate-100
              enabled:hover:text-slate-700
              dark:enabled:hover:bg-slate-700
              dark:enabled:hover:text-slate-200
              disabled:cursor-not-allowed
              disabled:opacity-50
              ${CLASSE_FOCO}
            `}
          >
            <X size={20} />
          </button>
        </div>

        <form
          noValidate
          onSubmit={handleSubmit}
          className="
            flex min-h-0 min-w-0
            flex-1 flex-col
          "
        >
          <div
            className="
              min-h-0 min-w-0 flex-1
              space-y-4 sm:space-y-5
              overflow-y-auto overscroll-contain
              p-3 sm:p-5
            "
          >
            {/* Identificação do usuário */}

            <div
              className="
                min-w-0 space-y-3 rounded-lg
                border border-slate-200
                dark:border-slate-700
                bg-slate-50
                dark:bg-slate-900/50
                p-3 sm:p-4
              "
            >
              <div className="flex min-w-0 items-center gap-3">
                <div
                  className={`
                    flex h-11 w-11 shrink-0
                    items-center justify-center
                    rounded-full font-semibold
                    ${
                      usuarioAdministrador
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
                  {obterIniciaisUsuario(
                    funcionario.nome,
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p
                    className="
                      font-semibold wrap-anywhere
                      text-slate-900
                      dark:text-slate-100
                    "
                  >
                    {funcionario.nome}
                  </p>

                  <p
                    className="
                      text-sm wrap-anywhere
                      text-slate-500
                      dark:text-slate-400
                    "
                  >
                    {funcionario.username}
                    {' · #'}
                    {funcionario.id}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`
                    inline-flex items-center gap-1.5
                    rounded-full px-2.5 py-1
                    text-xs font-medium
                    ${
                      usuarioAdministrador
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
                  <IconePerfil size={14} />

                  {obterNomePerfilUsuario(
                    funcionario.perfil,
                  )}
                </span>

                <SituacaoUsuario
                  ativo={funcionario.ativo}
                />

                {propriaConta && (
                  <span
                    className="
                      rounded-full px-2.5 py-1
                      text-xs font-medium
                      bg-slate-200
                      text-slate-700
                      dark:bg-slate-700
                      dark:text-slate-200
                    "
                  >
                    Sua conta
                  </span>
                )}
              </div>
            </div>

            {/* Proteções administrativas */}

            {!autorizado && (
              <div
                role="alert"
                className={CLASSE_ALERTA_ERRO}
              >
                <Lock
                  size={18}
                  className="mt-0.5 shrink-0"
                />

                <div className="min-w-0">
                  <p className="font-semibold">
                    Operação protegida
                  </p>

                  <p className="mt-1">
                    {motivoBloqueio}
                  </p>
                </div>
              </div>
            )}

            {/* Aviso sobre contas administrativas */}

            {usuarioAdministrador && autorizado && (
              <div className={CLASSE_ALERTA_AVISO}>
                <ShieldCheck
                  size={20}
                  className="mt-0.5 shrink-0"
                />

                <div className="min-w-0">
                  <p className="font-semibold">
                    Conta administrativa
                  </p>

                  <p className="mt-1">
                    {desativando
                      ? 'Você está suspendendo o acesso de outro administrador. Confirme se esta é a conta correta.'
                      : 'Este usuário recuperará o acesso administrativo completo ao sistema após a reativação.'}
                  </p>
                </div>
              </div>
            )}

            {/* Transição de situação */}

            <div
              className="
                grid min-w-0 grid-cols-2 gap-3
                rounded-lg
                border border-slate-200
                dark:border-slate-700
                p-3 sm:p-4
              "
            >
              <div className="min-w-0 space-y-2">
                <p
                  className="
                    text-xs font-medium
                    text-slate-500
                    dark:text-slate-400
                  "
                >
                  Situação atual
                </p>

                <SituacaoUsuario
                  ativo={funcionario.ativo}
                />
              </div>

              <div className="min-w-0 space-y-2">
                <p
                  className="
                    text-xs font-medium
                    text-slate-500
                    dark:text-slate-400
                  "
                >
                  Nova situação
                </p>

                <SituacaoUsuario
                  ativo={novoStatus}
                />
              </div>
            </div>

            {/* Consequências da operação */}

            <div
              className={
                desativando
                  ? CLASSE_ALERTA_AVISO
                  : CLASSE_ALERTA_INFO
              }
            >
              {desativando ? (
                <AlertTriangle
                  size={21}
                  className="mt-0.5 shrink-0"
                />
              ) : (
                <Info
                  size={21}
                  className="mt-0.5 shrink-0"
                />
              )}

              <div className="min-w-0">
                <p className="font-semibold">
                  {desativando
                    ? 'Consequências da desativação'
                    : 'Consequências da reativação'}
                </p>

                {desativando ? (
                  <ul className="mt-2 list-disc space-y-2 pl-4">
                    <li>
                      O usuário não poderá realizar
                      novos logins.
                    </li>

                    <li>
                      As sessões anteriores perderão
                      a validade.
                    </li>

                    <li>
                      O acesso às operações protegidas
                      será bloqueado.
                    </li>

                    <li>
                      O histórico de vendas e
                      movimentações será preservado.
                    </li>

                    <li>
                      O usuário poderá ser reativado
                      posteriormente.
                    </li>
                  </ul>
                ) : (
                  <ul className="mt-2 list-disc space-y-2 pl-4">
                    <li>
                      O usuário poderá realizar um
                      novo login.
                    </li>

                    <li>
                      As sessões anteriores não
                      serão restauradas.
                    </li>

                    <li>
                      As permissões do perfil atual
                      serão restabelecidas.
                    </li>

                    <li>
                      A senha cadastrada será
                      preservada.
                    </li>

                    <li>
                      O histórico de operações
                      permanecerá intacto.
                    </li>
                  </ul>
                )}
              </div>
            </div>

            {/* Confirmação */}

            <label
              className={`
                flex min-w-0 items-start gap-3
                rounded-lg border border-slate-200
                dark:border-slate-700
                bg-white dark:bg-slate-900/50
                p-3 transition-colors
                ${
                  bloqueado
                    ? 'cursor-not-allowed opacity-60'
                    : `
                      cursor-pointer
                      hover:bg-slate-50
                      dark:hover:bg-slate-700/50
                    `
                }
              `}
            >
              <input
                type="checkbox"
                checked={confirmado}
                disabled={bloqueado}
                onChange={(event) => {
                  setConfirmado(event.target.checked);
                  setErroLocal('');
                }}
                className={`
                  mt-0.5 h-5 w-5 shrink-0
                  disabled:cursor-not-allowed
                  ${
                    desativando
                      ? 'accent-red-600'
                      : 'accent-green-600'
                  }
                  ${CLASSE_FOCO}
                `}
              />

              <span
                className="
                  min-w-0 text-sm wrap-anywhere
                  text-slate-700
                  dark:text-slate-200
                "
              >
                {desativando
                  ? 'Confirmo a desativação deste usuário e estou ciente das consequências.'
                  : 'Confirmo a reativação do acesso deste usuário.'}
              </span>
            </label>

            {/* Erros */}

            {(erroLocal || erro) && (
              <div
                role="alert"
                className={CLASSE_ALERTA_ERRO}
              >
                <AlertCircle
                  size={18}
                  className="mt-0.5 shrink-0"
                />

                <p className="min-w-0">
                  {erroLocal || erro}
                </p>
              </div>
            )}

            {/* Resultado incerto */}

            {operacaoIncerta && (
              <div
                role="alert"
                className={CLASSE_ALERTA_AVISO}
              >
                <AlertTriangle
                  size={18}
                  className="mt-0.5 shrink-0"
                />

                <div className="min-w-0">
                  <p className="font-semibold">
                    Resultado da operação incerto
                  </p>

                  <p className="mt-1">
                    A situação do usuário pode ter
                    sido alterada no servidor.
                  </p>

                  <p className="mt-2">
                    Feche este modal e utilize a
                    verificação disponível na página
                    de usuários antes de realizar
                    outra tentativa.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Rodapé */}

          <div
            className="
              flex min-w-0 shrink-0
              flex-col-reverse gap-2
              sm:flex-row sm:justify-end sm:gap-3
              border-t border-slate-200
              dark:border-slate-700
              bg-slate-50
              dark:bg-slate-900/50
              p-3 sm:p-5
            "
          >
            <button
              type="button"
              onClick={fecharModal}
              disabled={processando}
              className={`
                min-h-11 w-full sm:w-auto
                rounded-lg
                border border-slate-300
                dark:border-slate-600
                bg-white dark:bg-slate-800
                px-4 py-2.5
                text-sm font-medium
                text-slate-700
                dark:text-slate-200
                enabled:hover:bg-slate-100
                dark:enabled:hover:bg-slate-700
                disabled:cursor-not-allowed
                disabled:opacity-50
                ${CLASSE_FOCO}
              `}
            >
              {operacaoIncerta
                ? 'Fechar'
                : 'Cancelar'}
            </button>

            <button
              type="submit"
              disabled={!podeConfirmar}
              className={`
                inline-flex min-h-11
                w-full sm:w-auto
                items-center justify-center
                gap-2 rounded-lg
                px-4 py-2.5
                text-sm font-medium text-white
                disabled:cursor-not-allowed
                disabled:opacity-50
                ${
                  desativando
                    ? `
                      bg-red-600
                      enabled:hover:bg-red-700
                    `
                    : `
                      bg-green-600
                      enabled:hover:bg-green-700
                    `
                }
                ${CLASSE_FOCO}
              `}
            >
              {processando ? (
                <LoaderCircle
                  size={18}
                  className="shrink-0 animate-spin"
                />
              ) : (
                <IconeOperacao
                  size={18}
                  className="shrink-0"
                />
              )}

              {processando
                ? desativando
                  ? 'Desativando...'
                  : 'Reativando...'
                : titulo}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
