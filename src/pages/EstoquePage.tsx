import { useEffect, useState } from 'react';

import {
    Package,
    AlertTriangle,
    Wallet,
    RefreshCw,
    ArrowDownToLine,
    ArrowUpFromLine,
    SlidersHorizontal,
    CheckCircle2,
    LoaderCircle,
    X
} from 'lucide-react';

import axios from 'axios';

import {
    listarProdutos
} from '../services/produtoService';

import {
    buscarResumoEstoque
} from '../services/estoqueService';

import {
    listarMovimentacoes,
    listarMovimentacoesPorPeriodo
} from '../services/movimentacaoService';

import type {
    ProdutoResponse
} from '../types/produto';

import type {
    EstoqueResumoResponse
} from '../types/dashboard';

import type {
    MovimentacaoResponse,
    MovimentacaoFiltros,
    TipoMovimentacao
} from '../types/movimentacao';

import {
    FILTROS_MOVIMENTACAO_INICIAIS,
    montarPeriodoMovimentacao,
    filtrarMovimentacoes
} from '../utils/movimentacaoUtils';

import MovimentacaoFormModal
    from '../components/estoque/MovimentacaoFormModal';

import AjusteEstoqueModal
    from '../components/estoque/AjusteEstoqueModal';

import MovimentacoesTable
    from '../components/estoque/MovimentacoesTable';

import MovimentacoesFiltros
    from '../components/estoque/MovimentacoesFiltros';

type ModalEstoque =
    TipoMovimentacao | 'AJUSTE' | null;

function formatarMoeda(valor: number): string {

    return valor.toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    });
}

function obterMensagemErro(
    error: unknown,
    mensagemPadrao: string
): string {

    if (axios.isAxiosError(error)) {

        const status = error.response?.status;
        const resposta = error.response?.data;

        if (!error.response) {
            return 'Não foi possível conectar ao servidor.';
        }

        if (status === 401) {
            return 'Sua sessão expirou. Faça login novamente.';
        }

        if (status === 403) {
            return 'Você não possui permissão para realizar esta consulta.';
        }

        if (status === 400 || status === 404 || status === 409) {

            if (
                typeof resposta === 'string' &&
                resposta.trim()
            ) {
                return resposta.trim();
            }

            if (typeof resposta?.mensagem === 'string') {
                return resposta.mensagem;
            }
        }
    }

    return mensagemPadrao;
}

