import {
    AlertTriangle,
    RefreshCw,
    LockKeyhole,
    Clock
} from 'lucide-react';

import type {
    VendaPendente,
    ResultadoVerificacaoVendaPendente
} from '../../types/vendaPendente';

import type {
    FormaPagamento
} from '../../types/venda';

interface VendaPendenteCardProps {
    operacao: VendaPendente | null;
    estadoPendencia: ResultadoVerificacaoVendaPendente['estado'];
    mensagem: string;
    recuperando: boolean;
    podeRecuperar: boolean;
    onRecuperar: () => void;
}

const FORMAS_PAGAMENTO: Record<FormaPagamento, string> = {
    DINHEIRO: 'Dinheiro',
    PIX: 'PIX',
    CARTAO_DEBITO: 'Cartão de débito',
    CARTAO_CREDITO: 'Cartão de crédito'
};

function formatarMoeda(valor: number): string {

    return valor.toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    });
}

function formatarData(valor: string): string {

    const data = new Date(valor);

    if (!Number.isFinite(data.getTime())) {
        return valor;
    }

    return data.toLocaleString('pt-BR');
}

function obterTitulo(
    estado: ResultadoVerificacaoVendaPendente['estado']
): string {

    switch (estado) {

        case 'OUTRO_USUARIO':
            return 'Venda pendente de outro operador';

        case 'OUTRO_AMBIENTE':
            return 'Venda pendente de outro ambiente';

        case 'CORROMPIDA':
            return 'Operação pendente com dados inválidos';

        case 'INDISPONIVEL':
            return 'Armazenamento indisponível';

        default:
            return 'Venda pendente de confirmação';
    }
}

