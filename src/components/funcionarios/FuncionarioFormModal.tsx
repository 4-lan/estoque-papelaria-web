
import { useRef, useState } from 'react';
import type { FormEvent } from 'react';

import {
  X,
  UserPlus,
  Pencil,
  Eye,
  EyeOff,
  Save,
  LoaderCircle,
  AlertCircle,
  AlertTriangle,
  Info,
  ShieldCheck,
  UserRound,
  Lock,
} from 'lucide-react';

import { useAuth } from '../../hooks/useAuth';

import type {
  PerfilUsuario,
  UsuarioResponse,
  UsuarioRequest,
  UsuarioUpdate,
} from '../../types/usuario';

import {
  USUARIO_LIMITES,
  calcularBytesSenha,
  validarNomeUsuario,
  validarUsernameUsuario,
  validarSenhaUsuario,
  validarConfirmacaoSenha,
  validarPerfilUsuario,
  obterNomePerfilUsuario,
} from '../../utils/funcionarioUtils';

// ==================================================
// TIPOS
// ==================================================

type FuncionarioFormModalProps = {
  salvando: boolean;
  erro: string;
  resultadoIncerto?: boolean;
  todosUsuarios?: UsuarioResponse[];
  onClose: () => void;
} & (
  | {
      modo: 'CADASTRO';
      funcionario?: never;
      onSalvar: (dados: UsuarioRequest) => Promise<void>;
    }
  | {
      modo: 'EDICAO';
      funcionario: UsuarioResponse;
      onSalvar: (dados: UsuarioUpdate) => Promise<void>;
    }
);

