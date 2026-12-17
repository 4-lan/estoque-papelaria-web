import { useEffect, useState } from 'react';

import {
    ShoppingCart,
    RefreshCw,
    AlertTriangle,
    Info
} from 'lucide-react';

import axios from 'axios';

import { useAuth } from '../hooks/useAuth';
import { useCarrinho } from '../hooks/useCarrinho';
import { useResumoVenda } from '../hooks/useResumoVenda';
import { useFinalizarVenda } from '../hooks/useFinalizarVenda';

import {
    listarProdutos
} from '../services/produtoService';

import type {
    ProdutoResponse
} from '../types/produto';

import type {
    PagamentoVendaRequest
} from '../types/venda';

import SeletorProdutos from '../components/vendas/SeletorProdutos';
import CarrinhoVenda from '../components/vendas/CarrinhoVenda';
import ResumoVenda from '../components/vendas/ResumoVenda';
import PagamentoVendaModal from '../components/vendas/PagamentoVendaModal';
import ComprovanteVendaModal from '../components/vendas/ComprovanteVendaModal';

function obterMensagemErro(error: unknown): string {

    if (axios.isAxiosError(error)) {

        if (!error.response) {
            return 'Não foi possível conectar ao servidor.';
        }

        if (error.response.status === 401) {
            return 'Sua sessão expirou. Entre novamente.';
        }

        if (error.response.status === 403) {
            return 'Você não possui permissão para consultar os produtos.';
        }

        const dados = error.response.data;

        if (
            typeof dados === 'string' &&
            dados.trim()
        ) {
            return dados;
        }

        if (
            dados &&
            typeof dados.mensagem === 'string'
        ) {
            return dados.mensagem;
        }
    }

    return 'Não foi possível carregar os produtos.';
}

