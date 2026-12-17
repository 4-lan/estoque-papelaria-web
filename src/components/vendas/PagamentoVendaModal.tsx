import { useState } from 'react';

import {
    Wallet,
    Banknote,
    QrCode,
    CreditCard,
    Plus,
    Trash2,
    X,
    AlertTriangle,
    CheckCircle2,
    LoaderCircle,
    Info
} from 'lucide-react';

import type {
    FormaPagamento,
    PagamentoVendaRequest
} from '../../types/venda';

import {
    usePagamentos
} from '../../hooks/usePagamentos';

import {
    formatarCentavos
} from '../../utils/monetarioUtils';

import {
    FORMAS_PAGAMENTO,
    obterRotuloFormaPagamento
} from '../../utils/pagamentoUtils';

interface PagamentoVendaModalProps {
    totalVendaCentavos: number;
    subtotalCentavos: number;
    descontoCentavos: number;
    totalUnidades: number;
    salvando?: boolean;
    bloqueado?: boolean;
    erro?: string;
    onClose: () => void;
    onConfirmar: (
        pagamentos: PagamentoVendaRequest[]
    ) => void;
}

const ICONES_PAGAMENTO = {
    DINHEIRO: Banknote,
    PIX: QrCode,
    CARTAO_DEBITO: CreditCard,
    CARTAO_CREDITO: CreditCard
};

const VALORES_RAPIDOS = [
    10,
    20,
    50,
    100,
    200
];

const CLASSE_FOCO = `
    transition-colors
    focus-visible:outline-2
    focus-visible:outline-offset-2
    focus-visible:outline-blue-500
    disabled:cursor-not-allowed
`;

function IconePagamento({
    formaPagamento,
    size = 20
}: {
    formaPagamento: FormaPagamento;
    size?: number;
}) {

    const Icone = ICONES_PAGAMENTO[formaPagamento];

    return <Icone size={size} />;
}

