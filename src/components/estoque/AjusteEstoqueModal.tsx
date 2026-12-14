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

import {
    listarProdutos
} from '../../services/produtoService';

import {
    ajustarEstoque
} from '../../services/movimentacaoService';

import type {
    ProdutoResponse
} from '../../types/produto';

interface AjusteEstoqueModalProps {
    onClose: () => void;
    onSuccess: () => void;
}

const LIMITE_ESTOQUE = 2147483647;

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

        carregarProdutos();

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
                fixed inset-0 z-50 flex items-center
                justify-center bg-black/50 p-4
            "
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="titulo-ajuste-estoque"
                className="
                    flex max-h-[90vh] w-full max-w-xl
                    flex-col rounded-xl bg-white shadow-xl
                "
            >

                {/* Cabeçalho */}

                <div
                    className="
                        flex items-start justify-between
                        border-b border-gray-200 p-6
                    "
                >
                    <div className="flex items-center gap-3">

                        <div
                            className="
                                rounded-lg bg-slate-100
                                p-3 text-slate-700
                            "
                        >
                            <SlidersHorizontal size={24} />
                        </div>

                        <div>
                            <h2
                                id="titulo-ajuste-estoque"
                                className="
                                    text-lg font-semibold
                                    text-gray-900
                                "
                            >
                                Ajustar estoque
                            </h2>

                            <p className="mt-1 text-sm text-gray-500">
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
                            rounded-lg p-2 text-gray-500
                            hover:bg-gray-100
                            disabled:opacity-50
                        "
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Formulário */}

                <form
                    onSubmit={handleSubmit}
                    className="flex min-h-0 flex-1 flex-col"
                >
                    <div className="space-y-5 overflow-y-auto p-6">

                        {/* Mensagens de erro */}

                        {(erro || erroCarregamento) && (
                            <div
                                role="alert"
                                className="
                                    flex items-start gap-2
                                    rounded-lg border border-red-200
                                    bg-red-50 p-3 text-sm text-red-700
                                "
                            >
                                <AlertTriangle
                                    size={18}
                                    className="shrink-0"
                                />

                                {erroCarregamento || erro}
                            </div>
                        )}

                        {/* Carregamento */}

                        {carregando ? (

                            <div
                                role="status"
                                className="
                                    flex items-center justify-center
                                    gap-3 py-10 text-sm text-gray-500
                                "
                            >
                                <LoaderCircle
                                    size={24}
                                    className="animate-spin"
                                />

                                Carregando produtos...
                            </div>

                        ) : (

                            <>

                                {/* Produto */}

                                <div>
                                    <label
                                        htmlFor="ajuste-produto"
                                        className="
                                            mb-1 block text-sm
                                            font-medium text-gray-700
                                        "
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
                                        className="
                                            w-full rounded-lg border
                                            border-gray-300 px-3 py-2.5
                                            text-sm outline-none
                                            focus:border-slate-500
                                            disabled:bg-gray-100
                                        "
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

                                        <p className="mt-2 text-sm text-amber-700">
                                            Nenhum produto ativo disponível.
                                        </p>
                                    )}
                                </div>

                                {/* Quantidade contada */}

                                <div>
                                    <label
                                        htmlFor="ajuste-quantidade"
                                        className="
                                            mb-1 block text-sm
                                            font-medium text-gray-700
                                        "
                                    >
                                        Quantidade contada *
                                    </label>

                                    <input
                                        id="ajuste-quantidade"
                                        type="number"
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
                                        className="
                                            w-full rounded-lg border
                                            border-gray-300 px-3 py-2.5
                                            text-sm outline-none
                                            focus:border-slate-500
                                            disabled:bg-gray-100
                                        "
                                    />

                                    <p className="mt-1 text-xs text-gray-500">
                                        Informe a quantidade encontrada
                                        fisicamente, e não a diferença.
                                    </p>
                                </div>

                                {/* Prévia do ajuste */}

                                {produtoSelecionado && (

                                    <div
                                        className="
                                            space-y-3 rounded-lg
                                            border border-gray-200
                                            bg-gray-50 p-4
                                        "
                                    >
                                        <h3
                                            className="
                                                text-sm font-semibold
                                                text-gray-700
                                            "
                                        >
                                            Prévia do ajuste
                                        </h3>

                                        <div className="grid grid-cols-3 gap-3">

                                            <div>
                                                <p className="text-xs text-gray-500">
                                                    Estoque atual
                                                </p>

                                                <p
                                                    className="
                                                        mt-1 text-xl
                                                        font-bold text-gray-900
                                                    "
                                                >
                                                    {estoqueAtual}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-xs text-gray-500">
                                                    Diferença
                                                </p>

                                                <p
                                                    className={`
                                                        mt-1 text-xl font-bold
                                                        ${!quantidadeValida
                                                            ? 'text-gray-500'
                                                            : diferenca > 0
                                                                ? 'text-green-700'
                                                                : diferenca < 0
                                                                    ? 'text-red-700'
                                                                    : 'text-gray-500'}
                                                    `}
                                                >
                                                    {quantidadeValida
                                                        ? `${diferenca > 0 ? '+' : ''}${diferenca}`
                                                        : '—'}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-xs text-gray-500">
                                                    Novo estoque
                                                </p>

                                                <p
                                                    className="
                                                        mt-1 text-xl
                                                        font-bold text-gray-900
                                                    "
                                                >
                                                    {quantidadeValida
                                                        ? quantidadeNumerica
                                                        : '—'}
                                                </p>
                                            </div>
                                        </div>

                                        {quantidadeValida && (
                                            <div
                                                className="
                                                    border-t
                                                    border-gray-200 pt-3
                                                "
                                            >
                                                {diferenca > 0 ? (

                                                    <div
                                                        className="
                                                            flex items-center
                                                            gap-2 text-sm
                                                            text-green-700
                                                        "
                                                    >
                                                        <ArrowDownToLine
                                                            size={18}
                                                            className="shrink-0"
                                                        />

                                                        <span>
                                                            Será registrada
                                                            uma entrada de
                                                            {' '}{diferenca}
                                                            {' '}unidade(s).
                                                        </span>
                                                    </div>

                                                ) : diferenca < 0 ? (

                                                    <div
                                                        className="
                                                            flex items-center
                                                            gap-2 text-sm
                                                            text-red-700
                                                        "
                                                    >
                                                        <ArrowUpFromLine
                                                            size={18}
                                                            className="shrink-0"
                                                        />

                                                        <span>
                                                            Será registrada
                                                            uma saída de
                                                            {' '}{Math.abs(diferenca)}
                                                            {' '}unidade(s).
                                                        </span>
                                                    </div>

                                                ) : (

                                                    <p className="text-sm text-gray-600">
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
                                                    p-3 text-sm text-amber-800
                                                "
                                            >
                                                <AlertTriangle
                                                    size={18}
                                                    className="shrink-0"
                                                />

                                                <p>
                                                    Este ajuste deixará o
                                                    produto sem unidades
                                                    disponíveis em estoque.
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Observação */}

                                <div>
                                    <label
                                        htmlFor="ajuste-observacao"
                                        className="
                                            mb-1 block text-sm
                                            font-medium text-gray-700
                                        "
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
                                        className="
                                            w-full resize-y rounded-lg
                                            border border-gray-300
                                            px-3 py-2.5 text-sm
                                            outline-none
                                            focus:border-slate-500
                                            disabled:bg-gray-100
                                        "
                                    />

                                    <p
                                        className="
                                            mt-1 text-right
                                            text-xs text-gray-500
                                        "
                                    >
                                        {observacao.length}/255 caracteres
                                    </p>
                                </div>

                                {/* Informação */}

                                <div
                                    className="
                                        flex items-start gap-2
                                        rounded-lg bg-blue-50 p-3
                                        text-sm text-blue-700
                                    "
                                >
                                    <Info
                                        size={18}
                                        className="shrink-0"
                                    />

                                    <p>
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
                            flex justify-end gap-3
                            border-t border-gray-200 p-5
                        "
                    >
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={salvando}
                            className="
                                rounded-lg border border-gray-300
                                px-4 py-2.5 text-sm font-medium
                                text-gray-700 hover:bg-gray-50
                                disabled:opacity-50
                            "
                        >
                            Cancelar
                        </button>

                        <button
                            type="submit"
                            disabled={!podeSalvar}
                            className="
                                flex items-center gap-2
                                rounded-lg bg-slate-800
                                px-4 py-2.5 text-sm font-medium
                                text-white hover:bg-slate-700
                                disabled:cursor-not-allowed
                                disabled:opacity-50
                            "
                        >
                            {salvando ? (
                                <LoaderCircle
                                    size={18}
                                    className="animate-spin"
                                />
                            ) : (
                                <SlidersHorizontal size={18} />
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