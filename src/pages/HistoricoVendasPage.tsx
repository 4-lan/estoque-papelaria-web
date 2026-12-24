import { useEffect, useRef, useState } from 'react';
import axios from 'axios';

import {
  Receipt,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  X,
} from 'lucide-react';

import type {
  VendaResponse,
  VendaPageResponse,
  VendaFiltros,
  CancelamentoVendaRequest,
} from '../types/venda';

import type {
  UsuarioResponse,
} from '../types/usuario';

import {
  listarVendas,
  buscarVendaPorId,
  cancelarVenda,
} from '../services/vendaService';

import {
  listarUsuarios,
} from '../services/usuarioService';

import {
  criarFiltrosIniciais,
  montarParametrosHistorico,
} from '../utils/historicoVendaUtils';

import {
  formatarNumeroVenda,
} from '../utils/comprovanteUtils';

import HistoricoVendaFiltros from '../components/vendas/HistoricoVendaFiltros';
import HistoricoVendaTable from '../components/vendas/HistoricoVendaTable';
import HistoricoVendaPaginacao from '../components/vendas/HistoricoVendaPaginacao';
import DetalhesVendaModal from '../components/vendas/DetalhesVendaModal';
import ComprovanteVendaModal from '../components/vendas/ComprovanteVendaModal';
import CancelamentoVendaModal from '../components/vendas/CancelamentoVendaModal';

type TipoModal =
  | 'DETALHES'
  | 'COMPROVANTE'
  | 'CANCELAMENTO';

interface ModalVenda {
  tipo: TipoModal;
  vendaId: number;
}

const CLASSE_FOCO = `
  transition-colors
  focus-visible:outline-2
  focus-visible:outline-offset-2
  focus-visible:outline-blue-500
`;

