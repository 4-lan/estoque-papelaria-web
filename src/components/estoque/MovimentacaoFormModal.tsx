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

import {
    listarProdutos
} from '../../services/produtoService';

import {
    registrarMovimentacao
} from '../../services/movimentacaoService';

import type {
    ProdutoResponse
} from '../../types/produto';

import type {
    TipoMovimentacao
} from '../../types/movimentacao';

interface MovimentacaoFormModalProps {
    tipo: TipoMovimentacao;
    onClose: () => void;
    onSuccess: () => void;
}

const LIMITE_ESTOQUE = 2147483647;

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

        carregarProdutos();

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
                fixed inset-0 z-50 flex items-center
                justify-center bg-black/50 p-4
            "
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="titulo-movimentacao"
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
                            className={`
                                rounded-lg p-3
                                ${isEntrada
                                    ? 'bg-green-100 text-green-700'
                                    : 'bg-red-100 text-red-700'}
                            `}
                        >
                            <IconeMovimentacao size={24} />
                        </div>

                        <div>
                            <h2
                                id="titulo-movimentacao"
                                className="
                                    text-lg font-semibold
                                    text-gray-900
                                "
                            >
                                Registrar {nomeOperacao}
                            </h2>

                            <p className="mt-1 text-sm text-gray-500">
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
                                    bg-red-50 p-3
                                    text-sm text-red-700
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
                                        htmlFor="movimentacao-produto"
                                        className="
                                            mb-1 block text-sm
                                            font-medium text-gray-700
                                        "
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

                                {/* Quantidade */}

                                <div>
                                    <label
                                        htmlFor="movimentacao-quantidade"
                                        className="
                                            mb-1 block text-sm
                                            font-medium text-gray-700
                                        "
                                    >
                                        Quantidade *
                                    </label>

                                    <input
                                        id="movimentacao-quantidade"
                                        type="number"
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
                                        className="
                                            w-full rounded-lg border
                                            border-gray-300 px-3 py-2.5
                                            text-sm outline-none
                                            focus:border-slate-500
                                            disabled:bg-gray-100
                                        "
                                    />
                                </div>

                                {/* Prévia do estoque */}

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
                                            Prévia da movimentação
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
                                                    Movimentação
                                                </p>

                                                <p
                                                    className={`
                                                        mt-1 text-xl font-bold
                                                        ${isEntrada
                                                            ? 'text-green-700'
                                                            : 'text-red-700'}
                                                    `}
                                                >
                                                    {quantidadeValida
                                                        ? `${isEntrada ? '+' : '-'}${quantidadeNumerica}`
                                                        : '—'}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-xs text-gray-500">
                                                    Estoque previsto
                                                </p>

                                                <p
                                                    className="
                                                        mt-1 text-xl
                                                        font-bold text-gray-900
                                                    "
                                                >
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
                                                className="text-sm text-red-700"
                                            >
                                                Estoque insuficiente.
                                                Quantidade disponível:
                                                {' '}{estoqueAtual}.
                                            </p>
                                        )}

                                        {estoqueExcedido && (
                                            <p
                                                role="alert"
                                                className="text-sm text-red-700"
                                            >
                                                A entrada excede o limite
                                                de estoque permitido.
                                            </p>
                                        )}
                                    </div>
                                )}

                                {/* Observação */}

                                <div>
                                    <label
                                        htmlFor="movimentacao-observacao"
                                        className="
                                            mb-1 block text-sm
                                            font-medium text-gray-700
                                        "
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
                            className={`
                                flex items-center gap-2
                                rounded-lg px-4 py-2.5
                                text-sm font-medium text-white
                                disabled:cursor-not-allowed
                                disabled:opacity-50
                                ${isEntrada
                                    ? 'bg-green-700 hover:bg-green-800'
                                    : 'bg-red-600 hover:bg-red-700'}
                            `}
                        >
                            {salvando ? (
                                <LoaderCircle
                                    size={18}
                                    className="animate-spin"
                                />
                            ) : (
                                <IconeMovimentacao size={18} />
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