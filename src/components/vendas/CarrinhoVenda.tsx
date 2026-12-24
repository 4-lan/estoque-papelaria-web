import { useState } from "react";

import {
    ShoppingCart,
    Plus,
    Minus,
    Trash2,
    AlertTriangle,
    X,
    Package,
} from "lucide-react";

import type { ItemCarrinho } from "../../types/carrinho";

import {
    formatarCentavos,
    calcularSubtotalItem,
} from "../../utils/monetarioUtils";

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
    onAlterarQuantidade,
}: QuantidadeItemProps) {

    const [rascunho, setRascunho] =
        useState<string | null>(null);

    const [erro, setErro] = useState("");

    function confirmarQuantidade() {
        if (rascunho === null) {
            return;
        }

        if (bloqueado) {
            setRascunho(null);
            setErro("");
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
            setErro("Informe uma quantidade inteira positiva.");
            return;
        }

        if (quantidade > item.estoqueDisponivel) {
            setErro(
                `Máximo disponível: ${item.estoqueDisponivel}.`
            );
            return;
        }

        onAlterarQuantidade(item.produtoId, quantidade);

        setRascunho(null);
        setErro("");
    }

    return (
        <div className="min-w-0 flex flex-col items-center">
            <input
                type="text"
                inputMode="numeric"
                value={rascunho ?? String(item.quantidade)}
                onChange={(event) => {
                    setRascunho(event.target.value);
                    setErro("");
                }}
                onBlur={confirmarQuantidade}
                onKeyDown={(event) => {
                    if (event.key === "Enter") {
                        event.preventDefault();
                        event.currentTarget.blur();
                    }

                    if (event.key === "Escape") {
                        event.preventDefault();
                        setRascunho(null);
                        setErro("");
                    }
                }}
                disabled={bloqueado}
                aria-label={`Quantidade de ${item.produtoNome}`}
                aria-invalid={Boolean(erro)}
                className={`
                    h-11 w-20 max-w-full rounded-lg border
                    bg-white dark:bg-slate-900
                    text-center text-base sm:text-sm
                    font-semibold
                    text-gray-900 dark:text-slate-100
                    outline-none transition-colors
                    focus:ring-2 focus:ring-slate-200
                    dark:focus:ring-blue-500/40
                    disabled:bg-gray-100
                    dark:disabled:bg-slate-700
                    disabled:cursor-not-allowed
                    disabled:opacity-60
                    ${
                        erro
                            ? "border-red-400 dark:border-red-500"
                            : "border-gray-300 dark:border-slate-600 dark:focus:border-blue-500"
                    }
                `}
            />

            {erro && (
                <p
                    role="alert"
                    className="
                        mt-1 max-w-32 text-center
                        text-xs wrap-anywhere
                        text-red-600 dark:text-red-300
                    "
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
    onLimparErro,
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
                    dark:border-slate-700
                    p-3 sm:p-5
                "
            >
                <div
                    className="
                        flex flex-wrap items-center
                        justify-between gap-3
                    "
                >
                    <div className="min-w-0 flex items-center gap-3">
                        <div
                            className="
                                shrink-0 rounded-lg
                                bg-slate-100 dark:bg-slate-700
                                p-3
                            "
                        >
                            <ShoppingCart
                                size={22}
                                className="
                                    text-slate-700
                                    dark:text-slate-200
                                "
                            />
                        </div>

                        <div className="min-w-0">
                            <h2
                                className="
                                    text-lg font-semibold
                                    text-gray-900
                                    dark:text-slate-100
                                "
                            >
                                Carrinho
                            </h2>

                            <p
                                className="
                                    text-sm text-gray-500
                                    dark:text-slate-400
                                "
                            >
                                {itens.length} produtos ·{" "}
                                {totalUnidades} unidades
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={() => setConfirmandoLimpeza(true)}
                        disabled={bloqueado || itens.length === 0}
                        className="
                            inline-flex min-h-11
                            items-center justify-center gap-2
                            rounded-lg border border-red-200
                            dark:border-red-900
                            px-3 py-2 text-sm font-medium
                            text-red-600 dark:text-red-400
                            transition-colors
                            hover:bg-red-50
                            dark:hover:bg-red-950/50
                            disabled:cursor-not-allowed
                            disabled:opacity-40
                            focus-visible:outline-2
                            focus-visible:outline-offset-2
                            focus-visible:outline-blue-500
                        "
                    >
                        <Trash2 size={16} className="shrink-0" />

                        Limpar
                    </button>
                </div>
            </div>

            {/* Confirmação de limpeza */}

            {confirmandoLimpeza && itens.length > 0 && (
                <div
                    className="
                        mx-3 sm:mx-4 mt-4
                        min-w-0 rounded-lg
                        border border-amber-200
                        dark:border-amber-900
                        bg-amber-50 dark:bg-amber-950/50
                        p-3 sm:p-4
                    "
                >
                    <div className="flex items-start gap-2">
                        <AlertTriangle
                            size={20}
                            className="
                                shrink-0 text-amber-600
                                dark:text-amber-400
                            "
                        />

                        <div className="min-w-0">
                            <p
                                className="
                                    text-sm font-semibold
                                    text-amber-800
                                    dark:text-amber-200
                                "
                            >
                                Limpar o carrinho?
                            </p>

                            <p
                                className="
                                    mt-1 text-xs
                                    text-amber-700
                                    dark:text-amber-300
                                "
                            >
                                Todos os produtos selecionados
                                serão removidos da venda.
                            </p>
                        </div>
                    </div>

                    <div
                        className="
                            mt-3 flex flex-col-reverse
                            justify-end gap-2 sm:flex-row
                        "
                    >
                        <button
                            type="button"
                            onClick={() => setConfirmandoLimpeza(false)}
                            className="
                                w-full sm:w-auto min-h-11
                                rounded-lg border
                                border-amber-300
                                dark:border-amber-800
                                px-3 py-2 text-xs font-medium
                                text-amber-800
                                dark:text-amber-200
                                hover:bg-amber-100
                                dark:hover:bg-amber-900/50
                                transition-colors
                                focus-visible:outline-2
                                focus-visible:outline-offset-2
                                focus-visible:outline-blue-500
                            "
                        >
                            Voltar
                        </button>

                        <button
                            type="button"
                            onClick={confirmarLimpeza}
                            disabled={bloqueado}
                            className="
                                w-full sm:w-auto min-h-11
                                rounded-lg bg-red-600
                                dark:bg-red-700
                                px-3 py-2 text-xs
                                font-medium text-white
                                hover:bg-red-700
                                dark:hover:bg-red-800
                                disabled:cursor-not-allowed
                                disabled:opacity-50
                                transition-colors
                                focus-visible:outline-2
                                focus-visible:outline-offset-2
                                focus-visible:outline-blue-500
                            "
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
                    className="
                        mx-3 sm:mx-4 mt-4
                        flex min-w-0 items-start gap-2
                        rounded-lg border border-red-200
                        dark:border-red-900
                        bg-red-50 dark:bg-red-950/50
                        p-3
                    "
                >
                    <AlertTriangle
                        size={18}
                        className="
                            shrink-0 text-red-600
                            dark:text-red-400
                        "
                    />

                    <p
                        className="
                            min-w-0 flex-1 wrap-anywhere
                            text-sm text-red-700
                            dark:text-red-300
                        "
                    >
                        {erro}
                    </p>

                    <button
                        type="button"
                        onClick={onLimparErro}
                        aria-label="Fechar mensagem de erro"
                        className="
                            shrink-0 rounded text-red-500
                            dark:text-red-400
                            hover:text-red-700
                            dark:hover:text-red-200
                            transition-colors
                            focus-visible:outline-2
                            focus-visible:outline-offset-2
                            focus-visible:outline-blue-500
                        "
                    >
                        <X size={17} />
                    </button>
                </div>
            )}

            {/* Carrinho vazio */}

            {itens.length === 0 ? (
                <div
                    className="
                        flex min-h-48 sm:min-h-64
                        flex-col items-center justify-center
                        gap-3 p-4 sm:p-6 text-center
                    "
                >
                    <div
                        className="
                            rounded-full bg-gray-100
                            dark:bg-slate-700 p-5
                        "
                    >
                        <ShoppingCart
                            size={36}
                            className="
                                text-gray-400
                                dark:text-slate-400
                            "
                        />
                    </div>

                    <h3
                        className="
                            font-semibold text-gray-700
                            dark:text-slate-200
                        "
                    >
                        Carrinho vazio
                    </h3>

                    <p
                        className="
                            max-w-xs text-sm text-gray-500
                            dark:text-slate-400
                        "
                    >
                        Selecione os produtos para iniciar
                        uma nova venda.
                    </p>
                </div>
            ) : (

                /* Listagem dos itens */

                <div
                    className="
                        min-w-0 w-full
                        max-h-[420px] sm:max-h-[540px]
                        space-y-3 overflow-y-auto
                        p-3 sm:p-4
                    "
                >
                    {itens.map((item) => {
                        const subtotalItem = calcularSubtotalItem(
                            item.precoUnitarioCentavos,
                            item.quantidade,
                        );

                        const limiteAtingido =
                            item.quantidade >= item.estoqueDisponivel;

                        return (
                            <article
                                key={item.produtoId}
                                className="
                                    min-w-0 rounded-lg border
                                    border-gray-200
                                    dark:border-slate-700
                                    p-3 sm:p-4
                                "
                            >

                                {/* Informações do produto */}

                                <div
                                    className="
                                        flex min-w-0 items-start
                                        justify-between gap-3
                                    "
                                >
                                    <div className="min-w-0">
                                        <h3
                                            className="
                                                wrap-anywhere
                                                font-semibold
                                                text-gray-900
                                                dark:text-slate-100
                                            "
                                        >
                                            {item.produtoNome}
                                        </h3>

                                        <p
                                            className="
                                                mt-1 text-xs
                                                wrap-anywhere
                                                text-gray-500
                                                dark:text-slate-400
                                            "
                                        >
                                            Código:{" "}
                                            {item.codigo || "Não informado"}
                                        </p>

                                        <p
                                            className="
                                                mt-1 text-sm
                                                wrap-anywhere
                                                text-gray-600
                                                dark:text-slate-300
                                            "
                                        >
                                            {formatarCentavos(
                                                item.precoUnitarioCentavos
                                            )}

                                            {" / unidade"}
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
                                        className="
                                            shrink-0 min-h-11 min-w-11
                                            flex items-center
                                            justify-center
                                            rounded-lg p-2
                                            text-red-500
                                            dark:text-red-400
                                            transition-colors
                                            hover:bg-red-50
                                            dark:hover:bg-red-950/50
                                            disabled:cursor-not-allowed
                                            disabled:opacity-40
                                            focus-visible:outline-2
                                            focus-visible:outline-offset-2
                                            focus-visible:outline-blue-500
                                        "
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>

                                {/* Controle de quantidade */}

                                <div
                                    className="
                                        mt-4 flex min-w-0
                                        flex-col gap-3
                                        sm:flex-row sm:flex-wrap
                                        sm:items-start
                                        sm:justify-between
                                    "
                                >
                                    <div
                                        className="
                                            flex min-w-0 flex-wrap
                                            items-start gap-2
                                        "
                                    >
                                        <button
                                            type="button"
                                            onClick={() =>
                                                onDiminuir(item.produtoId)
                                            }
                                            disabled={bloqueado}
                                            aria-label={`Diminuir quantidade de ${item.produtoNome}`}
                                            className="
                                                flex h-11 w-11 shrink-0
                                                items-center justify-center
                                                rounded-lg border
                                                border-gray-300
                                                dark:border-slate-600
                                                text-gray-700
                                                dark:text-slate-200
                                                hover:bg-gray-100
                                                dark:hover:bg-slate-700
                                                disabled:cursor-not-allowed
                                                disabled:opacity-40
                                                transition-colors
                                                focus-visible:outline-2
                                                focus-visible:outline-offset-2
                                                focus-visible:outline-blue-500
                                            "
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
                                                onAumentar(item.produtoId)
                                            }
                                            disabled={
                                                bloqueado || limiteAtingido
                                            }
                                            aria-label={`Aumentar quantidade de ${item.produtoNome}`}
                                            className="
                                                flex h-11 w-11 shrink-0
                                                items-center justify-center
                                                rounded-lg border
                                                border-gray-300
                                                dark:border-slate-600
                                                text-gray-700
                                                dark:text-slate-200
                                                hover:bg-gray-100
                                                dark:hover:bg-slate-700
                                                disabled:cursor-not-allowed
                                                disabled:opacity-40
                                                transition-colors
                                                focus-visible:outline-2
                                                focus-visible:outline-offset-2
                                                focus-visible:outline-blue-500
                                            "
                                        >
                                            <Plus size={16} />
                                        </button>
                                    </div>

                                    {/* Subtotal do item */}

                                    <div
                                        className="
                                            min-w-0 w-full
                                            text-right sm:w-auto
                                        "
                                    >
                                        <p
                                            className="
                                                text-xs text-gray-500
                                                dark:text-slate-400
                                            "
                                        >
                                            Subtotal
                                        </p>

                                        <p
                                            className="
                                                font-semibold
                                                wrap-anywhere tabular-nums
                                                text-gray-900
                                                dark:text-slate-100
                                            "
                                        >
                                            {formatarCentavos(subtotalItem)}
                                        </p>
                                    </div>
                                </div>

                                {/* Estoque disponível */}

                                <div
                                    className="
                                        mt-3 flex min-w-0
                                        items-center gap-1.5
                                    "
                                >
                                    <Package
                                        size={14}
                                        className="
                                            shrink-0 text-gray-400
                                            dark:text-slate-400
                                        "
                                    />

                                    <p
                                        className="
                                            min-w-0 wrap-anywhere
                                            text-xs text-gray-500
                                            dark:text-slate-400
                                        "
                                    >
                                        Estoque disponível:{" "}
                                        {item.estoqueDisponivel}
                                    </p>
                                </div>

                                {limiteAtingido && (
                                    <p
                                        className="
                                            mt-2 flex items-center gap-1
                                            text-xs font-medium
                                            text-amber-700
                                            dark:text-amber-300
                                        "
                                    >
                                        <AlertTriangle
                                            size={13}
                                            className="shrink-0"
                                        />

                                        Limite de estoque atingido.
                                    </p>
                                )}
                            </article>
                        );
                    })}
                </div>
            )}

            {/* Resumo do carrinho */}

            <div
                className="
                    mt-auto min-w-0 rounded-b-xl
                    border-t border-gray-200
                    dark:border-slate-700
                    bg-gray-50 dark:bg-slate-900/50
                    p-3 sm:p-5
                "
            >
                <div
                    className="
                        flex flex-wrap items-center
                        justify-between gap-2
                    "
                >
                    <span
                        className="
                            text-sm text-gray-600
                            dark:text-slate-300
                        "
                    >
                        Produtos distintos
                    </span>

                    <span
                        className="
                            text-sm font-medium text-gray-900
                            dark:text-slate-100
                        "
                    >
                        {itens.length}
                    </span>
                </div>

                <div
                    className="
                        mt-2 flex flex-wrap items-center
                        justify-between gap-2
                    "
                >
                    <span
                        className="
                            text-sm text-gray-600
                            dark:text-slate-300
                        "
                    >
                        Total de unidades
                    </span>

                    <span
                        className="
                            text-sm font-medium text-gray-900
                            dark:text-slate-100
                        "
                    >
                        {totalUnidades}
                    </span>
                </div>

                <div
                    className="
                        my-4 border-t border-gray-200
                        dark:border-slate-700
                    "
                />

                <div
                    className="
                        flex flex-wrap items-center
                        justify-between gap-3
                    "
                >
                    <span
                        className="
                            font-medium text-gray-700
                            dark:text-slate-200
                        "
                    >
                        Subtotal
                    </span>

                    <span
                        className="
                            min-w-0 wrap-anywhere
                            text-right tabular-nums
                            text-xl sm:text-2xl
                            font-bold text-green-700
                            dark:text-green-400
                        "
                    >
                        {formatarCentavos(subtotalCentavos)}
                    </span>
                </div>
            </div>
        </section>
    );
}