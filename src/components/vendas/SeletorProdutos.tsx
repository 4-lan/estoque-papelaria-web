import { useState } from 'react';

import {
    Search,
    Package,
    Plus,
    RefreshCw,
    LoaderCircle,
    AlertTriangle,
    X,
    ShoppingCart
} from 'lucide-react';

import type { ProdutoResponse } from '../../types/produto';
import type { ItemCarrinho } from '../../types/carrinho';

interface SeletorProdutosProps {
    produtos: ProdutoResponse[];
    itensCarrinho: ItemCarrinho[];
    carregando: boolean;
    erro: string;
    bloqueado?: boolean;
    onAdicionar: (produto: ProdutoResponse) => void;
    onAtualizar: () => void;
}

function normalizarTexto(texto: string): string {
    return texto
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();
}

function formatarMoeda(valor: number): string {
    return valor.toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    });
}

export default function SeletorProdutos({
    produtos,
    itensCarrinho,
    carregando,
    erro,
    bloqueado = false,
    onAdicionar,
    onAtualizar
}: SeletorProdutosProps) {

    const [busca, setBusca] = useState('');

    const buscaNormalizada = normalizarTexto(busca);

    const produtosFiltrados = produtos
        .filter(produto => produto.ativo)
        .filter(produto => {
            const nome = normalizarTexto(produto.nome);

            const codigo = normalizarTexto(
                produto.codigo ?? ''
            );

            return (
                nome.includes(buscaNormalizada) ||
                codigo.includes(buscaNormalizada)
            );
        })
        .sort((a, b) =>
            a.nome.localeCompare(b.nome, 'pt-BR')
        );

    const quantidadesCarrinho = new Map(
        itensCarrinho.map(item => [
            item.produtoId,
            item.quantidade
        ])
    );

    function obterQuantidadeNoCarrinho(
        produtoId: number
    ): number {

        return quantidadesCarrinho.get(produtoId) ?? 0;
    }

    function obterQuantidadeDisponivel(
        produto: ProdutoResponse
    ): number {

        return Math.max(
            0,
            produto.quantidadeEstoque -
                obterQuantidadeNoCarrinho(produto.id)
        );
    }

    function podeAdicionar(
        produto: ProdutoResponse
    ): boolean {

        return (
            !bloqueado &&
            !carregando &&
            !erro &&
            produto.ativo &&
            Number.isFinite(produto.precoVenda) &&
            produto.precoVenda > 0 &&
            Number.isInteger(produto.quantidadeEstoque) &&
            obterQuantidadeDisponivel(produto) > 0
        );
    }

    function adicionarProduto(
        produto: ProdutoResponse
    ) {
        if (podeAdicionar(produto)) {
            onAdicionar(produto);
        }
    }

    function adicionarPorCodigo() {

        if (!buscaNormalizada) {
            return;
        }

        const correspondencias = produtosFiltrados.filter(
            produto =>
                produto.codigo !== null &&
                normalizarTexto(produto.codigo) ===
                    buscaNormalizada
        );

        if (correspondencias.length !== 1) {
            return;
        }

        const produto = correspondencias[0];

        if (podeAdicionar(produto)) {
            onAdicionar(produto);
            setBusca('');
        }
    }

    return (
        <section
            className="
                min-w-0 w-full flex flex-col rounded-xl
                border border-gray-200
                dark:border-slate-700
                bg-white dark:bg-slate-800
                shadow-sm
            "
        >

            {/* Cabeçalho */}

            <div
                className="
                    border-b border-gray-200
                    dark:border-slate-700 p-3 sm:p-5
                "
            >

                <div className="flex items-center justify-between gap-3">

                    <div className="min-w-0 flex items-center gap-2 sm:gap-3">

                        <div
                            className="
                                rounded-lg bg-slate-100
                                dark:bg-slate-700 p-3
                            "
                        >
                            <Package
                                size={22}
                                className="
                                    text-slate-700
                                    dark:text-slate-200
                                "
                            />
                        </div>

                        <div>
                            <h2
                                className="
                                    text-lg font-semibold
                                    text-gray-900
                                    dark:text-slate-100
                                "
                            >
                                Selecionar produtos
                            </h2>

                            <p
                                className="
                                    text-sm text-gray-500
                                    dark:text-slate-400
                                "
                            >
                                Adicione produtos à venda.
                            </p>
                        </div>

                    </div>

                    <button
                        type="button"
                        onClick={onAtualizar}
                        disabled={carregando || bloqueado}
                        title="Atualizar produtos"
                        aria-label="Atualizar produtos"
                        className="
                            rounded-lg border border-gray-200
                            dark:border-slate-600
                            shrink-0 min-h-11 min-w-11 p-2.5 text-gray-600
                            dark:text-slate-300
                            transition-colors
                            hover:bg-gray-100
                            dark:hover:bg-slate-700
                            disabled:cursor-not-allowed
                            disabled:opacity-50
                            focus-visible:outline-2
                            focus-visible:outline-offset-2
                            focus-visible:outline-blue-500
                        "
                    >
                        <RefreshCw
                            size={18}
                            className={
                                carregando
                                    ? 'animate-spin'
                                    : ''
                            }
                        />
                    </button>

                </div>

                {/* Campo de busca */}

                <div className="relative mt-5">

                    <Search
                        size={19}
                        className="
                            absolute left-3 top-1/2
                            -translate-y-1/2
                            text-gray-400
                            dark:text-slate-400
                        "
                    />

                    <input
                        type="text"
                        value={busca}
                        onChange={event =>
                            setBusca(event.target.value)
                        }
                        onKeyDown={event => {
                            if (event.key === 'Enter') {
                                event.preventDefault();

                                if (!event.repeat) {
                                    adicionarPorCodigo();
                                }
                            }
                        }}
                        disabled={bloqueado}
                        placeholder="Buscar pelo nome ou código..."
                        aria-label="Buscar produto pelo nome ou código"
                        autoComplete="off"
                        className="
                            min-w-0 w-full rounded-lg
                            border border-gray-300
                            dark:border-slate-600
                            bg-white dark:bg-slate-900
                            min-h-11 py-3 pl-10 pr-10 text-base sm:text-sm
                            text-gray-900
                            dark:text-slate-100
                            placeholder:text-gray-400
                            dark:placeholder:text-slate-400
                            outline-none transition-colors
                            focus:border-slate-500
                            dark:focus:border-blue-500
                            focus:ring-2 focus:ring-slate-200
                            dark:focus:ring-blue-500/40
                            disabled:bg-gray-100
                            dark:disabled:bg-slate-700
                            disabled:cursor-not-allowed
                            disabled:opacity-60
                        "
                    />

                    {busca && (
                        <button
                            type="button"
                            onClick={() => setBusca('')}
                            disabled={bloqueado}
                            aria-label="Limpar busca"
                            className="
                                absolute right-3 top-1/2
                                -translate-y-1/2 rounded
                                text-gray-400
                                dark:text-slate-400
                                hover:text-gray-700
                                dark:hover:text-slate-100
                                disabled:cursor-not-allowed
                                disabled:opacity-50
                                transition-colors
                                focus-visible:outline-2
                                focus-visible:outline-offset-2
                                focus-visible:outline-blue-500
                            "
                        >
                            <X size={18} />
                        </button>
                    )}

                </div>

                <p
                    className="
                        mt-2 text-xs text-gray-500
                        dark:text-slate-400
                    "
                >
                    Digite o código exato e pressione Enter
                    para adicionar rapidamente.
                </p>

            </div>

            {/* Carregamento */}

            {carregando ? (

                <div
                    role="status"
                    className="
                        flex min-h-64 flex-col
                        items-center justify-center
                        gap-3 p-6
                    "
                >

                    <LoaderCircle
                        size={32}
                        className="
                            animate-spin text-slate-600
                            dark:text-blue-400
                        "
                    />

                    <p
                        className="
                            text-sm text-gray-500
                            dark:text-slate-400
                        "
                    >
                        Carregando produtos...
                    </p>

                </div>

            ) : erro ? (

                /* Erro de carregamento */

                <div className="flex min-h-64 flex-col items-center justify-center gap-3 p-6 text-center">

                    <AlertTriangle
                        size={32}
                        className="
                            text-red-500
                            dark:text-red-400
                        "
                    />

                    <p
                        role="alert"
                        className="
                            text-sm text-red-600
                            dark:text-red-300
                        "
                    >
                        {erro}
                    </p>

                    <button
                        type="button"
                        onClick={onAtualizar}
                        disabled={bloqueado}
                        className="
                            rounded-lg border border-gray-300
                            dark:border-slate-600
                            px-4 py-2 text-sm font-medium
                            text-gray-700
                            dark:text-slate-300
                            hover:bg-gray-100
                            dark:hover:bg-slate-700
                            disabled:cursor-not-allowed
                            disabled:opacity-50
                            transition-colors
                            focus-visible:outline-2
                            focus-visible:outline-offset-2
                            focus-visible:outline-blue-500
                        "
                    >
                        Tentar novamente
                    </button>

                </div>

            ) : produtosFiltrados.length === 0 ? (

                /* Estado vazio */

                <div className="flex min-h-64 flex-col items-center justify-center gap-3 p-6 text-center">

                    <Package
                        size={40}
                        className="
                            text-gray-300
                            dark:text-slate-500
                        "
                    />

                    <h3
                        className="
                            font-medium text-gray-700
                            dark:text-slate-200
                        "
                    >
                        Nenhum produto encontrado
                    </h3>

                    <p
                        className="
                            text-sm text-gray-500
                            dark:text-slate-400
                        "
                    >
                        {busca
                            ? 'Tente buscar por outro nome ou código.'
                            : 'Não existem produtos ativos disponíveis.'}
                    </p>

                </div>

            ) : (

                /* Listagem de produtos */

                <>

                    <div
                        className="
                            border-b border-gray-100
                            dark:border-slate-700
                            px-5 py-3
                        "
                    >

                        <p
                            className="
                                text-xs font-medium
                                text-gray-500
                                dark:text-slate-400
                            "
                        >

                            {produtosFiltrados.length}

                            {produtosFiltrados.length === 1
                                ? ' produto encontrado'
                                : ' produtos encontrados'}

                        </p>

                    </div>

                    <div className="
    min-w-0 w-full
    max-h-[420px] sm:max-h-[540px]
    space-y-3 overflow-y-auto
    p-3 sm:p-4
">

                        {produtosFiltrados.map(produto => {

                            const quantidadeNoCarrinho =
                                obterQuantidadeNoCarrinho(
                                    produto.id
                                );

                            const quantidadeDisponivel =
                                obterQuantidadeDisponivel(
                                    produto
                                );

                            const semEstoque =
                                produto.quantidadeEstoque <= 0;

                            const limiteAtingido =
                                !semEstoque &&
                                quantidadeDisponivel === 0;

                            const estoqueBaixo =
                                produto.quantidadeEstoque > 0 &&
                                produto.quantidadeEstoque <=
                                    produto.estoqueMinimo;

                            const precoValido =
                                Number.isFinite(produto.precoVenda) &&
                                produto.precoVenda > 0;

                            return (

                                <article
                                    key={produto.id}
                                    className={`
                                        min-w-0 rounded-lg border p-3 sm:p-4
                                        transition-colors
                                        ${
                                            semEstoque || limiteAtingido
                                                ? 'border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900/50'
                                                : 'border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-slate-400 dark:hover:border-slate-500'
                                        }
                                    `}
                                >

                                    {/* Identificação */}

                                    <div className="flex flex-wrap items-start justify-between gap-2 sm:gap-3">

                                        <div className="min-w-0">

                                            <h3
                                                className="
                                                    wrap-anywhere font-semibold
                                                    text-gray-900
                                                    dark:text-slate-100
                                                "
                                            >
                                                {produto.nome}
                                            </h3>

                                            <p
                                                className="
                                                    mt-1 text-xs
                                                    text-gray-500
                                                    dark:text-slate-400
                                                "
                                            >
                                                Código: {produto.codigo || 'Não informado'}
                                            </p>

                                            <p
                                                className="
                                                    mt-1 text-xs
                                                    text-gray-500
                                                    dark:text-slate-400
                                                "
                                            >
                                                {produto.categoriaNome}
                                            </p>

                                        </div>

                                        <span
                                            className="
                                                min-w-0 wrap-anywhere tabular-nums font-semibold
                                                text-green-700
                                                dark:text-green-400
                                            "
                                        >

                                            {precoValido
                                                ? formatarMoeda(
                                                    produto.precoVenda
                                                )
                                                : 'Preço inválido'}

                                        </span>

                                    </div>

                                    {/* Disponibilidade */}

                                    <div className="
    mt-4 flex flex-col gap-3
    sm:flex-row sm:flex-wrap
    sm:items-end sm:justify-between
">

                                        <div className="space-y-1">

                                            {semEstoque ? (

                                                <span
                                                    className="
                                                        inline-flex rounded-full
                                                        bg-red-100
                                                        dark:bg-red-950/50
                                                        px-2.5 py-1
                                                        text-xs font-medium
                                                        text-red-700
                                                        dark:text-red-300
                                                    "
                                                >
                                                    Sem estoque
                                                </span>

                                            ) : limiteAtingido ? (

                                                <span
                                                    className="
                                                        inline-flex rounded-full
                                                        bg-amber-100
                                                        dark:bg-amber-950/50
                                                        px-2.5 py-1
                                                        text-xs font-medium
                                                        text-amber-700
                                                        dark:text-amber-300
                                                    "
                                                >
                                                    Limite atingido
                                                </span>

                                            ) : estoqueBaixo ? (

                                                <span
                                                    className="
                                                        inline-flex items-center
                                                        gap-1 rounded-full
                                                        bg-amber-100
                                                        dark:bg-amber-950/50
                                                        px-2.5 py-1
                                                        text-xs font-medium
                                                        text-amber-700
                                                        dark:text-amber-300
                                                    "
                                                >

                                                    <AlertTriangle size={12} />

                                                    Estoque baixo

                                                </span>

                                            ) : (

                                                <span
                                                    className="
                                                        inline-flex rounded-full
                                                        bg-green-100
                                                        dark:bg-green-950/50
                                                        px-2.5 py-1
                                                        text-xs font-medium
                                                        text-green-700
                                                        dark:text-green-300
                                                    "
                                                >
                                                    Disponível
                                                </span>

                                            )}

                                            <p
                                                className="
                                                    text-xs text-gray-600
                                                    dark:text-slate-300
                                                "
                                            >

                                                Estoque: {produto.quantidadeEstoque}

                                            </p>

                                            <p
                                                className="
                                                    text-xs text-gray-600
                                                    dark:text-slate-300
                                                "
                                            >

                                                Disponível para adicionar: {quantidadeDisponivel}

                                            </p>

                                            {quantidadeNoCarrinho > 0 && (

                                                <p
                                                    className="
                                                        flex items-center gap-1
                                                        text-xs font-medium
                                                        text-blue-600
                                                        dark:text-blue-400
                                                    "
                                                >

                                                    <ShoppingCart size={13} />

                                                    {quantidadeNoCarrinho} no carrinho

                                                </p>

                                            )}

                                        </div>

                                        {/* Adicionar ao carrinho */}

                                        <button
                                            type="button"
                                            onClick={() =>
                                                adicionarProduto(produto)
                                            }
                                            disabled={!podeAdicionar(produto)}
                                            aria-label={`Adicionar ${produto.nome} ao carrinho`}
                                            className="
                                                inline-flex w-full sm:w-auto min-h-11 shrink-0
                                                items-center justify-center
                                                gap-2 rounded-lg
                                                bg-green-600
                                                dark:bg-green-700
                                                px-3 py-2.5
                                                text-sm font-medium text-white
                                                transition-colors
                                                hover:bg-green-700
                                                dark:hover:bg-green-800
                                                disabled:cursor-not-allowed
                                                disabled:bg-gray-200
                                                dark:disabled:bg-slate-700
                                                disabled:text-gray-400
                                                dark:disabled:text-slate-400
                                                focus-visible:outline-2
                                                focus-visible:outline-offset-2
                                                focus-visible:outline-blue-500
                                            "
                                        >

                                            <Plus size={17} />

                                            Adicionar

                                        </button>

                                    </div>

                                </article>

                            );
                        })}

                    </div>

                </>

            )}

        </section>
    );
}