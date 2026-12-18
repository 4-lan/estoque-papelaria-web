import {
    useEffect,
    useState
} from 'react';

import {
    ShoppingCart,
    RefreshCw,
    AlertTriangle,
    Info,
    CheckCircle2
} from 'lucide-react';

import axios from 'axios';

import { useAuth } from '../hooks/useAuth';
import { useCarrinho } from '../hooks/useCarrinho';
import { useResumoVenda } from '../hooks/useResumoVenda';
import { useFinalizarVenda } from '../hooks/useFinalizarVenda';
import { useProtecaoVenda } from '../hooks/useProtecaoVenda';

import {
    existeProcessamentoVenda
} from '../utils/protecaoVendaUtils';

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
import VendaPendenteCard from '../components/vendas/VendaPendenteCard';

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

        if (
            dados &&
            typeof dados.message === 'string'
        ) {
            return dados.message;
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

    const protecaoVenda = useProtecaoVenda();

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

    const existePendencia =
        finalizacao.estadoPendencia !== 'AUSENTE';

    const processandoVenda =
        finalizacao.salvando ||
        protecaoVenda.processandoVenda;

    const pendenciaDesaparecida =
        finalizacao.pendenciaDesaparecida;

    const exibirPendencia =
        !pendenciaDesaparecida &&
        (
            finalizacao.recuperando ||
            finalizacao.resultadoIncerto ||
            (
                existePendencia &&
                !finalizacao.salvando
            )
        );

    const invalidarPagamento =
        finalizacao.resultadoIncerto ||
        finalizacao.recuperando ||
        pendenciaDesaparecida ||
        (
            existePendencia &&
            !finalizacao.salvando
        ) ||
        finalizacao.vendaConcluida !== null;

    // Ajustar o estado durante a renderização
    // quando o pagamento anterior deixa de ser válido.

    if (
        modalPagamentoAberto &&
        invalidarPagamento
    ) {
        setModalPagamentoAberto(false);
    }

    const pagamentoVisivel =
        modalPagamentoAberto &&
        !invalidarPagamento;

    const operacaoBloqueada =
        processandoVenda ||
        finalizacao.resultadoIncerto ||
        pendenciaDesaparecida ||
        existePendencia ||
        finalizacao.vendaConcluida !== null;

    const interfaceBloqueada =
        operacaoBloqueada ||
        pagamentoVisivel ||
        carregandoProdutos ||
        Boolean(erroProdutos);

    // Carregar produtos.

    useEffect(() => {

        let ativo = true;

        async function carregarProdutos() {

            try {

                const resposta =
                    await listarProdutos();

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
            !processandoVenda &&
            !finalizacao.resultadoIncerto &&
            !existePendencia &&
            !pendenciaDesaparecida
        ) {
            return;
        }

        function impedirSaida(
            event: BeforeUnloadEvent
        ) {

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
        processandoVenda,
        finalizacao.resultadoIncerto,
        existePendencia,
        pendenciaDesaparecida
    ]);

    // Atualizar catálogo.

    function atualizarProdutos() {

        if (
            operacaoBloqueada ||
            existeProcessamentoVenda() ||
            pagamentoVisivel ||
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

        if (
            interfaceBloqueada ||
            existeProcessamentoVenda()
        ) {
            return;
        }

        setErroPagina('');

        carrinho.adicionarProduto(produto);
    }

    // Limpar carrinho.

    function limparCarrinho() {

        if (
            operacaoBloqueada ||
            existeProcessamentoVenda() ||
            pagamentoVisivel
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

        if (
            interfaceBloqueada ||
            existeProcessamentoVenda()
        ) {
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

        if (
            operacaoBloqueada ||
            existeProcessamentoVenda()
        ) {
            return;
        }

        setModalPagamentoAberto(false);

        finalizacao.limparErro();
    }

    // Limpar os dados do atendimento.

    function concluirAtendimento() {

        setModalPagamentoAberto(false);

        carrinho.limparCarrinho();

        resumo.limparDesconto();

        setErroPagina('');
    }

    // Recarregar o catálogo para o próximo atendimento.

    function recarregarCatalogo() {

        setCarregandoProdutos(true);

        setErroProdutos('');

        setAtualizacao(
            valor => valor + 1
        );
    }

    // Registrar uma nova venda.

    async function confirmarVenda(
        pagamentos: PagamentoVendaRequest[]
    ) {

        if (
            operacaoBloqueada ||
            existeProcessamentoVenda() ||
            !pagamentoVisivel
        ) {
            return;
        }

        const venda =
            await finalizacao.finalizarVenda({

                itens: carrinho.itens,

                descontoCentavos:
                    resumo.descontoCentavos,

                pagamentos,

                podeConcederDesconto
            });

        if (!venda) {

            // Rejeições conhecidas permitem corrigir
            // o pagamento.
            //
            // Resultados incertos invalidam o modal
            // e protegem o atendimento.

            return;
        }

        concluirAtendimento();
    }

    // Recuperar a operação persistida.

    async function recuperarVenda() {

        if (
            !finalizacao.podeRecuperar ||
            processandoVenda ||
            existeProcessamentoVenda()
        ) {
            return;
        }

        setModalPagamentoAberto(false);

        setErroPagina('');

        const venda =
            await finalizacao.recuperarVenda();

        if (!venda) {
            return;
        }

        concluirAtendimento();
    }

    // Iniciar novo atendimento após venda confirmada.

    function iniciarNovaVenda() {

        if (
            processandoVenda ||
            existeProcessamentoVenda() ||
            pendenciaDesaparecida
        ) {
            return;
        }

        const preparado =
            finalizacao.prepararNovaVenda();

        if (!preparado) {
            return;
        }

        concluirAtendimento();

        recarregarCatalogo();
    }

    // Encerrar atendimento cujo resultado
    // não pode mais ser confirmado localmente.

    function encerrarAtendimentoAnterior() {

        if (
            !pendenciaDesaparecida ||
            existePendencia ||
            processandoVenda ||
            existeProcessamentoVenda()
        ) {
            return;
        }

        const conferenciaConfirmada =
            window.confirm(

                'A operação anterior não está mais disponível ' +
                'para recuperação neste navegador.' +

                '\n\n' +

                'Confirme somente se você já verificou o ' +
                'registro da venda e os pagamentos com ' +
                'o administrador.' +

                '\n\n' +

                'O carrinho, os descontos e os dados de ' +
                'pagamento anteriores serão descartados.' +

                '\n\n' +

                'Esta ação não confirma, cancela ou ' +
                'estorna uma venda no servidor.' +

                '\n\n' +

                'Deseja encerrar o atendimento anterior?'
            );

        if (!conferenciaConfirmada) {
            return;
        }

        const encerrado =
            finalizacao.encerrarAtendimentoAnterior(
                conferenciaConfirmada
            );

        if (!encerrado) {
            return;
        }

        concluirAtendimento();

        recarregarCatalogo();
    }

    return (

        <div className="space-y-6">

            {/* Cabeçalho */}

            <div className="flex flex-wrap items-center justify-between gap-4">

                <div className="flex items-center gap-3">

                    <div className="rounded-xl bg-green-100 dark:bg-green-950/50 p-3">

                        <ShoppingCart
                            size={27}
                            className="text-green-700 dark:text-green-400"
                        />

                    </div>

                    <div>

                        <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">
                            Nova venda
                        </h1>

                        <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
                            Registre uma nova venda na papelaria.
                        </p>

                    </div>

                </div>

                <button

                    type="button"

                    onClick={atualizarProdutos}

                    disabled={
                        operacaoBloqueada ||
                        pagamentoVisivel ||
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

            <div className="
                flex flex-wrap items-center
                justify-between gap-3
                rounded-lg border border-gray-200
                dark:border-slate-700
                bg-white dark:bg-slate-800
                px-4 py-3
            ">

                <div className="text-sm text-gray-600 dark:text-slate-300">

                    Atendente:

                    <span className="ml-2 font-semibold text-gray-900 dark:text-slate-100">

                        {usuario?.nome}

                    </span>

                </div>

                <span className="
                    rounded-full bg-slate-100
                    dark:bg-slate-700
                    px-3 py-1 text-xs font-medium
                    text-slate-700 dark:text-slate-200
                ">

                    {podeConcederDesconto
                        ? 'Administrador'
                        : 'Funcionário'}

                </span>

            </div>

            {/* Processamento anterior ainda ativo */}

            {protecaoVenda.processandoVenda &&
                !finalizacao.salvando && (

                    <div

                        role="status"

                        className="
                            flex items-start gap-3
                            rounded-lg border border-blue-200
                            dark:border-blue-900
                            bg-blue-50 dark:bg-blue-950/50
                            p-4
                        "

                    >

                        <RefreshCw

                            size={21}

                            className="
                                shrink-0 animate-spin
                                text-blue-600 dark:text-blue-400
                            "

                        />

                        <div>

                            <h2 className="font-semibold text-blue-900 dark:text-blue-200">

                                Operação em andamento

                            </h2>

                            <p className="mt-1 text-sm text-blue-800 dark:text-blue-300">

                                Aguarde a conclusão da operação
                                anterior antes de iniciar
                                outro atendimento.

                            </p>

                        </div>

                    </div>

                )}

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

                        className="shrink-0 text-red-600 dark:text-red-400"

                    />

                    <p className="text-sm text-red-700 dark:text-red-300">

                        {erroPagina}

                    </p>

                </div>

            )}

            {/* Erro de finalização fora do modal */}

            {!pagamentoVisivel &&
                !exibirPendencia &&
                !pendenciaDesaparecida &&
                !finalizacao.vendaConcluida &&
                finalizacao.erro && (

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

                            className="shrink-0 text-red-600 dark:text-red-400"

                        />

                        <p className="text-sm text-red-700 dark:text-red-300">

                            {finalizacao.erro}

                        </p>

                    </div>

                )}

            {/* Operação pendente */}

            {exibirPendencia && (

                <VendaPendenteCard

                    operacao={
                        finalizacao.vendaPendente
                    }

                    estadoPendencia={
                        finalizacao.estadoPendencia
                    }

                    mensagem={
                        finalizacao.erro
                    }

                    recuperando={
                        finalizacao.recuperando
                    }

                    podeRecuperar={
                        finalizacao.podeRecuperar &&
                        !processandoVenda
                    }

                    onRecuperar={
                        () => void recuperarVenda()
                    }

                />

            )}

            {/* Pendência removida sem confirmação local */}

            {pendenciaDesaparecida && (

                <section

                    role="alert"

                    className="
                        space-y-4 rounded-lg
                        border border-amber-300
                        dark:border-amber-900
                        bg-amber-50 dark:bg-amber-950/50
                        p-5
                    "

                >

                    <div className="flex items-start gap-3">

                        <AlertTriangle

                            size={25}

                            className="
                                shrink-0 text-amber-700
                                dark:text-amber-400
                            "

                        />

                        <div className="min-w-0">

                            <h2 className="
                                font-semibold text-amber-900
                                dark:text-amber-200
                            ">

                                A operação pendente não está
                                mais disponível

                            </h2>

                            <p className="
                                mt-2 text-sm leading-relaxed
                                text-amber-800
                                dark:text-amber-300
                            ">

                                {finalizacao.erro}

                            </p>

                            <p className="
                                mt-3 text-sm font-medium
                                text-amber-900
                                dark:text-amber-200
                            ">

                                A ausência da pendência não
                                comprova que a venda foi concluída.

                            </p>

                            <p className="
                                mt-2 text-sm
                                text-amber-800
                                dark:text-amber-300
                            ">

                                O carrinho e os pagamentos
                                anteriores não poderão ser
                                reutilizados automaticamente.

                            </p>

                        </div>

                    </div>

                    <div className="
                        rounded-lg border border-amber-200
                        dark:border-amber-900
                        bg-white/60 dark:bg-slate-900/50
                        p-4
                    ">

                        <h3 className="
                            text-sm font-semibold
                            text-amber-900 dark:text-amber-200
                        ">

                            Antes de continuar

                        </h3>

                        <ol className="
                            mt-2 list-decimal space-y-1 pl-5
                            text-sm text-amber-800
                            dark:text-amber-300
                        ">

                            <li>
                                Confira a venda com o administrador.
                            </li>

                            <li>
                                Verifique os pagamentos do cliente.
                            </li>

                            <li>
                                Confirme que o atendimento anterior
                                foi devidamente resolvido.
                            </li>

                            <li>
                                Encerre o atendimento para
                                iniciar outro.
                            </li>

                        </ol>

                    </div>

                    <button

                        type="button"

                        onClick={
                            encerrarAtendimentoAnterior
                        }

                        disabled={
                            processandoVenda ||
                            existePendencia
                        }

                        className="
                            rounded-lg bg-blue-600
                            px-4 py-2.5
                            text-sm font-semibold
                            text-white hover:bg-blue-700
                            transition-colors
                            disabled:cursor-not-allowed
                            disabled:opacity-50
                            focus-visible:outline-2
                            focus-visible:outline-offset-2
                            focus-visible:outline-blue-500
                        "

                    >

                        Encerrar atendimento anterior

                    </button>

                </section>

            )}

            {/* Confirmação de venda recuperada */}

            {finalizacao.vendaConcluida &&
                finalizacao.vendaRecuperada &&
                finalizacao.vendaConcluida.status === 'CONCLUIDA' && (

                    <div

                        role="status"

                        className="
                            flex items-start gap-3
                            rounded-lg border border-green-200
                            dark:border-green-900
                            bg-green-50 dark:bg-green-950/50
                            p-4
                        "

                    >

                        <CheckCircle2

                            size={22}

                            className="
                                shrink-0 text-green-700
                                dark:text-green-400
                            "

                        />

                        <div>

                            <h2 className="
                                font-semibold text-green-900
                                dark:text-green-200
                            ">

                                Venda recuperada com sucesso

                            </h2>

                            <p className="
                                mt-1 text-sm text-green-800
                                dark:text-green-300
                            ">

                                A venda #{finalizacao.vendaConcluida.id}
                                já estava registrada no servidor.
                                Nenhuma venda adicional foi criada
                                por esta recuperação.

                            </p>

                        </div>

                    </div>

                )}

            {/* Venda confirmada com status cancelado */}

            {finalizacao.vendaConcluida?.status === 'CANCELADA' && (

                <div

                    role="alert"

                    className="
                        space-y-3 rounded-lg
                        border border-amber-300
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

                            <h2 className="
                                font-semibold text-amber-900
                                dark:text-amber-200
                            ">

                                Venda localizada, mas cancelada

                            </h2>

                            <p className="
                                mt-2 text-sm text-amber-800
                                dark:text-amber-300
                            ">

                                A venda #{finalizacao.vendaConcluida.id}
                                encontra-se cancelada no servidor.
                                A recuperação não reativou a venda
                                nem registrou uma nova saída de estoque.

                            </p>

                            {finalizacao.vendaConcluida.motivoCancelamento && (

                                <p className="
                                    mt-2 text-sm text-amber-800
                                    dark:text-amber-300
                                ">

                                    Motivo: {
                                        finalizacao.vendaConcluida
                                            .motivoCancelamento
                                    }

                                </p>

                            )}

                            <p className="
                                mt-2 text-sm font-medium
                                text-amber-900 dark:text-amber-200
                            ">

                                Confira o atendimento e os pagamentos
                                com o administrador antes de continuar.

                            </p>

                        </div>

                    </div>

                    <button

                        type="button"

                        onClick={iniciarNovaVenda}

                        disabled={
                            processandoVenda ||
                            finalizacao.resultadoIncerto ||
                            existePendencia
                        }

                        className="
                            rounded-lg bg-blue-600
                            px-4 py-2.5 text-sm font-semibold
                            text-white hover:bg-blue-700
                            disabled:cursor-not-allowed
                            disabled:opacity-50
                            focus-visible:outline-2
                            focus-visible:outline-offset-2
                            focus-visible:outline-blue-500
                        "

                    >

                        Encerrar atendimento cancelado

                    </button>

                </div>

            )}

            {/* Área principal do PDV */}

            <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">

                {/* Seleção de produtos */}

                <div className="min-w-0">

                    <SeletorProdutos

                        produtos={produtos}

                        itensCarrinho={
                            carrinho.itens
                        }

                        carregando={
                            carregandoProdutos
                        }

                        erro={erroProdutos}

                        bloqueado={
                            interfaceBloqueada
                        }

                        onAdicionar={
                            adicionarProduto
                        }

                        onAtualizar={
                            atualizarProdutos
                        }

                    />

                </div>

                {/* Carrinho e resumo */}

                <div className="min-w-0 space-y-6">

                    <CarrinhoVenda

                        itens={carrinho.itens}

                        subtotalCentavos={
                            carrinho.subtotalCentavos
                        }

                        totalUnidades={
                            carrinho.totalUnidades
                        }

                        erro={carrinho.erro}

                        bloqueado={
                            interfaceBloqueada
                        }

                        onAumentar={
                            carrinho.aumentarQuantidade
                        }

                        onDiminuir={
                            carrinho.diminuirQuantidade
                        }

                        onAlterarQuantidade={
                            carrinho.alterarQuantidade
                        }

                        onRemover={
                            carrinho.removerProduto
                        }

                        onLimpar={limparCarrinho}

                        onLimparErro={
                            carrinho.limparErro
                        }

                    />

                    <ResumoVenda

                        subtotalCentavos={
                            carrinho.subtotalCentavos
                        }

                        descontoTexto={
                            resumo.descontoTexto
                        }

                        descontoCentavos={
                            resumo.descontoCentavos
                        }

                        totalCentavos={
                            resumo.totalCentavos
                        }

                        percentualDesconto={
                            resumo.percentualDesconto
                        }

                        totalProdutos={
                            carrinho.totalProdutos
                        }

                        totalUnidades={
                            carrinho.totalUnidades
                        }

                        podeConcederDesconto={
                            podeConcederDesconto
                        }

                        podeProsseguir={
                            resumo.podeProsseguir &&
                            !carrinho.carrinhoVazio
                        }

                        erro={resumo.erro}

                        bloqueado={
                            interfaceBloqueada
                        }

                        onAlterarDesconto={
                            resumo.alterarDesconto
                        }

                        onLimparDesconto={
                            resumo.limparDesconto
                        }

                        onProsseguir={
                            abrirPagamento
                        }

                    />

                </div>

            </div>

            {/* Orientação */}

            <div className="
                flex items-start gap-3
                rounded-lg border border-blue-100
                dark:border-blue-900
                bg-blue-50 dark:bg-blue-950/50
                p-4
            ">

                <Info

                    size={20}

                    className="
                        shrink-0 text-blue-600
                        dark:text-blue-400
                    "

                />

                <p className="
                    text-sm leading-relaxed
                    text-blue-800 dark:text-blue-300
                ">

                    O estoque será atualizado automaticamente
                    após a confirmação da venda pelo servidor.
                    Confira os produtos e os pagamentos antes
                    de finalizar a operação.

                </p>

            </div>

            {/* Modal de pagamentos */}

            {pagamentoVisivel &&
                resumo.totalCentavos !== null &&
                resumo.totalCentavos > 0 && (

                    <PagamentoVendaModal

                        totalVendaCentavos={
                            resumo.totalCentavos
                        }

                        subtotalCentavos={
                            carrinho.subtotalCentavos
                        }

                        descontoCentavos={
                            resumo.descontoCentavos
                        }

                        totalUnidades={
                            carrinho.totalUnidades
                        }

                        salvando={
                            processandoVenda
                        }

                        bloqueado={
                            finalizacao.resultadoIncerto ||
                            pendenciaDesaparecida
                        }

                        erro={
                            finalizacao.erro
                        }

                        onClose={
                            fecharPagamento
                        }

                        onConfirmar={
                            confirmarVenda
                        }

                    />

                )}

            {/* Comprovante de venda concluída */}

            {finalizacao.vendaConcluida?.status === 'CONCLUIDA' && (

                <ComprovanteVendaModal

                    venda={
                        finalizacao.vendaConcluida
                    }

                    onNovaVenda={
                        iniciarNovaVenda
                    }

                />

            )}

        </div>
    );
}