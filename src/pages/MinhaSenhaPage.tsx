import {
  useEffect,
  useRef,
  useState,
} from 'react';

import type { FormEvent } from 'react';

import axios from 'axios';

import {
  KeyRound,
  ShieldCheck,
  UserRound,
  Eye,
  EyeOff,
  LoaderCircle,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Circle,
  Lock,
  LogIn,
} from 'lucide-react';

import { useAuth } from '../hooks/useAuth';

import {
  alterarMinhaSenha,
} from '../services/authService';

import {
  sessaoCorrespondeAoToken,
} from '../services/api';

import {
  USUARIO_LIMITES,
  calcularBytesSenha,
  validarSenhaUsuario,
  validarConfirmacaoSenha,
  obterNomePerfilUsuario,
  obterIniciaisUsuario,
  obterMensagemErroUsuario,
} from '../utils/funcionarioUtils';

import {
  existeProcessamentoSenha,
  iniciarProcessamentoSenha,
} from '../utils/protecaoSenhaUtils';

const CLASSE_CARD = `
  min-w-0 rounded-xl
  border border-slate-200
  dark:border-slate-700
  bg-white dark:bg-slate-800
  p-4 sm:p-6 shadow-sm
`;

const CLASSE_FOCO = `
  transition-colors
  focus-visible:outline-2
  focus-visible:outline-offset-2
  focus-visible:outline-blue-500
`;

const CLASSE_CAMPO = `
  min-h-11 w-full min-w-0
  rounded-lg border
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
  dark:disabled:bg-slate-700
  disabled:opacity-60
`;

const CLASSE_BOTAO = `
  inline-flex min-h-11
  items-center justify-center
  gap-2 rounded-lg px-4 py-2.5
  text-sm font-medium
  disabled:cursor-not-allowed
  disabled:opacity-50
  ${CLASSE_FOCO}
`;

interface CampoSenhaProps {
  id: string;
  label: string;
  valor: string;
  placeholder: string;
  autoComplete: 'current-password' | 'new-password';
  visivel: boolean;
  desabilitado: boolean;
  erro?: string | null;
  onChange: (valor: string) => void;
  onAlternarVisibilidade: () => void;
}

function CampoSenha({
  id,
  label,
  valor,
  placeholder,
  autoComplete,
  visivel,
  desabilitado,
  erro,
  onChange,
  onAlternarVisibilidade,
}: CampoSenhaProps) {
  return (
    <div className="min-w-0">
      <label
        htmlFor={id}
        className="
          mb-2 block text-sm font-medium
          text-slate-700 dark:text-slate-200
        "
      >
        {label}
      </label>

      <div className="relative min-w-0">
        <input
          id={id}
          name={id}
          type={
            visivel && !desabilitado
              ? 'text'
              : 'password'
          }
          value={valor}
          placeholder={placeholder}
          autoComplete={autoComplete}
          autoCapitalize="none"
          spellCheck={false}
          required
          disabled={desabilitado}
          aria-invalid={Boolean(erro)}
          aria-describedby={
            erro ? `${id}-erro` : undefined
          }
          onChange={(event) =>
            onChange(event.target.value)
          }
          className={`
            ${CLASSE_CAMPO}
            ${
              erro
                ? 'border-red-500 dark:border-red-500'
                : 'border-slate-300 dark:border-slate-600'
            }
          `}
        />

        <button
          type="button"
          disabled={desabilitado}
          onClick={onAlternarVisibilidade}
          aria-label={
            visivel
              ? `Ocultar ${label.toLowerCase()}`
              : `Mostrar ${label.toLowerCase()}`
          }
          aria-pressed={visivel}
          className={`
            absolute right-1 top-1/2
            flex h-10 w-10
            -translate-y-1/2
            items-center justify-center
            rounded-lg text-slate-500
            dark:text-slate-400
            enabled:hover:bg-slate-100
            dark:enabled:hover:bg-slate-700
            disabled:cursor-not-allowed
            disabled:opacity-50
            ${CLASSE_FOCO}
          `}
        >
          {visivel ? (
            <EyeOff size={19} />
          ) : (
            <Eye size={19} />
          )}
        </button>
      </div>

      {erro && (
        <p
          id={`${id}-erro`}
          className="
            mt-1.5 text-xs
            text-red-600 dark:text-red-400
          "
        >
          {erro}
        </p>
      )}
    </div>
  );
}

