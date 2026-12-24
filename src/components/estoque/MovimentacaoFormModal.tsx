import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';

import {
    X,
    ArrowDownToLine,
    ArrowUpFromLine,
    LoaderCircle,
    AlertTriangle,
    Info
} from 'lucide-react';

import axios from 'axios';

import { listarProdutos } from '../../services/produtoService';
import { registrarMovimentacao } from '../../services/movimentacaoService';

import type { ProdutoResponse } from '../../types/produto';
import type { TipoMovimentacao } from '../../types/movimentacao';

interface MovimentacaoFormModalProps {
    tipo: TipoMovimentacao;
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

export default function MovimentacaoFormModal({
    tipo,
    onClose,
    onSuccess
}: MovimentacaoFormModalProps) {

    const [produtos, setProdutos] =
        useState<ProdutoResponse[]>([]);

    const [produtoId, setProdutoId] = useState('');
    const [quantidade, setQuantidade] = useState('');
    const [observacao, setObservacao] = useState('');

    const [carregando, setCarregando] = useState(true);
    const [salvando, setSalvando] = useState(false);

    const [erroCarregamento, setErroCarregamento] =
        useState('');

    const [erro, setErro] = useState('');

    const isEntrada = tipo === 'ENTRADA';

    const nomeOperacao = isEntrada ? 'entrada' : 'saída';

    const IconeMovimentacao = isEntrada
        ? ArrowDownToLine
        : ArrowUpFromLine;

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

    // Prévia da movimentação

    const quantidadeNumerica = Number(quantidade);

    const quantidadeValida =
        quantidade.trim() !== '' &&
        Number.isInteger(quantidadeNumerica) &&
        quantidadeNumerica > 0 &&
        quantidadeNumerica <= LIMITE_ESTOQUE;

    const estoqueAtual =
        produtoSelecionado?.quantidadeEstoque ?? 0;

    const estoquePrevisto = isEntrada
        ? estoqueAtual + quantidadeNumerica
        : estoqueAtual - quantidadeNumerica;

    const estoqueInsuficiente =
        !isEntrada &&
        quantidadeValida &&
        !!produtoSelecionado &&
        estoquePrevisto < 0;

    const estoqueExcedido =
        isEntrada &&
        quantidadeValida &&
        !!produtoSelecionado &&
        estoquePrevisto > LIMITE_ESTOQUE;

    const podeSalvar =
        !carregando &&
        !salvando &&
        !erroCarregamento &&
        !!produtoSelecionado &&
        quantidadeValida &&
        !estoqueInsuficiente &&
        !estoqueExcedido;

    // Registrar movimentação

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
                'Informe uma quantidade inteira e positiva dentro do limite permitido.'
            );

