import { useEffect, useState } from 'react';

import {
    X,
    AlertTriangle,
    LoaderCircle,
    Ban,
    Info
} from 'lucide-react';

import axios from 'axios';

import {
    desativarProduto
} from '../../services/produtoService';

import type {
    ProdutoResponse
} from '../../types/produto';

interface DesativarProdutoModalProps {
    produto: ProdutoResponse;
    onClose: () => void;
    onSuccess: () => void;
}

export default function DesativarProdutoModal({
    produto,
    onClose,
    onSuccess
}: DesativarProdutoModalProps) {
    const [desativando, setDesativando] =
        useState(false);

    const [erro, setErro] =
        useState('');

    // Impede a rolagem da página atrás do modal

    useEffect(() => {
        const overflowAnterior = document.body.style.overflow;

        document.body.style.overflow = 'hidden';

        return () => {
            document.body.style.overflow = overflowAnterior;
        };
    }, []);

    async function handleDesativar() {
        if (desativando) return;

        setErro('');
        setDesativando(true);

        try {
            await desativarProduto(produto.id);
        } catch (error) {
            if (axios.isAxiosError(error)) {
                const status = error.response?.status;
                const resposta = error.response?.data;

                if (!error.response) {
                    setErro(
                        'Não foi possível conectar ao servidor.'
                    );
                } else if (status === 401) {
                    setErro(
                        'Sua sessão expirou. Faça login novamente.'
                    );
                } else if (status === 403) {
                    setErro(
                        'Você não possui permissão para desativar produtos.'
                    );
                } else if (status === 404) {
                    setErro(
                        'Produto não encontrado.'
                    );
                } else if (
                    status === 400 ||
                    status === 409
                ) {
                    setErro(
                        typeof resposta?.mensagem === 'string'
                            ? resposta.mensagem
                            : 'Não foi possível desativar este produto.'
                    );
                } else {
                    setErro(
                        'Não foi possível desativar o produto. Tente novamente.'
                    );
                }
            } else {
                setErro('Ocorreu um erro inesperado.');
            }

            return;
        } finally {
            setDesativando(false);
        }

        onSuccess();
    }

    return (
        <div
            className="
                fixed inset-0 z-50 flex
                items-center justify-center
                bg-black/50 dark:bg-black/70
                p-2 sm:p-4
            "
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="titulo-desativar-produto"
                className="
                    flex min-w-0 w-full max-w-lg
                    max-h-[calc(100dvh-1rem)]
                    sm:max-h-[90dvh]
                    flex-col overflow-hidden
                    rounded-xl bg-white dark:bg-slate-800
                    border border-gray-200 dark:border-slate-700
                    shadow-xl
                "
            >

                {/* Cabeçalho */}

                <div
                    className="
                        flex shrink-0 items-start
                        justify-between gap-2 sm:gap-3
                        border-b border-gray-200 dark:border-slate-700
                        p-4 sm:p-6
                    "
                >
                    <div className="flex min-w-0 items-start gap-2 sm:gap-3">
                        <div
                            className="
                                shrink-0 rounded-full
                                bg-red-100 dark:bg-red-950/50
                                p-2 sm:p-3
                                text-red-600 dark:text-red-400
                            "
                        >
                            <AlertTriangle
                                size={24}
                                className="size-5 sm:size-6"
                            />
                        </div>

                        <div className="min-w-0">
                            <h2
                                id="titulo-desativar-produto"
                                className="
                                    text-base sm:text-lg font-semibold
                                    text-gray-900 dark:text-slate-100
                                "
                            >
                                Desativar produto
                            </h2>

                            <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
                                Confirme esta operação.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={desativando}
                        aria-label="Fechar confirmação"
                        className="
                            inline-flex min-h-11 min-w-11 shrink-0
                            items-center justify-center
                            rounded-lg p-2
                            text-gray-500 dark:text-slate-400
                            hover:bg-gray-100 dark:hover:bg-slate-700
                            disabled:opacity-50
                            disabled:cursor-not-allowed
                            transition-colors cursor-pointer
                            focus-visible:outline-2
                            focus-visible:outline-offset-2
                            focus-visible:outline-blue-500
                        "
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Conteúdo */}

                <div
                    className="
                        min-h-0 min-w-0 flex-1
                        space-y-4 overflow-y-auto
                        overscroll-contain
                        p-4 sm:p-6
                    "
                >
                    {erro && (
                        <div
                            role="alert"
                            className="
                                flex items-start gap-2
                                rounded-lg border
                                border-red-200 dark:border-red-900
                                bg-red-50 dark:bg-red-950/50
                                p-3 text-sm
                                text-red-700 dark:text-red-300
                            "
                        >
                            <AlertTriangle
                                size={18}
                                className="shrink-0"
                            />

                            <span className="min-w-0 wrap-break-word">
                                {erro}
                            </span>
                        </div>
                    )}

                    <p className="text-sm wrap-break-word text-gray-700 dark:text-slate-300">
                        Você tem certeza de que deseja
                        desativar o produto{' '}

                        <strong>{produto.nome}</strong>?
                    </p>

                    {/* Dados do produto */}

                    <div
                        className="
                            min-w-0 space-y-2 rounded-lg
                            border border-gray-200 dark:border-slate-700
                            bg-gray-50 dark:bg-slate-900/50
                            p-3 sm:p-4
                        "
                    >
                        <p className="text-xs text-gray-500 dark:text-slate-400">
                            Produto selecionado
                        </p>

                        <p className="font-semibold wrap-break-word text-gray-900 dark:text-slate-100">
                            {produto.nome}
                        </p>

                        <p className="text-sm wrap-break-word text-gray-600 dark:text-slate-300">
                            Código: {produto.codigo || 'Não informado'}
                        </p>

                        <p className="text-sm wrap-break-word text-gray-600 dark:text-slate-300">
                            Categoria: {produto.categoriaNome}
                        </p>

                        <p className="text-sm text-gray-600 dark:text-slate-300">
                            Quantidade em estoque:{' '}
                            {produto.quantidadeEstoque} unidades
                        </p>
                    </div>

                    {/* Aviso sobre estoque existente */}

                    {produto.quantidadeEstoque > 0 && (
                        <div
                            className="
                                flex items-start gap-2
                                rounded-lg border
                                border-amber-200 dark:border-amber-900
                                bg-amber-50 dark:bg-amber-950/50
                                p-3 text-sm
                                text-amber-800 dark:text-amber-300
                            "
                        >
                            <AlertTriangle
                                size={18}
                                className="shrink-0"
                            />

                            <div className="min-w-0">
                                <p className="font-semibold">
                                    Atenção: produto com estoque.
                                </p>

                                <p className="mt-1">
                                    Este produto ainda possui{' '}
                                    {produto.quantidadeEstoque}{' '}
                                    unidades em estoque.
                                    A desativação não removerá
                                    essas unidades.
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Informação sobre desativação */}

                    <div
                        className="
                            flex items-start gap-2
                            rounded-lg
                            bg-blue-50 dark:bg-blue-950/50
                            p-3 text-sm
                            text-blue-700 dark:text-blue-300
                        "
                    >
                        <Info
                            size={18}
                            className="shrink-0"
                        />

                        <div className="min-w-0">
                            <p>
                                O produto não poderá ser utilizado
                                em novas vendas ou movimentações
                                comuns de estoque.
                            </p>

                            <p className="mt-1">
                                Seu cadastro e histórico serão
                                preservados.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Rodapé */}

                <div
                    className="
                        flex shrink-0 flex-col-reverse
                        gap-2 sm:flex-row sm:justify-end sm:gap-3
                        border-t border-gray-200 dark:border-slate-700
                        bg-white dark:bg-slate-800
                        p-3 sm:p-5
                    "
                >
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={desativando}
                        className="
                            inline-flex min-h-11 w-full
                            items-center justify-center sm:w-auto
                            rounded-lg border
                            border-gray-300 dark:border-slate-600
                            px-4 py-2.5 text-sm font-medium
                            text-gray-700 dark:text-slate-300
                            hover:bg-gray-50 dark:hover:bg-slate-700
                            disabled:opacity-50
                            disabled:cursor-not-allowed
                            transition-colors cursor-pointer
                            focus-visible:outline-2
                            focus-visible:outline-offset-2
                            focus-visible:outline-blue-500
                        "
                    >
                        Cancelar
                    </button>

                    <button
                        type="button"
                        onClick={handleDesativar}
                        disabled={desativando}
                        className="
                            inline-flex min-h-11 w-full
                            items-center justify-center gap-2
                            sm:w-auto
                            rounded-lg bg-red-600
                            px-4 py-2.5 text-sm font-medium
                            text-white hover:bg-red-700
                            disabled:cursor-not-allowed
                            disabled:opacity-50
                            transition-colors cursor-pointer
                            focus-visible:outline-2
                            focus-visible:outline-offset-2
                            focus-visible:outline-blue-500
                        "
                    >
                        {desativando ? (
                            <LoaderCircle
                                size={18}
                                className="shrink-0 animate-spin"
                            />
                        ) : (
                            <Ban
                                size={18}
                                className="shrink-0"
                            />
                        )}

                        {desativando
                            ? 'Desativando...'
                            : 'Desativar produto'}
                    </button>
                </div>
            </div>
        </div>
    );
}