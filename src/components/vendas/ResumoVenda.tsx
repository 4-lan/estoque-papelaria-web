import {
    Calculator,
    CreditCard,
    Lock,
    AlertTriangle,
    X
} from 'lucide-react';

import {
    formatarCentavos
} from '../../utils/monetarioUtils';

interface ResumoVendaProps {
    subtotalCentavos: number;
    descontoTexto: string;
    descontoCentavos: number;
    totalCentavos: number | null;
    percentualDesconto: number;
    totalProdutos: number;
    totalUnidades: number;
    podeConcederDesconto: boolean;
    podeProsseguir: boolean;
    erro: string;
    bloqueado?: boolean;
    onAlterarDesconto: (valor: string) => void;
    onLimparDesconto: () => void;
    onProsseguir: () => void;
}

export default function ResumoVenda({
    subtotalCentavos,
    descontoTexto,
    descontoCentavos,
    totalCentavos,
    percentualDesconto,
    totalProdutos,
    totalUnidades,
    podeConcederDesconto,
    podeProsseguir,
    erro,
    bloqueado = false,
    onAlterarDesconto,
    onLimparDesconto,
    onProsseguir
}: ResumoVendaProps) {

    const carrinhoVazio = totalProdutos === 0;

    return (
        <section
            className="
                min-w-0 w-full rounded-xl border border-gray-200
                dark:border-slate-700
                bg-white dark:bg-slate-800
                shadow-sm
            "
        >

            {/* Cabeçalho */}

            <div
                className="
                    flex items-center gap-3
                    border-b border-gray-200
                    dark:border-slate-700 p-3 sm:p-5
                "
            >

                <div
                    className="
                        rounded-lg bg-slate-100
                        dark:bg-slate-700 p-3
                    "
                >

                    <Calculator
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
                        Resumo da venda
                    </h2>

                    <p
                        className="
                            text-sm text-gray-500
                            dark:text-slate-400
                        "
                    >
                        Confira os valores antes do pagamento.
                    </p>

                </div>

            </div>

            <div className="min-w-0 space-y-4 p-3 sm:p-5">

                {/* Quantidade de produtos */}

                <div className="flex flex-wrap items-center justify-between gap-2">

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
                            text-sm font-medium
                            text-gray-900
                            dark:text-slate-100
                        "
                    >
                        {totalProdutos}
                    </span>

                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">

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
                            text-sm font-medium
                            text-gray-900
                            dark:text-slate-100
                        "
                    >
                        {totalUnidades}
                    </span>

                </div>

                <div
                    className="
                        border-t border-gray-200
                        dark:border-slate-700
                    "
                />

                {/* Subtotal */}

                <div className="flex flex-wrap items-center justify-between gap-2">

                    <span
                        className="
                            text-sm font-medium
                            text-gray-700
                            dark:text-slate-200
                        "
                    >
                        Subtotal
                    </span>

                    <span
                        className="
                            font-semibold text-gray-900
                            dark:text-slate-100
                        "
                    >

                        {formatarCentavos(subtotalCentavos)}

                    </span>

                </div>

                {/* Desconto administrativo */}

                {podeConcederDesconto ? (

                    <div>

                        <label
                            htmlFor="desconto-venda"
                            className="
                                mb-2 block text-sm font-medium
                                text-gray-700
                                dark:text-slate-200
                            "
                        >
                            Desconto
                        </label>

                        <div className="relative">

                            <span
                                className="
                                    absolute left-3 top-1/2
                                    -translate-y-1/2
                                    text-sm text-gray-500
                                    dark:text-slate-400
                                "
                            >
                                R$
                            </span>

                            <input
                                id="desconto-venda"
                                type="text"
                                inputMode="decimal"
                                autoComplete="off"
                                value={descontoTexto}
                                onChange={event =>
                                    onAlterarDesconto(
                                        event.target.value
                                    )
                                }
                                disabled={
                                    bloqueado ||
                                    carrinhoVazio
                                }
                                placeholder="0,00"
                                maxLength={13}
                                aria-invalid={Boolean(erro)}
                                className={`
                                    min-w-0 w-full rounded-lg border
                                    bg-white dark:bg-slate-900
                                    min-h-11 py-3 pl-10 pr-10 text-base sm:text-sm
                                    text-gray-900
                                    dark:text-slate-100
                                    placeholder:text-gray-400
                                    dark:placeholder:text-slate-400
                                    outline-none transition-colors
                                    focus:ring-2
                                    focus:ring-slate-200
                                    dark:focus:ring-blue-500/40
                                    disabled:bg-gray-100
                                    dark:disabled:bg-slate-700
                                    disabled:cursor-not-allowed
                                    disabled:opacity-60
                                    ${
                                        erro
                                            ? 'border-red-400 dark:border-red-500'
                                            : 'border-gray-300 dark:border-slate-600 dark:focus:border-blue-500'
                                    }
                                `}
                            />

                            {descontoTexto && (

                                <button
                                    type="button"
                                    onClick={onLimparDesconto}
                                    disabled={bloqueado}
                                    aria-label="Remover desconto"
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

                                    <X size={17} />

                                </button>

                            )}

                        </div>

                        {erro ? (

                            <p
                                role="alert"
                                className="
                                    mt-2 flex items-start gap-1.5
                                    text-xs text-red-600
                                    dark:text-red-300
                                "
                            >

                                <AlertTriangle
                                    size={14}
                                    className="shrink-0"
                                />

                                {erro}

                            </p>

                        ) : descontoCentavos > 0 ? (

                            <p
                                className="
                                    mt-2 text-xs text-green-700
                                    dark:text-green-400
                                "
                            >

                                Desconto de{' '}

                                {percentualDesconto.toLocaleString(
                                    'pt-BR',
                                    {
                                        minimumFractionDigits: 2,
                                        maximumFractionDigits: 2
                                    }
                                )}

                                % sobre o subtotal.

                            </p>

                        ) : (

                            <p
                                className="
                                    mt-2 text-xs text-gray-500
                                    dark:text-slate-400
                                "
                            >
                                Desconto opcional em reais.
                            </p>

                        )}

                    </div>

                ) : (

                    <div
                        className="
                            flex items-start gap-2
                            rounded-lg bg-gray-50
                            dark:bg-slate-900/50 p-3
                        "
                    >

                        <Lock
                            size={16}
                            className="
                                shrink-0 text-gray-400
                                dark:text-slate-400
                            "
                        />

                        <p
                            className="
                                text-xs text-gray-500
                                dark:text-slate-400
                            "
                        >
                            Somente administradores podem
                            conceder descontos.
                        </p>

                    </div>

                )}

                {/* Desconto aplicado */}

                <div className="flex flex-wrap items-center justify-between gap-2">

                    <span
                        className="
                            text-sm text-gray-600
                            dark:text-slate-300
                        "
                    >
                        Desconto aplicado
                    </span>

                    <span
                        className="
                            text-sm font-medium text-red-600
                            dark:text-red-300
                        "
                    >

                        {erro
                            ? '—'
                            : descontoCentavos > 0
                                ? `- ${formatarCentavos(descontoCentavos)}`
                                : formatarCentavos(0)}

                    </span>

                </div>

                <div
                    className="
                        border-t border-gray-200
                        dark:border-slate-700
                    "
                />

                {/* Total da venda */}

                <div
                    className="
                        rounded-xl border border-green-100
                        dark:border-green-900
                        bg-green-50 dark:bg-green-950/50
                        p-4
                    "
                >

                    <p
                        className="
                            text-sm font-medium text-green-800
                            dark:text-green-300
                        "
                    >
                        Total a pagar
                    </p>

                    <p
                        className="
                            mt-1 min-w-0 wrap-anywhere tabular-nums
text-2xl sm:text-3xl
font-bold text-green-700
dark:text-green-400
                        "
                    >

                        {totalCentavos !== null
                            ? formatarCentavos(totalCentavos)
                            : '—'}

                    </p>

                </div>

                {/* Prosseguir para pagamento */}

                <button
                    type="button"
                    onClick={onProsseguir}
                    disabled={
                        bloqueado ||
                        carrinhoVazio ||
                        !podeProsseguir
                    }
                    className="
                        flex min-w-0 min-h-12 w-full
items-center justify-center text-center
                        gap-2 rounded-lg
                        bg-green-600 dark:bg-green-700
                        px-4 py-3.5 font-semibold text-white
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

                    <CreditCard size={21} className="shrink-0" />

                    Prosseguir para pagamento

                </button>

                {carrinhoVazio && (

                    <p
                        className="
                            text-center text-xs text-gray-500
                            dark:text-slate-400
                        "
                    >
                        Adicione produtos ao carrinho para continuar.
                    </p>

                )}

            </div>

        </section>
    );
}