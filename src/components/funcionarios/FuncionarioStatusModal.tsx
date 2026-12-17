import {
  useRef,
  useState,
} from 'react';

import type {
  FormEvent,
} from 'react';

import {
  X,
  UserCheck,
  UserX,
  AlertTriangle,
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
  ArrowRight,
} from 'lucide-react';

import type {
  UsuarioResponse,
} from '../../types/usuario';

import {
  obterIniciaisFuncionario,
} from '../../utils/funcionarioUtils';

interface FuncionarioStatusModalProps {
  funcionario: UsuarioResponse;
  salvando: boolean;
  erro: string;
  resultadoIncerto?: boolean;
  onClose: () => void;
  onConfirmar: (
    ativo: boolean,
  ) => Promise<void>;
}

const CLASSE_FOCO = `
  transition-colors
  focus-visible:outline-2
  focus-visible:outline-offset-2
  focus-visible:outline-blue-500
`;

const CLASSE_STATUS_ATIVO = `
  bg-green-100 text-green-700
  dark:bg-green-950/50
  dark:text-green-300
`;

const CLASSE_STATUS_INATIVO = `
  bg-red-100 text-red-700
  dark:bg-red-950/50
  dark:text-red-300
`;

const CLASSE_ALERTA_ERRO = `
  flex items-start gap-2 rounded-lg
  border border-red-200
  dark:border-red-900
  bg-red-50 dark:bg-red-950/50
  p-3 text-sm
  text-red-700 dark:text-red-300
`;

const CLASSE_ALERTA_AVISO = `
  border-amber-200
  dark:border-amber-900
  bg-amber-50 dark:bg-amber-950/50
  text-amber-800 dark:text-amber-300
`;

const CLASSE_ALERTA_SUCESSO = `
  border-green-200
  dark:border-green-900
  bg-green-50 dark:bg-green-950/50
  text-green-800 dark:text-green-300
`;

