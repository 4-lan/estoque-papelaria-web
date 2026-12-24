import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';

import {
    X,
    SlidersHorizontal,
    LoaderCircle,
    AlertTriangle,
    ArrowDownToLine,
    ArrowUpFromLine,
    Info
} from 'lucide-react';

import axios from 'axios';

import { listarProdutos } from '../../services/produtoService';
import { ajustarEstoque } from '../../services/movimentacaoService';

import type { ProdutoResponse } from '../../types/produto';

interface AjusteEstoqueModalProps {
    onClose: () => void;
    onSuccess: () => void;
}

const LIMITE_ESTOQUE = 2147483647;

const classeCampo = `
    min-w-0 w-full max-w-full
    rounded-lg border border-gray-300
    dark:border-slate-600
    px-3 py-2.5 text-base sm:text-sm
    bg-white dark:bg-slate-900
    text-slate-900 dark:text-slate-100
    placeholder:text-gray-400
    dark:placeholder:text-slate-400
    outline-none focus:border-slate-500
    dark:focus:border-blue-500
    focus:ring-2 focus:ring-slate-200
    dark:focus:ring-blue-500/30
    disabled:bg-gray-100
    dark:disabled:bg-slate-700
    disabled:opacity-60
    disabled:cursor-not-allowed
`;

const classeLabel = `
    mb-1 block text-sm font-medium
    text-gray-700 dark:text-slate-300
`;

const classeBotao = `
    flex min-h-11 w-full sm:w-auto
    items-center justify-center gap-2
    rounded-lg px-4 py-2.5
    text-sm font-medium
    disabled:cursor-not-allowed
    disabled:opacity-50
    transition-colors cursor-pointer
    focus-visible:outline-2
    focus-visible:outline-offset-2
    focus-visible:outline-blue-500
`;