function obterMensagemErro(
  error: unknown,
  mensagemPadrao: string,
): string {
  if (axios.isAxiosError(error)) {
    const dados = error.response?.data;

    if (
      typeof dados === 'string' &&
      dados.trim()
    ) {
      return dados;
    }

    if (
      dados &&
      typeof dados.mensagem === 'string' &&
      dados.mensagem.trim()
    ) {
      return dados.mensagem;
    }

    if (error.response?.status === 401) {
      return 'Sua autenticação não é válida. Entre novamente.';
    }

    if (error.response?.status === 403) {
      return 'Você não possui permissão para esta operação.';
    }

    if (!error.response) {
      return 'Não foi possível estabelecer comunicação com o servidor.';
    }

    return mensagemPadrao;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return mensagemPadrao;
}

export default function HistoricoVendasPage() {
  // Filtros e paginação

  const [filtros, setFiltros] =
    useState<VendaFiltros>(criarFiltrosIniciais);

  const [paginaAtual, setPaginaAtual] =
    useState(0);

  const [tamanhoPagina, setTamanhoPagina] =
    useState(10);

  const [paginaVendas, setPaginaVendas] =
    useState<VendaPageResponse | null>(null);

  const [carregandoVendas, setCarregandoVendas] =
    useState(true);

  const [erroVendas, setErroVendas] =
    useState('');

  const [atualizacaoVendas, setAtualizacaoVendas] =
    useState(0);

  // Atendentes

  const [atendentes, setAtendentes] =
    useState<UsuarioResponse[]>([]);

  const [
    carregandoAtendentes,
    setCarregandoAtendentes,
  ] = useState(true);

  const [erroAtendentes, setErroAtendentes] =
    useState('');

  const [
    atualizacaoAtendentes,
    setAtualizacaoAtendentes,
  ] = useState(0);

  // Modais

  const [modal, setModal] =
    useState<ModalVenda | null>(null);

  const [vendaSelecionada, setVendaSelecionada] =
    useState<VendaResponse | null>(null);

  const [carregandoVenda, setCarregandoVenda] =
    useState(false);

  const [erroVenda, setErroVenda] =
    useState('');

  const [atualizacaoVenda, setAtualizacaoVenda] =
    useState(0);

  const [
    retornarParaDetalhes,
    setRetornarParaDetalhes,
  ] = useState(false);

  // Cancelamento

  const [cancelando, setCancelando] =
    useState(false);

  const [erroCancelamento, setErroCancelamento] =
    useState('');

  const [resultadoIncerto, setResultadoIncerto] =
    useState(false);

  const [
    vendaPendenteVerificacao,
    setVendaPendenteVerificacao,
  ] = useState<number | null>(null);

  const [
    verificandoCancelamento,
    setVerificandoCancelamento,
  ] = useState(false);

  const [mensagemSucesso, setMensagemSucesso] =
    useState('');

  const [erroPagina, setErroPagina] =
    useState('');

  const cancelamentoEmAndamento = useRef(false);
  const verificacaoEmAndamento = useRef(false);

  const interfaceBloqueada =
    modal !== null ||
    cancelando ||
    verificandoCancelamento;

  const modalVendaId = modal?.vendaId;

  // Carregamento das vendas

  useEffect(() => {
    let ativo = true;

    async function carregarVendas() {
      try {
        const params = montarParametrosHistorico(
          filtros,
          paginaAtual,
          tamanhoPagina,
        );

        const resposta = await listarVendas(params);

        if (!ativo) {
          return;
        }

        // Corrige páginas que deixaram de existir.

        const ultimaPagina = Math.max(
          0,
          resposta.totalPages - 1,
        );

        if (paginaAtual > ultimaPagina) {
          setPaginaAtual(ultimaPagina);
          return;
        }

        setPaginaVendas(resposta);
        setErroVendas('');
        setCarregandoVendas(false);
      } catch (error) {
        if (!ativo) {
          return;
        }

        setPaginaVendas(null);

        setErroVendas(
          obterMensagemErro(
            error,
            'Não foi possível carregar as vendas.',
          ),
        );

        setCarregandoVendas(false);
      }
    }

    void carregarVendas();

    return () => {
      ativo = false;
    };
  }, [
    filtros,
    paginaAtual,
    tamanhoPagina,
    atualizacaoVendas,
  ]);

  // Carregamento dos atendentes

  useEffect(() => {
    let ativo = true;

    async function carregarAtendentes() {
      try {
        const resposta = await listarUsuarios();

        if (!ativo) {
          return;
        }

        setAtendentes(resposta);
        setErroAtendentes('');
      } catch (error) {
        if (!ativo) {
          return;
        }

        setAtendentes([]);

        setErroAtendentes(
          obterMensagemErro(
            error,
            'Não foi possível carregar os atendentes.',
          ),
        );
      } finally {
        if (ativo) {
          setCarregandoAtendentes(false);
        }
      }
    }

    void carregarAtendentes();

    return () => {
      ativo = false;
    };
  }, [atualizacaoAtendentes]);

  // Consulta atualizada da venda selecionada

  useEffect(() => {
    if (modalVendaId === undefined) {
      return;
    }

    let ativo = true;

    async function carregarVenda() {
      try {
        const resposta = await buscarVendaPorId(
          modalVendaId!,
        );

        if (!ativo) {
          return;
        }

        setVendaSelecionada(resposta);
        setErroVenda('');
      } catch (error) {
        if (!ativo) {
          return;
        }

        setVendaSelecionada(null);

        setErroVenda(
          obterMensagemErro(
            error,
            'Não foi possível consultar a venda.',
          ),
        );
      } finally {
        if (ativo) {
          setCarregandoVenda(false);
        }
      }
    }

    void carregarVenda();

    return () => {
      ativo = false;
    };
  }, [modalVendaId, atualizacaoVenda]);

  // Proteção contra recarregamento acidental

  useEffect(() => {
    if (
      !cancelando &&
      vendaPendenteVerificacao === null
    ) {
      return;
    }

    function impedirSaida(
      event: BeforeUnloadEvent,
    ) {
      event.preventDefault();
      event.returnValue = '';
    }

    window.addEventListener(
      'beforeunload',
      impedirSaida,
    );

    return () => {
      window.removeEventListener(
        'beforeunload',
        impedirSaida,
      );
    };
  }, [
    cancelando,
    vendaPendenteVerificacao,
  ]);

  // Atualização das consultas

  function recarregarVendas() {
    setCarregandoVendas(true);
    setErroVendas('');

    setAtualizacaoVendas(
      (anterior) => anterior + 1,
    );
  }

  function recarregarAtendentes() {
    setCarregandoAtendentes(true);
    setErroAtendentes('');

    setAtualizacaoAtendentes(
      (anterior) => anterior + 1,
    );
  }

  function atualizarTudo() {
    if (
      interfaceBloqueada ||
      carregandoVendas
    ) {
      return;
    }

    setErroPagina('');
    recarregarVendas();
    recarregarAtendentes();
  }

  // Filtros

  function aplicarFiltros(
    novosFiltros: VendaFiltros,
  ) {
    if (
      interfaceBloqueada ||
      carregandoVendas
    ) {
      return;
    }

    setCarregandoVendas(true);
    setErroVendas('');
    setPaginaAtual(0);
    setFiltros({ ...novosFiltros });
  }

  function limparFiltros() {
    aplicarFiltros(
      criarFiltrosIniciais(),
    );
  }

  // Paginação

  function alterarPagina(
    novaPagina: number,
  ) {
    if (
      interfaceBloqueada ||
      carregandoVendas ||
      !paginaVendas ||
      !Number.isInteger(novaPagina) ||
      novaPagina < 0 ||
      novaPagina >= paginaVendas.totalPages ||
      novaPagina === paginaAtual
    ) {
      return;
    }

    setCarregandoVendas(true);
    setErroVendas('');
    setPaginaAtual(novaPagina);
  }

  function alterarTamanho(
    novoTamanho: number,
  ) {
    if (
      interfaceBloqueada ||
      carregandoVendas ||
      ![5, 10, 20, 50].includes(novoTamanho) ||
      novoTamanho === tamanhoPagina
    ) {
      return;
    }

    setCarregandoVendas(true);
    setErroVendas('');
    setPaginaAtual(0);
    setTamanhoPagina(novoTamanho);
  }

  // Abertura dos modais

  function abrirModal(
    tipo: TipoModal,
    venda: VendaResponse,
  ) {
    if (
      interfaceBloqueada ||
      carregandoVendas ||
      cancelamentoEmAndamento.current
    ) {
      return;
    }

    if (tipo === 'CANCELAMENTO') {
      if (venda.status !== 'CONCLUIDA') {
        setErroPagina(
          'Esta venda não está disponível para cancelamento.',
        );

        return;
      }

      if (vendaPendenteVerificacao !== null) {
        setErroPagina(
          'Verifique o cancelamento pendente antes de iniciar outro.',
        );

        return;
      }
    }

    setErroPagina('');
    setMensagemSucesso('');
    setErroVenda('');
    setErroCancelamento('');
    setResultadoIncerto(false);
    setRetornarParaDetalhes(false);
    setVendaSelecionada(null);
    setCarregandoVenda(true);

    setModal({
      tipo,
      vendaId: venda.id,
    });

    setAtualizacaoVenda(
      (anterior) => anterior + 1,
    );
  }

  function fecharModal() {
    if (
      cancelando ||
      cancelamentoEmAndamento.current
    ) {
      return;
    }

    setModal(null);
    setVendaSelecionada(null);
    setCarregandoVenda(false);
    setErroVenda('');
    setErroCancelamento('');
    setResultadoIncerto(false);
    setRetornarParaDetalhes(false);
  }

  function tentarConsultarVendaNovamente() {
    if (
      !modal ||
      carregandoVenda ||
      cancelando
    ) {
      return;
    }

    setVendaSelecionada(null);
    setErroVenda('');
    setCarregandoVenda(true);

    setAtualizacaoVenda(
      (anterior) => anterior + 1,
    );
  }

  function reimprimirPelosDetalhes(
    venda: VendaResponse,
  ) {
    if (
      carregandoVenda ||
      cancelando ||
      modal?.tipo !== 'DETALHES' ||
      modal.vendaId !== venda.id
    ) {
      return;
    }

    setRetornarParaDetalhes(true);
    setVendaSelecionada(null);
    setErroVenda('');
    setCarregandoVenda(true);

    setModal({
      tipo: 'COMPROVANTE',
      vendaId: venda.id,
    });

    setAtualizacaoVenda(
      (anterior) => anterior + 1,
    );
  }

  function fecharComprovante() {
    if (
      retornarParaDetalhes &&
      modal
    ) {
      setModal({
        tipo: 'DETALHES',
        vendaId: modal.vendaId,
      });

      setRetornarParaDetalhes(false);
      return;
    }

    fecharModal();
  }

  // Cancelamento de vendas

  async function confirmarCancelamento(
    dados: CancelamentoVendaRequest,
  ): Promise<void> {
    if (
      modal?.tipo !== 'CANCELAMENTO' ||
      !vendaSelecionada ||
      vendaSelecionada.id !== modal.vendaId ||
      vendaSelecionada.status !== 'CONCLUIDA' ||
      cancelamentoEmAndamento.current ||
      resultadoIncerto ||
      vendaPendenteVerificacao !== null
    ) {
      return;
    }

    const vendaId = vendaSelecionada.id;
    const motivo = dados.motivo.trim();

    if (
      !motivo ||
      motivo.length > 255
    ) {
      setErroCancelamento(
        'Informe um motivo válido de até 255 caracteres.',
      );

      return;
    }

    cancelamentoEmAndamento.current = true;

    setCancelando(true);
    setErroCancelamento('');
    setErroPagina('');
    setMensagemSucesso('');

    try {
      const resposta = await cancelarVenda(
        vendaId,
        { motivo },
      );

      if (
        resposta.id !== vendaId ||
        resposta.status !== 'CANCELADA'
      ) {
        throw new Error(
          'O servidor não confirmou o cancelamento.',
        );
      }

      setModal(null);
      setVendaSelecionada(null);
      setResultadoIncerto(false);

      setMensagemSucesso(
        `Venda ${formatarNumeroVenda(vendaId)} cancelada com sucesso. Estoque estornado.`,
      );

      recarregarVendas();
    } catch (error) {
      const status = axios.isAxiosError(error)
        ? error.response?.status
        : undefined;

      const rejeicaoConhecida =
        status !== undefined &&
        [400, 401, 403, 404, 409, 422].includes(
          status,
        );

      if (rejeicaoConhecida) {
        setErroCancelamento(
          obterMensagemErro(
            error,
            'O servidor rejeitou o cancelamento.',
          ),
        );

        // Consulta o estado atual antes de
        // permitir uma nova tentativa.

        try {
          const vendaAtualizada =
            await buscarVendaPorId(vendaId);

          setVendaSelecionada(vendaAtualizada);
          recarregarVendas();
        } catch {
          setResultadoIncerto(true);
          setVendaPendenteVerificacao(vendaId);
        }
      } else {
        // Falha de rede, erro inesperado ou
        // resposta que não confirma o resultado.

        setResultadoIncerto(true);
        setVendaPendenteVerificacao(vendaId);

        setErroCancelamento(
          'Não foi possível confirmar o resultado do cancelamento.',
        );
      }
    } finally {
      cancelamentoEmAndamento.current = false;
      setCancelando(false);
    }
  }

  // Verificação de cancelamento pendente

  async function verificarCancelamentoPendente() {
    if (
      vendaPendenteVerificacao === null ||
      interfaceBloqueada ||
      verificacaoEmAndamento.current
    ) {
      return;
    }

    const vendaId = vendaPendenteVerificacao;

    verificacaoEmAndamento.current = true;

    setVerificandoCancelamento(true);
    setErroPagina('');
    setMensagemSucesso('');

    try {
      const vendaAtualizada =
        await buscarVendaPorId(vendaId);

      if (
        vendaAtualizada.status === 'CANCELADA'
      ) {
        setMensagemSucesso(
          `A consulta confirmou que a venda ${formatarNumeroVenda(vendaId)} está cancelada.`,
        );

        setVendaPendenteVerificacao(null);
      } else if (
        vendaAtualizada.status === 'CONCLUIDA'
      ) {
        setErroPagina(
          `A venda ${formatarNumeroVenda(vendaId)} ainda consta como concluída. O cancelamento não foi confirmado. Consulte novamente antes de prosseguir.`,
        );
      } else {
        setErroPagina(
          'O servidor retornou um status inesperado.',
        );
      }

      recarregarVendas();
    } catch (error) {
      setErroPagina(
        obterMensagemErro(
          error,
          'Não foi possível verificar o cancelamento.',
        ),
      );
    } finally {
      verificacaoEmAndamento.current = false;
      setVerificandoCancelamento(false);
    }
  }

  // Renderização

  return (
    <div className="min-w-0 w-full space-y-4 sm:space-y-6">

      {/* Cabeçalho */}

      <header
        className="
          flex min-w-0 flex-col gap-4
          sm:flex-row sm:flex-wrap
          sm:items-center sm:justify-between
        "
      >
        <div className="flex min-w-0 items-start gap-3 sm:items-center">
          <div
            className="
              shrink-0 rounded-xl bg-blue-100
              dark:bg-blue-950/50
              p-2.5 sm:p-3 text-blue-600
              dark:text-blue-400
            "
          >
            <Receipt size={26} />
          </div>

          <div className="min-w-0">
            <h1
              className="
                text-xl font-bold text-slate-800
                dark:text-slate-100 sm:text-2xl
                wrap-anywhere
              "
            >
              Histórico de vendas
            </h1>

            <p
              className="
                mt-1 text-sm text-slate-500
                dark:text-slate-400
              "
            >
              Consulte e gerencie as vendas realizadas.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={atualizarTudo}
          disabled={
            interfaceBloqueada ||
            carregandoVendas ||
            carregandoAtendentes
          }
          className={`
            flex min-h-11 w-full items-center
            justify-center gap-2 rounded-lg
            sm:w-auto
            border border-slate-300
            dark:border-slate-600
            bg-white dark:bg-slate-800
            px-4 py-2.5 text-sm font-medium
            text-slate-700 dark:text-slate-200
            hover:bg-slate-50
            dark:hover:bg-slate-700
            disabled:cursor-not-allowed
            disabled:opacity-50
            ${CLASSE_FOCO}
          `}
        >
          <RefreshCw
            size={18}
            className={
              carregandoVendas ||
              carregandoAtendentes
                ? 'shrink-0 animate-spin'
                : 'shrink-0'
            }
          />

          Atualizar
        </button>
      </header>

      {/* Mensagem de sucesso */}

      {mensagemSucesso && (
        <div
          role="status"
          className="
            flex min-w-0 items-start gap-2
            rounded-lg sm:gap-3
            border border-emerald-200
            dark:border-emerald-900
            bg-emerald-50 dark:bg-emerald-950/50
            p-3 sm:p-4 text-sm text-emerald-800
            dark:text-emerald-300
          "
        >
          <CheckCircle2
            size={20}
            className="
              mt-0.5 shrink-0 text-emerald-600
              dark:text-emerald-400
            "
          />

          <p className="min-w-0 flex-1 wrap-anywhere">
            {mensagemSucesso}
          </p>

          <button
            type="button"
            onClick={() => setMensagemSucesso('')}
            aria-label="Fechar mensagem de sucesso"
            className={`
              flex h-9 w-9 shrink-0
              items-center justify-center rounded-lg
              text-emerald-600
              dark:text-emerald-400
              hover:bg-emerald-100
              dark:hover:bg-emerald-900/50
              hover:text-emerald-800
              dark:hover:text-emerald-200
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
            p-3 sm:p-4 text-sm text-red-700
            dark:text-red-300
          "
        >
          <AlertTriangle
            size={20}
            className="
              mt-0.5 shrink-0 text-red-600
              dark:text-red-400
            "
          />

          <p className="min-w-0 flex-1 wrap-anywhere">
            {erroPagina}
          </p>

          <button
            type="button"
            onClick={() => setErroPagina('')}
            aria-label="Fechar mensagem de erro"
            className={`
              flex h-9 w-9 shrink-0
              items-center justify-center rounded-lg
              text-red-600 dark:text-red-400
              hover:bg-red-100
              dark:hover:bg-red-900/50
              hover:text-red-800
              dark:hover:text-red-200
              ${CLASSE_FOCO}
            `}
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* Cancelamento com resultado incerto */}

      {vendaPendenteVerificacao !== null && (
        <div
          role="alert"
          className="
            min-w-0 w-full space-y-3 rounded-xl
            border border-amber-300
            dark:border-amber-900
            bg-amber-50 dark:bg-amber-950/50
            p-3 sm:p-4
          "
        >
          <div className="flex min-w-0 items-start gap-3">
            <AlertTriangle
              size={22}
              className="
                shrink-0 text-amber-700
                dark:text-amber-400
              "
            />

            <div className="min-w-0 flex-1">
              <h2
                className="
                  font-semibold text-amber-800
                  dark:text-amber-200 wrap-anywhere
                "
              >
                Cancelamento pendente de verificação
              </h2>

              <p
                className="
                  mt-1 text-sm text-amber-800
                  dark:text-amber-300 wrap-anywhere
                "
              >
                Não foi possível confirmar o resultado
                do cancelamento da venda{' '}
                {formatarNumeroVenda(
                  vendaPendenteVerificacao,
                )}.
                Novos cancelamentos estão bloqueados
                até a confirmação do resultado.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              void verificarCancelamentoPendente()
            }
            disabled={
              interfaceBloqueada ||
              verificandoCancelamento
            }
            className={`
              flex min-h-11 w-full items-center
              justify-center gap-2 rounded-lg
              sm:w-auto
              border border-amber-400
              dark:border-amber-800
              bg-white dark:bg-amber-950
              px-3 py-2 text-sm font-medium
              sm:px-4
              text-amber-800 dark:text-amber-200
              hover:bg-amber-100
              dark:hover:bg-amber-900/70
              disabled:cursor-not-allowed
              disabled:opacity-50
              ${CLASSE_FOCO}
            `}
          >
            <RefreshCw
              size={16}
              className={
                verificandoCancelamento
                  ? 'shrink-0 animate-spin'
                  : 'shrink-0'
              }
            />

            <span className="min-w-0 wrap-anywhere">
              {verificandoCancelamento
                ? 'Verificando...'
                : 'Verificar status da venda'}
            </span>
          </button>
        </div>
      )}

      {/* Filtros */}

      <HistoricoVendaFiltros
        atendentes={atendentes}
        carregando={
          carregandoVendas ||
          interfaceBloqueada
        }
        carregandoAtendentes={
          carregandoAtendentes
        }
        erroAtendentes={erroAtendentes}
        onAplicar={aplicarFiltros}
        onLimpar={limparFiltros}
      />

      {erroAtendentes && (
        <button
          type="button"
          onClick={recarregarAtendentes}
          disabled={
            carregandoAtendentes ||
            interfaceBloqueada
          }
          className={`
            flex min-h-11 w-full items-center
            justify-center gap-2 rounded-lg
            px-2 py-2 sm:w-auto
            text-sm font-medium text-blue-600
            dark:text-blue-400
            hover:text-blue-800
            dark:hover:text-blue-300
            disabled:cursor-not-allowed
            disabled:opacity-50
            ${CLASSE_FOCO}
          `}
        >
          <RefreshCw size={16} className="shrink-0" />

          <span className="min-w-0 wrap-anywhere">
            Tentar carregar atendentes novamente
          </span>
        </button>
      )}

      {/* Tabela */}

      <HistoricoVendaTable
        vendas={paginaVendas?.content ?? []}
        carregando={carregandoVendas}
        erro={erroVendas}
        bloqueado={interfaceBloqueada}
        onRetry={recarregarVendas}
        onDetalhes={(venda) =>
          abrirModal('DETALHES', venda)
        }
        onReimprimir={(venda) =>
          abrirModal('COMPROVANTE', venda)
        }
        onCancelar={(venda) =>
          abrirModal('CANCELAMENTO', venda)
        }
      />

      {/* Paginação */}

      {paginaVendas && !erroVendas && (
        <HistoricoVendaPaginacao
          pagina={paginaVendas}
          carregando={carregandoVendas}
          bloqueado={interfaceBloqueada}
          onAlterarPagina={alterarPagina}
          onAlterarTamanho={alterarTamanho}
        />
      )}

      {/* Modal de detalhes */}

      {modal?.tipo === 'DETALHES' && (
        <DetalhesVendaModal
          vendaId={modal.vendaId}
          venda={vendaSelecionada}
          carregando={carregandoVenda}
          erro={erroVenda}
          onClose={fecharModal}
          onRetry={
            tentarConsultarVendaNovamente
          }
          onReimprimir={
            reimprimirPelosDetalhes
          }
        />
      )}

      {/* Carregamento e erros dos outros modais */}

      {modal &&
        modal.tipo !== 'DETALHES' &&
        (
          carregandoVenda ||
          erroVenda ||
          !vendaSelecionada
        ) && (
          <DetalhesVendaModal
            vendaId={modal.vendaId}
            venda={null}
            carregando={carregandoVenda}
            erro={erroVenda}
            onClose={fecharModal}
            onRetry={
              tentarConsultarVendaNovamente
            }
            onReimprimir={() => undefined}
          />
        )}

      {/* Modal de comprovante */}

      {modal?.tipo === 'COMPROVANTE' &&
        vendaSelecionada &&
        !carregandoVenda &&
        !erroVenda && (
          <ComprovanteVendaModal
            venda={vendaSelecionada}
            modo="HISTORICO"
            onClose={fecharComprovante}
          />
        )}

      {/* Modal de cancelamento */}

      {modal?.tipo === 'CANCELAMENTO' &&
        vendaSelecionada &&
        !carregandoVenda &&
        !erroVenda && (
          <CancelamentoVendaModal
            key={vendaSelecionada.id}
            venda={vendaSelecionada}
            salvando={cancelando}
            erro={erroCancelamento}
            resultadoIncerto={resultadoIncerto}
            onClose={fecharModal}
            onConfirmar={confirmarCancelamento}
          />
        )}

    </div>
  );
}