export default function PagamentoVendaModal({
    totalVendaCentavos,
    subtotalCentavos,
    descontoCentavos,
    totalUnidades,
    salvando = false,
    bloqueado = false,
    erro = '',
    onClose,
    onConfirmar
}: PagamentoVendaModalProps) {

    const pagamento = usePagamentos(
        totalVendaCentavos
    );

    const [recebimentoConfirmado, setRecebimentoConfirmado] =
        useState(false);

    const [erroConfirmacao, setErroConfirmacao] =
        useState('');

    const {
        resumo
    } = pagamento;

    const operacaoBloqueada =
        salvando || bloqueado;

    const possuiValorPendente =
        pagamento.valorTexto.trim() !== '';

    const podeFinalizar =
        resumo.pagamentoValido &&
        !possuiValorPendente &&
        recebimentoConfirmado &&
        !operacaoBloqueada;

    function adicionarPagamento() {

        if (
            operacaoBloqueada ||
            !pagamento.podeAdicionar
        ) {
            return;
        }

        pagamento.adicionarPagamento();

        setRecebimentoConfirmado(false);
        setErroConfirmacao('');
    }

    function removerPagamento(id: number) {

        if (operacaoBloqueada) {
            return;
        }

        pagamento.removerPagamento(id);

        setRecebimentoConfirmado(false);
        setErroConfirmacao('');
    }

    function limparPagamentos() {

        if (operacaoBloqueada) {
            return;
        }

        pagamento.limparPagamentos();

        setRecebimentoConfirmado(false);
        setErroConfirmacao('');
    }

    function confirmarVenda() {

        if (!podeFinalizar) {
            return;
        }

        try {

            const pagamentos =
                pagamento.obterPagamentosParaVenda();

            setErroConfirmacao('');

            onConfirmar(pagamentos);

        } catch (error) {

            setErroConfirmacao(
                error instanceof Error
                    ? error.message
                    : 'Não foi possível validar os pagamentos.'
            );
        }
    }

    const mensagemErro =
        erro ||
        erroConfirmacao ||
        pagamento.erro;

    return (

        <div
            className="
                fixed inset-0 z-50 flex
                items-center justify-center
                bg-black/50 dark:bg-black/70
                p-4
            "
        >

            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="titulo-pagamento-venda"
                className="
                    flex max-h-[92vh] w-full max-w-2xl
                    flex-col overflow-hidden rounded-xl
                    bg-white dark:bg-slate-800
                    shadow-xl
                "
            >

                {/* Cabeçalho */}

                <div
                    className="
                        flex items-center justify-between gap-3
                        border-b border-gray-200
                        dark:border-slate-700 p-5
                    "
                >

                    <div className="flex items-center gap-3">

                        <div
                            className="
                                rounded-lg bg-green-100
                                dark:bg-green-950/50 p-3
                            "
                        >

                            <Wallet
                                size={24}
                                className="
                                    text-green-700
                                    dark:text-green-400
                                "
                            />

                        </div>

                        <div>

                            <h2
                                id="titulo-pagamento-venda"
                                className="
                                    text-xl font-semibold
                                    text-gray-900
                                    dark:text-slate-100
                                "
                            >
                                Pagamento da venda
                            </h2>

                            <p
                                className="
                                    text-sm text-gray-500
                                    dark:text-slate-400
                                "
                            >
                                Informe os valores recebidos.
                            </p>

                        </div>

                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={operacaoBloqueada}
                        aria-label="Fechar pagamento"
                        className={`
                            rounded-lg p-2
                            text-gray-400
                            dark:text-slate-400
                            hover:bg-gray-100
                            dark:hover:bg-slate-700
                            hover:text-gray-700
                            dark:hover:text-slate-100
                            disabled:opacity-40
                            ${CLASSE_FOCO}
                        `}
                    >

                        <X size={23} />

                    </button>

                </div>

                {/* Conteúdo */}

                <div className="space-y-5 overflow-y-auto p-5">

                    {/* Mensagens de erro */}

                    {mensagemErro && (

                        <div
                            role="alert"
                            className="
                                flex items-start gap-2
                                rounded-lg border border-red-200
                                dark:border-red-900
                                bg-red-50 dark:bg-red-950/50
                                p-3
                            "
                        >

                            <AlertTriangle
                                size={20}
                                className="
                                    shrink-0 text-red-600
                                    dark:text-red-400
                                "
                            />

                            <p
                                className="
                                    text-sm text-red-700
                                    dark:text-red-300
                                "
                            >

                                {mensagemErro}

                            </p>

                        </div>

                    )}

                    {/* Resumo financeiro */}

                    <div
                        className="
                            rounded-xl border border-green-200
                            dark:border-green-900
                            bg-green-50 dark:bg-green-950/50
                            p-5
                        "
                    >

                        <div
                            className="
                                flex justify-between
                                text-sm text-green-800
                                dark:text-green-300
                            "
                        >

                            <span>
                                {totalUnidades} unidades
                            </span>

                            <span>
                                Subtotal: {formatarCentavos(subtotalCentavos)}
                            </span>

                        </div>

                        {descontoCentavos > 0 && (

                            <div
                                className="
                                    mt-2 flex justify-between
                                    text-sm text-green-800
                                    dark:text-green-300
                                "
                            >

                                <span>Desconto</span>

                                <span>
                                    - {formatarCentavos(descontoCentavos)}
                                </span>

                            </div>

                        )}

                        <div className="mt-4 text-center">

                            <p
                                className="
                                    text-sm font-medium
                                    text-green-800
                                    dark:text-green-300
                                "
                            >
                                Total a pagar
                            </p>

                            <p
                                className="
                                    mt-1 break-words text-4xl
                                    font-bold text-green-700
                                    dark:text-green-400
                                "
                            >

                                {formatarCentavos(
                                    totalVendaCentavos
                                )}

                            </p>

                        </div>

                    </div>

                    {/* Formas de pagamento */}

                    <div>

                        <h3
                            className="
                                mb-3 text-sm font-semibold
                                text-gray-700
                                dark:text-slate-200
                            "
                        >
                            Forma de pagamento
                        </h3>

                        <div className="grid grid-cols-2 gap-3">

                            {FORMAS_PAGAMENTO.map(forma => {

                                const selecionado =
                                    pagamento.formaPagamento ===
                                    forma.valor;

                                return (

                                    <button
                                        key={forma.valor}
                                        type="button"
                                        onClick={() =>
                                            pagamento.alterarFormaPagamento(
                                                forma.valor
                                            )
                                        }
                                        disabled={operacaoBloqueada}
                                        aria-pressed={selecionado}
                                        className={`
                                            flex items-center gap-3
                                            rounded-lg border p-4
                                            text-left text-sm font-medium
                                            disabled:opacity-50
                                            ${CLASSE_FOCO}
                                            ${
                                                selecionado
                                                    ? 'border-green-500 bg-green-50 text-green-700 ring-1 ring-green-500 dark:border-green-500 dark:bg-green-950/50 dark:text-green-400'
                                                    : 'border-gray-200 text-gray-600 hover:bg-gray-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-700'
                                            }
                                        `}
                                    >

                                        <IconePagamento
                                            formaPagamento={forma.valor}
                                            size={23}
                                        />

                                        <span className="flex-1">
                                            {forma.rotulo}
                                        </span>

                                        {selecionado && (

                                            <CheckCircle2
                                                size={17}
                                                className="shrink-0"
                                            />

                                        )}

                                    </button>

                                );
                            })}

                        </div>

                    </div>

                    {/* Valor recebido */}

                    <div>

                        <label
                            htmlFor="valor-pagamento"
                            className="
                                mb-2 block text-sm font-medium
                                text-gray-700
                                dark:text-slate-200
                            "
                        >
                            Valor recebido
                        </label>

                        <div className="flex flex-wrap gap-2">

                            <div className="relative min-w-32 flex-1">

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
                                    id="valor-pagamento"
                                    type="text"
                                    inputMode="decimal"
                                    autoComplete="off"
                                    maxLength={13}
                                    value={pagamento.valorTexto}
                                    onChange={event =>
                                        pagamento.alterarValor(
                                            event.target.value
                                        )
                                    }
                                    onKeyDown={event => {
                                        if (event.key === 'Enter') {
                                            event.preventDefault();

                                            if (!event.repeat) {
                                                adicionarPagamento();
                                            }
                                        }
                                    }}
                                    disabled={operacaoBloqueada}
                                    placeholder="0,00"
                                    aria-invalid={
                                        Boolean(pagamento.erroValor)
                                    }
                                    className={`
                                        w-full rounded-lg border
                                        bg-white dark:bg-slate-900
                                        py-3 pl-10 pr-3 font-medium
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
                                            pagamento.erroValor
                                                ? 'border-red-400 dark:border-red-500'
                                                : 'border-gray-300 dark:border-slate-600 dark:focus:border-blue-500'
                                        }
                                    `}
                                />

                            </div>

                            <button
                                type="button"
                                onClick={
                                    pagamento.preencherValorRestante
                                }
                                disabled={
                                    operacaoBloqueada ||
                                    resumo.restanteCentavos === 0
                                }
                                className={`
                                    rounded-lg border
                                    border-gray-300
                                    dark:border-slate-600
                                    px-4 py-2 text-sm font-medium
                                    text-gray-700
                                    dark:text-slate-200
                                    hover:bg-gray-100
                                    dark:hover:bg-slate-700
                                    disabled:opacity-40
                                    ${CLASSE_FOCO}
                                `}
                            >

                                Valor restante

                            </button>

                        </div>

                        {pagamento.erroValor && (

                            <p
                                role="alert"
                                className="
                                    mt-2 text-xs text-red-600
                                    dark:text-red-300
                                "
                            >

                                {pagamento.erroValor}

                            </p>

                        )}

                    </div>

                    {/* Valores rápidos em dinheiro */}

                    {pagamento.formaPagamento === 'DINHEIRO' && (

                        <div>

                            <p
                                className="
                                    mb-2 text-xs font-medium
                                    text-gray-500
                                    dark:text-slate-400
                                "
                            >
                                Valores rápidos
                            </p>

                            <div className="flex flex-wrap gap-2">

                                {VALORES_RAPIDOS.map(valor => (

                                    <button
                                        key={valor}
                                        type="button"
                                        onClick={() =>
                                            pagamento.preencherValorRapido(
                                                valor
                                            )
                                        }
                                        disabled={operacaoBloqueada}
                                        className={`
                                            rounded-lg border
                                            border-gray-300
                                            dark:border-slate-600
                                            px-3 py-2 text-sm font-medium
                                            text-gray-700
                                            dark:text-slate-200
                                            hover:border-green-400
                                            dark:hover:border-green-500
                                            hover:bg-green-50
                                            dark:hover:bg-green-950/50
                                            disabled:opacity-40
                                            ${CLASSE_FOCO}
                                        `}
                                    >

                                        R$ {valor}

                                    </button>

                                ))}

                            </div>

                        </div>

                    )}

                    {/* Adicionar pagamento */}

                    <button
                        type="button"
                        onClick={adicionarPagamento}
                        disabled={
                            operacaoBloqueada ||
                            !pagamento.podeAdicionar
                        }
                        className={`
                            flex w-full items-center
                            justify-center gap-2
                            rounded-lg border border-green-600
                            dark:border-green-500
                            px-4 py-3 text-sm font-semibold
                            text-green-700
                            dark:text-green-400
                            hover:bg-green-50
                            dark:hover:bg-green-950/50
                            disabled:opacity-40
                            ${CLASSE_FOCO}
                        `}
                    >

                        <Plus size={19} />

                        Adicionar pagamento

                    </button>

                    {/* Pagamentos informados */}

                    <div
                        className="
                            rounded-lg border border-gray-200
                            dark:border-slate-700
                        "
                    >

                        <div
                            className="
                                flex items-center justify-between
                                border-b border-gray-200
                                dark:border-slate-700 p-4
                            "
                        >

                            <h3
                                className="
                                    text-sm font-semibold
                                    text-gray-800
                                    dark:text-slate-100
                                "
                            >
                                Pagamentos informados
                            </h3>

                            <button
                                type="button"
                                onClick={limparPagamentos}
                                disabled={
                                    operacaoBloqueada ||
                                    pagamento.pagamentos.length === 0
                                }
                                className={`
                                    rounded text-xs font-medium
                                    text-red-600
                                    dark:text-red-400
                                    hover:underline
                                    disabled:opacity-40
                                    ${CLASSE_FOCO}
                                `}
                            >

                                Limpar

                            </button>

                        </div>

                        {pagamento.pagamentos.length === 0 ? (

                            <p
                                className="
                                    p-5 text-center text-sm
                                    text-gray-500
                                    dark:text-slate-400
                                "
                            >

                                Nenhum pagamento informado.

                            </p>

                        ) : (

                            <div
                                className="
                                    divide-y divide-gray-100
                                    dark:divide-slate-700
                                "
                            >

                                {pagamento.pagamentos.map(item => (

                                    <div
                                        key={item.id}
                                        className="flex items-center gap-3 p-4"
                                    >

                                        <div
                                            className="
                                                rounded-lg bg-gray-100
                                                dark:bg-slate-700
                                                p-2 text-gray-600
                                                dark:text-slate-300
                                            "
                                        >

                                            <IconePagamento
                                                formaPagamento={
                                                    item.formaPagamento
                                                }
                                            />

                                        </div>

                                        <span
                                            className="
                                                flex-1 text-sm font-medium
                                                text-gray-700
                                                dark:text-slate-200
                                            "
                                        >

                                            {obterRotuloFormaPagamento(
                                                item.formaPagamento
                                            )}

                                        </span>

                                        <span
                                            className="
                                                font-semibold
                                                text-gray-900
                                                dark:text-slate-100
                                            "
                                        >

                                            {formatarCentavos(
                                                item.valorCentavos
                                            )}

                                        </span>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                removerPagamento(
                                                    item.id
                                                )
                                            }
                                            disabled={operacaoBloqueada}
                                            aria-label={`Remover pagamento em ${obterRotuloFormaPagamento(item.formaPagamento)}`}
                                            className={`
                                                rounded-lg p-2
                                                text-red-500
                                                dark:text-red-400
                                                hover:bg-red-50
                                                dark:hover:bg-red-950/50
                                                disabled:opacity-40
                                                ${CLASSE_FOCO}
                                            `}
                                        >

                                            <Trash2 size={17} />

                                        </button>

                                    </div>

                                ))}

                            </div>

                        )}

                    </div>

                    {/* Total recebido e troco */}

                    <div className="space-y-3">

                        <div className="flex items-center justify-between">

                            <span
                                className="
                                    text-sm font-medium
                                    text-gray-700
                                    dark:text-slate-200
                                "
                            >
                                Total recebido
                            </span>

                            <span
                                className="
                                    text-lg font-bold
                                    text-gray-900
                                    dark:text-slate-100
                                "
                            >

                                {formatarCentavos(
                                    resumo.totalRecebidoCentavos
                                )}

                            </span>

                        </div>

                        <div className="flex items-center justify-between">

                            <span
                                className="
                                    text-sm text-gray-600
                                    dark:text-slate-300
                                "
                            >
                                Recebido em dinheiro
                            </span>

                            <span
                                className="
                                    text-sm font-medium
                                    text-gray-900
                                    dark:text-slate-100
                                "
                            >

                                {formatarCentavos(
                                    resumo.totalDinheiroCentavos
                                )}

                            </span>

                        </div>

                        <div className="grid grid-cols-2 gap-3">

                            <div
                                className={`
                                    rounded-lg border p-4
                                    ${
                                        resumo.restanteCentavos > 0
                                            ? 'border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/50'
                                            : 'border-gray-200 bg-gray-50 dark:border-slate-700 dark:bg-slate-900/50'
                                    }
                                `}
                            >

                                <p
                                    className="
                                        text-xs font-medium
                                        text-gray-600
                                        dark:text-slate-300
                                    "
                                >
                                    Restante a receber
                                </p>

                                <p
                                    className={`
                                        mt-1 break-words
                                        text-xl font-bold
                                        ${
                                            resumo.restanteCentavos > 0
                                                ? 'text-red-600 dark:text-red-300'
                                                : 'text-gray-700 dark:text-slate-200'
                                        }
                                    `}
                                >

                                    {formatarCentavos(
                                        resumo.restanteCentavos
                                    )}

                                </p>

                            </div>

                            <div
                                className={`
                                    rounded-lg border p-4
                                    ${
                                        resumo.trocoCentavos >
                                        resumo.totalDinheiroCentavos
                                            ? 'border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/50'
                                            : 'border-green-200 bg-green-50 dark:border-green-900 dark:bg-green-950/50'
                                    }
                                `}
                            >

                                <p
                                    className="
                                        text-xs font-medium
                                        text-gray-600
                                        dark:text-slate-300
                                    "
                                >
                                    Troco
                                </p>

                                <p
                                    className={`
                                        mt-1 break-words
                                        text-xl font-bold
                                        ${
                                            resumo.trocoCentavos >
                                            resumo.totalDinheiroCentavos
                                                ? 'text-red-600 dark:text-red-300'
                                                : 'text-green-700 dark:text-green-400'
                                        }
                                    `}
                                >

                                    {formatarCentavos(
                                        resumo.trocoCentavos
                                    )}

                                </p>

                            </div>

                        </div>

                    </div>

                    {/* Validação dos pagamentos */}

                    {resumo.pagamentoValido ? (

                        <div
                            className="
                                flex items-center gap-2
                                rounded-lg bg-green-50
                                dark:bg-green-950/50
                                p-3 text-sm text-green-700
                                dark:text-green-300
                            "
                        >

                            <CheckCircle2
                                size={20}
                                className="shrink-0"
                            />

                            Pagamento suficiente para concluir a venda.

                        </div>

                    ) : pagamento.pagamentos.length > 0 && (

                        <div
                            role="alert"
                            className="
                                flex items-start gap-2
                                rounded-lg bg-amber-50
                                dark:bg-amber-950/50
                                p-3 text-sm text-amber-800
                                dark:text-amber-300
                            "
                        >

                            <AlertTriangle
                                size={19}
                                className="shrink-0"
                            />

                            {resumo.erro}

                        </div>

                    )}

                    {possuiValorPendente && (

                        <p
                            className="
                                text-xs font-medium
                                text-amber-700
                                dark:text-amber-300
                            "
                        >

                            Existe um valor digitado que ainda não
                            foi adicionado aos pagamentos.
                            Adicione-o ou limpe o campo.

                        </p>

                    )}

                    {/* Aviso sobre pagamentos externos */}

                    <div
                        className="
                            flex items-start gap-2
                            rounded-lg border border-blue-100
                            dark:border-blue-900
                            bg-blue-50 dark:bg-blue-950/50
                            p-3
                        "
                    >

                        <Info
                            size={18}
                            className="
                                shrink-0 text-blue-600
                                dark:text-blue-400
                            "
                        />

                        <p
                            className="
                                text-xs leading-relaxed
                                text-blue-800
                                dark:text-blue-300
                            "
                        >

                            O sistema apenas registra os pagamentos.
                            Confirme o recebimento do dinheiro,
                            Pix ou cartão antes de finalizar a venda.

                        </p>

                    </div>

                    {/* Confirmação do recebimento */}

                    <label
                        className="
                            flex cursor-pointer items-start gap-3
                            rounded-lg border border-gray-200
                            dark:border-slate-700 p-4
                            has-[:disabled]:cursor-not-allowed
                        "
                    >

                        <input
                            type="checkbox"
                            checked={recebimentoConfirmado}
                            onChange={event =>
                                setRecebimentoConfirmado(
                                    event.target.checked
                                )
                            }
                            disabled={
                                operacaoBloqueada ||
                                !resumo.pagamentoValido ||
                                possuiValorPendente
                            }
                            className="
                                mt-0.5 h-4 w-4
                                accent-green-600
                                dark:accent-green-500
                                disabled:cursor-not-allowed
                                disabled:opacity-50
                                focus-visible:outline-2
                                focus-visible:outline-offset-2
                                focus-visible:outline-blue-500
                            "
                        />

                        <span
                            className="
                                text-sm font-medium
                                text-gray-700
                                dark:text-slate-200
                            "
                        >

                            Confirmo que todos os pagamentos
                            informados foram recebidos.

                        </span>

                    </label>

                </div>

                {/* Rodapé */}

                <div
                    className="
                        flex flex-wrap justify-end gap-3
                        border-t border-gray-200
                        dark:border-slate-700
                        bg-gray-50 dark:bg-slate-900/50
                        p-5
                    "
                >

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={operacaoBloqueada}
                        className={`
                            rounded-lg border border-gray-300
                            dark:border-slate-600
                            px-5 py-3 text-sm font-medium
                            text-gray-700
                            dark:text-slate-200
                            hover:bg-gray-100
                            dark:hover:bg-slate-700
                            disabled:opacity-40
                            ${CLASSE_FOCO}
                        `}
                    >

                        Voltar

                    </button>

                    <button
                        type="button"
                        onClick={confirmarVenda}
                        disabled={!podeFinalizar}
                        className={`
                            flex flex-1 items-center
                            justify-center gap-2
                            rounded-lg bg-green-600
                            dark:bg-green-700
                            px-5 py-3 font-semibold text-white
                            hover:bg-green-700
                            dark:hover:bg-green-800
                            disabled:bg-gray-200
                            dark:disabled:bg-slate-700
                            disabled:text-gray-400
                            dark:disabled:text-slate-400
                            ${CLASSE_FOCO}
                        `}
                    >

                        {salvando ? (

                            <>

                                <LoaderCircle
                                    size={20}
                                    className="animate-spin"
                                />

                                Registrando venda...

                            </>

                        ) : (

                            <>

                                <CheckCircle2 size={20} />

                                Finalizar venda

                            </>

                        )}

                    </button>

                </div>

            </section>

        </div>
    );
}