interface RequisitoSenhaProps {
  atendido: boolean;
  descricao: string;
}

function RequisitoSenha({
  atendido,
  descricao,
}: RequisitoSenhaProps) {
  const Icone = atendido
    ? CheckCircle2
    : Circle;

  return (
    <li
      className={`
        flex min-w-0 items-start gap-2
        text-sm
        ${
          atendido
            ? 'text-green-700 dark:text-green-400'
            : 'text-slate-500 dark:text-slate-400'
        }
      `}
    >
      <Icone
        size={17}
        aria-hidden="true"
        className="mt-0.5 shrink-0"
      />

      <span className="sr-only">
        {atendido ? 'Atendido: ' : 'Pendente: '}
      </span>

      <span className="min-w-0">
        {descricao}
      </span>
    </li>
  );
}

function validarSenhaAtual(
  senha: string,
): string | null {
  if (!senha.trim()) {
    return 'Informe sua senha atual.';
  }

  if (
    senha.length >
    USUARIO_LIMITES.senhaMaxima
  ) {
    return 'A senha não pode ultrapassar 64 caracteres.';
  }

  if (
    calcularBytesSenha(senha) >
    USUARIO_LIMITES.senhaMaximoBytes
  ) {
    return 'A senha não pode ultrapassar 72 bytes.';
  }

  return null;
}

function rejeicaoConfirmada(
  erro: unknown,
): boolean {
  if (!axios.isAxiosError(erro)) {
    return false;
  }

  const status = erro.response?.status;

  return (
    status === 400 ||
    status === 401 ||
    status === 403 ||
    status === 404 ||
    status === 409 ||
    status === 422
  );
}