            return;
        }

        if (estoqueInsuficiente) {
            setErro(
                `Estoque insuficiente. Quantidade disponível: ${estoqueAtual}.`
            );

            return;
        }

        if (estoqueExcedido) {
            setErro(
                'A entrada excede o limite de estoque permitido.'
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
            await registrarMovimentacao({
                produtoId: produtoSelecionado.id,
                tipoMovimentacao: tipo,
                quantidade: quantidadeNumerica,
                observacao: observacaoNormalizada || null
            });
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
                        'Não foi possível confirmar a movimentação. Verifique o estoque e o histórico antes de tentar novamente.'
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
                        'Você não possui permissão para realizar esta movimentação.'
                    );
                } else if (status === 404) {
                    setErro(
                        mensagemBackend ||
                        'O produto não foi encontrado.'
                    );
                } else if (status === 409) {
                    setErro(
                        mensagemBackend ||
                        'Não foi possível realizar a movimentação devido a um conflito.'
                    );
                } else {
                    setErro(
                        'Não foi possível registrar a movimentação. Verifique o histórico antes de tentar novamente.'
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
                aria-labelledby="titulo-movimentacao"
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
                            className={`
                                shrink-0 rounded-lg p-2 sm:p-3
                                ${isEntrada
                                    ? 'bg-green-100 dark:bg-green-950/50 text-green-700 dark:text-green-400'
                                    : 'bg-red-100 dark:bg-red-950/50 text-red-700 dark:text-red-300'}
                            `}
                        >
                            <IconeMovimentacao
                                size={24}
                                className="size-5 sm:size-6"
                            />
                        </div>

                        <div className="min-w-0">
                            <h2
                                id="titulo-movimentacao"
                                className="
                                    text-base sm:text-lg
                                    font-semibold text-gray-900
                                    dark:text-slate-100
                                "
                            >
                                Registrar {nomeOperacao}
                            </h2>

                            <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
                                Registre uma movimentação de estoque.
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
                            rounded-lg p-2 text-gray-500
                            dark:text-slate-400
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
                                        htmlFor="movimentacao-produto"
                                        className={classeLabel}
                                    >
                                        Produto *
                                    </label>

                                    <select
                                        id="movimentacao-produto"
                                        value={produtoId}
                                        onChange={event => {
                                            setProdutoId(
                                                event.target.value
                                            );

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

                                {/* Quantidade */}

                                <div className="min-w-0">
                                    <label
                                        htmlFor="movimentacao-quantidade"
                                        className={classeLabel}
                                    >
                                        Quantidade *
                                    </label>

                                    <input
                                        id="movimentacao-quantidade"
                                        type="number"
                                        inputMode="numeric"
                                        min={1}
                                        max={LIMITE_ESTOQUE}
                                        step={1}
                                        value={quantidade}
                                        onChange={event => {
                                            setQuantidade(
                                                event.target.value
                                            );

                                            setErro('');
                                        }}
                                        placeholder="Ex.: 10"
                                        required
                                        disabled={salvando}
                                        className={`${classeCampo} min-h-11`}
                                    />
                                </div>

                                {/* Prévia do estoque */}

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
                                            Prévia da movimentação
                                        </h3>

                                        <div
                                            className="
                                                grid min-w-0 grid-cols-2
                                                sm:grid-cols-3
                                                gap-3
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
                                                    Movimentação
                                                </p>

                                                <p
                                                    className={`
                                                        mt-1 text-lg sm:text-xl
                                                        font-bold tabular-nums
                                                        wrap-anywhere
                                                        ${isEntrada
                                                            ? 'text-green-700 dark:text-green-400'
                                                            : 'text-red-700 dark:text-red-300'}
                                                    `}
                                                >
                                                    {quantidadeValida
                                                        ? `${isEntrada ? '+' : '-'}${quantidadeNumerica}`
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
                                                    Estoque previsto
                                                </p>

                                                <p className="mt-1 text-lg sm:text-xl font-bold tabular-nums wrap-anywhere text-gray-900 dark:text-slate-100">
                                                    {quantidadeValida &&
                                                        !estoqueInsuficiente &&
                                                        !estoqueExcedido
                                                        ? estoquePrevisto
                                                        : '—'}
                                                </p>
                                            </div>
                                        </div>

                                        {estoqueInsuficiente && (
                                            <p
                                                role="alert"
                                                className="text-sm wrap-anywhere text-red-700 dark:text-red-300"
                                            >
                                                Estoque insuficiente.
                                                Quantidade disponível:
                                                {' '}{estoqueAtual}.
                                            </p>
                                        )}

                                        {estoqueExcedido && (
                                            <p
                                                role="alert"
                                                className="text-sm text-red-700 dark:text-red-300"
                                            >
                                                A entrada excede o limite
                                                de estoque permitido.
                                            </p>
                                        )}
                                    </div>
                                )}

                                {/* Observação */}

                                <div className="min-w-0">
                                    <label
                                        htmlFor="movimentacao-observacao"
                                        className={classeLabel}
                                    >
                                        Observação
                                    </label>

                                    <textarea
                                        id="movimentacao-observacao"
                                        value={observacao}
                                        onChange={event =>
                                            setObservacao(
                                                event.target.value
                                            )
                                        }
                                        placeholder={
                                            isEntrada
                                                ? 'Ex.: Compra de fornecedor'
                                                : 'Ex.: Produto danificado'
                                        }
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
                                        O estoque previsto é uma estimativa.
                                        O saldo definitivo será calculado
                                        pelo servidor no momento da
                                        confirmação.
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
                                text-white
                                ${isEntrada
                                    ? 'bg-green-700 hover:bg-green-800'
                                    : 'bg-red-600 hover:bg-red-700'}
                            `}
                        >
                            {salvando ? (
                                <LoaderCircle
                                    size={18}
                                    className="shrink-0 animate-spin"
                                />
                            ) : (
                                <IconeMovimentacao
                                    size={18}
                                    className="shrink-0"
                                />
                            )}

                            {salvando
                                ? 'Registrando...'
                                : `Confirmar ${nomeOperacao}`}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}