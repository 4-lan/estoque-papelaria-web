import { useState } from 'react';

import {
    ShoppingCart,
    Plus,
    Minus,
    Trash2,
    AlertTriangle,
    X,
    Package
} from 'lucide-react';

import type { ItemCarrinho } from '../../types/carrinho';

import {
    formatarCentavos,
    calcularSubtotalItem
} from '../../utils/monetarioUtils';

interface CarrinhoVendaProps {
    itens: ItemCarrinho[];
    subtotalCentavos: number;
    totalUnidades: number;
    erro: string;
    bloqueado?: boolean;
    onAumentar: (produtoId: number) => void;
    onDiminuir: (produtoId: number) => void;
    onAlterarQuantidade: (
        produtoId: number,
        quantidade: number
    ) => void;
    onRemover: (produtoId: number) => void;
    onLimpar: () => void;
    onLimparErro: () => void;
}

interface QuantidadeItemProps {
    item: ItemCarrinho;
    bloqueado: boolean;
    onAlterarQuantidade: (
        produtoId: number,
        quantidade: number
    ) => void;
}

function QuantidadeItem({
    item,
    bloqueado,
    onAlterarQuantidade
}: QuantidadeItemProps) {

    const [rascunho, setRascunho] =
        useState<string | null>(null);

    const [erro, setErro] = useState('');

    function confirmarQuantidade() {

        if (rascunho === null) {
            return;
        }

        if (bloqueado) {
            setRascunho(null);
            setErro('');
            return;
        }

        const texto = rascunho.trim();
        const quantidade = Number(texto);

        if (
            !/^\d+$/.test(texto) ||
            !Number.isInteger(quantidade) ||
            quantidade < 1 ||
            quantidade > 2147483647
        ) {
            setErro('Informe uma quantidade inteira positiva.');
            return;
        }

        if (quantidade > item.estoqueDisponivel) {
            setErro(
                `Máximo disponível: ${item.estoqueDisponivel}.`
            );
            return;
        }

        onAlterarQuantidade(
            item.produtoId,
            quantidade
        );

        setRascunho(null);
        setErro('');
    }

    return (
        <div className="flex flex-col items-center">

            <input
                type="text"
                inputMode="numeric"
                value={rascunho ?? String(item.quantidade)}
                onChange={event => {
                    setRascunho(event.target.value);
                    setErro('');
                }}
                onBlur={confirmarQuantidade}
                onKeyDown={event => {
                    if (event.key === 'Enter') {
                        event.preventDefault();
                        event.currentTarget.blur();
                    }

                    if (event.key === 'Escape') {
                        event.preventDefault();
                        setRascunho(null);
                        setErro('');
                    }
                }}
                disabled={bloqueado}
                aria-label={`Quantidade de ${item.produtoNome}`}
                aria-invalid={Boolean(erro)}
                className={`h-9 w-16 rounded-lg border text-center text-sm font-semibold outline-none focus:ring-2 focus:ring-slate-200 disabled:bg-gray-100 ${
                    erro
                        ? 'border-red-400'
                        : 'border-gray-300'
                }`}
            />

            {erro && (
                <p
                    role="alert"
                    className="mt-1 max-w-32 text-center text-xs text-red-600"
                >
                    {erro}
                </p>
            )}

        </div>
    );
}

