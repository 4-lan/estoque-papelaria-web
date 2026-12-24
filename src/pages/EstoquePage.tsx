
import { useEffect, useState } from 'react';

import {
    Package,
    AlertTriangle,
    Wallet,
    Boxes,
    PackageX,
    RefreshCw,
    ArrowDownToLine,
    ArrowUpFromLine,
    SlidersHorizontal,
    CheckCircle2,
    LoaderCircle,
    X
} from 'lucide-react';

import axios from 'axios';

import { useAuth } from '../hooks/useAuth';

import { listarProdutos } from '../services/produtoService';
import { buscarResumoEstoque } from '../services/estoqueService';

import {
    listarMovimentacoes,
    listarMovimentacoesPorPeriodo
} from '../services/movimentacaoService';

import type { ProdutoResponse } from '../types/produto';
import type { EstoqueResumoResponse } from '../types/dashboard';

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

import MovimentacaoFormModal from '../components/estoque/MovimentacaoFormModal';
import AjusteEstoqueModal from '../components/estoque/AjusteEstoqueModal';
import MovimentacoesTable from '../components/estoque/MovimentacoesTable';
import MovimentacoesFiltros from '../components/estoque/MovimentacoesFiltros';

type ModalEstoque = TipoMovimentacao | 'AJUSTE' | null;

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

const classeCard = `
    min-w-0 rounded-xl border
    border-gray-200 dark:border-slate-700
    bg-white dark:bg-slate-800
    p-4 sm:p-5 shadow-sm
`;

const classeBotaoOperacao = `
    flex min-h-11 min-w-0 w-full
    items-center justify-center gap-2
    rounded-lg px-3 sm:px-4 py-2.5
    text-sm font-medium text-white
    disabled:cursor-not-allowed
    disabled:opacity-50
    transition-colors cursor-pointer
    focus-visible:outline-2
    focus-visible:outline-offset-2
    focus-visible:outline-blue-500
`;