export default function FuncionarioStatusModal({
  funcionario,
  salvando,
  erro,
  resultadoIncerto = false,
  onClose,
  onConfirmar,
}: FuncionarioStatusModalProps) {
  const [confirmado, setConfirmado] =
    useState(false);

  const [enviando, setEnviando] =
    useState(false);

  const [erroLocal, setErroLocal] =
    useState('');

  const [
    falhaIncertaLocal,
    setFalhaIncertaLocal,
  ] = useState(false);

  const operacaoEmAndamento =
    useRef(false);

  const desativando =
    funcionario.ativo;

  const novoStatus =
    !funcionario.ativo;

  const administradorProtegido =
    funcionario.perfil !== 'FUNCIONARIO';

  const processando =
    salvando || enviando;

  const operacaoIncerta =
    resultadoIncerto ||
    falhaIncertaLocal;

  const bloqueado =
    processando ||
    administradorProtegido ||
    operacaoIncerta;

  const podeConfirmar =
    !bloqueado && confirmado;

  const titulo = desativando
    ? 'Desativar funcionário'
    : 'Reativar funcionário';

  const IconeTitulo = desativando
    ? UserX
    : UserCheck;

  const consequencias = desativando
    ? [
        'O funcionário não poderá acessar o sistema.',
        'Os tokens de acesso anteriores serão invalidados.',
        'O histórico de vendas será preservado.',
        'O funcionário poderá ser reativado posteriormente.',
      ]
    : [
        'O funcionário poderá acessar o sistema novamente.',
        'A senha atual será mantida.',
        'As permissões de funcionário serão mantidas.',
        'Será necessário realizar um novo login.',
      ];

  function fecharModal() {
    if (
      processando ||
      operacaoEmAndamento.current
    ) {
      return;
    }

    setConfirmado(false);
    onClose();
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (
      !podeConfirmar ||
      operacaoEmAndamento.current
    ) {
      return;
    }

    operacaoEmAndamento.current = true;
    setEnviando(true);
    setErroLocal('');

    try {
      await onConfirmar(novoStatus);
    } catch {
      setFalhaIncertaLocal(true);
      setConfirmado(false);

      setErroLocal(
        'Não foi possível confirmar o resultado da operação. Consulte a situação atual do funcionário antes de tentar novamente.',
      );
    } finally {
      operacaoEmAndamento.current = false;
      setEnviando(false);
    }
  }

  return (
    <div
      className="
        fixed inset-0 z-50 flex
        items-center justify-center
        bg-slate-900/50 dark:bg-black/70
        p-4
      "
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="funcionario-status-titulo"
        aria-busy={processando}
        className="
          flex max-h-[90vh] w-full max-w-lg
          flex-col overflow-hidden rounded-xl
          bg-white dark:bg-slate-800
          shadow-xl
        "
      >
        {/* Cabeçalho */}

        <div
          className="
            flex items-start justify-between
            gap-4 border-b border-slate-200
            dark:border-slate-700 p-5
          "
        >
          <div className="flex items-center gap-3">
            <div
              className={`
                flex h-11 w-11 shrink-0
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
              <IconeTitulo size={23} />
            </div>

            <div>
              <h2
                id="funcionario-status-titulo"
                className="
                  text-lg font-semibold
                  text-slate-900 dark:text-slate-100
                "
              >
                {titulo}
              </h2>

              <p
                className="
                  mt-1 text-sm
                  text-slate-500 dark:text-slate-400
                "
              >
                {desativando
                  ? 'Bloqueie o acesso deste funcionário.'
                  : 'Restabeleça o acesso deste funcionário.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={fecharModal}
            disabled={processando}
            aria-label="Fechar modal"
            className={`
              rounded-lg p-2 text-slate-400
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
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="space-y-5 overflow-y-auto p-5">

            {/* Funcionário selecionado */}

            <div
              className="
                flex flex-wrap items-center
                gap-3 rounded-lg
                border border-slate-200
                dark:border-slate-700
                bg-slate-50 dark:bg-slate-900/50
                p-4
              "
            >
              <div
                className="
                  flex h-11 w-11 shrink-0
                  items-center justify-center
                  rounded-full bg-blue-100
                  dark:bg-blue-950/50
                  font-semibold text-blue-700
                  dark:text-blue-300
                "
              >
                {obterIniciaisFuncionario(
                  funcionario.nome,
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p
                  className="
                    break-words font-semibold
                    text-slate-900 dark:text-slate-100
                  "
                >
                  {funcionario.nome}
                </p>

                <p
                  className="
                    break-all text-sm
                    text-slate-500 dark:text-slate-400
                  "
                >
                  {funcionario.username}
                  {' · #'}
                  {funcionario.id}
                </p>
              </div>

              <span
                className={`
                  rounded-full px-2.5 py-1
                  text-xs font-medium
                  ${
                    funcionario.ativo
                      ? CLASSE_STATUS_ATIVO
                      : CLASSE_STATUS_INATIVO
                  }
                `}
              >
                {funcionario.ativo
                  ? 'Ativo'
                  : 'Inativo'}
              </span>
            </div>

            {/* Proteção do administrador */}

            {administradorProtegido && (
              <div
                role="alert"
                className={CLASSE_ALERTA_ERRO}
              >
                <AlertCircle
                  size={18}
                  className="mt-0.5 shrink-0"
                />

                A situação da conta do
                administrador não pode ser
                alterada neste módulo.
              </div>
            )}

            {/* Transição de situação */}

            <div
              className="
                rounded-lg border border-slate-200
                dark:border-slate-700
                bg-white dark:bg-slate-900/50
                p-4
              "
            >
              <p
                className="
                  mb-3 text-sm font-semibold
                  text-slate-700 dark:text-slate-200
                "
              >
                Alteração de situação
              </p>

              <div className="flex items-center justify-center gap-5">
                <div className="text-center">
                  <p
                    className="
                      mb-2 text-xs
                      text-slate-500 dark:text-slate-400
                    "
                  >
                    Situação atual
                  </p>

                  <span
                    className={`
                      inline-flex rounded-full
                      px-4 py-1.5 text-sm font-medium
                      ${
                        funcionario.ativo
                          ? CLASSE_STATUS_ATIVO
                          : CLASSE_STATUS_INATIVO
                      }
                    `}
                  >
                    {funcionario.ativo
                      ? 'Ativo'
                      : 'Inativo'}
                  </span>
                </div>

                <ArrowRight
                  size={22}
                  className="shrink-0 text-slate-400"
                />

                <div className="text-center">
                  <p
                    className="
                      mb-2 text-xs
                      text-slate-500 dark:text-slate-400
                    "
                  >
                    Nova situação
                  </p>

                  <span
                    className={`
                      inline-flex rounded-full
                      px-4 py-1.5 text-sm font-medium
                      ${
                        novoStatus
                          ? CLASSE_STATUS_ATIVO
                          : CLASSE_STATUS_INATIVO
                      }
                    `}
                  >
                    {novoStatus
                      ? 'Ativo'
                      : 'Inativo'}
                  </span>
                </div>
              </div>
            </div>

            {/* Consequências da operação */}

            <div
              className={`
                rounded-lg border p-4
                ${
                  desativando
                    ? CLASSE_ALERTA_AVISO
                    : CLASSE_ALERTA_SUCESSO
                }
              `}
            >
              <div className="mb-3 flex items-center gap-2">
                {desativando ? (
                  <AlertTriangle
                    size={20}
                    className="shrink-0 dark:text-amber-400"
                  />
                ) : (
                  <CheckCircle2
                    size={20}
                    className="shrink-0 dark:text-green-400"
                  />
                )}

                <p
                  className={`
                    text-sm font-semibold
                    ${
                      desativando
                        ? 'dark:text-amber-200'
                        : 'dark:text-green-200'
                    }
                  `}
                >
                  {desativando
                    ? 'Consequências da desativação'
                    : 'Consequências da reativação'}
                </p>
              </div>

              <ul className="list-disc space-y-2 pl-5 text-sm">
                {consequencias.map(
                  (consequencia) => (
                    <li key={consequencia}>
                      {consequencia}
                    </li>
                  ),
                )}
              </ul>
            </div>

            {/* Confirmação */}

            <label
              className={`
                flex items-start gap-3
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
                onChange={(event) => {
                  setConfirmado(
                    event.target.checked,
                  );

                  setErroLocal('');
                }}
                disabled={bloqueado}
                className={`
                  mt-0.5 h-4 w-4 shrink-0
                  disabled:cursor-not-allowed
                  ${CLASSE_FOCO}
                  ${
                    desativando
                      ? 'accent-red-600 dark:accent-red-500'
                      : 'accent-green-600 dark:accent-green-500'
                  }
                `}
              />

              <span
                className="
                  text-sm text-slate-700
                  dark:text-slate-200
                "
              >
                {desativando
                  ? 'Confirmo a desativação deste funcionário.'
                  : 'Confirmo a reativação deste funcionário.'}
              </span>
            </label>

            {/* Erros da operação */}

            {(erroLocal || erro) && (
              <div
                role="alert"
                className={CLASSE_ALERTA_ERRO}
              >
                <AlertCircle
                  size={18}
                  className="mt-0.5 shrink-0"
                />

                <p>{erroLocal || erro}</p>
              </div>
            )}

            {/* Resultado incerto */}

            {operacaoIncerta && (
              <div
                role="alert"
                className={`
                  rounded-lg border p-4 text-sm
                  ${CLASSE_ALERTA_AVISO}
                `}
              >
                <p
                  className="
                    font-semibold
                    dark:text-amber-200
                  "
                >
                  Resultado da operação incerto
                </p>

                <p className="mt-1">
                  A situação do funcionário
                  pode ter sido alterada no
                  servidor. Feche este modal
                  e consulte os dados atualizados
                  antes de realizar outra operação.
                </p>
              </div>
            )}
          </div>

          {/* Rodapé */}

          <div
            className="
              flex flex-wrap justify-end gap-3
              border-t border-slate-200
              dark:border-slate-700
              bg-slate-50 dark:bg-slate-900/50
              p-5
            "
          >
            <button
              type="button"
              onClick={fecharModal}
              disabled={processando}
              className={`
                rounded-lg border border-slate-300
                dark:border-slate-600
                bg-white dark:bg-slate-800
                px-4 py-2.5 text-sm font-medium
                text-slate-700 dark:text-slate-200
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
                inline-flex items-center
                justify-center gap-2 rounded-lg
                px-4 py-2.5 text-sm font-medium
                text-white
                disabled:cursor-not-allowed
                disabled:opacity-50
                ${CLASSE_FOCO}
                ${
                  desativando
                    ? 'bg-red-700 enabled:hover:bg-red-800'
                    : 'bg-green-700 enabled:hover:bg-green-800'
                }
              `}
            >
              {processando ? (
                <LoaderCircle
                  size={18}
                  className="animate-spin"
                />
              ) : (
                <IconeTitulo size={18} />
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