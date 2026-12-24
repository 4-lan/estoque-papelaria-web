
import { useRef, useState } from 'react';
import type { FormEvent } from 'react';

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
  ShieldCheck,
  UserRound,
} from 'lucide-react';

import { useAuth } from '../../hooks/useAuth';

import type {
  UsuarioResponse,
  UsuarioSenhaUpdate,
} from '../../types/usuario';

import {
  USUARIO_LIMITES,
  calcularBytesSenha,
  validarSenhaUsuario,
  validarConfirmacaoSenha,
  obterIniciaisUsuario,
  obterNomePerfilUsuario,
  podeRedefinirSenhaUsuario,
} from '../../utils/funcionarioUtils';

// ==================================================
// TIPOS
// ==================================================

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

// ==================================================
// ESTILOS
// ==================================================

const CLASSE_FOCO = `
  transition-colors
  focus-visible:outline-2
  focus-visible:outline-offset-2
  focus-visible:outline-blue-500
`;

const CLASSE_CAMPO = `
  min-w-0 w-full max-w-full min-h-11
  rounded-lg border
  border-slate-300 dark:border-slate-600
  bg-white dark:bg-slate-900
  px-3 py-2.5 pr-12
  text-base sm:text-sm
  text-slate-900 dark:text-slate-100
  placeholder:text-slate-400
  outline-none transition-colors
  focus:border-blue-500
  focus:ring-2 focus:ring-blue-100
  dark:focus:ring-blue-500/40
  disabled:cursor-not-allowed
  disabled:bg-slate-100
  disabled:text-slate-500
  dark:disabled:bg-slate-700
  dark:disabled:text-slate-400
  aria-invalid:border-red-400
  dark:aria-invalid:border-red-500
  aria-invalid:focus:ring-red-100
  dark:aria-invalid:focus:ring-red-500/30
`;

const CLASSE_LABEL = `
  mb-2 block text-sm font-medium
  text-slate-700 dark:text-slate-200
`;

const CLASSE_ERRO_CAMPO = `
  min-w-0 text-xs wrap-anywhere
  text-red-600 dark:text-red-400
`;

const CLASSE_VISIBILIDADE_SENHA = `
  absolute right-1 top-1/2
  flex h-10 w-10 -translate-y-1/2
  items-center justify-center rounded-lg
  text-slate-400
  enabled:hover:bg-slate-100
  enabled:hover:text-slate-700
  dark:enabled:hover:bg-slate-700
  dark:enabled:hover:text-slate-200
  disabled:cursor-not-allowed
  disabled:opacity-50
  ${CLASSE_FOCO}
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
  min-w-0 rounded-lg
  border border-amber-200
  dark:border-amber-900
  bg-amber-50 dark:bg-amber-950/50
  p-3 sm:p-4 text-sm wrap-anywhere
  text-amber-800 dark:text-amber-300
`;

// ==================================================
// COMPONENTE PRINCIPAL
// ==================================================

