
import {
  useEffect,
  useRef,
  useState,
} from 'react';

import axios from 'axios';

import {
  Users,
  UserPlus,
  AlertTriangle,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  X,
} from 'lucide-react';

import { useAuth } from '../hooks/useAuth';

import type {
  PerfilUsuario,
  UsuarioResponse,
  UsuarioRequest,
  UsuarioUpdate,
  UsuarioSenhaUpdate,
} from '../types/usuario';

import {
  listarUsuarios,
  buscarUsuarioPorId,
  cadastrarUsuario,
  atualizarUsuario,
  redefinirSenhaUsuario,
  reativarUsuario,
  desativarUsuario,
} from '../services/usuarioService';

import {
  criarFiltrosUsuario,
  calcularResumoUsuarios,
  filtrarUsuarios,
  obterMensagemErroUsuario,
  validarPerfilUsuario,
  ehProprioUsuario,
  podeEditarUsuario,
  podeAlterarPerfilUsuario,
  podeRedefinirSenhaUsuario,
  podeAlterarStatusUsuario,
  type UsuarioFiltros,
} from '../utils/funcionarioUtils';

import FuncionarioResumo from '../components/funcionarios/FuncionarioResumo';
import FuncionarioFiltros from '../components/funcionarios/FuncionarioFiltros';
import FuncionarioTable from '../components/funcionarios/FuncionarioTable';
import FuncionarioFormModal from '../components/funcionarios/FuncionarioFormModal';
import FuncionarioSenhaModal from '../components/funcionarios/FuncionarioSenhaModal';
import FuncionarioStatusModal from '../components/funcionarios/FuncionarioStatusModal';

// ==================================================
// TIPOS
// ==================================================

type ModalUsuario =
  | {
      tipo: 'CADASTRO';
    }
  | {
      tipo: 'EDICAO' | 'SENHA' | 'STATUS';
      funcionario: UsuarioResponse;
    };

type OperacaoPendente =
  | {
      tipo: 'CADASTRO';
      nome: string;
      username: string;
      perfil: PerfilUsuario;
    }
  | {
      tipo: 'EDICAO';
      id: number;
      nome: string;
      username: string;
      perfil: PerfilUsuario;
    }
  | {
      tipo: 'SENHA';
      id: number;
    }
  | {
      tipo: 'STATUS';
      id: number;
      ativo: boolean;
    };

const CLASSE_FOCO = `
  transition-colors
  focus-visible:outline-2
  focus-visible:outline-offset-2
  focus-visible:outline-blue-500
`;

function rejeicaoConfirmada(
  erro: unknown,
): boolean {
  return (
    axios.isAxiosError(erro) &&
    erro.response !== undefined &&
    [400, 401, 403, 404, 409, 422].includes(
      erro.response.status,
    )
  );
}

// ==================================================
// PÁGINA
// ==================================================