export default function VendasPage() {

    const { usuario } = useAuth();

    const podeConcederDesconto =
        usuario?.perfil === 'ADMIN';

    const carrinho = useCarrinho();

    const resumo = useResumoVenda(
        carrinho.subtotalCentavos,
        podeConcederDesconto
    );

    const finalizacao = useFinalizarVenda();

    const [produtos, setProdutos] =
        useState<ProdutoResponse[]>([]);

    const [carregandoProdutos, setCarregandoProdutos] =
        useState(true);

    const [erroProdutos, setErroProdutos] =
        useState('');

    const [erroPagina, setErroPagina] =
        useState('');

    const [atualizacao, setAtualizacao] =
        useState(0);

    const [modalPagamentoAberto, setModalPagamentoAberto] =
        useState(false);

    const operacaoBloqueada =
        finalizacao.salvando ||
        finalizacao.resultadoIncerto ||
        finalizacao.vendaConcluida !== null;

    const interfaceBloqueada =
        operacaoBloqueada ||
        modalPagamentoAberto ||
        carregandoProdutos ||
        Boolean(erroProdutos);

    // Carregar produtos.

    useEffect(() => {

        let ativo = true;

        async function carregarProdutos() {

            try {

                const resposta = await listarProdutos();

                if (ativo) {
                    setProdutos(resposta);
                    setErroProdutos('');
                }

            } catch (error) {

                if (ativo) {

                    setErroProdutos(
                        obterMensagemErro(error)
                    );

                }

            } finally {

                if (ativo) {
                    setCarregandoProdutos(false);
                }
            }
        }

        void carregarProdutos();

        return () => {
            ativo = false;
        };

    }, [atualizacao]);

    // Alertar sobre saída durante uma operação crítica.

    useEffect(() => {

        if (
            !finalizacao.salvando &&
            !finalizacao.resultadoIncerto
        ) {
            return;
        }

        function impedirSaida(event: BeforeUnloadEvent) {

            event.preventDefault();

            event.returnValue = '';
        }

        window.addEventListener(
            'beforeunload',
            impedirSaida
        );

        return () => {

            window.removeEventListener(
                'beforeunload',
                impedirSaida
            );

        };

    }, [
        finalizacao.salvando,
        finalizacao.resultadoIncerto
    ]);

    // Atualizar catálogo.

    function atualizarProdutos() {

        if (
            operacaoBloqueada ||
            modalPagamentoAberto ||
            carregandoProdutos
        ) {
            return;
        }

        setCarregandoProdutos(true);
        setErroProdutos('');

        setAtualizacao(
            valor => valor + 1
        );
    }

    // Adicionar produto.

    function adicionarProduto(
        produto: ProdutoResponse
    ) {

        if (interfaceBloqueada) {
            return;
        }

        setErroPagina('');

        carrinho.adicionarProduto(produto);
    }

    // Limpar carrinho.

    function limparCarrinho() {

        if (
            operacaoBloqueada ||
            modalPagamentoAberto
        ) {
            return;
        }

        carrinho.limparCarrinho();

        resumo.limparDesconto();

        finalizacao.limparErro();

        setErroPagina('');
    }

    // Abrir modal de pagamentos.

    function abrirPagamento() {

        if (interfaceBloqueada) {
            return;
        }

        setErroPagina('');

        if (carrinho.carrinhoVazio) {

            setErroPagina(
                'Adicione pelo menos um produto ao carrinho.'
            );

            return;
        }

        if (
            !resumo.podeProsseguir ||
            resumo.totalCentavos === null ||
            resumo.totalCentavos <= 0
        ) {

            setErroPagina(
                resumo.erro ||
                'O total da venda é inválido.'
            );

            return;
        }

        finalizacao.limparErro();

        setModalPagamentoAberto(true);
    }

    // Fechar modal de pagamentos.

    function fecharPagamento() {

        if (operacaoBloqueada) {
            return;
        }

        setModalPagamentoAberto(false);

        finalizacao.limparErro();
    }

    // Registrar venda.

    async function confirmarVenda(
        pagamentos: PagamentoVendaRequest[]
    ) {

        if (operacaoBloqueada) {
            return;
        }

        const venda = await finalizacao.finalizarVenda({
            itens: carrinho.itens,
            descontoCentavos: resumo.descontoCentavos,
            pagamentos,
            podeConcederDesconto
        });

        if (!venda) {
            return;
        }

        // Limpar somente após a confirmação do backend.

        setModalPagamentoAberto(false);

        carrinho.limparCarrinho();

        resumo.limparDesconto();

        setErroPagina('');

        // O comprovante será exibido automaticamente
        // por meio de finalizacao.vendaConcluida.
    }

    // Iniciar novo atendimento.

    function iniciarNovaVenda() {

        const preparado =
            finalizacao.prepararNovaVenda();

        if (!preparado) {
            return;
        }

        carrinho.limparCarrinho();

        resumo.limparDesconto();

        setModalPagamentoAberto(false);

        setErroPagina('');

        // Recarregar estoque após a venda.

        setCarregandoProdutos(true);

        setErroProdutos('');

        setAtualizacao(
            valor => valor + 1
        );
    }

    return (

        <div className="space-y-6">

            {/* Cabeçalho */}

            <div className="flex flex-wrap items-center justify-between gap-4">

                <div className="flex items-center gap-3">

                    <div
                        className="
                            rounded-xl bg-green-100
                            dark:bg-green-950/50 p-3
                        "
                    >

                        <ShoppingCart
                            size={27}
                            className="
                                text-green-700
                                dark:text-green-400
                            "
                        />

                    </div>

                    <div>

                        <h1
                            className="
                                text-2xl font-bold
                                text-gray-900
                                dark:text-slate-100
                            "
                        >

                            Nova venda

                        </h1>

                        <p
                            className="
                                mt-1 text-sm
                                text-gray-500
                                dark:text-slate-400
                            "
                        >

                            Registre uma nova venda na papelaria.

                        </p>

                    </div>

                </div>

                <button
                    type="button"
                    onClick={atualizarProdutos}
                    disabled={
                        operacaoBloqueada ||
                        modalPagamentoAberto ||
                        carregandoProdutos
                    }
                    className="
                        flex items-center gap-2
                        rounded-lg border border-gray-300
                        dark:border-slate-600
                        bg-white dark:bg-slate-800
                        px-4 py-2.5 text-sm font-medium
                        text-gray-700 dark:text-slate-300
                        transition-colors
                        hover:bg-gray-50
                        dark:hover:bg-slate-700
                        disabled:cursor-not-allowed
                        disabled:opacity-40
                        focus-visible:outline-2
                        focus-visible:outline-offset-2
                        focus-visible:outline-blue-500
                    "
                >

                    <RefreshCw
                        size={17}
                        className={
                            carregandoProdutos
                                ? 'animate-spin'
                                : ''
                        }
                    />

                    Atualizar produtos

                </button>

            </div>

            {/* Identificação do atendente */}

            <div
                className="
                    flex flex-wrap items-center
                    justify-between gap-3
                    rounded-lg border border-gray-200
                    dark:border-slate-700
                    bg-white dark:bg-slate-800
                    px-4 py-3
                "
            >

                <div
                    className="
                        text-sm text-gray-600
                        dark:text-slate-300
                    "
                >

                    Atendente:

                    <span
                        className="
                            ml-2 font-semibold
                            text-gray-900
                            dark:text-slate-100
                        "
                    >

                        {usuario?.nome}

                    </span>

                </div>

                <span
                    className="
                        rounded-full bg-slate-100
                        dark:bg-slate-700
                        px-3 py-1 text-xs font-medium
                        text-slate-700
                        dark:text-slate-200
                    "
                >

                    {podeConcederDesconto
                        ? 'Administrador'
                        : 'Funcionário'}

                </span>

            </div>

            {/* Erro geral */}

            {erroPagina && (

                <div
                    role="alert"
                    className="
                        flex items-start gap-3
                        rounded-lg border border-red-200
                        dark:border-red-900
                        bg-red-50 dark:bg-red-950/50
                        p-4
                    "
                >

                    <AlertTriangle
                        size={20}
                        className="
                            shrink-0 text-red-600
                            dark:text-red-400
                        "
                    />

                    <p
                        className="
                            text-sm text-red-700
                            dark:text-red-300
                        "
                    >

                        {erroPagina}

                    </p>

                </div>

            )}

            {/* Resultado incerto */}

            {finalizacao.resultadoIncerto && (

                <div
                    role="alert"
                    className="
                        rounded-lg border border-amber-300
                        dark:border-amber-900
                        bg-amber-50 dark:bg-amber-950/50
                        p-4
                    "
                >

                    <div className="flex items-start gap-3">

                        <AlertTriangle
                            size={23}
                            className="
                                shrink-0 text-amber-700
                                dark:text-amber-400
                            "
                        />

                        <div>

                            <h2
                                className="
                                    font-semibold
                                    text-amber-900
                                    dark:text-amber-200
                                "
                            >

                                Resultado da venda não confirmado

                            </h2>

                            <p
                                className="
                                    mt-2 text-sm
                                    text-amber-800
                                    dark:text-amber-300
                                "
                            >

                                {finalizacao.erro}

                            </p>

                            <p
                                className="
                                    mt-2 text-sm font-medium
                                    text-amber-900
                                    dark:text-amber-200
                                "
                            >

                                Não registre novamente esta venda
                                antes da conferência administrativa.

                            </p>

                        </div>

                    </div>

                </div>

            )}

            {/* Área principal do PDV */}

            <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">

                {/* Seleção de produtos */}

                <div className="min-w-0">

                    <SeletorProdutos
                        produtos={produtos}
                        itensCarrinho={carrinho.itens}
                        carregando={carregandoProdutos}
                        erro={erroProdutos}
                        bloqueado={interfaceBloqueada}
                        onAdicionar={adicionarProduto}
                        onAtualizar={atualizarProdutos}
                    />

                </div>

                {/* Carrinho e resumo */}

                <div className="min-w-0 space-y-6">

                    <CarrinhoVenda
                        itens={carrinho.itens}
                        subtotalCentavos={carrinho.subtotalCentavos}
                        totalUnidades={carrinho.totalUnidades}
                        erro={carrinho.erro}
                        bloqueado={interfaceBloqueada}
                        onAumentar={carrinho.aumentarQuantidade}
                        onDiminuir={carrinho.diminuirQuantidade}
                        onAlterarQuantidade={carrinho.alterarQuantidade}
                        onRemover={carrinho.removerProduto}
                        onLimpar={limparCarrinho}
                        onLimparErro={carrinho.limparErro}
                    />

                    <ResumoVenda
                        subtotalCentavos={carrinho.subtotalCentavos}
                        descontoTexto={resumo.descontoTexto}
                        descontoCentavos={resumo.descontoCentavos}
                        totalCentavos={resumo.totalCentavos}
                        percentualDesconto={resumo.percentualDesconto}
                        totalProdutos={carrinho.totalProdutos}
                        totalUnidades={carrinho.totalUnidades}
                        podeConcederDesconto={podeConcederDesconto}
                        podeProsseguir={
                            resumo.podeProsseguir &&
                            !carrinho.carrinhoVazio
                        }
                        erro={resumo.erro}
                        bloqueado={interfaceBloqueada}
                        onAlterarDesconto={resumo.alterarDesconto}
                        onLimparDesconto={resumo.limparDesconto}
                        onProsseguir={abrirPagamento}
                    />

                </div>

            </div>

            {/* Orientação */}

            <div
                className="
                    flex items-start gap-3
                    rounded-lg border border-blue-100
                    dark:border-blue-900
                    bg-blue-50 dark:bg-blue-950/50
                    p-4
                "
            >

                <Info
                    size={20}
                    className="
                        shrink-0 text-blue-600
                        dark:text-blue-400
                    "
                />

                <p
                    className="
                        text-sm leading-relaxed
                        text-blue-800
                        dark:text-blue-300
                    "
                >

                    O estoque será atualizado automaticamente
                    após a confirmação da venda pelo servidor.
                    Confira os produtos e os pagamentos antes
                    de finalizar a operação.

                </p>

            </div>

            {/* Modal de pagamentos */}

            {modalPagamentoAberto &&
                resumo.totalCentavos !== null &&
                resumo.totalCentavos > 0 &&
                !finalizacao.vendaConcluida && (

                    <PagamentoVendaModal
                        totalVendaCentavos={resumo.totalCentavos}
                        subtotalCentavos={carrinho.subtotalCentavos}
                        descontoCentavos={resumo.descontoCentavos}
                        totalUnidades={carrinho.totalUnidades}
                        salvando={finalizacao.salvando}
                        bloqueado={finalizacao.resultadoIncerto}
                        erro={finalizacao.erro}
                        onClose={fecharPagamento}
                        onConfirmar={confirmarVenda}
                    />

                )}

            {/* Comprovante de venda */}

            {finalizacao.vendaConcluida && (

                <ComprovanteVendaModal
                    venda={finalizacao.vendaConcluida}
                    onNovaVenda={iniciarNovaVenda}
                />

            )}

        </div>
    );
}