export default function EstoquePage() {
    const { usuario } = useAuth();

    // Permissões

    const isAdmin = usuario?.perfil === 'ADMIN';

    const podeMovimentarEstoque =
        isAdmin || usuario?.perfil === 'FUNCIONARIO';

    const podeAjustarEstoque = isAdmin;

    const podeConsultarResumoFinanceiro = isAdmin;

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

                    podeConsultarResumoFinanceiro
                        ? buscarResumoEstoque()
                        : Promise.resolve(null)
                ]);

                if (ativo) {
                    setProdutos(produtosResponse);
                    setResumo(resumoResponse);
                    setErroDados('');
                }
            } catch (error) {
                if (ativo) {
                    setProdutos([]);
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

        void carregarDados();

        return () => {
            ativo = false;
        };

    }, [
        atualizacaoDados,
        podeConsultarResumoFinanceiro
    ]);

    // Carregar histórico de movimentações

    useEffect(() => {
        let ativo = true;

        async function carregarHistorico() {
            try {
                const periodo =
                    montarPeriodoMovimentacao(filtros);

                const dados = periodo
                    ? await listarMovimentacoesPorPeriodo(periodo)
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

        void carregarHistorico();

        return () => {
            ativo = false;
        };

    }, [filtros, atualizacaoHistorico]);

    // Atualizar somente o histórico

    function atualizarHistorico() {
        setCarregandoHistorico(true);
        setErroHistorico('');

        setAtualizacaoHistorico(valor => valor + 1);
    }

    // Atualizar toda a página

    function atualizarPagina() {
        setCarregandoDados(true);
        setErroDados('');

        setAtualizacaoDados(valor => valor + 1);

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
        if (tipo === null) {
            return;
        }

        if (carregandoDados || erroDados) {
            return;
        }

        if (
            tipo === 'AJUSTE' &&
            !podeAjustarEstoque
        ) {
            return;
        }

        if (
            (tipo === 'ENTRADA' || tipo === 'SAIDA') &&
            !podeMovimentarEstoque
        ) {
            return;
        }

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

    // Indicadores operacionais

    const produtosAtivos = produtos.filter(
        produto => produto.ativo
    );

    const totalProdutosAtivos =
        produtosAtivos.length;

    const totalProdutosEstoqueBaixo =
        produtosAtivos.filter(
            produto =>
                produto.quantidadeEstoque <=
                produto.estoqueMinimo
        ).length;

    const totalUnidadesEstoque =
        produtosAtivos.reduce(
            (total, produto) =>
                total + produto.quantidadeEstoque,
            0
        );

    const totalProdutosSemEstoque =
        produtosAtivos.filter(
            produto => produto.quantidadeEstoque === 0
        ).length;

    const dadosDisponiveis =
        !carregandoDados && !erroDados;

    // Indicadores compartilhados

    const indicadores = [
        {
            titulo: 'Produtos ativos',

            valor: dadosDisponiveis
                ? (
                    podeConsultarResumoFinanceiro && resumo
                        ? resumo.totalProdutosAtivos
                        : totalProdutosAtivos
                ).toLocaleString('pt-BR')
                : '—',

            descricao: 'Produtos disponíveis para operações',

            icone: Package,

            classeIcone:
                'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200',

            classeValor:
                'text-gray-900 dark:text-slate-100'
        },
        {
            titulo: 'Estoque baixo',

            valor: dadosDisponiveis
                ? (
                    podeConsultarResumoFinanceiro && resumo
                        ? resumo.produtosEstoqueBaixo
                        : totalProdutosEstoqueBaixo
                ).toLocaleString('pt-BR')
                : '—',

            descricao: 'Produtos no limite mínimo ou abaixo',

            icone: AlertTriangle,

            classeIcone:
                'bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300',

            classeValor:
                'text-amber-600 dark:text-amber-400'
        }
    ];

    // Indicador financeiro exclusivo do administrador

    if (podeConsultarResumoFinanceiro) {
        indicadores.push({
            titulo: 'Valor em estoque',

            valor: dadosDisponiveis && resumo
                ? formatarMoeda(resumo.valorTotalEstoque)
                : '—',

            descricao: 'Valor de custo dos produtos ativos',

            icone: Wallet,

            classeIcone:
                'bg-green-100 dark:bg-green-950/50 text-green-700 dark:text-green-300',

            classeValor:
                'text-green-700 dark:text-green-300'
        });
    } else {
        // Indicadores operacionais do funcionário

        indicadores.push(
            {
                titulo: 'Unidades em estoque',

                valor: dadosDisponiveis
                    ? totalUnidadesEstoque.toLocaleString('pt-BR')
                    : '—',

                descricao: 'Quantidade total de unidades dos produtos ativos',

                icone: Boxes,

                classeIcone:
                    'bg-blue-100 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300',

                classeValor:
                    'text-blue-700 dark:text-blue-300'
            },
            {
                titulo: 'Produtos sem estoque',

                valor: dadosDisponiveis
                    ? totalProdutosSemEstoque.toLocaleString('pt-BR')
                    : '—',

                descricao: 'Produtos ativos com estoque zerado',

                icone: PackageX,

                classeIcone:
                    'bg-red-100 dark:bg-red-950/50 text-red-700 dark:text-red-300',

                classeValor:
                    'text-red-700 dark:text-red-300'
            }
        );
    }

    return (
        <div className="min-w-0 w-full space-y-4 sm:space-y-6">

            {/* Cabeçalho */}

            <div
                className="
                    flex flex-col gap-4
                    sm:flex-row sm:flex-wrap
                    sm:items-center sm:justify-between
                "
            >
                <div className="min-w-0">
                    <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-slate-100">
                        Estoque
                    </h1>

                    <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
                        Gerencie as movimentações de estoque
                        da papelaria.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={atualizarPagina}
                    disabled={carregando}
                    className="
                        flex min-h-11 w-full sm:w-auto
                        items-center justify-center gap-2
                        rounded-lg border border-gray-300
                        dark:border-slate-600
                        bg-white dark:bg-slate-800
                        px-4 py-2.5 text-sm font-medium
                        text-gray-700 dark:text-slate-200
                        hover:bg-gray-50 dark:hover:bg-slate-700
                        disabled:opacity-50
                        disabled:cursor-not-allowed
                        transition-colors cursor-pointer
                        focus-visible:outline-2
                        focus-visible:outline-offset-2
                        focus-visible:outline-blue-500
                    "
                >
                    <RefreshCw
                        size={18}
                        className={`
                            shrink-0
                            ${carregando ? 'animate-spin' : ''}
                        `}
                    />

                    Atualizar
                </button>
            </div>

            {/* Mensagem de sucesso */}

            {sucesso && (
                <div
                    role="status"
                    className="
                        flex min-w-0 items-start
                        justify-between gap-3 rounded-lg
                        border border-green-200
                        dark:border-green-900
                        bg-green-50 dark:bg-green-950/50
                        p-3 sm:p-4 text-sm
                        text-green-700 dark:text-green-300
                    "
                >
                    <div className="flex min-w-0 items-start gap-2">
                        <CheckCircle2
                            size={20}
                            className="shrink-0"
                        />

                        <span className="min-w-0 wrap-anywhere">
                            {sucesso}
                        </span>
                    </div>

                    <button
                        type="button"
                        onClick={() => setSucesso('')}
                        aria-label="Fechar mensagem"
                        className="
                            shrink-0 rounded p-1
                            hover:bg-green-100
                            dark:hover:bg-green-900
                            transition-colors cursor-pointer
                            focus-visible:outline-2
                            focus-visible:outline-offset-2
                            focus-visible:outline-blue-500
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
                        flex min-w-0 items-start gap-3
                        rounded-lg border border-red-200
                        dark:border-red-900
                        bg-red-50 dark:bg-red-950/50
                        p-4 text-sm text-red-700
                        dark:text-red-300
                    "
                >
                    <AlertTriangle
                        size={20}
                        className="shrink-0"
                    />

                    <div className="min-w-0 flex-1">
                        <p className="wrap-anywhere">
                            {erroDados}
                        </p>

                        <button
                            type="button"
                            onClick={atualizarPagina}
                            disabled={carregando}
                            className="
                                mt-2 min-h-11 font-medium underline
                                disabled:opacity-50
                                transition-colors cursor-pointer
                                focus-visible:outline-2
                                focus-visible:outline-offset-2
                                focus-visible:outline-blue-500
                            "
                        >
                            Tentar novamente
                        </button>
                    </div>
                </div>
            )}

            {/* Indicadores */}

            <div
                className={`
                    grid min-w-0 grid-cols-1
                    min-[360px]:grid-cols-2
                    gap-3 sm:gap-4
                    ${podeConsultarResumoFinanceiro
                        ? 'md:grid-cols-3'
                        : 'xl:grid-cols-4'}
                `}
            >
                {indicadores.map((indicador, index) => {
                    const Icone = indicador.icone;

                    return (
                        <article
                            key={indicador.titulo}
                            className={`
                                ${classeCard}
                                ${podeConsultarResumoFinanceiro &&
                                    index === 2
                                    ? 'min-[360px]:col-span-2 md:col-span-1'
                                    : ''}
                            `}
                        >
                            <div
                                className="
                                    flex min-w-0 flex-col-reverse
                                    items-start gap-2
                                    sm:flex-row sm:justify-between
                                    sm:gap-3
                                "
                            >
                                <div className="min-w-0">
                                    <p className="text-sm text-gray-500 dark:text-slate-400">
                                        {indicador.titulo}
                                    </p>

                                    <div
                                        className={`
                                            mt-2 sm:mt-3
                                            text-lg sm:text-2xl
                                            font-bold tabular-nums
                                            wrap-anywhere
                                            ${indicador.classeValor}
                                        `}
                                    >
                                        {carregandoDados ? (
                                            <LoaderCircle
                                                size={24}
                                                className="
                                                    animate-spin
                                                    text-blue-600
                                                    dark:text-blue-400
                                                "
                                            />
                                        ) : indicador.valor}
                                    </div>
                                </div>

                                <div
                                    className={`
                                        shrink-0 rounded-lg
                                        p-2 sm:p-3
                                        ${indicador.classeIcone}
                                    `}
                                >
                                    <Icone
                                        size={24}
                                        className="size-5 sm:size-6"
                                    />
                                </div>
                            </div>

                            <p className="mt-3 text-xs text-gray-500 dark:text-slate-400">
                                {indicador.descricao}
                            </p>
                        </article>
                    );
                })}
            </div>

            {/* Operações de estoque */}

            {podeMovimentarEstoque && (
                <section className={classeCard}>
                    <h2 className="text-base font-semibold text-gray-900 dark:text-slate-100">
                        Operações de estoque
                    </h2>

                    <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
                        {podeAjustarEstoque
                            ? 'Registre entradas, saídas e ajustes após a contagem física.'
                            : 'Registre entradas e saídas de produtos do estoque.'}
                    </p>

                    <div
                        className={`
                            mt-4 grid min-w-0 grid-cols-1
                            gap-2 sm:gap-3
                            ${podeAjustarEstoque
                                ? 'sm:grid-cols-3'
                                : 'sm:grid-cols-2'}
                        `}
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
                            <ArrowDownToLine
                                size={18}
                                className="shrink-0"
                            />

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
                            <ArrowUpFromLine
                                size={18}
                                className="shrink-0"
                            />

                            Registrar saída
                        </button>

                        {podeAjustarEstoque && (
                            <button
                                type="button"
                                onClick={() => abrirModal('AJUSTE')}
                                disabled={carregandoDados || !!erroDados}
                                className={`
                                    ${classeBotaoOperacao}
                                    bg-slate-800 dark:bg-blue-600
                                    hover:bg-slate-700
                                    dark:hover:bg-blue-700
                                `}
                            >
                                <SlidersHorizontal
                                    size={18}
                                    className="shrink-0"
                                />

                                Ajustar estoque
                            </button>
                        )}
                    </div>
                </section>
            )}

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

            {podeMovimentarEstoque &&
                (modal === 'ENTRADA' ||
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

            {podeAjustarEstoque && modal === 'AJUSTE' && (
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