interface ErrosFormulario {
  nome?: string;
  username?: string;
  perfil?: string;
  senha?: string;
  confirmacaoSenha?: string;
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
  px-3 py-2.5 text-base sm:text-sm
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
`;

const CLASSE_LABEL = `
  mb-2 block text-sm font-medium
  text-slate-700 dark:text-slate-200
`;

const CLASSE_ERRO_CAMPO = `
  min-w-0 text-xs wrap-anywhere
  text-red-600 dark:text-red-400
`;

const CLASSE_CONTADOR = `
  shrink-0 text-xs tabular-nums
  text-slate-500 dark:text-slate-400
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

const CLASSE_ALERTA_INFO = `
  flex min-w-0 items-start gap-2
  rounded-lg border border-blue-200
  dark:border-blue-900
  bg-blue-50 dark:bg-blue-950/50
  p-3 text-sm wrap-anywhere
  text-blue-700 dark:text-blue-300
`;

const CLASSE_ALERTA_AVISO = `
  flex min-w-0 items-start gap-2
  rounded-lg border border-amber-200
  dark:border-amber-900
  bg-amber-50 dark:bg-amber-950/50
  p-3 text-sm wrap-anywhere
  text-amber-800 dark:text-amber-300
`;

// ==================================================
// OPÇÕES DE PERFIL
// ==================================================

const OPCOES_PERFIL = [
  {
    valor: 'FUNCIONARIO' as const,
    titulo: 'Funcionário',
    descricao:
      'Acesso às operações de produtos, categorias, estoque e vendas.',
    icone: UserRound,
    corIcone: 'text-blue-600 dark:text-blue-400',
    fundoIcone: 'bg-blue-100 dark:bg-blue-950/50',
  },
  {
    valor: 'ADMIN' as const,
    titulo: 'Administrador',
    descricao:
      'Acesso completo ao sistema e gerenciamento de usuários.',
    icone: ShieldCheck,
    corIcone: 'text-purple-600 dark:text-purple-400',
    fundoIcone: 'bg-purple-100 dark:bg-purple-950/50',
  },
];

// ==================================================
// COMPONENTE PRINCIPAL
// ==================================================

export default function FuncionarioFormModal(
  props: FuncionarioFormModalProps,
) {
  const {
    modo,
    salvando,
    erro,
    resultadoIncerto = false,
    todosUsuarios,
    onClose,
  } = props;

  const { usuario: usuarioAutenticado } = useAuth();

  const cadastro = modo === 'CADASTRO';
  const usuarioSelecionado = props.funcionario;

  const [nome, setNome] = useState(
    usuarioSelecionado?.nome ?? '',
  );

  const [username, setUsername] = useState(
    usuarioSelecionado?.username ?? '',
  );

  const [perfil, setPerfil] = useState<PerfilUsuario>(
    usuarioSelecionado?.perfil ?? 'FUNCIONARIO',
  );

  const [senha, setSenha] = useState('');
  const [confirmacaoSenha, setConfirmacaoSenha] = useState('');

  const [mostrarSenha, setMostrarSenha] = useState(false);

  const [mostrarConfirmacao, setMostrarConfirmacao] =
    useState(false);

  const [erros, setErros] = useState<ErrosFormulario>({});
  const [erroLocal, setErroLocal] = useState('');
  const [enviando, setEnviando] = useState(false);

  const [falhaIncertaLocal, setFalhaIncertaLocal] =
    useState(false);

  const operacaoEmAndamento = useRef(false);

  // ==================================================
  // PERMISSÕES E PROTEÇÕES
  // ==================================================

  const administradorAutenticado =
    usuarioAutenticado?.perfil === 'ADMIN' &&
    usuarioAutenticado.id != null;

  const propriaConta =
    !cadastro &&
    usuarioAutenticado != null &&
    usuarioSelecionado?.id === usuarioAutenticado.id;

  const ultimoAdministradorAtivo =
    !cadastro &&
    usuarioSelecionado?.perfil === 'ADMIN' &&
    usuarioSelecionado.ativo &&
    todosUsuarios !== undefined &&
    !todosUsuarios.some(
      (usuario) =>
        usuario.id !== usuarioSelecionado.id &&
        usuario.perfil === 'ADMIN' &&
        usuario.ativo,
    );

  const perfilProtegido =
    propriaConta ||
    ultimoAdministradorAtivo;

  const processando = salvando || enviando;

  const operacaoIncerta =
    resultadoIncerto || falhaIncertaLocal;

  const bloqueado =
    processando ||
    operacaoIncerta ||
    !administradorAutenticado;

  const nomeAlterado =
    nome.trim() !== usuarioSelecionado?.nome;

  const usernameAlterado =
    username.trim() !== usuarioSelecionado?.username;

  const perfilAlterado =
    perfil !== usuarioSelecionado?.perfil;

  const possuiAlteracoes =
    cadastro ||
    nomeAlterado ||
    usernameAlterado ||
    perfilAlterado;

  const bytesSenha = calcularBytesSenha(senha);

  const IconeTitulo = cadastro ? UserPlus : Pencil;

  // ==================================================
  // FUNÇÕES AUXILIARES
  // ==================================================

  function limparErro(campo: keyof ErrosFormulario) {
    setErros((anteriores) => ({
      ...anteriores,
      [campo]: undefined,
    }));

    setErroLocal('');
  }

  function alterarPerfil(novoPerfil: PerfilUsuario) {
    if (
      bloqueado ||
      perfilProtegido ||
      !validarPerfilUsuario(novoPerfil)
    ) {
      return;
    }

    setPerfil(novoPerfil);
    limparErro('perfil');
  }

  function fecharModal() {
    if (
      processando ||
      operacaoEmAndamento.current
    ) {
      return;
    }

    setSenha('');
    setConfirmacaoSenha('');
    setMostrarSenha(false);
    setMostrarConfirmacao(false);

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
      operacaoEmAndamento.current ||
      !possuiAlteracoes
    ) {
      return;
    }

    const novosErros: ErrosFormulario = {};

    const erroNome = validarNomeUsuario(nome);
    const erroUsername = validarUsernameUsuario(username);

    if (erroNome) {
      novosErros.nome = erroNome;
    }

    if (erroUsername) {
      novosErros.username = erroUsername;
    }

    if (!validarPerfilUsuario(perfil)) {
      novosErros.perfil = 'Selecione um perfil válido.';
    }

    if (
      propriaConta &&
      perfil !== usuarioSelecionado?.perfil
    ) {
      novosErros.perfil =
        'Não é permitido alterar o perfil da própria conta.';
    }

    if (
      ultimoAdministradorAtivo &&
      perfil !== 'ADMIN'
    ) {
      novosErros.perfil =
        'O sistema deve possuir pelo menos um administrador ativo.';
    }

    if (cadastro) {
      const erroSenha = validarSenhaUsuario(senha);

      const erroConfirmacao = validarConfirmacaoSenha(
        senha,
        confirmacaoSenha,
      );

      if (erroSenha) {
        novosErros.senha = erroSenha;
      }

      if (erroConfirmacao) {
        novosErros.confirmacaoSenha = erroConfirmacao;
      }
    }

    setErros(novosErros);
    setErroLocal('');

    if (Object.keys(novosErros).length > 0) {
      return;
    }

    operacaoEmAndamento.current = true;
    setEnviando(true);
    setMostrarSenha(false);
    setMostrarConfirmacao(false);

    try {
      if (props.modo === 'CADASTRO') {
        await props.onSalvar({
          nome: nome.trim(),
          username: username.trim(),
          senha,
          perfil,
        });
      } else {
        await props.onSalvar({
          nome: nome.trim(),
          username: username.trim(),
          perfil,
        });
      }
    } catch {
      setFalhaIncertaLocal(true);

      setSenha('');
      setConfirmacaoSenha('');

      setErroLocal(
        'Não foi possível confirmar o resultado da operação. Feche o formulário e consulte os dados atualizados antes de tentar novamente.',
      );
    } finally {
      operacaoEmAndamento.current = false;
      setEnviando(false);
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
        aria-labelledby="usuario-form-titulo"
        aria-busy={processando}
        className="
          flex min-w-0 w-full max-w-lg
          max-h-[calc(100dvh-1rem)]
          sm:max-h-[90dvh]
          flex-col overflow-hidden
          rounded-xl bg-white dark:bg-slate-800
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
                rounded-xl bg-blue-100
                dark:bg-blue-950/50
                text-blue-600 dark:text-blue-400
              "
            >
              <IconeTitulo size={23} />
            </div>

            <div className="min-w-0">
              <h2
                id="usuario-form-titulo"
                className="
                  text-base sm:text-lg
                  font-semibold wrap-anywhere
                  text-slate-900 dark:text-slate-100
                "
              >
                {cadastro
                  ? 'Novo usuário'
                  : propriaConta
                    ? 'Editar minha conta'
                    : 'Editar usuário'}
              </h2>

              <p
                className="
                  mt-1 text-xs sm:text-sm
                  wrap-anywhere
                  text-slate-500 dark:text-slate-400
                "
              >
                {cadastro
                  ? 'Cadastre um novo acesso ao sistema.'
                  : 'Atualize os dados cadastrais.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={fecharModal}
            disabled={processando}
            aria-label="Fechar formulário"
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
            {/* Verificação de autorização */}

            {!administradorAutenticado && (
              <div role="alert" className={CLASSE_ALERTA_ERRO}>
                <AlertCircle size={18} className="shrink-0" />

                <p>
                  Você não possui autorização para
                  gerenciar usuários.
                </p>
              </div>
            )}

            {/* Aviso sobre a própria conta */}

            {propriaConta && (
              <div className={CLASSE_ALERTA_INFO}>
                <Info size={18} className="mt-0.5 shrink-0" />

                <div className="min-w-0">
                  <p className="font-semibold">
                    Você está editando sua própria conta.
                  </p>

                  <p className="mt-1">
                    Ao alterar seu nome ou usuário de
                    acesso, será necessário entrar
                    novamente no sistema.
                  </p>
                </div>
              </div>
            )}

            {/* Nome */}

            <div className="min-w-0">
              <label
                htmlFor="usuario-nome"
                className={CLASSE_LABEL}
              >
                Nome completo *
              </label>

              <input
                id="usuario-nome"
                type="text"
                value={nome}
                maxLength={USUARIO_LIMITES.nomeMaximo}
                onChange={(event) => {
                  setNome(event.target.value);
                  limparErro('nome');
                }}
                placeholder="Informe o nome completo"
                autoComplete="off"
                required
                disabled={bloqueado}
                aria-invalid={Boolean(erros.nome)}
                className={CLASSE_CAMPO}
              />

              <div className="mt-1 flex flex-wrap justify-between gap-2">
                <span className={CLASSE_ERRO_CAMPO}>
                  {erros.nome}
                </span>

                <span className={CLASSE_CONTADOR}>
                  {nome.length}/{USUARIO_LIMITES.nomeMaximo}
                </span>
              </div>
            </div>

            {/* Username */}

            <div className="min-w-0">
              <label
                htmlFor="usuario-username"
                className={CLASSE_LABEL}
              >
                Nome de usuário *
              </label>

              <input
                id="usuario-username"
                type="text"
                value={username}
                maxLength={USUARIO_LIMITES.usernameMaximo}
                onChange={(event) => {
                  setUsername(event.target.value);
                  limparErro('username');
                }}
                placeholder="Informe o usuário de acesso"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                required
                disabled={bloqueado}
                aria-invalid={Boolean(erros.username)}
                className={CLASSE_CAMPO}
              />

              <div className="mt-1 flex flex-wrap justify-between gap-2">
                <span className={CLASSE_ERRO_CAMPO}>
                  {erros.username}
                </span>

                <span className={CLASSE_CONTADOR}>
                  {username.length}/{USUARIO_LIMITES.usernameMaximo}
                </span>
              </div>
            </div>

            {/* Perfil de acesso */}

            <fieldset
              disabled={bloqueado || perfilProtegido}
              className="min-w-0 space-y-2"
            >
              <legend className={CLASSE_LABEL}>
                Perfil de acesso *
              </legend>

              {OPCOES_PERFIL.map((opcao) => {
                const Icone = opcao.icone;
                const selecionado = perfil === opcao.valor;

                return (
                  <label
                    key={opcao.valor}
                    className={`
                      flex min-w-0 items-start gap-3
                      rounded-lg border p-3
                      transition-colors
                      ${
                        bloqueado || perfilProtegido
                          ? 'cursor-not-allowed opacity-70'
                          : 'cursor-pointer'
                      }
                      ${
                        selecionado
                          ? `
                            border-blue-500
                            bg-blue-50 dark:bg-blue-950/30
                            dark:border-blue-500
                          `
                          : `
                            border-slate-200
                            dark:border-slate-700
                            bg-white dark:bg-slate-900/50
                          `
                      }
                    `}
                  >
                    <input
                      type="radio"
                      name="perfil-usuario"
                      value={opcao.valor}
                      checked={selecionado}
                      onChange={() =>
                        alterarPerfil(opcao.valor)
                      }
                      className={`
                        mt-3 h-4 w-4 shrink-0
                        accent-blue-600
                        ${CLASSE_FOCO}
                      `}
                    />

                    <div
                      className={`
                        flex h-10 w-10 shrink-0
                        items-center justify-center
                        rounded-lg
                        ${opcao.fundoIcone}
                        ${opcao.corIcone}
                      `}
                    >
                      <Icone size={21} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p
                        className="
                          text-sm font-semibold
                          text-slate-800 dark:text-slate-100
                        "
                      >
                        {opcao.titulo}
                      </p>

                      <p
                        className="
                          mt-1 text-xs wrap-anywhere
                          text-slate-500 dark:text-slate-400
                        "
                      >
                        {opcao.descricao}
                      </p>
                    </div>
                  </label>
                );
              })}
            </fieldset>

            {erros.perfil && (
              <p className={CLASSE_ERRO_CAMPO}>
                {erros.perfil}
              </p>
            )}

            {/* Perfil protegido */}

            {perfilProtegido && (
              <div className={CLASSE_ALERTA_INFO}>
                <Lock size={18} className="mt-0.5 shrink-0" />

                <p className="min-w-0">
                  {propriaConta
                    ? 'O perfil da sua própria conta não pode ser alterado.'
                    : 'O último administrador ativo deve manter seu perfil administrativo.'}
                </p>
              </div>
            )}

            {/* Aviso administrativo */}

            {perfil === 'ADMIN' &&
              (cadastro || perfilAlterado) && (
                <div className={CLASSE_ALERTA_AVISO}>
                  <AlertTriangle
                    size={20}
                    className="mt-0.5 shrink-0"
                  />

                  <div className="min-w-0">
                    <p className="font-semibold">
                      Acesso administrativo completo
                    </p>

                    <p className="mt-1">
                      Este usuário terá acesso às
                      informações financeiras, aos
                      recursos administrativos e ao
                      gerenciamento de outros usuários.
                    </p>
                  </div>
                </div>
              )}

            {/* Alteração de perfil */}

            {!cadastro && perfilAlterado && (
              <div className={CLASSE_ALERTA_AVISO}>
                <AlertTriangle
                  size={18}
                  className="mt-0.5 shrink-0"
                />

                <div className="min-w-0">
                  <p className="font-semibold">
                    Alteração de permissões
                  </p>

                  <p className="mt-1">
                    O perfil será alterado de{' '}
                    {obterNomePerfilUsuario(
                      usuarioSelecionado!.perfil,
                    )}{' '}
                    para {obterNomePerfilUsuario(perfil)}.
                    As sessões anteriores serão invalidadas.
                  </p>
                </div>
              </div>
            )}

            {cadastro ? (
              <>
                {/* Senha */}

                <div className="min-w-0">
                  <label
                    htmlFor="usuario-senha"
                    className={CLASSE_LABEL}
                  >
                    Senha *
                  </label>

                  <div className="relative min-w-0">
                    <input
                      id="usuario-senha"
                      type={
                        mostrarSenha &&
                        !processando &&
                        !operacaoIncerta
                          ? 'text'
                          : 'password'
                      }
                      value={senha}
                      maxLength={USUARIO_LIMITES.senhaMaxima}
                      onChange={(event) => {
                        setSenha(event.target.value);
                        limparErro('senha');
                        limparErro('confirmacaoSenha');
                      }}
                      placeholder="Informe a senha"
                      autoComplete="new-password"
                      required
                      disabled={bloqueado}
                      aria-invalid={Boolean(erros.senha)}
                      className={`${CLASSE_CAMPO} pr-12`}
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setMostrarSenha((anterior) => !anterior)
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
                      {erros.senha}
                    </span>

                    <span
                      className={`
                        shrink-0 text-xs tabular-nums
                        ${
                          bytesSenha > USUARIO_LIMITES.senhaMaximoBytes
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

                {/* Confirmar senha */}

                <div className="min-w-0">
                  <label
                    htmlFor="usuario-confirmacao-senha"
                    className={CLASSE_LABEL}
                  >
                    Confirmar senha *
                  </label>

                  <div className="relative min-w-0">
                    <input
                      id="usuario-confirmacao-senha"
                      type={
                        mostrarConfirmacao &&
                        !processando &&
                        !operacaoIncerta
                          ? 'text'
                          : 'password'
                      }
                      value={confirmacaoSenha}
                      maxLength={USUARIO_LIMITES.senhaMaxima}
                      onChange={(event) => {
                        setConfirmacaoSenha(event.target.value);
                        limparErro('confirmacaoSenha');
                      }}
                      placeholder="Repita a senha"
                      autoComplete="new-password"
                      required
                      disabled={bloqueado}
                      aria-invalid={
                        Boolean(erros.confirmacaoSenha)
                      }
                      className={`${CLASSE_CAMPO} pr-12`}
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

                  {erros.confirmacaoSenha && (
                    <p className={`mt-1 ${CLASSE_ERRO_CAMPO}`}>
                      {erros.confirmacaoSenha}
                    </p>
                  )}
                </div>

                {/* Requisitos */}

                <div className={CLASSE_ALERTA_INFO}>
                  <Info
                    size={18}
                    className="mt-0.5 shrink-0"
                  />

                  <div className="min-w-0">
                    <p className="font-medium">
                      Requisitos da senha
                    </p>

                    <ul className="mt-1 list-disc space-y-1 pl-4 text-xs">
                      <li>Mínimo de 8 caracteres.</li>
                      <li>Máximo de 64 caracteres.</li>
                      <li>Máximo de 72 bytes UTF-8.</li>
                      <li>As senhas devem coincidir.</li>
                    </ul>
                  </div>
                </div>
              </>
            ) : (
              <>
                {/* Situação atual */}

                <div className="min-w-0">
                  <p className={CLASSE_LABEL}>
                    Situação atual
                  </p>

                  <div
                    className={`
                      min-w-0 rounded-lg
                      border border-slate-200
                      dark:border-slate-600
                      bg-slate-100 dark:bg-slate-900
                      px-3 py-2.5 text-sm font-medium
                      ${
                        usuarioSelecionado?.ativo
                          ? 'text-green-700 dark:text-green-400'
                          : 'text-red-700 dark:text-red-400'
                      }
                    `}
                  >
                    {usuarioSelecionado?.ativo
                      ? 'Ativo'
                      : 'Inativo'}
                  </div>
                </div>

                {/* Informações sobre edição */}

                <div className={CLASSE_ALERTA_INFO}>
                  <Info
                    size={18}
                    className="mt-0.5 shrink-0"
                  />

                  <p className="min-w-0">
                    {propriaConta
                      ? 'Para alterar sua senha, utilize a funcionalidade de alteração da própria senha quando estiver disponível.'
                      : 'Para redefinir a senha ou alterar a situação deste usuário, utilize as opções disponíveis na listagem.'}
                  </p>
                </div>

                {!propriaConta && possuiAlteracoes && (
                  <div className={CLASSE_ALERTA_AVISO}>
                    <Info
                      size={18}
                      className="mt-0.5 shrink-0"
                    />

                    <p className="min-w-0">
                      Após salvar as alterações, as
                      sessões anteriores deste usuário
                      perderão a validade.
                    </p>
                  </div>
                )}
              </>
            )}

            {/* Erros da operação */}

            {(erroLocal || erro) && (
              <div role="alert" className={CLASSE_ALERTA_ERRO}>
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
              <div role="alert" className={CLASSE_ALERTA_AVISO}>
                <AlertTriangle
                  size={18}
                  className="mt-0.5 shrink-0"
                />

                <div className="min-w-0">
                  <p className="font-semibold">
                    Resultado da operação incerto
                  </p>

                  <p className="mt-1">
                    A alteração pode ter sido registrada
                    no servidor. Consulte os dados
                    atualizados antes de realizar uma
                    nova tentativa.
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
              {operacaoIncerta ? 'Fechar' : 'Cancelar'}
            </button>

            <button
              type="submit"
              disabled={bloqueado || !possuiAlteracoes}
              className={`
                inline-flex min-h-11
                w-full sm:w-auto
                items-center justify-center
                gap-2 rounded-lg
                bg-blue-600 px-4 py-2.5
                text-sm font-medium text-white
                enabled:hover:bg-blue-700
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
              ) : cadastro ? (
                <UserPlus size={18} className="shrink-0" />
              ) : (
                <Save size={18} className="shrink-0" />
              )}

              {processando
                ? 'Salvando...'
                : cadastro
                  ? 'Cadastrar usuário'
                  : 'Salvar alterações'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