export default function VendaPendenteCard({
    operacao,
    estadoPendencia,
    mensagem,
    recuperando,
    podeRecuperar,
    onRecuperar
}: VendaPendenteCardProps) {

    const totalProdutos =
        operacao?.request.itens.length ?? 0;

    const totalUnidades =
        operacao?.request.itens.reduce(
            (total, item) =>
                total + item.quantidade,
            0
        ) ?? 0;

    const totalPagamentosCentavos =
        operacao?.request.pagamentos.reduce(
            (total, pagamento) =>
                total + Math.round(
                    pagamento.valor * 100
                ),
            0
        ) ?? 0;

    return (

        <section
            aria-labelledby="titulo-venda-pendente"
            aria-busy={recuperando}
            className="
                min-w-0 w-full
                space-y-3 sm:space-y-4
                rounded-xl
                border border-amber-300
                dark:border-amber-900
                bg-amber-50
                dark:bg-amber-950/50
                p-3 sm:p-5
            "
        >

            {/* Identificação da pendência */}

            <div
                className="
                    flex min-w-0 items-start
                    gap-2 sm:gap-3
                "
            >

                <AlertTriangle
                    aria-hidden="true"
                    className="
                        h-5 w-5 sm:h-6 sm:w-6
                        shrink-0 text-amber-700
                        dark:text-amber-400
                    "
                />

                <div className="min-w-0 flex-1">

                    <h2
                        id="titulo-venda-pendente"
                        className="
                            wrap-anywhere
                            text-base sm:text-lg
                            font-semibold
                            text-amber-900
                            dark:text-amber-200
                        "
                    >

                        {obterTitulo(estadoPendencia)}

                    </h2>

                    <p
                        role="status"
                        className="
                            mt-2 min-w-0 wrap-anywhere
                            text-sm leading-relaxed
                            text-amber-800
                            dark:text-amber-300
                        "
                    >

                        {mensagem ||
                            'Existe uma operação de venda pendente.'}

                    </p>

                </div>

            </div>

            {/* Informações da operação */}

            {operacao && (

                <div
                    className="
                        min-w-0 w-full
                        space-y-3 sm:space-y-4
                        rounded-lg
                        border border-amber-200
                        dark:border-amber-900
                        bg-white dark:bg-slate-800
                        p-3 sm:p-4
                    "
                >

                    {/* Data de criação */}

                    <div
                        className="
                            flex min-w-0 items-start gap-2
                            text-xs sm:text-sm
                            text-gray-600
                            dark:text-slate-300
                        "
                    >

                        <Clock
                            size={16}
                            aria-hidden="true"
                            className="mt-0.5 shrink-0"
                        />

                        <span className="min-w-0 wrap-anywhere">

                            Operação iniciada em{' '}

                            {formatarData(operacao.criadaEm)}

                        </span>

                    </div>

                    {/* Indicadores da operação */}

                    <div
                        className="
                            grid min-w-0 grid-cols-1
                            min-[360px]:grid-cols-2
                            xl:grid-cols-4
                            gap-2 sm:gap-3
                        "
                    >

                        {/* Produtos diferentes */}

                        <div
                            className="
                                min-w-0 rounded-lg
                                bg-gray-50
                                dark:bg-slate-900
                                p-3
                            "
                        >

                            <p
                                className="
                                    wrap-anywhere
                                    text-xs text-gray-500
                                    dark:text-slate-400
                                "
                            >

                                Produtos diferentes

                            </p>

                            <p
                                className="
                                    mt-1 min-w-0
                                    wrap-anywhere tabular-nums
                                    text-base sm:text-lg
                                    font-bold text-gray-900
                                    dark:text-slate-100
                                "
                            >

                                {totalProdutos}

                            </p>

                        </div>

                        {/* Total de unidades */}

                        <div
                            className="
                                min-w-0 rounded-lg
                                bg-gray-50
                                dark:bg-slate-900
                                p-3
                            "
                        >

                            <p
                                className="
                                    wrap-anywhere
                                    text-xs text-gray-500
                                    dark:text-slate-400
                                "
                            >

                                Total de unidades

                            </p>

                            <p
                                className="
                                    mt-1 min-w-0
                                    wrap-anywhere tabular-nums
                                    text-base sm:text-lg
                                    font-bold text-gray-900
                                    dark:text-slate-100
                                "
                            >

                                {totalUnidades}

                            </p>

                        </div>

                        {/* Desconto informado */}

                        <div
                            className="
                                min-w-0 rounded-lg
                                bg-gray-50
                                dark:bg-slate-900
                                p-3
                            "
                        >

                            <p
                                className="
                                    wrap-anywhere
                                    text-xs text-gray-500
                                    dark:text-slate-400
                                "
                            >

                                Desconto informado

                            </p>

                            <p
                                className="
                                    mt-1 min-w-0
                                    wrap-anywhere tabular-nums
                                    text-base sm:text-lg
                                    font-bold text-gray-900
                                    dark:text-slate-100
                                "
                            >

                                {formatarMoeda(
                                    operacao.request.desconto ?? 0
                                )}

                            </p>

                        </div>

                        {/* Pagamentos informados */}

                        <div
                            className="
                                min-w-0 rounded-lg
                                bg-green-50
                                dark:bg-green-950/40
                                p-3
                            "
                        >

                            <p
                                className="
                                    wrap-anywhere
                                    text-xs text-green-700
                                    dark:text-green-400
                                "
                            >

                                Pagamentos informados

                            </p>

                            <p
                                className="
                                    mt-1 min-w-0
                                    wrap-anywhere tabular-nums
                                    text-base sm:text-lg
                                    font-bold text-green-800
                                    dark:text-green-300
                                "
                            >

                                {formatarMoeda(
                                    totalPagamentosCentavos / 100
                                )}

                            </p>

                        </div>

                    </div>

                    {/* Produtos da operação */}

                    <div
                        className="
                            min-w-0
                            border-t border-gray-200
                            dark:border-slate-700
                            pt-3
                        "
                    >

                        <h3
                            className="
                                mb-2 text-sm font-semibold
                                text-gray-900
                                dark:text-slate-100
                            "
                        >

                            Produtos da operação

                        </h3>

                        <ul className="min-w-0 space-y-2">

                            {operacao.request.itens.map(item => (

                                <li
                                    key={item.produtoId}
                                    className="
                                        flex min-w-0 flex-wrap
                                        items-center
                                        justify-between gap-2 sm:gap-3
                                        rounded-lg
                                        bg-gray-50
                                        dark:bg-slate-900/50
                                        px-3 py-2
                                        text-sm text-gray-700
                                        dark:text-slate-300
                                    "
                                >

                                    <span className="min-w-0 wrap-anywhere">

                                        Produto #{item.produtoId}

                                    </span>

                                    <span
                                        className="
                                            min-w-0 wrap-anywhere
                                            text-right tabular-nums
                                            font-medium
                                        "
                                    >

                                        {item.quantidade} un.

                                    </span>

                                </li>

                            ))}

                        </ul>

                    </div>

                    {/* Pagamentos da operação */}

                    <div
                        className="
                            min-w-0
                            border-t border-gray-200
                            dark:border-slate-700
                            pt-3
                        "
                    >

                        <h3
                            className="
                                mb-2 text-sm font-semibold
                                text-gray-900
                                dark:text-slate-100
                            "
                        >

                            Pagamentos da operação

                        </h3>

                        <ul className="min-w-0 space-y-2">

                            {operacao.request.pagamentos.map(
                                (pagamento, indice) => (

                                    <li
                                        key={indice}
                                        className="
                                            flex min-w-0 flex-wrap
                                            items-center
                                            justify-between gap-2 sm:gap-3
                                            rounded-lg
                                            bg-gray-50
                                            dark:bg-slate-900/50
                                            px-3 py-2
                                            text-sm text-gray-700
                                            dark:text-slate-300
                                        "
                                    >

                                        <span className="min-w-0 wrap-anywhere">

                                            {
                                                FORMAS_PAGAMENTO[
                                                    pagamento.formaPagamento
                                                ]
                                            }

                                        </span>

                                        <span
                                            className="
                                                min-w-0 wrap-anywhere
                                                text-right tabular-nums
                                                font-medium
                                            "
                                        >

                                            {formatarMoeda(
                                                pagamento.valor
                                            )}

                                        </span>

                                    </li>

                                )
                            )}

                        </ul>

                    </div>

                    {/* Operador e referência da operação */}

                    <div
                        className="
                            min-w-0 space-y-2
                            border-t border-gray-200
                            dark:border-slate-700
                            pt-3
                        "
                    >

                        <p
                            className="
                                min-w-0 wrap-anywhere
                                text-xs text-gray-500
                                dark:text-slate-400
                            "
                        >

                            Operador responsável: #{operacao.usuarioId}

                        </p>

                        <p
                            className="
                                min-w-0 break-all font-mono
                                text-xs text-gray-500
                                dark:text-slate-400
                            "
                        >

                            Referência: {operacao.chaveIdempotencia}

                        </p>

                    </div>

                </div>

            )}

            {/* Aviso sobre a recuperação */}

            {operacao && (

                <div
                    className="
                        min-w-0 flex items-start gap-2
                        rounded-lg
                        border border-amber-200
                        dark:border-amber-900
                        bg-amber-100/50
                        dark:bg-amber-900/20
                        p-3
                    "
                >

                    <AlertTriangle
                        size={18}
                        aria-hidden="true"
                        className="
                            mt-0.5 shrink-0
                            text-amber-700
                            dark:text-amber-400
                        "
                    />

                    <p
                        className="
                            min-w-0 wrap-anywhere
                            text-sm leading-relaxed
                            text-amber-900
                            dark:text-amber-200
                        "
                    >

                        A recuperação utilizará a mesma chave e os
                        mesmos dados da operação original. Caso a venda
                        ainda não tenha sido registrada, essa ação poderá
                        concluí-la. Confira o atendimento antes de continuar.

                    </p>

                </div>

            )}

            {/* Bloqueio e recuperação */}

            <div
                className="
                    flex min-w-0 flex-col
                    items-stretch gap-3
                    sm:flex-row sm:flex-wrap
                    sm:items-center
                    sm:justify-between
                "
            >

                <div
                    className="
                        flex min-w-0 items-center gap-2
                        text-sm font-medium
                        text-amber-800
                        dark:text-amber-300
                    "
                >

                    <LockKeyhole
                        size={17}
                        aria-hidden="true"
                        className="shrink-0"
                    />

                    <span className="min-w-0 wrap-anywhere">

                        Novas vendas bloqueadas

                    </span>

                </div>

                {operacao && (

                    <button
                        type="button"
                        onClick={onRecuperar}
                        disabled={
                            !podeRecuperar ||
                            recuperando
                        }
                        className="
                            flex min-w-0 min-h-11
                            w-full sm:w-auto
                            items-center justify-center
                            gap-2 rounded-lg
                            bg-blue-600
                            px-4 sm:px-5 py-2.5
                            text-center text-sm
                            font-semibold text-white
                            transition-colors
                            hover:bg-blue-700
                            disabled:cursor-not-allowed
                            disabled:opacity-50
                            focus-visible:outline-2
                            focus-visible:outline-offset-2
                            focus-visible:outline-blue-500
                        "
                    >

                        <RefreshCw
                            size={18}
                            aria-hidden="true"
                            className={
                                recuperando
                                    ? 'shrink-0 animate-spin'
                                    : 'shrink-0'
                            }
                        />

                        <span className="min-w-0 wrap-anywhere">

                            {recuperando
                                ? 'Recuperando venda...'
                                : 'Recuperar venda'}

                        </span>

                    </button>

                )}

            </div>

        </section>
    );
}