export default function MinhaSenhaPage() {
  const {
    usuario,
    token,
    autenticado,
    logout,
  } = useAuth();

  const [senhaAtual, setSenhaAtual] =
    useState('');

  const [novaSenha, setNovaSenha] =
    useState('');

  const [confirmacaoSenha, setConfirmacaoSenha] =
    useState('');

  const [mostrarSenhaAtual, setMostrarSenhaAtual] =
    useState(false);

  const [mostrarNovaSenha, setMostrarNovaSenha] =
    useState(false);

  const [
    mostrarConfirmacaoSenha,
    setMostrarConfirmacaoSenha,
  ] = useState(false);

  const [confirmado, setConfirmado] =
    useState(false);

  const [salvando, setSalvando] =
    useState(false);

  const [erro, setErro] =
    useState('');

  const [resultadoIncerto, setResultadoIncerto] =
    useState(false);

  const operacaoEmAndamento = useRef(false);

  const componenteAtivo = useRef(true);

  useEffect(() => {
    componenteAtivo.current = true;

    return () => {
      componenteAtivo.current = false;
    };
  }, []);

  // Proteção contra recarregamento e fechamento
  // da página durante uma alteração de senha.

  useEffect(() => {
    function tratarAntesDeSair(
      event: BeforeUnloadEvent,
    ) {
      if (
        !operacaoEmAndamento.current &&
        !resultadoIncerto
      ) {
        return;
      }

      event.preventDefault();

      event.returnValue = '';
    }

    window.addEventListener(
      'beforeunload',
      tratarAntesDeSair,
    );

    return () => {
      window.removeEventListener(
        'beforeunload',
        tratarAntesDeSair,
      );
    };
  }, [resultadoIncerto]);

  const erroSenhaAtual =
    validarSenhaAtual(senhaAtual);

  const erroNovaSenha =
    validarSenhaUsuario(novaSenha) ??
    (
      novaSenha === senhaAtual
        ? 'A nova senha deve ser diferente da senha atual.'
        : null
    );

  const erroConfirmacao =
    validarConfirmacaoSenha(
      novaSenha,
      confirmacaoSenha,
    );

  const bytesNovaSenha =
    calcularBytesSenha(novaSenha);

  const comprimentoValido =
    novaSenha.trim().length > 0 &&
    novaSenha.length >=
      USUARIO_LIMITES.senhaMinima &&
    novaSenha.length <=
      USUARIO_LIMITES.senhaMaxima;

  const bytesValidos =
    novaSenha.length > 0 &&
    bytesNovaSenha <=
      USUARIO_LIMITES.senhaMaximoBytes;

  const senhaDiferente =
    senhaAtual.length > 0 &&
    novaSenha.length > 0 &&
    novaSenha !== senhaAtual;

  const confirmacaoValida =
    novaSenha.length > 0 &&
    confirmacaoSenha.length > 0 &&
    novaSenha === confirmacaoSenha;

  const formularioValido =
    !erroSenhaAtual &&
    !erroNovaSenha &&
    !erroConfirmacao;

  const autorizado =
    autenticado &&
    usuario !== null &&
    token !== null &&
    (
      usuario.perfil === 'ADMIN' ||
      usuario.perfil === 'FUNCIONARIO'
    );

  const bloqueado =
    salvando ||
    resultadoIncerto ||
    !autorizado;

  const podeEnviar =
    autorizado &&
    formularioValido &&
    confirmado &&
    !bloqueado;

  function ocultarSenhas(): void {
    setMostrarSenhaAtual(false);
    setMostrarNovaSenha(false);
    setMostrarConfirmacaoSenha(false);
  }

  function limparCampos(): void {
    setSenhaAtual('');
    setNovaSenha('');
    setConfirmacaoSenha('');
    setConfirmado(false);

    ocultarSenhas();
  }

  function alterarCampo(
    setter: (valor: string) => void,
    valor: string,
  ): void {
    if (
      bloqueado ||
      operacaoEmAndamento.current
    ) {
      return;
    }

    setter(valor);

    setConfirmado(false);

    setErro('');
  }

  function limparFormulario(): void {
    if (
      bloqueado ||
      operacaoEmAndamento.current
    ) {
      return;
    }

    limparCampos();

    setErro('');
  }

  function encerrarSessaoOriginal(
    tokenOriginal: string,
    mensagem: string,
  ): void {
    // Não encerra uma sessão diferente daquela
    // que iniciou a alteração de senha.

    if (
      !sessaoCorrespondeAoToken(
        tokenOriginal,
      )
    ) {
      return;
    }

    logout();

    window.alert(mensagem);
  }

  function sairAposResultadoIncerto(): void {
    if (
      !resultadoIncerto ||
      salvando ||
      operacaoEmAndamento.current ||
      !token
    ) {
      return;
    }

    limparCampos();

    encerrarSessaoOriginal(
      token,
      'Não foi possível confirmar o resultado da alteração. ' +
      'Tente acessar o sistema com a nova senha. ' +
      'Caso não funcione, tente utilizar a senha anterior.',
    );
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault();

    if (
      !podeEnviar ||
      !token ||
      operacaoEmAndamento.current ||
      existeProcessamentoSenha()
    ) {
      return;
    }

    const tokenOriginal = token;

    if (
      !sessaoCorrespondeAoToken(
        tokenOriginal,
      )
    ) {
      limparCampos();

      setErro(
        'A sessão foi alterada. Entre novamente no sistema.',
      );

      return;
    }

    // Registra o processamento globalmente para
    // impedir a navegação e o logout pelo menu.

    const encerrarProcessamento =
      iniciarProcessamentoSenha();

    operacaoEmAndamento.current = true;

    setSalvando(true);

    setErro('');

    ocultarSenhas();

    const dados = {
      senhaAtual,
      novaSenha,
    };

    // Remove os dados sensíveis dos campos
    // antes de aguardar a resposta da API.

    limparCampos();

    try {
      await alterarMinhaSenha(
        dados,
        tokenOriginal,
      );

      encerrarSessaoOriginal(
        tokenOriginal,
        'Senha alterada com sucesso! ' +
        'Por segurança, sua sessão foi encerrada. ' +
        'Realize o login utilizando a nova senha.',
      );
    } catch (error) {
      // Impede que uma resposta antiga interfira
      // em uma nova sessão de autenticação.

      if (
        !sessaoCorrespondeAoToken(
          tokenOriginal,
        )
      ) {
        return;
      }

      if (rejeicaoConfirmada(error)) {
        const status =
          axios.isAxiosError(error)
            ? error.response?.status
            : undefined;

        if (
          status === 401 ||
          status === 403
        ) {
          encerrarSessaoOriginal(
            tokenOriginal,
            'Não foi possível validar sua sessão. ' +
            'Realize o login novamente.',
          );

          return;
        }

        if (componenteAtivo.current) {
          setErro(
            obterMensagemErroUsuario(
              error,
              'Não foi possível alterar sua senha.',
            ),
          );
        }

        return;
      }

      // Uma falha de comunicação não garante
      // que a alteração foi rejeitada pelo servidor.

      if (componenteAtivo.current) {
        setResultadoIncerto(true);
      } else {
        encerrarSessaoOriginal(
          tokenOriginal,
          'Não foi possível confirmar a alteração de senha. ' +
          'Realize o login novamente para verificar seu acesso.',
        );
      }
    } finally {
      operacaoEmAndamento.current = false;

      // Libera a proteção global em qualquer resultado.

      encerrarProcessamento();

      if (componenteAtivo.current) {
        setSalvando(false);
      }
    }
  }

  return (
    <div className="min-w-0 w-full space-y-4 sm:space-y-6">

      {/* Cabeçalho */}

      <header className="flex min-w-0 items-start gap-3">
        <div
          className="
            flex h-11 w-11 shrink-0
            items-center justify-center
            rounded-xl bg-blue-100
            dark:bg-blue-950/50
            text-blue-600 dark:text-blue-400
          "
        >
          <KeyRound size={23} />
        </div>

        <div className="min-w-0">
          <h1
            className="
              text-xl font-bold sm:text-2xl
              text-slate-900 dark:text-slate-100
            "
          >
            Minha senha
          </h1>

          <p
            className="
              mt-1 text-sm
              text-slate-500 dark:text-slate-400
            "
          >
            Altere a senha de acesso à sua conta.
          </p>
        </div>
      </header>

      {/* Identificação do usuário */}

      {usuario && (
        <section
          aria-label="Minha conta"
          className={CLASSE_CARD}
        >
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">

            <div
              className={`
                flex h-12 w-12 shrink-0
                items-center justify-center
                rounded-xl text-lg font-semibold
                sm:h-14 sm:w-14
                ${
                  usuario.perfil === 'ADMIN'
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
              {obterIniciaisUsuario(usuario.nome)}
            </div>

            <div className="min-w-0 flex-1">

              <p
                className="
                  font-semibold wrap-anywhere
                  text-slate-900 dark:text-slate-100
                "
              >
                {usuario.nome}
              </p>

              <p
                className="
                  mt-1 text-sm wrap-anywhere
                  text-slate-500 dark:text-slate-400
                "
              >
                @{usuario.username}
              </p>

              <span
                className={`
                  mt-2 inline-flex max-w-full
                  items-center gap-1.5
                  rounded-full px-2.5 py-1
                  text-xs font-medium
                  ${
                    usuario.perfil === 'ADMIN'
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
                <UserRound
                  size={13}
                  className="shrink-0"
                />

                {obterNomePerfilUsuario(
                  usuario.perfil,
                )}
              </span>

            </div>
          </div>
        </section>
      )}

      {!autorizado && (
        <div
          role="alert"
          className="
            flex items-start gap-3 rounded-xl
            border border-red-200 bg-red-50 p-4
            text-sm text-red-700
            dark:border-red-900
            dark:bg-red-950/40
            dark:text-red-300
          "
        >
          <AlertCircle
            size={20}
            className="shrink-0"
          />

          Sua sessão não está disponível para
          realizar esta operação.
        </div>
      )}

      {/* Resultado incerto */}

      {resultadoIncerto && (
        <section
          role="alert"
          className="
            min-w-0 rounded-xl
            border border-amber-200
            bg-amber-50 p-4 sm:p-5
            dark:border-amber-800
            dark:bg-amber-950/40
          "
        >
          <div className="flex items-start gap-3">

            <AlertTriangle
              size={24}
              className="
                shrink-0 text-amber-700
                dark:text-amber-400
              "
            />

            <div className="min-w-0 flex-1">

              <h2
                className="
                  font-semibold text-amber-900
                  dark:text-amber-200
                "
              >
                Resultado da alteração não confirmado
              </h2>

              <div
                className="
                  mt-2 space-y-2 text-sm
                  text-amber-800
                  dark:text-amber-300
                "
              >
                <p>
                  Não foi possível confirmar a resposta
                  do servidor.
                </p>

                <p>
                  Sua senha pode ter sido alterada.
                  Por segurança, não tente repetir
                  a operação nesta sessão.
                </p>

                <p>
                  Encerre sua sessão e tente acessar
                  o sistema utilizando a nova senha.
                  Caso não funcione, tente a senha anterior.
                </p>
              </div>

              <button
                type="button"
                onClick={sairAposResultadoIncerto}
                disabled={salvando}
                className={`
                  ${CLASSE_BOTAO}
                  mt-4 w-full sm:w-auto
                  bg-amber-700 text-white
                  enabled:hover:bg-amber-800
                `}
              >
                <LogIn
                  size={18}
                  className="shrink-0"
                />

                Encerrar sessão e verificar acesso
              </button>

            </div>
          </div>
        </section>
      )}

      {/* Formulário e orientações */}

      <div
        className="
          grid min-w-0 grid-cols-1 gap-4
          xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]
          xl:items-start xl:gap-6
        "
      >
        <section className={CLASSE_CARD}>

          <div className="mb-5">

            <div className="flex items-center gap-2">

              <Lock
                size={20}
                className="
                  shrink-0 text-blue-600
                  dark:text-blue-400
                "
              />

              <h2
                className="
                  font-semibold
                  text-slate-900 dark:text-slate-100
                "
              >
                Alterar senha
              </h2>

            </div>

            <p
              className="
                mt-2 text-sm
                text-slate-500 dark:text-slate-400
              "
            >
              Informe sua senha atual e escolha
              uma nova senha de acesso.
            </p>

          </div>

          {erro && (
            <div
              role="alert"
              className="
                mb-4 flex items-start gap-2
                rounded-lg border border-red-200
                bg-red-50 p-3 text-sm text-red-700
                dark:border-red-900
                dark:bg-red-950/40
                dark:text-red-300
              "
            >
              <AlertCircle
                size={18}
                className="shrink-0"
              />

              <span className="min-w-0 wrap-anywhere">
                {erro}
              </span>
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            aria-busy={salvando}
            className="space-y-5"
          >
            <CampoSenha
              id="minha-senha-atual"
              label="Senha atual"
              valor={senhaAtual}
              placeholder="Digite sua senha atual"
              autoComplete="current-password"
              visivel={mostrarSenhaAtual}
              desabilitado={bloqueado}
              erro={
                senhaAtual.length > 0
                  ? erroSenhaAtual
                  : null
              }
              onChange={(valor) =>
                alterarCampo(
                  setSenhaAtual,
                  valor,
                )
              }
              onAlternarVisibilidade={() =>
                setMostrarSenhaAtual(
                  (anterior) => !anterior,
                )
              }
            />

            <CampoSenha
              id="minha-nova-senha"
              label="Nova senha"
              valor={novaSenha}
              placeholder="Digite sua nova senha"
              autoComplete="new-password"
              visivel={mostrarNovaSenha}
              desabilitado={bloqueado}
              erro={
                novaSenha.length > 0
                  ? erroNovaSenha
                  : null
              }
              onChange={(valor) =>
                alterarCampo(
                  setNovaSenha,
                  valor,
                )
              }
              onAlternarVisibilidade={() =>
                setMostrarNovaSenha(
                  (anterior) => !anterior,
                )
              }
            />

            <CampoSenha
              id="minha-senha-confirmacao"
              label="Confirmar nova senha"
              valor={confirmacaoSenha}
              placeholder="Repita sua nova senha"
              autoComplete="new-password"
              visivel={mostrarConfirmacaoSenha}
              desabilitado={bloqueado}
              erro={
                confirmacaoSenha.length > 0
                  ? erroConfirmacao
                  : null
              }
              onChange={(valor) =>
                alterarCampo(
                  setConfirmacaoSenha,
                  valor,
                )
              }
              onAlternarVisibilidade={() =>
                setMostrarConfirmacaoSenha(
                  (anterior) => !anterior,
                )
              }
            />

            {/* Requisitos da nova senha */}

            <div
              className="
                rounded-lg border border-slate-200
                bg-slate-50 p-3 sm:p-4
                dark:border-slate-700
                dark:bg-slate-900/50
              "
            >
              <h3
                className="
                  mb-3 text-sm font-semibold
                  text-slate-700 dark:text-slate-200
                "
              >
                Requisitos da nova senha
              </h3>

              <ul className="space-y-2">
                <RequisitoSenha
                  atendido={comprimentoValido}
                  descricao="
                    Entre 8 e 64 caracteres,
                    sem ser apenas espaços
                  "
                />

                <RequisitoSenha
                  atendido={bytesValidos}
                  descricao="No máximo 72 bytes"
                />

                <RequisitoSenha
                  atendido={senhaDiferente}
                  descricao="Diferente da senha atual"
                />

                <RequisitoSenha
                  atendido={confirmacaoValida}
                  descricao="Confirmação igual à nova senha"
                />
              </ul>

              <div
                className="
                  mt-3 flex flex-wrap gap-x-4 gap-y-1
                  border-t border-slate-200 pt-3
                  dark:border-slate-700
                  text-xs tabular-nums
                "
              >
                <span
                  className={
                    novaSenha.length >
                    USUARIO_LIMITES.senhaMaxima
                      ? 'text-red-600 dark:text-red-400'
                      : 'text-slate-500 dark:text-slate-400'
                  }
                >
                  Caracteres: {novaSenha.length}/
                  {USUARIO_LIMITES.senhaMaxima}
                </span>

                <span
                  className={
                    bytesNovaSenha >
                    USUARIO_LIMITES.senhaMaximoBytes
                      ? 'text-red-600 dark:text-red-400'
                      : 'text-slate-500 dark:text-slate-400'
                  }
                >
                  Bytes: {bytesNovaSenha}/
                  {USUARIO_LIMITES.senhaMaximoBytes}
                </span>
              </div>
            </div>

            {/* Confirmação obrigatória */}

            <div
              className="
                rounded-lg border border-amber-200
                bg-amber-50 p-3 sm:p-4
                dark:border-amber-800
                dark:bg-amber-950/30
              "
            >
              <div className="flex items-start gap-2">

                <AlertTriangle
                  size={19}
                  className="
                    mt-0.5 shrink-0
                    text-amber-700 dark:text-amber-400
                  "
                />

                <div className="min-w-0">

                  <p
                    className="
                      text-sm font-semibold
                      text-amber-900
                      dark:text-amber-200
                    "
                  >
                    Atenção
                  </p>

                  <p
                    className="
                      mt-1 text-sm text-amber-800
                      dark:text-amber-300
                    "
                  >
                    Ao alterar sua senha, todas as
                    sessões atuais da sua conta serão
                    invalidadas. Será necessário realizar
                    um novo login.
                  </p>

                </div>
              </div>

              <label
                className="
                  mt-4 flex items-start gap-3
                  text-sm text-amber-900
                  dark:text-amber-200
                "
              >
                <input
                  type="checkbox"
                  checked={confirmado}
                  disabled={
                    bloqueado ||
                    !formularioValido
                  }
                  onChange={(event) =>
                    setConfirmado(
                      event.target.checked,
                    )
                  }
                  className="
                    mt-0.5 h-4 w-4 shrink-0
                    accent-blue-600
                    disabled:cursor-not-allowed
                    disabled:opacity-50
                  "
                />

                <span>
                  Confirmo que desejo alterar minha
                  senha e estou ciente de que será
                  necessário entrar novamente no sistema.
                </span>
              </label>
            </div>

            {/* Ações */}

            <div
              className="
                flex flex-col-reverse gap-2
                border-t border-slate-200 pt-5
                dark:border-slate-700
                sm:flex-row sm:justify-end
              "
            >
              <button
                type="button"
                onClick={limparFormulario}
                disabled={bloqueado}
                className={`
                  ${CLASSE_BOTAO}
                  w-full sm:w-auto
                  border border-slate-300
                  dark:border-slate-600
                  bg-white dark:bg-slate-800
                  text-slate-700 dark:text-slate-200
                  enabled:hover:bg-slate-50
                  dark:enabled:hover:bg-slate-700
                `}
              >
                Limpar campos
              </button>

              <button
                type="submit"
                disabled={!podeEnviar}
                className={`
                  ${CLASSE_BOTAO}
                  w-full sm:w-auto
                  bg-blue-600 text-white
                  enabled:hover:bg-blue-700
                `}
              >
                {salvando ? (
                  <>
                    <LoaderCircle
                      size={18}
                      className="shrink-0 animate-spin"
                    />

                    Alterando senha...
                  </>
                ) : (
                  <>
                    <KeyRound
                      size={18}
                      className="shrink-0"
                    />

                    Alterar senha
                  </>
                )}
              </button>
            </div>

          </form>
        </section>

        {/* Orientações de segurança */}

        <aside className="min-w-0 space-y-4">

          <section className={CLASSE_CARD}>

            <div className="flex items-center gap-2">

              <ShieldCheck
                size={22}
                className="
                  shrink-0 text-green-600
                  dark:text-green-400
                "
              />

              <h2
                className="
                  font-semibold
                  text-slate-900 dark:text-slate-100
                "
              >
                Segurança da conta
              </h2>

            </div>

            <ul
              className="
                mt-4 space-y-4 text-sm
                text-slate-600 dark:text-slate-300
              "
            >
              {[
                'Utilize uma senha exclusiva para este sistema.',
                'Evite informações pessoais e combinações previsíveis.',
                'Não compartilhe sua senha com outras pessoas.',
                'A alteração da senha não modifica seu perfil, permissões ou histórico de operações.',
              ].map((orientacao) => (
                <li
                  key={orientacao}
                  className="flex items-start gap-2"
                >
                  <CheckCircle2
                    size={17}
                    className="
                      mt-0.5 shrink-0
                      text-green-600
                      dark:text-green-400
                    "
                  />

                  <span className="min-w-0">
                    {orientacao}
                  </span>
                </li>
              ))}
            </ul>

          </section>

          <section
            className="
              min-w-0 rounded-xl
              border border-blue-200
              bg-blue-50 p-4
              dark:border-blue-900
              dark:bg-blue-950/40
            "
          >
            <div className="flex items-start gap-3">

              <Lock
                size={20}
                className="
                  shrink-0 text-blue-600
                  dark:text-blue-400
                "
              />

              <div className="min-w-0">

                <h3
                  className="
                    text-sm font-semibold
                    text-blue-900 dark:text-blue-200
                  "
                >
                  Proteção das senhas
                </h3>

                <p
                  className="
                    mt-2 text-sm text-blue-800
                    dark:text-blue-300
                  "
                >
                  Suas senhas não são armazenadas
                  pelo formulário. Os campos são
                  limpos após o envio da operação.
                </p>

              </div>
            </div>
          </section>

        </aside>
      </div>
    </div>
  );
}