export default function CarrinhoVenda({
    itens,
    subtotalCentavos,
    totalUnidades,
    erro,
    bloqueado = false,
    onAumentar,
    onDiminuir,
    onAlterarQuantidade,
    onRemover,
    onLimpar,
    onLimparErro
}: CarrinhoVendaProps) {

    const [confirmandoLimpeza, setConfirmandoLimpeza] =
        useState(false);

    function confirmarLimpeza() {
        if (bloqueado) {
            return;
        }

        onLimpar();
        setConfirmandoLimpeza(false);
    }

    return (
        <section className="flex flex-col rounded-xl border border-gray-200 bg-white shadow-sm">

            {/* Cabeçalho */}

            <div className="border-b border-gray-200 p-5">

                <div className="flex items-center justify-between gap-3">

                    <div className="flex items-center gap-3">

                        <div className="rounded-lg bg-slate-100 p-3">
                            <ShoppingCart
                                size={22}
                                className="text-slate-700"
                            />
                        </div>

                        <div>
                            <h2 className="text-lg font-semibold text-gray-900">
                                Carrinho
                            </h2>

                            <p className="text-sm text-gray-500">
                                {itens.length} produtos · {totalUnidades} unidades
                            </p>
                        </div>

                    </div>

                    <button
                        type="button"
                        onClick={() =>
                            setConfirmandoLimpeza(true)
                        }
                        disabled={
                            bloqueado ||
                            itens.length === 0
                        }
                        className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <Trash2 size={16} />
                        Limpar
                    </button>

                </div>

            </div>

            {/* Confirmação de limpeza */}

            {confirmandoLimpeza && itens.length > 0 && (

                <div className="mx-4 mt-4 rounded-lg border border-amber-200 bg-amber-50 p-4">

                    <div className="flex items-start gap-2">

                        <AlertTriangle
                            size={20}
                            className="shrink-0 text-amber-600"
                        />

                        <div>
                            <p className="text-sm font-semibold text-amber-800">
                                Limpar o carrinho?
                            </p>

                            <p className="mt-1 text-xs text-amber-700">
                                Todos os produtos selecionados
                                serão removidos da venda.
                            </p>
                        </div>

                    </div>

                    <div className="mt-3 flex justify-end gap-2">

                        <button
                            type="button"
                            onClick={() =>
                                setConfirmandoLimpeza(false)
                            }
                            className="rounded-lg border border-amber-300 px-3 py-2 text-xs font-medium text-amber-800 hover:bg-amber-100"
                        >
                            Voltar
                        </button>

                        <button
                            type="button"
                            onClick={confirmarLimpeza}
                            disabled={bloqueado}
                            className="rounded-lg bg-red-600 px-3 py-2 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-50"
                        >
                            Confirmar limpeza
                        </button>

                    </div>

                </div>

            )}

            {/* Erros do hook */}

            {erro && (

                <div
                    role="alert"
                    className="mx-4 mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3"
                >

                    <AlertTriangle
                        size={18}
                        className="shrink-0 text-red-600"
                    />

                    <p className="flex-1 text-sm text-red-700">
                        {erro}
                    </p>

                    <button
                        type="button"
                        onClick={onLimparErro}
                        aria-label="Fechar mensagem de erro"
                        className="text-red-500 hover:text-red-700"
                    >
                        <X size={17} />
                    </button>

                </div>

            )}

            {/* Carrinho vazio */}

            {itens.length === 0 ? (

                <div className="flex min-h-64 flex-col items-center justify-center gap-3 p-6 text-center">

                    <div className="rounded-full bg-gray-100 p-5">
                        <ShoppingCart
                            size={36}
                            className="text-gray-400"
                        />
                    </div>

                    <h3 className="font-semibold text-gray-700">
                        Carrinho vazio
                    </h3>

                    <p className="max-w-xs text-sm text-gray-500">
                        Selecione os produtos ao lado
                        para iniciar uma nova venda.
                    </p>

                </div>

            ) : (

                /* Listagem dos itens */

                <div className="max-h-[540px] space-y-3 overflow-y-auto p-4">

                    {itens.map(item => {

                        const subtotalItem =
                            calcularSubtotalItem(
                                item.precoUnitarioCentavos,
                                item.quantidade
                            );

                        const limiteAtingido =
                            item.quantidade >=
                            item.estoqueDisponivel;

                        return (

                            <article
                                key={item.produtoId}
                                className="rounded-lg border border-gray-200 p-4"
                            >

                                {/* Informações do produto */}

                                <div className="flex items-start justify-between gap-3">

                                    <div className="min-w-0">

                                        <h3 className="break-words font-semibold text-gray-900">
                                            {item.produtoNome}
                                        </h3>

                                        <p className="mt-1 text-xs text-gray-500">
                                            Código: {item.codigo || 'Não informado'}
                                        </p>

                                        <p className="mt-1 text-sm text-gray-600">

                                            {formatarCentavos(
                                                item.precoUnitarioCentavos
                                            )}

                                            {' / unidade'}

                                        </p>

                                    </div>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            onRemover(item.produtoId)
                                        }
                                        disabled={bloqueado}
                                        aria-label={`Remover ${item.produtoNome}`}
                                        title="Remover produto"
                                        className="rounded-lg p-2 text-red-500 transition hover:bg-red-50 disabled:opacity-40"
                                    >
                                        <Trash2 size={18} />
                                    </button>

                                </div>

                                {/* Controle de quantidade */}

                                <div className="mt-4 flex flex-wrap items-start justify-between gap-3">

                                    <div className="flex items-start gap-2">

                                        <button
                                            type="button"
                                            onClick={() =>
                                                onDiminuir(
                                                    item.produtoId
                                                )
                                            }
                                            disabled={bloqueado}
                                            aria-label={`Diminuir quantidade de ${item.produtoNome}`}
                                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 disabled:opacity-40"
                                        >
                                            <Minus size={16} />
                                        </button>

                                        <QuantidadeItem
                                            key={`${item.produtoId}-${item.quantidade}-${item.estoqueDisponivel}`}
                                            item={item}
                                            bloqueado={bloqueado}
                                            onAlterarQuantidade={
                                                onAlterarQuantidade
                                            }
                                        />

                                        <button
                                            type="button"
                                            onClick={() =>
                                                onAumentar(
                                                    item.produtoId
                                                )
                                            }
                                            disabled={
                                                bloqueado ||
                                                limiteAtingido
                                            }
                                            aria-label={`Aumentar quantidade de ${item.produtoNome}`}
                                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                                        >
                                            <Plus size={16} />
                                        </button>

                                    </div>

                                    {/* Subtotal do item */}

                                    <div className="text-right">

                                        <p className="text-xs text-gray-500">
                                            Subtotal
                                        </p>

                                        <p className="font-semibold text-gray-900">

                                            {formatarCentavos(
                                                subtotalItem
                                            )}

                                        </p>

                                    </div>

                                </div>

                                {/* Estoque disponível */}

                                <div className="mt-3 flex items-center gap-1.5">

                                    <Package
                                        size={14}
                                        className="text-gray-400"
                                    />

                                    <p className="text-xs text-gray-500">
                                        Estoque disponível: {item.estoqueDisponivel}
                                    </p>

                                </div>

                                {limiteAtingido && (

                                    <p className="mt-2 flex items-center gap-1 text-xs font-medium text-amber-700">

                                        <AlertTriangle size={13} />

                                        Limite de estoque atingido.

                                    </p>

                                )}

                            </article>

                        );
                    })}

                </div>

            )}

            {/* Resumo do carrinho */}

            <div className="mt-auto border-t border-gray-200 bg-gray-50 p-5">

                <div className="flex items-center justify-between">

                    <span className="text-sm text-gray-600">
                        Produtos distintos
                    </span>

                    <span className="text-sm font-medium text-gray-900">
                        {itens.length}
                    </span>

                </div>

                <div className="mt-2 flex items-center justify-between">

                    <span className="text-sm text-gray-600">
                        Total de unidades
                    </span>

                    <span className="text-sm font-medium text-gray-900">
                        {totalUnidades}
                    </span>

                </div>

                <div className="my-4 border-t border-gray-200" />

                <div className="flex items-center justify-between gap-3">

                    <span className="font-medium text-gray-700">
                        Subtotal
                    </span>

                    <span className="text-2xl font-bold text-green-700">

                        {formatarCentavos(subtotalCentavos)}

                    </span>

                </div>

            </div>

        </section>
    );
}