export default function FuncionariosPage() {
  const {
    usuario: usuarioAutenticado,
    logout,
  } = useAuth();

  const usuarioAutenticadoId =
    usuarioAutenticado?.id;

  const perfilAutenticado =
    usuarioAutenticado?.perfil;

  const isAdmin =
    perfilAutenticado === 'ADMIN' &&
    usuarioAutenticadoId != null;

  const [usuarios, setUsuarios] =
    useState<UsuarioResponse[]>([]);

  const [filtros, setFiltros] =
    useState<UsuarioFiltros>(
      criarFiltrosUsuario,
    );

  const [carregando, setCarregando] =
    useState(true);

  const [erroListagem, setErroListagem] =
    useState('');

  const [atualizacao, setAtualizacao] =
    useState(0);

  const [modal, setModal] =
    useState<ModalUsuario | null>(null);

  const [salvando, setSalvando] =
    useState(false);

  const [erroModal, setErroModal] =
    useState('');

  const [
    resultadoIncerto,
    setResultadoIncerto,
  ] = useState(false);

  const [
    operacaoPendente,
    setOperacaoPendente,
  ] = useState<OperacaoPendente | null>(
    null,
  );

  const [verificando, setVerificando] =
    useState(false);

  const [
    mensagemSucesso,
    setMensagemSucesso,
  ] = useState('');

  const [erroPagina, setErroPagina] =
    useState('');

  const operacaoEmAndamento =
    useRef(false);

  const verificacaoEmAndamento =
    useRef(false);

  // ==================================================
  // DADOS DERIVADOS
  // ==================================================

  const resumo =
    calcularResumoUsuarios(usuarios);

  const usuariosFiltrados =
    filtrarUsuarios(usuarios, filtros);

  const interfaceBloqueada =
    modal !== null ||
    salvando ||
    verificando;

  const alteracoesBloqueadas =
    !isAdmin ||
    interfaceBloqueada ||
    carregando ||
    Boolean(erroListagem) ||
    operacaoPendente !== null;

  // ==================================================
  // CARREGAMENTO DOS USUÁRIOS
  // ==================================================

  useEffect(() => {
    let ativo = true;

    if (!isAdmin) {
      setUsuarios([]);
      setCarregando(false);
      setErroListagem(
        'Você não possui permissão para gerenciar usuários.',
      );

      return;
    }

    async function carregarUsuarios() {
      try {
        const dados =
          await listarUsuarios();

        if (!ativo) {
          return;
        }

        setUsuarios(dados);
        setErroListagem('');
      } catch (erro) {
        if (!ativo) {
          return;
        }

        setErroListagem(
          obterMensagemErroUsuario(
            erro,
            'Não foi possível carregar os usuários.',
          ),
        );
      } finally {
        if (ativo) {
          setCarregando(false);
        }
      }
    }

    void carregarUsuarios();

    return () => {
      ativo = false;
    };
  }, [
    atualizacao,
    isAdmin,
    usuarioAutenticadoId,
  ]);

  // ==================================================
  // PROTEÇÃO CONTRA RECARREGAMENTO
  // ==================================================

  useEffect(() => {
    function protegerSaida(
      event: BeforeUnloadEvent,
    ) {
      if (
        salvando ||
        verificando ||
        operacaoPendente !== null
      ) {
        event.preventDefault();
        event.returnValue = '';
      }
    }

    window.addEventListener(
      'beforeunload',
      protegerSaida,
    );

    return () => {
      window.removeEventListener(
        'beforeunload',
        protegerSaida,
      );
    };
  }, [
    salvando,
    verificando,
    operacaoPendente,
  ]);

  // ==================================================
  // ATUALIZAÇÃO DA LISTAGEM
  // ==================================================

  function recarregarUsuarios() {
    setCarregando(true);
    setErroListagem('');

    setAtualizacao(
      (anterior) => anterior + 1,
    );
  }

  function atualizarListagem() {
    if (
      !isAdmin ||
      interfaceBloqueada ||
      carregando ||
      operacaoEmAndamento.current ||
      verificacaoEmAndamento.current
    ) {
      return;
    }

    recarregarUsuarios();
  }

  function alterarFiltros(
    novosFiltros: UsuarioFiltros,
  ) {
    if (
      interfaceBloqueada ||
      carregando
    ) {
      return;
    }

    setFiltros(novosFiltros);
  }

  // ==================================================
  // CONTROLE DOS MODAIS
  // ==================================================

  function prepararModal() {
    setErroModal('');
    setErroPagina('');
    setMensagemSucesso('');
    setResultadoIncerto(false);
  }

  function abrirCadastro() {
    if (
      alteracoesBloqueadas ||
      operacaoEmAndamento.current
    ) {
      return;
    }

    prepararModal();

    setModal({
      tipo: 'CADASTRO',
    });
  }

  function abrirModalUsuario(
    tipo: 'EDICAO' | 'SENHA' | 'STATUS',
    usuario: UsuarioResponse,
  ) {
    if (
      alteracoesBloqueadas ||
      operacaoEmAndamento.current
    ) {
      return;
    }

    const usuarioAtual = usuarios.find(
      (item) => item.id === usuario.id,
    );

    if (!usuarioAtual) {
      setErroPagina(
        'Usuário não encontrado na listagem atual.',
      );

      return;
    }

    if (
      tipo === 'EDICAO' &&
      !podeEditarUsuario(perfilAutenticado)
    ) {
      setErroPagina(
        'Você não possui permissão para editar usuários.',
      );

      return;
    }

    if (
      tipo === 'SENHA' &&
      !podeRedefinirSenhaUsuario(
        usuarioAtual,
        usuarioAutenticadoId,
        perfilAutenticado,
      )
    ) {
      setErroPagina(
        'Não é permitido redefinir a senha da própria conta por esta operação.',
      );

      return;
    }

    if (
      tipo === 'STATUS' &&
      !podeAlterarStatusUsuario(
        usuarioAtual,
        usuarios,
        usuarioAutenticadoId,
        perfilAutenticado,
      )
    ) {
      setErroPagina(
        'Não é permitido alterar a situação da própria conta ou desativar o último administrador ativo.',
      );

      return;
    }

    prepararModal();

    setModal({
      tipo,
      funcionario: usuarioAtual,
    });
  }

  function fecharModal() {
    if (
      salvando ||
      operacaoEmAndamento.current
    ) {
      return;
    }

    setModal(null);
    setErroModal('');
    setResultadoIncerto(false);
  }

  // ==================================================
  // ENCERRAMENTO DA PRÓPRIA SESSÃO
  // ==================================================

  function encerrarSessaoAposEdicao(
    resultadoConfirmado: boolean,
  ) {
    setModal(null);
    setResultadoIncerto(false);
    setOperacaoPendente(null);

    logout();

    window.alert(
      resultadoConfirmado
        ? 'Os dados da sua conta foram atualizados. Realize um novo login para continuar.'
        : 'Não foi possível confirmar a atualização da sua conta. Por segurança, sua sessão foi encerrada. Realize um novo login e confira os dados antes de tentar novamente.',
    );
  }

  // ==================================================
  // CENTRALIZAÇÃO DAS OPERAÇÕES DE ESCRITA
  // ==================================================

  async function executarOperacao(
    pendencia: OperacaoPendente,
    operacao: () => Promise<void>,
    mensagem: string,
    encerrarPropriaSessao = false,
  ) {
    if (
      !isAdmin ||
      !modal ||
      salvando ||
      resultadoIncerto ||
      operacaoPendente !== null ||
      operacaoEmAndamento.current
    ) {
      return;
    }

    operacaoEmAndamento.current = true;

    setSalvando(true);
    setErroModal('');
    setErroPagina('');
    setMensagemSucesso('');

    try {
      await operacao();

      if (encerrarPropriaSessao) {
        encerrarSessaoAposEdicao(true);
        return;
      }

      setModal(null);
      setResultadoIncerto(false);
      setOperacaoPendente(null);
      setMensagemSucesso(mensagem);

      recarregarUsuarios();
    } catch (erro) {
      if (rejeicaoConfirmada(erro)) {
        setErroModal(
          obterMensagemErroUsuario(erro),
        );

        return;
      }

      if (encerrarPropriaSessao) {
        encerrarSessaoAposEdicao(false);
        return;
      }

      setResultadoIncerto(true);
      setOperacaoPendente(pendencia);

      setErroModal(
        'Não foi possível confirmar o resultado da operação. Não realize uma nova tentativa antes de verificar o resultado.',
      );
    } finally {
      operacaoEmAndamento.current = false;
      setSalvando(false);
    }
  }

  // ==================================================
  // CADASTRO
  // ==================================================

  async function salvarCadastro(
    dados: UsuarioRequest,
  ) {
    if (
      !isAdmin ||
      modal?.tipo !== 'CADASTRO'
    ) {
      return;
    }

    const perfil =
      dados.perfil ?? 'FUNCIONARIO';

    if (!validarPerfilUsuario(perfil)) {
      setErroModal(
        'Selecione um perfil de acesso válido.',
      );

      return;
    }

    const dadosCadastro: UsuarioRequest = {
      nome: dados.nome.trim(),
      username: dados.username.trim(),
      senha: dados.senha,
      perfil,
    };

    await executarOperacao(
      {
        tipo: 'CADASTRO',
        nome: dadosCadastro.nome,
        username: dadosCadastro.username,
        perfil,
      },
      async () => {
        await cadastrarUsuario(
          dadosCadastro,
        );
      },
      'Usuário cadastrado com sucesso.',
    );
  }

  // ==================================================
  // EDIÇÃO
  // ==================================================

  async function salvarEdicao(
    dados: UsuarioUpdate,
  ) {
    if (
      !isAdmin ||
      modal?.tipo !== 'EDICAO'
    ) {
      return;
    }

    const usuario = modal.funcionario;

    const perfil =
      dados.perfil ?? usuario.perfil;

    if (!validarPerfilUsuario(perfil)) {
      setErroModal(
        'Selecione um perfil de acesso válido.',
      );

      return;
    }

    if (
      !podeAlterarPerfilUsuario(
        usuario,
        perfil,
        usuarios,
        usuarioAutenticadoId,
        perfilAutenticado,
      )
    ) {
      setErroModal(
        'Não é permitido alterar o perfil da própria conta ou remover o último administrador ativo.',
      );

      return;
    }

    const dadosAtualizacao: UsuarioUpdate = {
      nome: dados.nome.trim(),
      username: dados.username.trim(),
      perfil,
    };

    const possuiAlteracoes =
      dadosAtualizacao.nome !== usuario.nome ||
      dadosAtualizacao.username !== usuario.username ||
      perfil !== usuario.perfil;

    if (!possuiAlteracoes) {
      setErroModal(
        'Nenhuma alteração foi identificada.',
      );

      return;
    }

    const propriaConta =
      ehProprioUsuario(
        usuario,
        usuarioAutenticadoId,
      );

    if (
      propriaConta &&
      !window.confirm(
        'Você está alterando os dados da sua própria conta. Após salvar, será necessário realizar um novo login. Deseja continuar?',
      )
    ) {
      return;
    }

    await executarOperacao(
      {
        tipo: 'EDICAO',
        id: usuario.id,
        nome: dadosAtualizacao.nome,
        username: dadosAtualizacao.username,
        perfil,
      },
      async () => {
        await atualizarUsuario(
          usuario.id,
          dadosAtualizacao,
        );
      },
      'Usuário atualizado com sucesso.',
      propriaConta,
    );
  }

  // ==================================================
  // REDEFINIÇÃO ADMINISTRATIVA DE SENHA
  // ==================================================

  async function salvarSenha(
    dados: UsuarioSenhaUpdate,
  ) {
    if (
      !isAdmin ||
      modal?.tipo !== 'SENHA'
    ) {
      return;
    }

    const usuario = modal.funcionario;

    if (
      !podeRedefinirSenhaUsuario(
        usuario,
        usuarioAutenticadoId,
        perfilAutenticado,
      )
    ) {
      setErroModal(
        'Não é permitido redefinir a senha da própria conta por esta operação.',
      );

      return;
    }

    await executarOperacao(
      {
        tipo: 'SENHA',
        id: usuario.id,
      },
      async () => {
        await redefinirSenhaUsuario(
          usuario.id,
          dados,
        );
      },
      'Senha redefinida com sucesso. O usuário deverá realizar um novo login.',
    );
  }

  // ==================================================
  // ATIVAÇÃO E DESATIVAÇÃO
  // ==================================================

  async function salvarStatus(
    ativo: boolean,
  ) {
    if (
      !isAdmin ||
      modal?.tipo !== 'STATUS' ||
      ativo === modal.funcionario.ativo ||
      operacaoEmAndamento.current ||
      salvando ||
      resultadoIncerto ||
      operacaoPendente !== null
    ) {
      return;
    }

    const usuario = modal.funcionario;
    const id = usuario.id;

    if (
      !podeAlterarStatusUsuario(
        usuario,
        usuarios,
        usuarioAutenticadoId,
        perfilAutenticado,
      )
    ) {
      setErroModal(
        'A situação deste usuário não pode ser alterada.',
      );

      return;
    }

    // Atualiza os dados antes da operação
    // para detectar alterações concorrentes.

    operacaoEmAndamento.current = true;

    setSalvando(true);
    setErroModal('');

    let usuariosAtuais: UsuarioResponse[];

    try {
      usuariosAtuais =
        await listarUsuarios();

      setUsuarios(usuariosAtuais);
    } catch (erro) {
      setErroModal(
        obterMensagemErroUsuario(
          erro,
          'Não foi possível consultar a situação atual dos usuários.',
        ),
      );

      return;
    } finally {
      operacaoEmAndamento.current = false;
      setSalvando(false);
    }

    const usuarioAtual =
      usuariosAtuais.find(
        (item) => item.id === id,
      );

    if (!usuarioAtual) {
      setModal(null);

      setErroPagina(
        'O usuário selecionado não foi encontrado.',
      );

      recarregarUsuarios();

      return;
    }

    if (
      usuarioAtual.ativo !== usuario.ativo ||
      usuarioAtual.perfil !== usuario.perfil ||
      usuarioAtual.nome !== usuario.nome ||
      usuarioAtual.username !== usuario.username
    ) {
      setModal(null);

      setErroPagina(
        'Os dados do usuário foram alterados por outra operação. Consulte os dados atualizados.',
      );

      recarregarUsuarios();

      return;
    }

    if (
      !podeAlterarStatusUsuario(
        usuarioAtual,
        usuariosAtuais,
        usuarioAutenticadoId,
        perfilAutenticado,
      )
    ) {
      setErroModal(
        'Não é permitido alterar a situação deste usuário.',
      );

      return;
    }

    await executarOperacao(
      {
        tipo: 'STATUS',
        id,
        ativo,
      },
      async () => {
        if (ativo) {
          await reativarUsuario(id);
        } else {
          await desativarUsuario(id);
        }
      },
      ativo
        ? 'Usuário reativado com sucesso.'
        : 'Usuário desativado com sucesso.',
    );
  }

  // ==================================================
  // VERIFICAÇÃO DE OPERAÇÕES INCERTAS
  // ==================================================

  async function verificarOperacaoPendente() {
    if (
      !isAdmin ||
      !operacaoPendente ||
      interfaceBloqueada ||
      carregando ||
      verificacaoEmAndamento.current ||
      operacaoEmAndamento.current
    ) {
      return;
    }

    if (operacaoPendente.tipo === 'SENHA') {
      setErroPagina(
        'A API não permite consultar senhas. É necessário verificar o acesso do usuário de forma segura.',
      );

      return;
    }

    verificacaoEmAndamento.current = true;

    setVerificando(true);
    setErroPagina('');
    setMensagemSucesso('');

    try {
      let resultadoEncontrado = false;

      if (
        operacaoPendente.tipo === 'CADASTRO'
      ) {
        const dados =
          await listarUsuarios();

        setUsuarios(dados);
        setErroListagem('');

        const pendencia =
          operacaoPendente;

        resultadoEncontrado = dados.some(
          (usuario) =>
            usuario.perfil === pendencia.perfil &&
            usuario.username === pendencia.username &&
            usuario.nome === pendencia.nome,
        );
      } else {
        const usuario =
          await buscarUsuarioPorId(
            operacaoPendente.id,
          );

        if (
          operacaoPendente.tipo === 'EDICAO'
        ) {
          resultadoEncontrado =
            usuario.nome === operacaoPendente.nome &&
            usuario.username === operacaoPendente.username &&
            usuario.perfil === operacaoPendente.perfil;
        } else {
          resultadoEncontrado =
            usuario.ativo === operacaoPendente.ativo;
        }
      }

      if (resultadoEncontrado) {
        setOperacaoPendente(null);

        setMensagemSucesso(
          'Os dados consultados correspondem ao resultado esperado da operação.',
        );
      } else {
        setErroPagina(
          'Os dados consultados ainda não correspondem ao resultado esperado. A operação permanece pendente de verificação.',
        );
      }

      recarregarUsuarios();
    } catch (erro) {
      setErroPagina(
        obterMensagemErroUsuario(
          erro,
          'Não foi possível verificar o resultado da operação.',
        ),
      );
    } finally {
      verificacaoEmAndamento.current =
        false;

      setVerificando(false);
    }
  }

  // ==================================================
  // INTERFACE
  // ==================================================

  return (
    <div className="min-w-0 w-full space-y-4 sm:space-y-6">

      {/* Cabeçalho */}

      <div
        className="
          flex min-w-0 flex-col
          items-start justify-between gap-4
          sm:flex-row sm:flex-wrap
          sm:items-center
        "
      >
        <div className="flex min-w-0 items-center gap-3">
          <div
            className="
              flex h-10 w-10 shrink-0
              sm:h-12 sm:w-12
              items-center justify-center
              rounded-xl bg-blue-100
              dark:bg-blue-950/50
              text-blue-600 dark:text-blue-400
            "
          >
            <Users className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>

          <div className="min-w-0">
            <h1
              className="
                text-xl font-bold sm:text-2xl
                text-slate-900 dark:text-slate-100
              "
            >
              Usuários
            </h1>

            <p
              className="
                mt-1 text-sm wrap-anywhere
                text-slate-500 dark:text-slate-400
              "
            >
              Gerencie os usuários e suas
              permissões de acesso ao sistema.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={abrirCadastro}
          disabled={alteracoesBloqueadas}
          className={`
            inline-flex min-h-11 w-full
            items-center justify-center
            gap-2 rounded-lg bg-blue-600
            px-4 py-2.5 text-sm font-medium
            text-white enabled:hover:bg-blue-700
            disabled:cursor-not-allowed
            disabled:opacity-50
            sm:w-auto
            ${CLASSE_FOCO}
          `}
        >
          <UserPlus
            size={18}
            className="shrink-0"
          />

          Novo usuário
        </button>
      </div>

      {/* Mensagem de sucesso */}

      {mensagemSucesso && (
        <div
          role="status"
          className="
            flex min-w-0 items-start gap-2
            rounded-lg sm:gap-3
            border border-green-200
            dark:border-green-900
            bg-green-50 dark:bg-green-950/50
            p-3 sm:p-4 text-sm text-green-800
            dark:text-green-300
          "
        >
          <CheckCircle2
            size={20}
            className="
              mt-0.5 shrink-0 text-green-700
              dark:text-green-400
            "
          />

          <p className="min-w-0 flex-1 wrap-anywhere">
            {mensagemSucesso}
          </p>

          <button
            type="button"
            onClick={() =>
              setMensagemSucesso('')
            }
            aria-label="Fechar mensagem"
            className={`
              flex min-h-9 min-w-9 shrink-0
              items-center justify-center rounded
              text-green-700 hover:text-green-900
              dark:text-green-400
              dark:hover:text-green-200
              ${CLASSE_FOCO}
            `}
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* Erro geral */}

      {erroPagina && (
        <div
          role="alert"
          className="
            flex min-w-0 items-start gap-2
            rounded-lg sm:gap-3
            border border-red-200
            dark:border-red-900
            bg-red-50 dark:bg-red-950/50
            p-3 sm:p-4 text-sm text-red-800
            dark:text-red-300
          "
        >
          <AlertCircle
            size={20}
            className="
              mt-0.5 shrink-0 text-red-700
              dark:text-red-400
            "
          />

          <p className="min-w-0 flex-1 wrap-anywhere">
            {erroPagina}
          </p>

          <button
            type="button"
            onClick={() =>
              setErroPagina('')
            }
            aria-label="Fechar mensagem"
            className={`
              flex min-h-9 min-w-9 shrink-0
              items-center justify-center rounded
              text-red-700 hover:text-red-900
              dark:text-red-400
              dark:hover:text-red-200
              ${CLASSE_FOCO}
            `}
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* Operação pendente */}

      {operacaoPendente && (
        <div
          role="alert"
          className="
            min-w-0 w-full rounded-xl
            border border-amber-200
            dark:border-amber-900
            bg-amber-50 dark:bg-amber-950/50
            p-3 sm:p-4 text-amber-800
            dark:text-amber-300
          "
        >
          <div className="flex min-w-0 items-start gap-3">
            <AlertTriangle
              size={22}
              className="
                mt-0.5 shrink-0 text-amber-700
                dark:text-amber-400
              "
            />

            <div className="min-w-0 flex-1">
              <h2
                className="
                  font-semibold wrap-anywhere
                  dark:text-amber-200
                "
              >
                Operação pendente de verificação
              </h2>

              <p className="mt-1 text-sm wrap-anywhere">
                Novas alterações estão
                temporariamente bloqueadas
                para evitar operações
                duplicadas ou inconsistentes.
              </p>

              {operacaoPendente.tipo === 'SENHA' ? (
                <p className="mt-2 text-sm wrap-anywhere">
                  Verifique de forma segura
                  se a nova senha funciona.
                  A consulta cadastral não
                  permite confirmar uma
                  redefinição de senha.
                  Não compartilhe a senha
                  em mensagens ou registros.
                </p>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    void verificarOperacaoPendente()
                  }
                  disabled={
                    interfaceBloqueada ||
                    carregando
                  }
                  className={`
                    mt-3 inline-flex min-h-11
                    w-full items-center
                    justify-center gap-2
                    rounded-lg border
                    border-amber-300
                    dark:border-amber-800
                    bg-white dark:bg-amber-950
                    px-3 py-2 text-sm font-medium
                    text-amber-800
                    dark:text-amber-200
                    enabled:hover:bg-amber-100
                    dark:enabled:hover:bg-amber-900/70
                    disabled:cursor-not-allowed
                    disabled:opacity-50
                    sm:w-auto
                    ${CLASSE_FOCO}
                  `}
                >
                  <RefreshCw
                    size={16}
                    className={`
                      shrink-0
                      ${
                        verificando
                          ? 'animate-spin'
                          : ''
                      }
                    `}
                  />

                  {verificando
                    ? 'Verificando...'
                    : 'Verificar operação'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Indicadores */}

      {erroListagem ? (
        <div
          role="alert"
          className="
            min-w-0 rounded-lg
            border border-amber-200
            dark:border-amber-900
            bg-amber-50 dark:bg-amber-950/50
            p-3 sm:p-4 text-sm text-amber-800
            dark:text-amber-300 wrap-anywhere
          "
        >
          Os indicadores estão indisponíveis
          até que a listagem seja atualizada
          com sucesso.
        </div>
      ) : (
        <FuncionarioResumo
          resumo={resumo}
          carregando={carregando}
        />
      )}

      {/* Filtros */}

      <FuncionarioFiltros
        filtros={filtros}
        carregando={carregando}
        bloqueado={interfaceBloqueada || !isAdmin}
        onChange={alterarFiltros}
        onAtualizar={atualizarListagem}
      />

      {/* Tabela */}

      
<FuncionarioTable
  funcionarios={usuariosFiltrados}
  totalFuncionarios={resumo.total}
  todosUsuarios={usuarios}
  usuarioAutenticadoId={usuarioAutenticadoId}
  perfilAutenticado={perfilAutenticado}
  carregando={carregando}
  erro={erroListagem}
  bloqueado={alteracoesBloqueadas}
  onRetry={atualizarListagem}
  onEditar={(usuario) =>
    abrirModalUsuario(
      'EDICAO',
      usuario,
    )
  }
  onRedefinirSenha={(usuario) =>
    abrirModalUsuario(
      'SENHA',
      usuario,
    )
  }
  onAlterarStatus={(usuario) =>
    abrirModalUsuario(
      'STATUS',
      usuario,
    )
  }
/>


      {/* Modal de cadastro */}

      {modal?.tipo === 'CADASTRO' && (
        <FuncionarioFormModal
          key="cadastro"
          modo="CADASTRO"
          todosUsuarios={usuarios}
          salvando={salvando}
          erro={erroModal}
          resultadoIncerto={resultadoIncerto}
          onClose={fecharModal}
          onSalvar={salvarCadastro}
        />
      )}

      {/* Modal de edição */}

      {modal?.tipo === 'EDICAO' && (
        <FuncionarioFormModal
        todosUsuarios={usuarios}
          key={`edicao-${modal.funcionario.id}`}
          modo="EDICAO"
          funcionario={modal.funcionario}
          salvando={salvando}
          erro={erroModal}
          resultadoIncerto={resultadoIncerto}
          onClose={fecharModal}
          onSalvar={salvarEdicao}
        />
      )}

      {/* Modal de redefinição de senha */}

      {modal?.tipo === 'SENHA' && (
        <FuncionarioSenhaModal
          key={`senha-${modal.funcionario.id}`}
          funcionario={modal.funcionario}
          salvando={salvando}
          erro={erroModal}
          resultadoIncerto={resultadoIncerto}
          onClose={fecharModal}
          onSalvar={salvarSenha}
        />
      )}

      {/* Modal de situação cadastral */}

      {modal?.tipo === 'STATUS' && (
        <FuncionarioStatusModal
          key={`status-${modal.funcionario.id}`}
          funcionario={modal.funcionario}
          salvando={salvando}
          todosUsuarios={usuarios}
          erro={erroModal}
          resultadoIncerto={resultadoIncerto}
          onClose={fecharModal}
          onConfirmar={salvarStatus}
        />
      )}
    </div>
  );
}