export default function EstoquePage() {

    // Dados da página

    const [produtos, setProdutos] =
        useState<ProdutoResponse[]>([]);

    const [resumo, setResumo] =
        useState<EstoqueResumoResponse | null>(null);

    const [movimentacoes, setMovimentacoes] =
        useState<MovimentacaoResponse[]>([]);

    // Filtros aplicados

    const [filtros, setFiltros] =
        useState<MovimentacaoFiltros>({
            ...FILTROS_MOVIMENTACAO_INICIAIS
        });

    // Estados de carregamento

    const [carregandoDados, setCarregandoDados] =
        useState(true);

    const [carregandoHistorico, setCarregandoHistorico] =
        useState(true);

    // Mensagens

    const [erroDados, setErroDados] = useState('');

    const [erroHistorico, setErroHistorico] = useState('');

    const [sucesso, setSucesso] = useState('');

    // Controle de atualização

    const [atualizacaoDados, setAtualizacaoDados] =
        useState(0);

    const [atualizacaoHistorico, setAtualizacaoHistorico] =
        useState(0);

    // Controle dos modais

    const [modal, setModal] =
        useState<ModalEstoque>(null);

    // Carregar produtos e indicadores

    useEffect(() => {

        let ativo = true;

        async function carregarDados() {

            try {

                const [
                    produtosResponse,
                    resumoResponse
                ] = await Promise.all([
                    listarProdutos(),
                    buscarResumoEstoque()
                ]);

                if (ativo) {

                    setProdutos(produtosResponse);
                    setResumo(resumoResponse);
                    setErroDados('');
                }

            } catch (error) {

                if (ativo) {

                    setResumo(null);

                    setErroDados(
                        obterMensagemErro(
                            error,
                            'Não foi possível carregar os dados do estoque.'
                        )
                    );
                }

            } finally {

                if (ativo) {
                    setCarregandoDados(false);
                }
            }
        }

        carregarDados();

        return () => {
            ativo = false;
        };

    }, [atualizacaoDados]);

    // Carregar histórico de movimentações

    useEffect(() => {

        let ativo = true;

        async function carregarHistorico() {

            try {

                const periodo =
                    montarPeriodoMovimentacao(filtros);

                const dados = periodo
                    ? await listarMovimentacoesPorPeriodo(
                        periodo
                    )
                    : await listarMovimentacoes();

                const resultado =
                    filtrarMovimentacoes(dados, filtros);

                if (ativo) {

                    setMovimentacoes(resultado);
                    setErroHistorico('');
                }

            } catch (error) {

                if (ativo) {

                    setMovimentacoes([]);

                    setErroHistorico(
                        obterMensagemErro(
                            error,
                            'Não foi possível consultar as movimentações.'
                        )
                    );
                }

            } finally {

                if (ativo) {
                    setCarregandoHistorico(false);
                }
            }
        }

        carregarHistorico();

        return () => {
            ativo = false;
        };

    }, [filtros, atualizacaoHistorico]);

    // Atualizar somente o histórico

    function atualizarHistorico() {

        setCarregandoHistorico(true);
        setErroHistorico('');

        setAtualizacaoHistorico(
            valor => valor + 1
        );
    }

    // Atualizar toda a página

    function atualizarPagina() {

        setCarregandoDados(true);
        setErroDados('');

        setAtualizacaoDados(
            valor => valor + 1
        );

        atualizarHistorico();
    }

    // Aplicar filtros

    function aplicarFiltros(
        novosFiltros: MovimentacaoFiltros
    ) {

        setCarregandoHistorico(true);
        setErroHistorico('');

        setFiltros({
            ...novosFiltros
        });
    }

    // Limpar filtros

    function limparFiltros() {

        aplicarFiltros({
            ...FILTROS_MOVIMENTACAO_INICIAIS
        });
    }

    // Abrir modal

    function abrirModal(tipo: ModalEstoque) {

        setSucesso('');
        setModal(tipo);
    }

    // Concluir operação

    function concluirOperacao(mensagem: string) {

        setModal(null);
        setSucesso(mensagem);

        atualizarPagina();
    }

    const carregando =
        carregandoDados || carregandoHistorico;

    const classeBotaoOperacao = `
        flex items-center justify-center gap-2
        rounded-lg px-4 py-2.5 text-sm
        font-medium text-white
        disabled:cursor-not-allowed
        disabled:opacity-50 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500
    `;

    return (
        <div className="min-w-0 space-y-6">

            {/* Cabeçalho */}

            <div
                className="
                    flex flex-wrap items-center
                    justify-between gap-4
                "
            >
                <div>
                    <h1
                        className="
                            text-2xl font-bold
                            text-gray-900 dark:text-slate-100
                        "
                    >
                        Estoque
                    </h1>

                    <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
                        Gerencie as movimentações de
                        estoque da papelaria.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={atualizarPagina}
                    disabled={carregando}
                    className="
                        flex items-center gap-2
                        rounded-lg border border-gray-300 dark:border-slate-600
                        bg-white dark:bg-slate-800 px-4 py-2.5 text-sm
                        font-medium text-gray-700 dark:text-slate-200
                        hover:bg-gray-50 dark:hover:bg-slate-700
                        disabled:opacity-50 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500
                    "
                >
                    <RefreshCw
                        size={18}
                        className={
                            carregando ? 'animate-spin' : ''
                        }
                    />

                    Atualizar
                </button>
            </div>

            {/* Mensagem de sucesso */}

            {sucesso && (
                <div
                    role="status"
                    className="
                        flex items-center justify-between
                        gap-3 rounded-lg border
                        border-green-200 dark:border-green-900 bg-green-50 dark:bg-green-950/50
                        p-4 text-sm text-green-700 dark:text-green-300
                    "
                >
                    <div className="flex items-center gap-2">

                        <CheckCircle2
                            size={20}
                            className="shrink-0"
                        />

                        {sucesso}
                    </div>

                    <button
                        type="button"
                        onClick={() => setSucesso('')}
                        aria-label="Fechar mensagem"
                        className="
                            rounded p-1
                            hover:bg-green-100 dark:hover:bg-green-900 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500
                        "
                    >
                        <X size={18} />
                    </button>
                </div>
            )}

            {/* Erro nos dados gerais */}

            {erroDados && (
                <div
                    role="alert"
                    className="
                        flex items-start gap-3
                        rounded-lg border border-red-200 dark:border-red-900
                        bg-red-50 dark:bg-red-950/50 p-4 text-sm text-red-700 dark:text-red-300
                    "
                >
                    <AlertTriangle
                        size={20}
                        className="shrink-0"
                    />

                    <div className="flex-1">

                        <p>{erroDados}</p>

                        <button
                            type="button"
                            onClick={atualizarPagina}
                            disabled={carregando}
                            className="
                                mt-2 font-medium underline
                                disabled:opacity-50 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500
                            "
                        >
                            Tentar novamente
                        </button>
                    </div>
                </div>
            )}

            {/* Indicadores */}

            <div
                className="
                    grid grid-cols-1 gap-4
                    md:grid-cols-3
                "
            >

                {/* Produtos ativos */}

                <div
                    className="
                        rounded-xl border border-gray-200 dark:border-slate-700
                        bg-white dark:bg-slate-800 p-5 shadow-sm
                    "
                >
                    <div className="flex items-start justify-between">

                        <div>
                            <p className="text-sm text-gray-500 dark:text-slate-400">
                                Produtos ativos
                            </p>

                            <div
                                className="
                                    mt-3 text-2xl font-bold
                                    text-gray-900 dark:text-slate-100
                                "
                            >
                                {carregandoDados ? (

                                    <LoaderCircle
                                        size={24}
                                        className="
                                            animate-spin
                                            text-blue-600 dark:text-blue-400
                                        "
                                    />

                                ) : resumo ? (

                                    resumo.totalProdutosAtivos
                                        .toLocaleString('pt-BR')

                                ) : '—'}
                            </div>
                        </div>

                        <div
                            className="
                                rounded-lg bg-slate-100 dark:bg-slate-700
                                p-3 text-slate-700 dark:text-slate-200
                            "
                        >
                            <Package size={24} />
                        </div>
                    </div>

                    <p className="mt-3 text-xs text-gray-500 dark:text-slate-400">
                        Produtos disponíveis para operações
                    </p>
                </div>

                {/* Estoque baixo */}

                <div
                    className="
                        rounded-xl border border-gray-200 dark:border-slate-700
                        bg-white dark:bg-slate-800 p-5 shadow-sm
                    "
                >
                    <div className="flex items-start justify-between">

                        <div>
                            <p className="text-sm text-gray-500 dark:text-slate-400">
                                Estoque baixo
                            </p>

                            <div
                                className="
                                    mt-3 text-2xl font-bold
                                    text-amber-600 dark:text-amber-400
                                "
                            >
                                {carregandoDados ? (

                                    <LoaderCircle
                                        size={24}
                                        className="
                                            animate-spin
                                            text-blue-600 dark:text-blue-400
                                        "
                                    />

                                ) : resumo ? (

                                    resumo.produtosEstoqueBaixo
                                        .toLocaleString('pt-BR')

                                ) : '—'}
                            </div>
                        </div>

                        <div
                            className="
                                rounded-lg bg-amber-100 dark:bg-amber-950/50
                                p-3 text-amber-700 dark:text-amber-300
                            "
                        >
                            <AlertTriangle size={24} />
                        </div>
                    </div>

                    <p className="mt-3 text-xs text-gray-500 dark:text-slate-400">
                        Produtos no limite mínimo ou abaixo
                    </p>
                </div>

                {/* Valor em estoque */}

                <div
                    className="
                        rounded-xl border border-gray-200 dark:border-slate-700
                        bg-white dark:bg-slate-800 p-5 shadow-sm
                    "
                >
                    <div className="flex items-start justify-between gap-2">

                        <div className="min-w-0">

                            <p className="text-sm text-gray-500 dark:text-slate-400">
                                Valor em estoque
                            </p>

                            <div
                                className="
                                    mt-3 break-words
                                    text-2xl font-bold
                                    text-green-700 dark:text-green-300
                                "
                            >
                                {carregandoDados ? (

                                    <LoaderCircle
                                        size={24}
                                        className="
                                            animate-spin
                                            text-blue-600 dark:text-blue-400
                                        "
                                    />

                                ) : resumo ? (

                                    formatarMoeda(
                                        resumo.valorTotalEstoque
                                    )

                                ) : '—'}
                            </div>
                        </div>

                        <div
                            className="
                                shrink-0 rounded-lg
                                bg-green-100 dark:bg-green-950/50 p-3
                                text-green-700 dark:text-green-300
                            "
                        >
                            <Wallet size={24} />
                        </div>
                    </div>

                    <p className="mt-3 text-xs text-gray-500 dark:text-slate-400">
                        Valor de custo dos produtos ativos
                    </p>
                </div>
            </div>

            {/* Operações de estoque */}

            <section
                className="
                    rounded-xl border border-gray-200 dark:border-slate-700
                    bg-white dark:bg-slate-800 p-5 shadow-sm
                "
            >
                <h2
                    className="
                        text-base font-semibold
                        text-gray-900 dark:text-slate-100
                    "
                >
                    Operações de estoque
                </h2>

                <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
                    Registre entradas, saídas e ajustes
                    após a contagem física.
                </p>

                <div
                    className="
                        mt-4 flex flex-wrap gap-3
                    "
                >

                    <button
                        type="button"
                        onClick={() => abrirModal('ENTRADA')}
                        disabled={carregandoDados || !!erroDados}
                        className={`
                            ${classeBotaoOperacao}
                            bg-green-700 hover:bg-green-800
                        `}
                    >
                        <ArrowDownToLine size={18} />

                        Registrar entrada
                    </button>

                    <button
                        type="button"
                        onClick={() => abrirModal('SAIDA')}
                        disabled={carregandoDados || !!erroDados}
                        className={`
                            ${classeBotaoOperacao}
                            bg-red-600 hover:bg-red-700
                        `}
                    >
                        <ArrowUpFromLine size={18} />

                        Registrar saída
                    </button>

                    <button
                        type="button"
                        onClick={() => abrirModal('AJUSTE')}
                        disabled={carregandoDados || !!erroDados}
                        className={`
                            ${classeBotaoOperacao}
                            bg-slate-800 dark:bg-blue-600 hover:bg-slate-700 dark:hover:bg-blue-700
                        `}
                    >
                        <SlidersHorizontal size={18} />

                        Ajustar estoque
                    </button>
                </div>
            </section>

            {/* Filtros */}

            <MovimentacoesFiltros
                produtos={produtos}
                carregando={carregando}
                onAplicar={aplicarFiltros}
                onLimpar={limparFiltros}
            />

            {/* Histórico */}

            <MovimentacoesTable
                movimentacoes={movimentacoes}
                carregando={carregandoHistorico}
                erro={erroHistorico}
                onRetry={atualizarHistorico}
            />

            {/* Modal de entrada ou saída */}

            {(modal === 'ENTRADA' ||
                modal === 'SAIDA') && (

                <MovimentacaoFormModal
                    tipo={modal}
                    onClose={() => setModal(null)}
                    onSuccess={() =>
                        concluirOperacao(
                            modal === 'ENTRADA'
                                ? 'Entrada de estoque registrada com sucesso.'
                                : 'Saída de estoque registrada com sucesso.'
                        )
                    }
                />
            )}

            {/* Modal de ajuste */}

            {modal === 'AJUSTE' && (

                <AjusteEstoqueModal
                    onClose={() => setModal(null)}
                    onSuccess={() =>
                        concluirOperacao(
                            'Estoque ajustado com sucesso.'
                        )
                    }
                />
            )}
        </div>
    );
}