export default function AjusteEstoqueModal({
    onClose,
    onSuccess
}: AjusteEstoqueModalProps) {

    const [produtos, setProdutos] =
        useState<ProdutoResponse[]>([]);

    const [produtoId, setProdutoId] = useState('');

    const [quantidadeContada, setQuantidadeContada] =
        useState('');

    const [observacao, setObservacao] =
        useState('Ajuste após contagem física');

    const [carregando, setCarregando] = useState(true);
    const [salvando, setSalvando] = useState(false);

    const [erroCarregamento, setErroCarregamento] =
        useState('');

    const [erro, setErro] = useState('');

    // Carregar produtos ativos

    useEffect(() => {
        let ativo = true;

        async function carregarProdutos() {
            try {
                const dados = await listarProdutos();

                if (ativo) {
                    setProdutos(
                        dados
                            .filter(produto => produto.ativo)
                            .sort((a, b) =>
                                a.nome.localeCompare(
                                    b.nome,
                                    'pt-BR'
                                )
                            )
                    );
                }
            } catch {
                if (ativo) {
                    setErroCarregamento(
                        'Não foi possível carregar os produtos. Feche o formulário e tente novamente.'
                    );
                }
            } finally {
                if (ativo) {
                    setCarregando(false);
                }
            }
        }

        void carregarProdutos();

        return () => {
            ativo = false;
        };

    }, []);

    // Produto selecionado

    const produtoSelecionado = produtos.find(
        produto => produto.id === Number(produtoId)
    );

    const estoqueAtual =
        produtoSelecionado?.quantidadeEstoque ?? 0;

    // Validação da quantidade contada

    const quantidadeNumerica = Number(quantidadeContada);

    const quantidadeValida =
        quantidadeContada.trim() !== '' &&
        Number.isInteger(quantidadeNumerica) &&
        quantidadeNumerica >= 0 &&
        quantidadeNumerica <= LIMITE_ESTOQUE;

    // Cálculo da diferença

    const diferenca = quantidadeNumerica - estoqueAtual;

    const ajusteNecessario =
        !!produtoSelecionado &&
        quantidadeValida &&
        diferenca !== 0;

    const podeSalvar =
        !carregando &&
        !salvando &&
        !erroCarregamento &&
        ajusteNecessario;

    // Registrar ajuste

    async function handleSubmit(
        event: FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        if (salvando || carregando || erroCarregamento) {
            return;
        }

        setErro('');

        if (!produtoSelecionado) {
            setErro('Selecione um produto.');
            return;
        }

        if (!quantidadeValida) {
            setErro(
                'Informe uma quantidade inteira, não negativa e dentro do limite permitido.'
            );

            return;
        }

        if (diferenca === 0) {
            setErro(
                'O estoque já corresponde à quantidade contada.'
            );

            return;
        }

        const observacaoNormalizada = observacao.trim();

        if (observacaoNormalizada.length > 255) {
            setErro(
                'A observação deve possuir no máximo 255 caracteres.'
            );

            return;
        }

        setSalvando(true);

        try {
            await ajustarEstoque(
                produtoSelecionado.id,
                {
                    quantidadeContada: quantidadeNumerica,
                    observacao: observacaoNormalizada || null
                }
            );
        } catch (error) {
            if (axios.isAxiosError(error)) {
                const status = error.response?.status;
                const resposta = error.response?.data;

                const mensagemBackend =
                    typeof resposta === 'string'
                        ? resposta.trim()
                        : typeof resposta?.mensagem === 'string'
                            ? resposta.mensagem
                            : '';

                if (!error.response) {
                    setErro(
                        'Não foi possível confirmar o ajuste. Verifique o estoque e o histórico antes de tentar novamente.'
                    );
                } else if (status === 400) {
                    setErro(
                        mensagemBackend ||
                        'Verifique os dados informados.'
                    );
                } else if (status === 401) {
                    setErro(
                        'Sua sessão expirou. Faça login novamente.'
                    );
                } else if (status === 403) {
                    setErro(
                        'Você não possui permissão para ajustar o estoque.'
                    );
                } else if (status === 404) {
                    setErro(
                        mensagemBackend ||
                        'O produto não foi encontrado.'
                    );
                } else if (status === 409) {
                    setErro(
                        mensagemBackend ||
                        'Não foi possível realizar o ajuste devido a um conflito.'
                    );
                } else {
                    setErro(
                        'Não foi possível confirmar o ajuste. Verifique o histórico antes de tentar novamente.'
                    );
                }
            } else {
                setErro('Ocorreu um erro inesperado.');
            }

            return;

        } finally {
            setSalvando(false);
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
                aria-labelledby="titulo-ajuste-estoque"
                className="
                    flex min-w-0 w-full max-w-xl
                    max-h-[calc(100dvh-1rem)]
                    sm:max-h-[90dvh]
                    flex-col overflow-hidden
                    rounded-xl border border-gray-200
                    dark:border-slate-700
                    bg-white dark:bg-slate-800
                    shadow-xl
                "
            >

                {/* Cabeçalho */}

                <div
                    className="
                        flex shrink-0 items-start
                        justify-between gap-2 sm:gap-3
                        border-b border-gray-200
                        dark:border-slate-700
                        p-4 sm:p-6
                    "
                >
                    <div className="flex min-w-0 items-start gap-2 sm:gap-3">
                        <div
                            className="
                                shrink-0 rounded-lg
                                bg-slate-100 dark:bg-blue-950/50
                                p-2 sm:p-3
                                text-slate-700 dark:text-blue-300
                            "
                        >
                            <SlidersHorizontal
                                size={24}
                                className="size-5 sm:size-6"
                            />
                        </div>

                        <div className="min-w-0">
                            <h2
                                id="titulo-ajuste-estoque"
                                className="
                                    text-base sm:text-lg
                                    font-semibold text-gray-900
                                    dark:text-slate-100
                                "
                            >
                                Ajustar estoque
                            </h2>

                            <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
                                Atualize o estoque após
                                a contagem física.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={salvando}
                        aria-label="Fechar formulário"
                        className="
                            inline-flex min-h-11 min-w-11
                            shrink-0 items-center justify-center
                            rounded-lg p-2
                            text-gray-500 dark:text-slate-400
                            hover:bg-gray-100
                            dark:hover:bg-slate-700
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

                {/* Formulário */}

                <form
                    onSubmit={handleSubmit}
                    className="flex min-h-0 min-w-0 flex-1 flex-col"
                >
                    <div
                        className="
                            min-h-0 min-w-0 flex-1
                            space-y-4 sm:space-y-5
                            overflow-y-auto overscroll-contain
                            p-4 sm:p-6
                        "
                    >

                        {/* Mensagens de erro */}

                        {(erro || erroCarregamento) && (
                            <div
                                role="alert"
                                className="
                                    flex items-start gap-2
                                    rounded-lg border border-red-200
                                    dark:border-red-900
                                    bg-red-50 dark:bg-red-950/50
                                    p-3 text-sm
                                    text-red-700 dark:text-red-300
                                "
                            >
                                <AlertTriangle
                                    size={18}
                                    className="shrink-0"
                                />

                                <span className="min-w-0 wrap-anywhere">
                                    {erroCarregamento || erro}
                                </span>
                            </div>
                        )}

                        {carregando ? (

                            /* Carregamento */

                            <div
                                role="status"
                                className="
                                    flex flex-col sm:flex-row
                                    items-center justify-center
                                    gap-3 py-10 text-center
                                    text-sm text-gray-500
                                    dark:text-slate-400
                                "
                            >
                                <LoaderCircle
                                    size={24}
                                    className="shrink-0 animate-spin"
                                />

                                Carregando produtos...
                            </div>

                        ) : (
                            <>

                                {/* Produto */}

                                <div className="min-w-0">
                                    <label
                                        htmlFor="ajuste-produto"
                                        className={classeLabel}
                                    >
                                        Produto *
                                    </label>

                                    <select
                                        id="ajuste-produto"
                                        value={produtoId}
                                        onChange={event => {
                                            setProdutoId(
                                                event.target.value
                                            );

                                            setQuantidadeContada('');
                                            setErro('');
                                        }}
                                        required
                                        disabled={
                                            salvando ||
                                            !!erroCarregamento ||
                                            produtos.length === 0
                                        }
                                        className={`${classeCampo} min-h-11`}
                                    >
                                        <option value="">
                                            Selecione um produto
                                        </option>

                                        {produtos.map(produto => (
                                            <option
                                                key={produto.id}
                                                value={produto.id}
                                            >
                                                {produto.nome}

                                                {produto.codigo
                                                    ? ` — ${produto.codigo}`
                                                    : ''}

                                                {` (Estoque: ${produto.quantidadeEstoque})`}
                                            </option>
                                        ))}
                                    </select>

                                    {!erroCarregamento &&
                                        produtos.length === 0 && (

                                        <p className="mt-2 text-sm text-amber-700 dark:text-amber-300">
                                            Nenhum produto ativo disponível.
                                        </p>
                                    )}
                                </div>

                                {/* Quantidade contada */}

                                <div className="min-w-0">
                                    <label
                                        htmlFor="ajuste-quantidade"
                                        className={classeLabel}
                                    >
                                        Quantidade contada *
                                    </label>

                                    <input
                                        id="ajuste-quantidade"
                                        type="number"
                                        inputMode="numeric"
                                        min={0}
                                        max={LIMITE_ESTOQUE}
                                        step={1}
                                        value={quantidadeContada}
                                        onChange={event => {
                                            setQuantidadeContada(
                                                event.target.value
                                            );

                                            setErro('');
                                        }}
                                        placeholder="Ex.: 35"
                                        required
                                        disabled={
                                            salvando ||
                                            !produtoSelecionado
                                        }
                                        className={`${classeCampo} min-h-11`}
                                    />

                                    <p className="mt-1 text-xs text-gray-500 dark:text-slate-400">
                                        Informe a quantidade encontrada
                                        fisicamente, e não a diferença.
                                    </p>
                                </div>

                                {/* Prévia do ajuste */}

                                {produtoSelecionado && (
                                    <div
                                        className="
                                            min-w-0 space-y-3
                                            rounded-lg border
                                            border-gray-200
                                            dark:border-slate-700
                                            bg-gray-50
                                            dark:bg-slate-900/50
                                            p-3 sm:p-4
                                        "
                                    >
                                        <h3 className="text-sm font-semibold text-gray-700 dark:text-slate-300">
                                            Prévia do ajuste
                                        </h3>

                                        <div
                                            className="
                                                grid min-w-0 grid-cols-2
                                                sm:grid-cols-3 gap-3
                                            "
                                        >
                                            <div className="min-w-0">
                                                <p className="text-xs text-gray-500 dark:text-slate-400">
                                                    Estoque atual
                                                </p>

                                                <p className="mt-1 text-lg sm:text-xl font-bold tabular-nums wrap-anywhere text-gray-900 dark:text-slate-100">
                                                    {estoqueAtual}
                                                </p>
                                            </div>

                                            <div className="min-w-0">
                                                <p className="text-xs text-gray-500 dark:text-slate-400">
                                                    Diferença
                                                </p>

                                                <p
                                                    className={`
                                                        mt-1 text-lg sm:text-xl
                                                        font-bold tabular-nums
                                                        wrap-anywhere
                                                        ${!quantidadeValida
                                                            ? 'text-gray-500 dark:text-slate-400'
                                                            : diferenca > 0
                                                                ? 'text-green-700 dark:text-green-400'
                                                                : diferenca < 0
                                                                    ? 'text-red-700 dark:text-red-300'
                                                                    : 'text-gray-500 dark:text-slate-400'}
                                                    `}
                                                >
                                                    {quantidadeValida
                                                        ? `${diferenca > 0 ? '+' : ''}${diferenca}`
                                                        : '—'}
                                                </p>
                                            </div>

                                            <div
                                                className="
                                                    min-w-0 col-span-2
                                                    sm:col-span-1
                                                    border-t border-gray-200
                                                    dark:border-slate-700
                                                    pt-3 sm:border-t-0 sm:pt-0
                                                "
                                            >
                                                <p className="text-xs text-gray-500 dark:text-slate-400">
                                                    Novo estoque
                                                </p>

                                                <p className="mt-1 text-lg sm:text-xl font-bold tabular-nums wrap-anywhere text-gray-900 dark:text-slate-100">
                                                    {quantidadeValida
                                                        ? quantidadeNumerica
                                                        : '—'}
                                                </p>
                                            </div>
                                        </div>

                                        {quantidadeValida && (
                                            <div
                                                className="
                                                    border-t border-gray-200
                                                    dark:border-slate-700 pt-3
                                                "
                                            >
                                                {diferenca > 0 ? (
                                                    <div
                                                        className="
                                                            flex items-start
                                                            gap-2 text-sm
                                                            text-green-700
                                                            dark:text-green-400
                                                        "
                                                    >
                                                        <ArrowDownToLine
                                                            size={18}
                                                            className="shrink-0"
                                                        />

                                                        <span className="min-w-0 wrap-anywhere">
                                                            Será registrada
                                                            uma entrada de
                                                            {' '}{diferenca}
                                                            {' '}unidade(s).
                                                        </span>
                                                    </div>

                                                ) : diferenca < 0 ? (
                                                    <div
                                                        className="
                                                            flex items-start
                                                            gap-2 text-sm
                                                            text-red-700
                                                            dark:text-red-300
                                                        "
                                                    >
                                                        <ArrowUpFromLine
                                                            size={18}
                                                            className="shrink-0"
                                                        />

                                                        <span className="min-w-0 wrap-anywhere">
                                                            Será registrada
                                                            uma saída de
                                                            {' '}{Math.abs(diferenca)}
                                                            {' '}unidade(s).
                                                        </span>
                                                    </div>

                                                ) : (
                                                    <p className="text-sm text-gray-600 dark:text-slate-300">
                                                        O estoque já corresponde
                                                        à quantidade contada.
                                                        Nenhum ajuste necessário.
                                                    </p>
                                                )}
                                            </div>
                                        )}

                                        {quantidadeValida &&
                                            quantidadeNumerica === 0 &&
                                            estoqueAtual > 0 && (

                                            <div
                                                className="
                                                    flex items-start gap-2
                                                    rounded-lg bg-amber-50
                                                    dark:bg-amber-950/50
                                                    p-3 text-sm
                                                    text-amber-800
                                                    dark:text-amber-300
                                                "
                                            >
                                                <AlertTriangle
                                                    size={18}
                                                    className="shrink-0"
                                                />

                                                <p className="min-w-0">
                                                    Este ajuste deixará o
                                                    produto sem unidades
                                                    disponíveis em estoque.
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Observação */}

                                <div className="min-w-0">
                                    <label
                                        htmlFor="ajuste-observacao"
                                        className={classeLabel}
                                    >
                                        Observação
                                    </label>

                                    <textarea
                                        id="ajuste-observacao"
                                        value={observacao}
                                        onChange={event =>
                                            setObservacao(
                                                event.target.value
                                            )
                                        }
                                        placeholder="Ex.: Divergência identificada durante a contagem"
                                        maxLength={255}
                                        rows={3}
                                        disabled={salvando}
                                        className={`${classeCampo} resize-y`}
                                    />

                                    <p className="mt-1 text-right text-xs text-gray-500 dark:text-slate-400">
                                        {observacao.length}/255 caracteres
                                    </p>
                                </div>

                                {/* Informação */}

                                <div
                                    className="
                                        flex items-start gap-2
                                        rounded-lg bg-blue-50
                                        dark:bg-blue-950/50
                                        p-3 text-sm
                                        text-blue-700 dark:text-blue-300
                                    "
                                >
                                    <Info
                                        size={18}
                                        className="shrink-0"
                                    />

                                    <p className="min-w-0">
                                        O ajuste será registrado no
                                        histórico de movimentações.
                                        Realize a contagem física sem
                                        movimentações simultâneas
                                        deste produto.
                                    </p>
                                </div>
                            </>
                        )}
                    </div>

                    {/* Rodapé */}

                    <div
                        className="
                            flex shrink-0 flex-col-reverse
                            sm:flex-row sm:justify-end
                            gap-2 sm:gap-3
                            border-t border-gray-200
                            dark:border-slate-700
                            bg-white dark:bg-slate-800
                            p-3 sm:p-5
                        "
                    >
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={salvando}
                            className={`
                                ${classeBotao}
                                border border-gray-300
                                dark:border-slate-600
                                text-gray-700 dark:text-slate-300
                                hover:bg-gray-50
                                dark:hover:bg-slate-700
                            `}
                        >
                            Cancelar
                        </button>

                        <button
                            type="submit"
                            disabled={!podeSalvar}
                            className={`
                                ${classeBotao}
                                bg-slate-800 dark:bg-blue-600
                                text-white hover:bg-slate-700
                                dark:hover:bg-blue-700
                            `}
                        >
                            {salvando ? (
                                <LoaderCircle
                                    size={18}
                                    className="shrink-0 animate-spin"
                                />
                            ) : (
                                <SlidersHorizontal
                                    size={18}
                                    className="shrink-0"
                                />
                            )}

                            {salvando
                                ? 'Ajustando...'
                                : 'Confirmar ajuste'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}