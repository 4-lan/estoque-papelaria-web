import {
  useRef,
  useState,
} from 'react';

import type {
  FormEvent,
} from 'react';

import {
  X,
  UserPlus,
  Pencil,
  Eye,
  EyeOff,
  Save,
  LoaderCircle,
  AlertCircle,
  Info,
} from 'lucide-react';

import type {
  UsuarioResponse,
  UsuarioRequest,
  UsuarioUpdate,
} from '../../types/usuario';

import {
  FUNCIONARIO_LIMITES,
  calcularBytesSenha,
  validarNomeFuncionario,
  validarUsernameFuncionario,
  validarSenhaFuncionario,
  validarConfirmacaoSenha,
} from '../../utils/funcionarioUtils';

type FuncionarioFormModalProps = {
  salvando: boolean;
  erro: string;
  resultadoIncerto?: boolean;
  onClose: () => void;
} & (
  | {
      modo: 'CADASTRO';
      funcionario?: never;
      onSalvar: (
        dados: UsuarioRequest,
      ) => Promise<void>;
    }
  | {
      modo: 'EDICAO';
      funcionario: UsuarioResponse;
      onSalvar: (
        dados: UsuarioUpdate,
      ) => Promise<void>;
    }
);

interface ErrosFormulario {
  nome?: string;
  username?: string;
  senha?: string;
  confirmacaoSenha?: string;
}

const classeCampo =
  'w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-100';

