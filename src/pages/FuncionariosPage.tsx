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

import type {
  UsuarioResponse,
  UsuarioRequest,
  UsuarioUpdate,
  UsuarioSenhaUpdate,
} from '../types/usuario';

import {
  listarUsuarios,
  buscarUsuarioPorId,
  cadastrarFuncionario,
  atualizarFuncionario,
  redefinirSenhaFuncionario,
  reativarFuncionario,
  desativarFuncionario,
} from '../services/usuarioService';

import {
  criarFiltrosFuncionario,
  calcularResumoFuncionarios,
  filtrarFuncionarios,
  obterMensagemErroFuncionario,
  type FuncionarioFiltros as FuncionarioFiltrosDados,
} from '../utils/funcionarioUtils';

import FuncionarioResumo from '../components/funcionarios/FuncionarioResumo';
import FuncionarioFiltros from '../components/funcionarios/FuncionarioFiltros';
import FuncionarioTable from '../components/funcionarios/FuncionarioTable';
import FuncionarioFormModal from '../components/funcionarios/FuncionarioFormModal';
import FuncionarioSenhaModal from '../components/funcionarios/FuncionarioSenhaModal';
import FuncionarioStatusModal from '../components/funcionarios/FuncionarioStatusModal';

type ModalFuncionario =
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
    }
  | {
      tipo: 'EDICAO';
      id: number;
      nome: string;
      username: string;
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

export default function FuncionariosPage() {
  const [usuarios, setUsuarios] =
    useState<UsuarioResponse[]>([]);

  const [filtros, setFiltros] =
    useState<FuncionarioFiltrosDados>(
      criarFiltrosFuncionario,
    );

  const [carregando, setCarregando] =
    useState(true);

  const [erroListagem, setErroListagem] =
    useState('');

  const [atualizacao, setAtualizacao] =
    useState(0);

  const [modal, setModal] =
    useState<ModalFuncionario | null>(
      null,
    );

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

  const resumo =
    calcularResumoFuncionarios(
      usuarios,
    );

  const funcionariosFiltrados =
    filtrarFuncionarios(
      usuarios,
      filtros,
    );

  const interfaceBloqueada =
    modal !== null ||
    salvando ||
    verificando;

  const alteracoesBloqueadas =
    interfaceBloqueada ||
    carregando ||
    Boolean(erroListagem) ||
    operacaoPendente !== null;

  // Carregamento dos usuários

  useEffect(() => {
    let ativo = true;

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
          obterMensagemErroFuncionario(
            erro,
            'Não foi possível carregar os funcionários.',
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
  }, [atualizacao]);

  // Proteção contra recarregamento
  // durante operações importantes

  useEffect(() => {
    function protegerSaida(
      event: BeforeUnloadEvent,
    ) {
      if (
        salvando ||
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
  }, [salvando, operacaoPendente]);

  function recarregarUsuarios() {
    setCarregando(true);
    setErroListagem('');

    setAtualizacao(
      (anterior) => anterior + 1,
    );
  }

  function atualizarListagem() {
    if (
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
    novosFiltros: FuncionarioFiltrosDados,
  ) {
    if (
      interfaceBloqueada ||
      carregando
    ) {
      return;
    }

    setFiltros(novosFiltros);
  }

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

  function abrirModalFuncionario(
    tipo: 'EDICAO' | 'SENHA' | 'STATUS',
    funcionario: UsuarioResponse,
  ) {
    if (
      alteracoesBloqueadas ||
      operacaoEmAndamento.current
    ) {
      return;
    }

    if (
      funcionario.perfil !== 'FUNCIONARIO'
    ) {
      setErroPagina(
        'A conta do administrador não pode ser alterada neste módulo.',
      );

      return;
    }

    prepararModal();

    setModal({
      tipo,
      funcionario,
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

  // Centralização das operações de escrita

  async function executarOperacao(
    pendencia: OperacaoPendente,
    operacao: () => Promise<void>,
    mensagem: string,
  ) {
    if (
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

      setModal(null);
      setResultadoIncerto(false);
      setOperacaoPendente(null);
      setMensagemSucesso(mensagem);

      recarregarUsuarios();
    } catch (erro) {
      if (rejeicaoConfirmada(erro)) {
        setErroModal(
          obterMensagemErroFuncionario(
            erro,
          ),
        );
      } else {
        setResultadoIncerto(true);
        setOperacaoPendente(pendencia);

        setErroModal(
          'Não foi possível confirmar o resultado da operação. Não realize uma nova tentativa antes de verificar o resultado.',
        );
      }
    } finally {
      operacaoEmAndamento.current = false;
      setSalvando(false);
    }
  }

  // Cadastro

  async function salvarCadastro(
    dados: UsuarioRequest,
  ) {
    if (modal?.tipo !== 'CADASTRO') {
      return;
    }

    await executarOperacao(
      {
        tipo: 'CADASTRO',
        nome: dados.nome,
        username: dados.username,
      },
      async () => {
        await cadastrarFuncionario(dados);
      },
      'Funcionário cadastrado com sucesso.',
    );
  }

  // Edição

  async function salvarEdicao(
    dados: UsuarioUpdate,
  ) {
    if (
      modal?.tipo !== 'EDICAO' ||
      modal.funcionario.perfil !==
        'FUNCIONARIO'
    ) {
      return;
    }

    const id = modal.funcionario.id;

    await executarOperacao(
      {
        tipo: 'EDICAO',
        id,
        nome: dados.nome,
        username: dados.username,
      },
      async () => {
        await atualizarFuncionario(
          id,
          dados,
        );
      },
      'Funcionário atualizado com sucesso.',
    );
  }

  // Redefinição de senha

  async function salvarSenha(
    dados: UsuarioSenhaUpdate,
  ) {
    if (
      modal?.tipo !== 'SENHA' ||
      modal.funcionario.perfil !==
        'FUNCIONARIO'
    ) {
      return;
    }

    const id = modal.funcionario.id;

    await executarOperacao(
      {
        tipo: 'SENHA',
        id,
      },
      async () => {
        await redefinirSenhaFuncionario(
          id,
          dados,
        );
      },
      'Senha redefinida com sucesso. O funcionário deverá realizar um novo login.',
    );
  }

  // Ativação e desativação

  async function salvarStatus(
    ativo: boolean,
  ) {
    if (
      modal?.tipo !== 'STATUS' ||
      modal.funcionario.perfil !==
        'FUNCIONARIO' ||
      ativo === modal.funcionario.ativo ||
      operacaoEmAndamento.current ||
      salvando ||
      resultadoIncerto ||
      operacaoPendente !== null
    ) {
      return;
    }

    const funcionario =
      modal.funcionario;

    const id = funcionario.id;

    // Consulta antes da alteração para
    // detectar situações desatualizadas.

    operacaoEmAndamento.current = true;

    setSalvando(true);
    setErroModal('');

    let usuarioAtual: UsuarioResponse;

    try {
      usuarioAtual =
        await buscarUsuarioPorId(id);
    } catch (erro) {
      setErroModal(
        obterMensagemErroFuncionario(
          erro,
          'Não foi possível consultar a situação atual do funcionário.',
        ),
      );

      return;
    } finally {
      operacaoEmAndamento.current = false;
      setSalvando(false);
    }

    if (
      usuarioAtual.perfil !== 'FUNCIONARIO'
    ) {
      setErroModal(
        'A conta selecionada não pode ser alterada.',
      );

      return;
    }

    if (
      usuarioAtual.ativo !==
      funcionario.ativo
    ) {
      setModal(null);

      setErroPagina(
        'A situação do funcionário foi alterada por outra operação. Consulte os dados atualizados.',
      );

      recarregarUsuarios();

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
          await reativarFuncionario(id);
        } else {
          await desativarFuncionario(id);
        }
      },
      ativo
        ? 'Funcionário reativado com sucesso.'
        : 'Funcionário desativado com sucesso.',
    );
  }

  // Verificação de operações incertas

  async function verificarOperacaoPendente() {
    if (
      !operacaoPendente ||
      interfaceBloqueada ||
      carregando ||
      verificacaoEmAndamento.current ||
      operacaoEmAndamento.current
    ) {
      return;
    }

    if (
      operacaoPendente.tipo === 'SENHA'
    ) {
      setErroPagina(
        'A API não permite consultar senhas. É necessário verificar o acesso do funcionário de forma segura.',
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
            usuario.perfil === 'FUNCIONARIO' &&
            usuario.username ===
              pendencia.username &&
            usuario.nome ===
              pendencia.nome,
        );
      } else {
        const usuario =
          await buscarUsuarioPorId(
            operacaoPendente.id,
          );

        if (
          usuario.perfil === 'FUNCIONARIO'
        ) {
          if (
            operacaoPendente.tipo ===
            'EDICAO'
          ) {
            resultadoEncontrado =
              usuario.nome ===
                operacaoPendente.nome &&
              usuario.username ===
                operacaoPendente.username;
          } else {
            resultadoEncontrado =
              usuario.ativo ===
              operacaoPendente.ativo;
          }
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
        obterMensagemErroFuncionario(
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

  return (
    <div className="space-y-6">

      {/* Cabeçalho da página */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div
            className="
              flex h-12 w-12 shrink-0
              items-center justify-center
              rounded-xl bg-blue-100
              dark:bg-blue-950/50
              text-blue-600 dark:text-blue-400
            "
          >
            <Users size={26} />
          </div>

          <div>
            <h1
              className="
                text-2xl font-bold
                text-slate-900 dark:text-slate-100
              "
            >
              Funcionários
            </h1>

            <p
              className="
                mt-1 text-sm
                text-slate-500 dark:text-slate-400
              "
            >
              Gerencie os funcionários e seus
              acessos ao sistema.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={abrirCadastro}
          disabled={alteracoesBloqueadas}
          className={`
            inline-flex items-center justify-center
            gap-2 rounded-lg bg-blue-600
            px-4 py-2.5 text-sm font-medium
            text-white enabled:hover:bg-blue-700
            disabled:cursor-not-allowed
            disabled:opacity-50
            ${CLASSE_FOCO}
          `}
        >
          <UserPlus size={18} />
          Novo funcionário
        </button>
      </div>

      {/* Mensagem de sucesso */}

      {mensagemSucesso && (
        <div
          role="status"
          className="
            flex items-start gap-3 rounded-lg
            border border-green-200
            dark:border-green-900
            bg-green-50 dark:bg-green-950/50
            p-4 text-sm text-green-800
            dark:text-green-300
          "
        >
          <CheckCircle2
            size={20}
            className="
              shrink-0 text-green-700
              dark:text-green-400
            "
          />

          <p className="flex-1">
            {mensagemSucesso}
          </p>

          <button
            type="button"
            onClick={() =>
              setMensagemSucesso('')
            }
            aria-label="Fechar mensagem"
            className={`
              shrink-0 rounded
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
            flex items-start gap-3 rounded-lg
            border border-red-200
            dark:border-red-900
            bg-red-50 dark:bg-red-950/50
            p-4 text-sm text-red-800
            dark:text-red-300
          "
        >
          <AlertCircle
            size={20}
            className="
              shrink-0 text-red-700
              dark:text-red-400
            "
          />

          <p className="flex-1">
            {erroPagina}
          </p>

          <button
            type="button"
            onClick={() =>
              setErroPagina('')
            }
            aria-label="Fechar mensagem"
            className={`
              shrink-0 rounded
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
            rounded-xl border border-amber-200
            dark:border-amber-900
            bg-amber-50 dark:bg-amber-950/50
            p-4 text-amber-800
            dark:text-amber-300
          "
        >
          <div className="flex items-start gap-3">
            <AlertTriangle
              size={22}
              className="
                shrink-0 text-amber-700
                dark:text-amber-400
              "
            />

            <div className="flex-1">
              <h2
                className="
                  font-semibold
                  dark:text-amber-200
                "
              >
                Operação pendente de verificação
              </h2>

              <p className="mt-1 text-sm">
                Novas alterações estão
                temporariamente bloqueadas
                para evitar operações
                duplicadas ou inconsistentes.
              </p>

              {operacaoPendente.tipo ===
              'SENHA' ? (
                <p className="mt-2 text-sm">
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
                    mt-3 inline-flex items-center
                    gap-2 rounded-lg border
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
                    ${CLASSE_FOCO}
                  `}
                >
                  <RefreshCw
                    size={16}
                    className={
                      verificando
                        ? 'animate-spin'
                        : ''
                    }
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
            rounded-lg border border-amber-200
            dark:border-amber-900
            bg-amber-50 dark:bg-amber-950/50
            p-4 text-sm text-amber-800
            dark:text-amber-300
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
        bloqueado={interfaceBloqueada}
        onChange={alterarFiltros}
        onAtualizar={atualizarListagem}
      />

      {/* Tabela */}

      <FuncionarioTable
        funcionarios={funcionariosFiltrados}
        totalFuncionarios={resumo.total}
        carregando={carregando}
        erro={erroListagem}
        bloqueado={alteracoesBloqueadas}
        onRetry={atualizarListagem}
        onEditar={(funcionario) =>
          abrirModalFuncionario(
            'EDICAO',
            funcionario,
          )
        }
        onRedefinirSenha={(funcionario) =>
          abrirModalFuncionario(
            'SENHA',
            funcionario,
          )
        }
        onAlterarStatus={(funcionario) =>
          abrirModalFuncionario(
            'STATUS',
            funcionario,
          )
        }
      />

      {/* Modal de cadastro */}

      {modal?.tipo === 'CADASTRO' && (
        <FuncionarioFormModal
          key="cadastro"
          modo="CADASTRO"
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
          erro={erroModal}
          resultadoIncerto={resultadoIncerto}
          onClose={fecharModal}
          onConfirmar={salvarStatus}
        />
      )}
    </div>
  );
}