export default function FuncionarioSenhaModal({
  funcionario,
  salvando,
  erro,
  resultadoIncerto = false,
  onClose,
  onSalvar,
}: FuncionarioSenhaModalProps) {
  const { usuario: usuarioAutenticado } = useAuth();

  const [novaSenha, setNovaSenha] = useState('');

  const [confirmacaoSenha, setConfirmacaoSenha] =
    useState('');

  const [mostrarSenha, setMostrarSenha] =
    useState(false);

  const [mostrarConfirmacao, setMostrarConfirmacao] =
    useState(false);

  const [confirmado, setConfirmado] =
    useState(false);

  const [erroSenha, setErroSenha] = useState('');
  const [erroConfirmacao, setErroConfirmacao] = useState('');
  const [erroLocal, setErroLocal] = useState('');

  const [enviando, setEnviando] = useState(false);

  const [falhaIncertaLocal, setFalhaIncertaLocal] =
    useState(false);

  const operacaoEmAndamento = useRef(false);

  // ==================================================
  // PERMISSÕES E PROTEÇÕES
  // ==================================================

  const propriaConta =
    usuarioAutenticado != null &&
    funcionario.id === usuarioAutenticado.id;

  const usuarioAdministrador =
    funcionario.perfil === 'ADMIN';

  const autorizado =
    usuarioAutenticado != null &&
    podeRedefinirSenhaUsuario(
      funcionario,
      usuarioAutenticado.id,
      usuarioAutenticado.perfil,
    );

  const processando = salvando || enviando;

  const operacaoIncerta =
    resultadoIncerto || falhaIncertaLocal;

  const bloqueado =
    processando ||
    !autorizado ||
    operacaoIncerta;

  // ==================================================
  // VALIDAÇÕES
  // ==================================================

  const bytesSenha = calcularBytesSenha(novaSenha);

  const senhaValida =
    validarSenhaUsuario(novaSenha) === null;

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
        USUARIO_LIMITES.senhaMinima,
    },
    {
      descricao: 'Máximo de 64 caracteres',
      valido:
        novaSenha.length > 0 &&
        novaSenha.length <=
          USUARIO_LIMITES.senhaMaxima,
    },
    {
      descricao: 'Máximo de 72 bytes UTF-8',
      valido:
        novaSenha.length > 0 &&
        bytesSenha <=
          USUARIO_LIMITES.senhaMaximoBytes,
    },
    {
      descricao: 'Senha não está em branco',
      valido: novaSenha.trim().length > 0,
    },
    {
      descricao: 'As senhas coincidem',
      valido:
        novaSenha.length > 0 &&
        confirmacaoValida,
    },
  ];

  const IconePerfil = usuarioAdministrador
    ? ShieldCheck
    : UserRound;

  // ==================================================
  // FUNÇÕES AUXILIARES
  // ==================================================

  function limparDadosSensiveis() {
    setNovaSenha('');
    setConfirmacaoSenha('');
    setMostrarSenha(false);
    setMostrarConfirmacao(false);
    setConfirmado(false);
  }

  function fecharModal() {
    if (
      processando ||
      operacaoEmAndamento.current
    ) {
      return;
    }

    limparDadosSensiveis();
    onClose();
  }

  // ==================================================
  // ENVIO DO FORMULÁRIO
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

    const validacaoSenha =
      validarSenhaUsuario(novaSenha);

    const validacaoConfirmacao =
      validarConfirmacaoSenha(
        novaSenha,
        confirmacaoSenha,
      );

    setErroSenha(validacaoSenha ?? '');
    setErroConfirmacao(validacaoConfirmacao ?? '');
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

      limparDadosSensiveis();

      setErroLocal(
        'Não foi possível confirmar se a senha foi redefinida. Não repita a operação sem verificar o resultado.',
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
        aria-labelledby="usuario-senha-titulo"
        aria-busy={processando}
        className="
          flex min-w-0 w-full max-w-lg
          max-h-[calc(100dvh-1rem)]
          sm:max-h-[90dvh]
          flex-col overflow-hidden rounded-xl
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
              className="
                flex h-10 w-10 shrink-0
                sm:h-11 sm:w-11
                items-center justify-center
                rounded-xl bg-amber-100
                dark:bg-amber-950/50
                text-amber-600 dark:text-amber-400
              "
            >
              <KeyRound size={23} />
            </div>

            <div className="min-w-0">
              <h2
                id="usuario-senha-titulo"
                className="
                  text-base sm:text-lg
                  font-semibold wrap-anywhere
                  text-slate-900 dark:text-slate-100
                "
              >
                Redefinir senha
              </h2>

              <p
                className="
                  mt-1 text-xs sm:text-sm
                  wrap-anywhere
                  text-slate-500 dark:text-slate-400
                "
              >
                Defina uma nova senha de acesso.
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
          className="flex min-h-0 min-w-0 flex-1 flex-col"
        >
          <div
            className="
              min-h-0 min-w-0 flex-1
              space-y-4 sm:space-y-5
              overflow-y-auto overscroll-contain
              p-3 sm:p-5
            "
          >
            {/* Usuário selecionado */}

            <div
              className="
                min-w-0 space-y-3 rounded-lg
                border border-slate-200
                dark:border-slate-700
                bg-slate-50 dark:bg-slate-900/50
                p-3 sm:p-4
              "
            >
              <div className="flex min-w-0 items-center gap-3">
                <div
                  className={`
                    flex h-10 w-10 shrink-0
                    sm:h-11 sm:w-11
                    items-center justify-center
                    rounded-full font-semibold
                    ${
                      usuarioAdministrador
                        ? `
                          bg-purple-100 text-purple-700
                          dark:bg-purple-950/50
                          dark:text-purple-300
                        `
                        : `
                          bg-blue-100 text-blue-700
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
                      wrap-anywhere font-semibold
                      text-slate-900 dark:text-slate-100
                    "
                  >
                    {funcionario.nome}
                  </p>

                  <p
                    className="
                      wrap-anywhere text-sm
                      text-slate-500 dark:text-slate-400
                    "
                  >
                    {funcionario.username}
                    {' · #'}
                    {funcionario.id}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Perfil */}

                <span
                  className={`
                    inline-flex items-center gap-1.5
                    rounded-full px-2.5 py-1
                    text-xs font-medium
                    ${
                      usuarioAdministrador
                        ? `
                          bg-purple-100 text-purple-700
                          dark:bg-purple-950/50
                          dark:text-purple-300
                        `
                        : `
                          bg-blue-100 text-blue-700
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

                {/* Situação */}

                <span
                  className={`
                    rounded-full px-2.5 py-1
                    text-xs font-medium
                    ${
                      funcionario.ativo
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
                  {funcionario.ativo
                    ? 'Ativo'
                    : 'Inativo'}
                </span>

                {propriaConta && (
                  <span
                    className="
                      rounded-full px-2.5 py-1
                      text-xs font-medium
                      bg-slate-200 text-slate-700
                      dark:bg-slate-700
                      dark:text-slate-200
                    "
                  >
                    Sua conta
                  </span>
                )}
              </div>
            </div>

            {/* Proteção de autorização */}

            {!autorizado && (
              <div
                role="alert"
                className={CLASSE_ALERTA_ERRO}
              >
                <AlertCircle
                  size={18}
                  className="mt-0.5 shrink-0"
                />

                <p className="min-w-0">
                  {propriaConta
                    ? 'Não é permitido redefinir a senha da própria conta por este módulo. Utilize a funcionalidade de alteração da própria senha quando estiver disponível.'
                    : 'Você não possui autorização para redefinir a senha deste usuário.'}
                </p>
              </div>
            )}

            {/* Aviso para contas administrativas */}

            {usuarioAdministrador && autorizado && (
              <div className={CLASSE_ALERTA_AVISO}>
                <div className="flex items-start gap-2">
                  <ShieldCheck
                    size={20}
                    className="mt-0.5 shrink-0"
                  />

                  <div className="min-w-0">
                    <p className="font-semibold">
                      Conta administrativa
                    </p>

                    <p className="mt-1">
                      Você está redefinindo a senha
                      de um usuário com acesso completo
                      ao sistema. Confirme se esta é
                      a conta correta.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Nova senha */}

            <div className="min-w-0">
              <label
                htmlFor="usuario-nova-senha"
                className={CLASSE_LABEL}
              >
                Nova senha *
              </label>

              <div className="relative min-w-0">
                <input
                  id="usuario-nova-senha"
                  type={
                    mostrarSenha &&
                    !operacaoIncerta &&
                    !processando
                      ? 'text'
                      : 'password'
                  }
                  value={novaSenha}
                  maxLength={USUARIO_LIMITES.senhaMaxima}
                  onChange={(event) => {
                    setNovaSenha(event.target.value);
                    setErroSenha('');
                    setErroConfirmacao('');
                    setErroLocal('');
                    setConfirmado(false);
                  }}
                  onBlur={() => {
                    if (novaSenha) {
                      setErroSenha(
                        validarSenhaUsuario(
                          novaSenha,
                        ) ?? '',
                      );
                    }
                  }}
                  placeholder="Informe a nova senha"
                  autoComplete="new-password"
                  required
                  disabled={bloqueado}
                  aria-invalid={Boolean(erroSenha)}
                  className={CLASSE_CAMPO}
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
                      ? 'Ocultar senha'
                      : 'Mostrar senha'
                  }
                  className={CLASSE_VISIBILIDADE_SENHA}
                >
                  {mostrarSenha
                    ? <EyeOff size={18} />
                    : <Eye size={18} />}
                </button>
              </div>

              <div className="mt-1 flex flex-wrap justify-between gap-2">
                <span className={CLASSE_ERRO_CAMPO}>
                  {erroSenha}
                </span>

                <span
                  className={`
                    shrink-0 text-xs tabular-nums
                    ${
                      bytesSenha >
                      USUARIO_LIMITES.senhaMaximoBytes
                        ? 'text-red-600 dark:text-red-400'
                        : 'text-slate-500 dark:text-slate-400'
                    }
                  `}
                >
                  {bytesSenha}/
                  {USUARIO_LIMITES.senhaMaximoBytes} bytes
                </span>
              </div>
            </div>

            {/* Confirmação da nova senha */}

            <div className="min-w-0">
              <label
                htmlFor="usuario-confirmar-nova-senha"
                className={CLASSE_LABEL}
              >
                Confirmar nova senha *
              </label>

              <div className="relative min-w-0">
                <input
                  id="usuario-confirmar-nova-senha"
                  type={
                    mostrarConfirmacao &&
                    !operacaoIncerta &&
                    !processando
                      ? 'text'
                      : 'password'
                  }
                  value={confirmacaoSenha}
                  maxLength={USUARIO_LIMITES.senhaMaxima}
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
                  className={CLASSE_CAMPO}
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
                  className={CLASSE_VISIBILIDADE_SENHA}
                >
                  {mostrarConfirmacao
                    ? <EyeOff size={18} />
                    : <Eye size={18} />}
                </button>
              </div>

              {erroConfirmacao && (
                <p className={`mt-1 ${CLASSE_ERRO_CAMPO}`}>
                  {erroConfirmacao}
                </p>
              )}
            </div>

            {/* Requisitos da senha */}

            <div
              className="
                min-w-0 rounded-lg
                border border-slate-200
                dark:border-slate-700
                bg-slate-50 dark:bg-slate-900/50
                p-3 sm:p-4
              "
            >
              <p
                className="
                  mb-3 text-sm font-semibold
                  text-slate-700 dark:text-slate-200
                "
              >
                Requisitos da senha
              </p>

              <ul className="space-y-2">
                {requisitos.map((requisito) => (
                  <li
                    key={requisito.descricao}
                    className="
                      flex min-w-0 items-start
                      gap-2 text-sm
                    "
                  >
                    {requisito.valido ? (
                      <CheckCircle2
                        size={16}
                        className="
                          mt-0.5 shrink-0
                          text-green-600
                          dark:text-green-400
                        "
                      />
                    ) : (
                      <Circle
                        size={16}
                        className="
                          mt-0.5 shrink-0
                          text-slate-400
                        "
                      />
                    )}

                    <span
                      className={`
                        min-w-0 wrap-anywhere
                        ${
                          requisito.valido
                            ? 'text-green-700 dark:text-green-400'
                            : 'text-slate-500 dark:text-slate-400'
                        }
                      `}
                    >
                      {requisito.descricao}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Aviso de segurança */}

            <div
              className={`
                flex items-start gap-3
                ${CLASSE_ALERTA_AVISO}
              `}
            >
              <AlertTriangle
                size={21}
                className="
                  mt-0.5 shrink-0
                  dark:text-amber-400
                "
              />

              <div className="min-w-0">
                <p
                  className="
                    font-semibold
                    dark:text-amber-200
                  "
                >
                  Atenção
                </p>

                <p className="mt-1">
                  Após a redefinição, as sessões
                  anteriores deste usuário perderão
                  a validade. Será necessário
                  realizar um novo login.
                </p>

                <p className="mt-2">
                  A senha anterior deixará de
                  funcionar, caso seja diferente
                  da nova senha.
                </p>

                <p className="mt-2">
                  O perfil de acesso e o histórico
                  de operações serão preservados.
                </p>

                {!funcionario.ativo && (
                  <p className="mt-2 font-medium">
                    A redefinição da senha não
                    reativará este usuário.
                  </p>
                )}
              </div>
            </div>

            {/* Confirmação da operação */}

            <label
              className={`
                flex min-w-0 items-start gap-3
                rounded-lg border border-slate-200
                dark:border-slate-700
                bg-white dark:bg-slate-900/50
                p-3 transition-colors
                ${
                  bloqueado ||
                  !senhaValida ||
                  !confirmacaoValida
                    ? 'cursor-not-allowed opacity-60'
                    : 'cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/50'
                }
              `}
            >
              <input
                type="checkbox"
                checked={confirmado}
                onChange={(event) => {
                  setConfirmado(event.target.checked);
                  setErroLocal('');
                }}
                disabled={
                  bloqueado ||
                  !senhaValida ||
                  !confirmacaoValida
                }
                className={`
                  mt-0.5 h-5 w-5 shrink-0
                  accent-amber-600
                  dark:accent-amber-500
                  disabled:cursor-not-allowed
                  ${CLASSE_FOCO}
                `}
              />

              <span
                className="
                  min-w-0 text-sm wrap-anywhere
                  text-slate-700 dark:text-slate-200
                "
              >
                Confirmo a redefinição da senha
                deste usuário.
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
                <p
                  className="
                    font-semibold
                    dark:text-amber-200
                  "
                >
                  Resultado da operação incerto
                </p>

                <p className="mt-1">
                  A senha pode ter sido alterada
                  no servidor. Verifique o acesso
                  do usuário de forma segura antes
                  de realizar outra redefinição.
                </p>

                <p className="mt-2">
                  Atualizar a listagem não confirma
                  se a senha foi alterada.
                </p>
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
              bg-slate-50 dark:bg-slate-900/50
              p-3 sm:p-5
            "
          >
            <button
              type="button"
              onClick={fecharModal}
              disabled={processando}
              className={`
                min-h-11 w-full sm:w-auto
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
              disabled={!podeSalvar}
              className={`
                inline-flex min-h-11
                w-full sm:w-auto
                items-center justify-center
                gap-2 rounded-lg
                bg-amber-700 px-4 py-2.5
                text-sm font-medium text-white
                enabled:hover:bg-amber-800
                disabled:cursor-not-allowed
                disabled:opacity-50
                ${CLASSE_FOCO}
              `}
            >
              {processando ? (
                <LoaderCircle
                  size={18}
                  className="shrink-0 animate-spin"
                />
              ) : (
                <KeyRound
                  size={18}
                  className="shrink-0"
                />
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