export default function FuncionarioFormModal(
  props: FuncionarioFormModalProps,
) {
  const {
    modo,
    salvando,
    erro,
    resultadoIncerto = false,
    onClose,
  } = props;

  const cadastro = modo === 'CADASTRO';

  const [nome, setNome] = useState(
    props.funcionario?.nome ?? '',
  );

  const [username, setUsername] = useState(
    props.funcionario?.username ?? '',
  );

  const [senha, setSenha] = useState('');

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

  const [erros, setErros] =
    useState<ErrosFormulario>({});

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
    props.funcionario?.perfil === 'ADMIN';

  const operacaoIncerta =
    resultadoIncerto || falhaIncertaLocal;

  const bloqueado =
    processando ||
    operacaoIncerta ||
    administradorProtegido;

  const possuiAlteracoes =
    cadastro ||
    nome.trim() !== props.funcionario?.nome ||
    username.trim() !== props.funcionario?.username;

  const bytesSenha =
    calcularBytesSenha(senha);

  const IconeTitulo =
    cadastro ? UserPlus : Pencil;

  function limparErro(
    campo: keyof ErrosFormulario,
  ) {
    setErros((anteriores) => ({
      ...anteriores,
      [campo]: undefined,
    }));

    setErroLocal('');
  }

  function fecharModal() {
    if (
      processando ||
      operacaoEmAndamento.current
    ) {
      return;
    }

    onClose();
  }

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

    const erroNome =
      validarNomeFuncionario(nome);

    const erroUsername =
      validarUsernameFuncionario(username);

    if (erroNome) {
      novosErros.nome = erroNome;
    }

    if (erroUsername) {
      novosErros.username = erroUsername;
    }

    if (cadastro) {
      const erroSenha =
        validarSenhaFuncionario(senha);

      const erroConfirmacao =
        validarConfirmacaoSenha(
          senha,
          confirmacaoSenha,
        );

      if (erroSenha) {
        novosErros.senha = erroSenha;
      }

      if (erroConfirmacao) {
        novosErros.confirmacaoSenha =
          erroConfirmacao;
      }
    }

    setErros(novosErros);
    setErroLocal('');

    if (
      Object.keys(novosErros).length > 0
    ) {
      return;
    }

    operacaoEmAndamento.current = true;
    setEnviando(true);

    try {
      if (props.modo === 'CADASTRO') {
        await props.onSalvar({
          nome: nome.trim(),
          username: username.trim(),
          senha,
        });
      } else {
        await props.onSalvar({
          nome: nome.trim(),
          username: username.trim(),
        });
      }
    } catch {
      setFalhaIncertaLocal(true);

      setErroLocal(
        'Não foi possível confirmar o resultado da operação. Feche o formulário e atualize a listagem antes de tentar novamente.',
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
        aria-labelledby="funcionario-form-titulo"
        className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-xl bg-white shadow-xl"
      >
        {/* Cabeçalho */}

        <div className="flex items-start justify-between gap-4 border-b border-slate-200 p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
              <IconeTitulo size={23} />
            </div>

            <div>
              <h2
                id="funcionario-form-titulo"
                className="text-lg font-semibold text-slate-900"
              >
                {cadastro
                  ? 'Novo funcionário'
                  : 'Editar funcionário'}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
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
          {/* Conteúdo */}

          <div className="space-y-5 overflow-y-auto p-5">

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

                A conta do administrador não
                pode ser alterada neste módulo.
              </div>
            )}

            {/* Nome */}

            <div>
              <label
                htmlFor="funcionario-nome"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Nome completo *
              </label>

              <input
                id="funcionario-nome"
                type="text"
                value={nome}
                maxLength={
                  FUNCIONARIO_LIMITES.nomeMaximo
                }
                onChange={(event) => {
                  setNome(event.target.value);
                  limparErro('nome');
                }}
                placeholder="Informe o nome completo"
                autoComplete="off"
                required
                disabled={bloqueado}
                aria-invalid={Boolean(erros.nome)}
                className={`${classeCampo} ${
                  erros.nome
                    ? 'border-red-400'
                    : ''
                }`}
              />

              <div className="mt-1 flex justify-between gap-2">
                <span className="text-xs text-red-600">
                  {erros.nome}
                </span>

                <span className="shrink-0 text-xs text-slate-400">
                  {nome.length}/
                  {FUNCIONARIO_LIMITES.nomeMaximo}
                </span>
              </div>
            </div>

            {/* Username */}

            <div>
              <label
                htmlFor="funcionario-username"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Usuário *
              </label>

              <input
                id="funcionario-username"
                type="text"
                value={username}
                maxLength={
                  FUNCIONARIO_LIMITES.usernameMaximo
                }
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
                aria-invalid={
                  Boolean(erros.username)
                }
                className={`${classeCampo} ${
                  erros.username
                    ? 'border-red-400'
                    : ''
                }`}
              />

              <div className="mt-1 flex justify-between gap-2">
                <span className="text-xs text-red-600">
                  {erros.username}
                </span>

                <span className="shrink-0 text-xs text-slate-400">
                  {username.length}/
                  {FUNCIONARIO_LIMITES.usernameMaximo}
                </span>
              </div>
            </div>

            {cadastro ? (
              <>
                {/* Senha */}

                <div>
                  <label
                    htmlFor="funcionario-senha"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Senha *
                  </label>

                  <div className="relative">
                    <input
                      id="funcionario-senha"
                      type={
                        mostrarSenha
                          ? 'text'
                          : 'password'
                      }
                      value={senha}
                      maxLength={
                        FUNCIONARIO_LIMITES.senhaMaxima
                      }
                      onChange={(event) => {
                        setSenha(event.target.value);
                        limparErro('senha');
                        limparErro(
                          'confirmacaoSenha',
                        );
                      }}
                      placeholder="Informe a senha"
                      autoComplete="new-password"
                      required
                      disabled={bloqueado}
                      aria-invalid={
                        Boolean(erros.senha)
                      }
                      className={`${classeCampo} pr-11 ${
                        erros.senha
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
                          ? 'Ocultar senha'
                          : 'Mostrar senha'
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
                      {erros.senha}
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

                {/* Confirmação da senha */}

                <div>
                  <label
                    htmlFor="funcionario-confirmacao-senha"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Confirmar senha *
                  </label>

                  <div className="relative">
                    <input
                      id="funcionario-confirmacao-senha"
                      type={
                        mostrarConfirmacao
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

                        limparErro(
                          'confirmacaoSenha',
                        );
                      }}
                      placeholder="Repita a senha"
                      autoComplete="new-password"
                      required
                      disabled={bloqueado}
                      aria-invalid={
                        Boolean(
                          erros.confirmacaoSenha,
                        )
                      }
                      className={`${classeCampo} pr-11 ${
                        erros.confirmacaoSenha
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

                  {erros.confirmacaoSenha && (
                    <p className="mt-1 text-xs text-red-600">
                      {erros.confirmacaoSenha}
                    </p>
                  )}
                </div>

                {/* Orientações de senha */}

                <div className="flex items-start gap-2 rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-blue-700">
                  <Info
                    size={18}
                    className="mt-0.5 shrink-0"
                  />

                  <div>
                    <p className="font-medium">
                      Requisitos da senha
                    </p>

                    <ul className="mt-1 list-disc space-y-1 pl-4 text-xs">
                      <li>
                        Mínimo de 8 caracteres.
                      </li>

                      <li>
                        Máximo de 64 caracteres.
                      </li>

                      <li>
                        Máximo de 72 bytes UTF-8.
                      </li>

                      <li>
                        As senhas devem coincidir.
                      </li>
                    </ul>
                  </div>
                </div>
              </>
            ) : (
              <>
                {/* Informações não editáveis */}

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="mb-2 text-sm font-medium text-slate-700">
                      Perfil
                    </p>

                    <div className="rounded-lg border border-slate-200 bg-slate-100 px-3 py-2.5 text-sm text-slate-600">
                      {props.funcionario?.perfil === 'ADMIN'
                        ? 'Administrador'
                        : 'Funcionário'}
                    </div>
                  </div>

                  <div>
                    <p className="mb-2 text-sm font-medium text-slate-700">
                      Situação
                    </p>

                    <div
                      className={`rounded-lg border border-slate-200 bg-slate-100 px-3 py-2.5 text-sm font-medium ${
                        props.funcionario?.ativo
                          ? 'text-green-700'
                          : 'text-red-700'
                      }`}
                    >
                      {props.funcionario?.ativo
                        ? 'Ativo'
                        : 'Inativo'}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-2 rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-blue-700">
                  <Info
                    size={18}
                    className="mt-0.5 shrink-0"
                  />

                  <p>
                    Para alterar a senha ou a
                    situação do funcionário,
                    utilize as opções disponíveis
                    na listagem.
                  </p>
                </div>
              </>
            )}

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
                className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800"
              >
                <p className="font-semibold">
                  Resultado da operação incerto
                </p>

                <p className="mt-1">
                  A alteração pode ter sido
                  registrada no servidor.
                  Consulte os dados atualizados
                  antes de realizar uma nova
                  tentativa.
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
              disabled={
                bloqueado ||
                !possuiAlteracoes
              }
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {processando ? (
                <LoaderCircle
                  size={18}
                  className="animate-spin"
                />
              ) : cadastro ? (
                <UserPlus size={18} />
              ) : (
                <Save size={18} />
              )}

              {processando
                ? 'Salvando...'
                : cadastro
                  ? 'Cadastrar funcionário'
                  : 'Salvar alterações'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}