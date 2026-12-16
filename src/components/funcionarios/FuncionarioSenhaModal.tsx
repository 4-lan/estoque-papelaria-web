import {
  useRef,
  useState,
} from 'react';

import type {
  FormEvent,
} from 'react';

import {
  X,
  KeyRound,
  Eye,
  EyeOff,
  LoaderCircle,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Circle,
} from 'lucide-react';

import type {
  UsuarioResponse,
  UsuarioSenhaUpdate,
} from '../../types/usuario';

import {
  FUNCIONARIO_LIMITES,
  calcularBytesSenha,
  validarSenhaFuncionario,
  validarConfirmacaoSenha,
  obterIniciaisFuncionario,
} from '../../utils/funcionarioUtils';

interface FuncionarioSenhaModalProps {
  funcionario: UsuarioResponse;
  salvando: boolean;
  erro: string;
  resultadoIncerto?: boolean;
  onClose: () => void;
  onSalvar: (
    dados: UsuarioSenhaUpdate,
  ) => Promise<void>;
}

const classeCampo =
  'w-full rounded-lg border border-slate-300 px-3 py-2.5 pr-11 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-100';

export default function FuncionarioSenhaModal({
  funcionario,
  salvando,
  erro,
  resultadoIncerto = false,
  onClose,
  onSalvar,
}: FuncionarioSenhaModalProps) {
  const [novaSenha, setNovaSenha] =
    useState('');

  const [
    confirmacaoSenha,
    setConfirmacaoSenha,
  ] = useState('');

  const [
    mostrarSenha,
    setMostrarSenha,
  ] = useState(false);

  const [
    mostrarConfirmacao,
    setMostrarConfirmacao,
  ] = useState(false);

  const [
    confirmado,
    setConfirmado,
  ] = useState(false);

  const [
    erroSenha,
    setErroSenha,
  ] = useState('');

  const [
    erroConfirmacao,
    setErroConfirmacao,
  ] = useState('');

  const [
    erroLocal,
    setErroLocal,
  ] = useState('');

  const [
    enviando,
    setEnviando,
  ] = useState(false);

  const [
    falhaIncertaLocal,
    setFalhaIncertaLocal,
  ] = useState(false);

  const operacaoEmAndamento =
    useRef(false);

  const processando =
    salvando || enviando;

  const administradorProtegido =
    funcionario.perfil !== 'FUNCIONARIO';

  const operacaoIncerta =
    resultadoIncerto ||
    falhaIncertaLocal;

  const bloqueado =
    processando ||
    administradorProtegido ||
    operacaoIncerta;

  const bytesSenha =
    calcularBytesSenha(novaSenha);

  const senhaValida =
    validarSenhaFuncionario(
      novaSenha,
    ) === null;

  const confirmacaoValida =
    validarConfirmacaoSenha(
      novaSenha,
      confirmacaoSenha,
    ) === null;

  const podeSalvar =
    !bloqueado &&
    confirmado &&
    senhaValida &&
    confirmacaoValida;

  const requisitos = [
    {
      descricao: 'Mínimo de 8 caracteres',
      valido:
        novaSenha.length >=
        FUNCIONARIO_LIMITES.senhaMinima,
    },
    {
      descricao: 'Máximo de 64 caracteres',
      valido:
        novaSenha.length > 0 &&
        novaSenha.length <=
          FUNCIONARIO_LIMITES.senhaMaxima,
    },
    {
      descricao: 'Máximo de 72 bytes UTF-8',
      valido:
        novaSenha.length > 0 &&
        bytesSenha <=
          FUNCIONARIO_LIMITES.senhaMaximoBytes,
    },
    {
      descricao: 'Senha não está em branco',
      valido:
        novaSenha.trim().length > 0,
    },
    {
      descricao: 'As senhas coincidem',
      valido:
        novaSenha.length > 0 &&
        confirmacaoValida,
    },
  ];

  function fecharModal() {
    if (
      processando ||
      operacaoEmAndamento.current
    ) {
      return;
    }

    setNovaSenha('');
    setConfirmacaoSenha('');
    setMostrarSenha(false);
    setMostrarConfirmacao(false);
    setConfirmado(false);

    onClose();
  }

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

    const validacaoSenha =
      validarSenhaFuncionario(
        novaSenha,
      );

    const validacaoConfirmacao =
      validarConfirmacaoSenha(
        novaSenha,
        confirmacaoSenha,
      );

    setErroSenha(
      validacaoSenha ?? '',
    );

    setErroConfirmacao(
      validacaoConfirmacao ?? '',
    );

    setErroLocal('');

    if (
      validacaoSenha ||
      validacaoConfirmacao
    ) {
      return;
    }

    if (!confirmado) {
      setErroLocal(
        'Confirme a redefinição da senha.',
      );

      return;
    }

    operacaoEmAndamento.current = true;
    setEnviando(true);

    setMostrarSenha(false);
    setMostrarConfirmacao(false);

    try {
      await onSalvar({
        novaSenha,
      });
    } catch {
      setFalhaIncertaLocal(true);

      setNovaSenha('');
      setConfirmacaoSenha('');
      setConfirmado(false);

      setErroLocal(
        'Não foi possível confirmar se a senha foi redefinida. Não repita a operação sem verificar o resultado.',
      );
    } finally {
      operacaoEmAndamento.current = false;
      setEnviando(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="funcionario-senha-titulo"
        className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-xl bg-white shadow-xl"
      >
        {/* Cabeçalho */}

        <div className="flex items-start justify-between gap-4 border-b border-slate-200 p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
              <KeyRound size={23} />
            </div>

            <div>
              <h2
                id="funcionario-senha-titulo"
                className="text-lg font-semibold text-slate-900"
              >
                Redefinir senha
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Defina uma nova senha de acesso.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={fecharModal}
            disabled={processando}
            aria-label="Fechar modal"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        <form
          noValidate
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="space-y-5 overflow-y-auto p-5">

            {/* Funcionário selecionado */}

            <div className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-700">
                {obterIniciaisFuncionario(
                  funcionario.nome,
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="break-words font-semibold text-slate-900">
                  {funcionario.nome}
                </p>

                <p className="break-all text-sm text-slate-500">
                  {funcionario.username}
                  {' · #'}
                  {funcionario.id}
                </p>
              </div>

              <span
                className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                  funcionario.ativo
                    ? 'bg-green-100 text-green-700'
                    : 'bg-red-100 text-red-700'
                }`}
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
                className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                <AlertCircle
                  size={18}
                  className="mt-0.5 shrink-0"
                />

                A senha do administrador não
                pode ser redefinida neste módulo.
              </div>
            )}

            {/* Nova senha */}

            <div>
              <label
                htmlFor="funcionario-nova-senha"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Nova senha *
              </label>

              <div className="relative">
                <input
                  id="funcionario-nova-senha"
                  type={
                    mostrarSenha &&
                    !operacaoIncerta
                      ? 'text'
                      : 'password'
                  }
                  value={novaSenha}
                  maxLength={
                    FUNCIONARIO_LIMITES.senhaMaxima
                  }
                  onChange={(event) => {
                    setNovaSenha(
                      event.target.value,
                    );

                    setErroSenha('');
                    setErroConfirmacao('');
                    setErroLocal('');
                    setConfirmado(false);
                  }}
                  onBlur={() => {
                    if (novaSenha) {
                      setErroSenha(
                        validarSenhaFuncionario(
                          novaSenha,
                        ) ?? '',
                      );
                    }
                  }}
                  placeholder="Informe a nova senha"
                  autoComplete="new-password"
                  required
                  disabled={bloqueado}
                  aria-invalid={
                    Boolean(erroSenha)
                  }
                  className={`${classeCampo} ${
                    erroSenha
                      ? 'border-red-400'
                      : ''
                  }`}
                />

                <button
                  type="button"
                  onClick={() =>
                    setMostrarSenha(
                      (anterior) => !anterior,
                    )
                  }
                  disabled={bloqueado}
                  aria-label={
                    mostrarSenha
                      ? 'Ocultar nova senha'
                      : 'Mostrar nova senha'
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 disabled:opacity-50"
                >
                  {mostrarSenha ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>

              <div className="mt-1 flex justify-between gap-2">
                <span className="text-xs text-red-600">
                  {erroSenha}
                </span>

                <span
                  className={`shrink-0 text-xs ${
                    bytesSenha >
                    FUNCIONARIO_LIMITES.senhaMaximoBytes
                      ? 'text-red-600'
                      : 'text-slate-400'
                  }`}
                >
                  {bytesSenha}/
                  {FUNCIONARIO_LIMITES.senhaMaximoBytes}
                  {' '}bytes
                </span>
              </div>
            </div>

            {/* Confirmação da nova senha */}

            <div>
              <label
                htmlFor="funcionario-confirmar-nova-senha"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Confirmar nova senha *
              </label>

              <div className="relative">
                <input
                  id="funcionario-confirmar-nova-senha"
                  type={
                    mostrarConfirmacao &&
                    !operacaoIncerta
                      ? 'text'
                      : 'password'
                  }
                  value={confirmacaoSenha}
                  maxLength={
                    FUNCIONARIO_LIMITES.senhaMaxima
                  }
                  onChange={(event) => {
                    setConfirmacaoSenha(
                      event.target.value,
                    );

                    setErroConfirmacao('');
                    setErroLocal('');
                    setConfirmado(false);
                  }}
                  onBlur={() => {
                    if (confirmacaoSenha) {
                      setErroConfirmacao(
                        validarConfirmacaoSenha(
                          novaSenha,
                          confirmacaoSenha,
                        ) ?? '',
                      );
                    }
                  }}
                  placeholder="Repita a nova senha"
                  autoComplete="new-password"
                  required
                  disabled={bloqueado}
                  aria-invalid={
                    Boolean(erroConfirmacao)
                  }
                  className={`${classeCampo} ${
                    erroConfirmacao
                      ? 'border-red-400'
                      : ''
                  }`}
                />

                <button
                  type="button"
                  onClick={() =>
                    setMostrarConfirmacao(
                      (anterior) => !anterior,
                    )
                  }
                  disabled={bloqueado}
                  aria-label={
                    mostrarConfirmacao
                      ? 'Ocultar confirmação'
                      : 'Mostrar confirmação'
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 disabled:opacity-50"
                >
                  {mostrarConfirmacao ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>

              {erroConfirmacao && (
                <p className="mt-1 text-xs text-red-600">
                  {erroConfirmacao}
                </p>
              )}
            </div>

            {/* Requisitos da senha */}

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <p className="mb-3 text-sm font-semibold text-slate-700">
                Requisitos da senha
              </p>

              <ul className="space-y-2">
                {requisitos.map(
                  (requisito) => (
                    <li
                      key={requisito.descricao}
                      className="flex items-center gap-2 text-sm"
                    >
                      {requisito.valido ? (
                        <CheckCircle2
                          size={16}
                          className="shrink-0 text-green-600"
                        />
                      ) : (
                        <Circle
                          size={16}
                          className="shrink-0 text-slate-400"
                        />
                      )}

                      <span
                        className={
                          requisito.valido
                            ? 'text-green-700'
                            : 'text-slate-500'
                        }
                      >
                        {requisito.descricao}
                      </span>
                    </li>
                  ),
                )}
              </ul>
            </div>

            {/* Aviso de segurança */}

            <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
              <AlertTriangle
                size={21}
                className="mt-0.5 shrink-0"
              />

              <div>
                <p className="font-semibold">
                  Atenção
                </p>

                <p className="mt-1">
                  Após a redefinição, os tokens
                  anteriores do funcionário
                  perderão a validade. Ele
                  precisará realizar o login
                  novamente.
                </p>

                <p className="mt-2">
                  A senha anterior deixará
                  de funcionar.
                </p>

                {!funcionario.ativo && (
                  <p className="mt-2 font-medium">
                    A redefinição da senha não
                    reativará este funcionário.
                  </p>
                )}
              </div>
            </div>

            {/* Confirmação da operação */}

            <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 p-3">
              <input
                type="checkbox"
                checked={confirmado}
                onChange={(event) => {
                  setConfirmado(
                    event.target.checked,
                  );

                  setErroLocal('');
                }}
                disabled={
                  bloqueado ||
                  !senhaValida ||
                  !confirmacaoValida
                }
                className="mt-0.5 h-4 w-4 shrink-0 accent-amber-600 disabled:cursor-not-allowed"
              />

              <span className="text-sm text-slate-700">
                Confirmo a redefinição da
                senha deste funcionário.
              </span>
            </label>

            {/* Erros da operação */}

            {(erroLocal || erro) && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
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
                className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800"
              >
                <p className="font-semibold">
                  Resultado da operação incerto
                </p>

                <p className="mt-1">
                  A senha pode ter sido alterada
                  no servidor. Verifique o acesso
                  do funcionário de forma segura
                  antes de realizar outra
                  redefinição.
                </p>

                <p className="mt-2">
                  Atualizar a listagem não
                  confirma se a senha foi
                  alterada.
                </p>
              </div>
            )}
          </div>

          {/* Rodapé */}

          <div className="flex flex-wrap justify-end gap-3 border-t border-slate-200 bg-slate-50 p-5">
            <button
              type="button"
              onClick={fecharModal}
              disabled={processando}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {operacaoIncerta
                ? 'Fechar'
                : 'Cancelar'}
            </button>

            <button
              type="submit"
              disabled={!podeSalvar}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-amber-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {processando ? (
                <LoaderCircle
                  size={18}
                  className="animate-spin"
                />
              ) : (
                <KeyRound size={18} />
              )}

              {processando
                ? 'Redefinindo...'
                : 'Redefinir senha'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}