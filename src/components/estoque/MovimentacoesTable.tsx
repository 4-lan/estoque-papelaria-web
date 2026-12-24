import {
    ArrowDownToLine,
    ArrowUpFromLine,
    History,
    LoaderCircle,
    AlertTriangle,
    RefreshCw
} from 'lucide-react';

import type {
    MovimentacaoResponse
} from '../../types/movimentacao';

interface MovimentacoesTableProps {
    movimentacoes: MovimentacaoResponse[];
    carregando: boolean;
    erro: string;
    onRetry: () => void;
}

interface MovimentacaoItemProps {
    movimentacao: MovimentacaoResponse;
}

function formatarDataHora(dataHora: string): string {
    const data = new Date(dataHora);

    if (Number.isNaN(data.getTime())) {
        return dataHora;
    }

    return data.toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
}

function TipoMovimentacaoBadge({
    movimentacao
}: MovimentacaoItemProps) {

    const isEntrada =
        movimentacao.tipoMovimentacao === 'ENTRADA';

    const Icone = isEntrada
        ? ArrowDownToLine
        : ArrowUpFromLine;

    return (
        <span
            className={`
                inline-flex shrink-0
                items-center gap-1.5
                whitespace-nowrap rounded-full
                px-2.5 py-1 text-xs font-medium
                ${isEntrada
                    ? 'bg-green-100 dark:bg-green-950/50 text-green-700 dark:text-green-300'
                    : 'bg-red-100 dark:bg-red-950/50 text-red-700 dark:text-red-300'}
            `}
        >
            <Icone size={14} className="shrink-0" />

            {isEntrada ? 'Entrada' : 'Saída'}
        </span>
    );
}

function QuantidadeMovimentacao({
    movimentacao
}: MovimentacaoItemProps) {

    const isEntrada =
        movimentacao.tipoMovimentacao === 'ENTRADA';

    return (
        <span
            className={`
                font-semibold tabular-nums wrap-anywhere
                ${isEntrada
                    ? 'text-green-700 dark:text-green-300'
                    : 'text-red-700 dark:text-red-300'}
            `}
        >
            {isEntrada ? '+' : '−'}

            {movimentacao.quantidade.toLocaleString('pt-BR')}
        </span>
    );
}

function MovimentacaoCard({
    movimentacao
}: MovimentacaoItemProps) {

    return (
        <article
            className="
                flex min-w-0 flex-col
                rounded-lg border border-gray-200
                dark:border-slate-700
                bg-white dark:bg-slate-800
                p-4 shadow-sm
            "
        >

            {/* Identificação */}

            <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-gray-500 dark:text-slate-400">
                    Movimentação #{movimentacao.id}
                </span>

                <TipoMovimentacaoBadge
                    movimentacao={movimentacao}
                />
            </div>

            {/* Produto */}

            <div className="mt-3 min-w-0">
                <h3 className="font-semibold wrap-anywhere text-gray-900 dark:text-slate-100">
                    {movimentacao.produtoNome}
                </h3>

                <p className="mt-1 text-xs text-gray-500 dark:text-slate-400">
                    ID do produto: {movimentacao.produtoId}
                </p>
            </div>

            {/* Quantidade e data */}

            <dl
                className="
                    mt-4 grid min-w-0 grid-cols-1
                    min-[360px]:grid-cols-2 gap-3
                    rounded-lg bg-gray-50
                    dark:bg-slate-900/50 p-3
                "
            >
                <div className="min-w-0">
                    <dt className="text-xs text-gray-500 dark:text-slate-400">
                        Quantidade
                    </dt>

                    <dd className="mt-1 text-lg">
                        <QuantidadeMovimentacao
                            movimentacao={movimentacao}
                        />
                    </dd>
                </div>

                <div className="min-w-0">
                    <dt className="text-xs text-gray-500 dark:text-slate-400">
                        Data e hora
                    </dt>

                    <dd className="mt-1 text-sm wrap-anywhere text-gray-700 dark:text-slate-300">
                        {formatarDataHora(
                            movimentacao.dataHora
                        )}
                    </dd>
                </div>
            </dl>

            {/* Observação */}

            <div
                className="
                    mt-4 min-w-0 flex-1
                    border-t border-gray-100
                    dark:border-slate-700 pt-3
                "
            >
                <p className="text-xs font-medium text-gray-500 dark:text-slate-400">
                    Observação
                </p>

                <p className="mt-1 text-sm wrap-anywhere text-gray-600 dark:text-slate-300">
                    {movimentacao.observacao?.trim() ||
                        'Nenhuma observação informada.'}
                </p>
            </div>
        </article>
    );
}

export default function MovimentacoesTable({
    movimentacoes,
    carregando,
    erro,
    onRetry
}: MovimentacoesTableProps) {

    // Ordenar sem modificar o array original

    const movimentacoesOrdenadas = [...movimentacoes]
        .sort((a, b) => {
            const diferencaData =
                b.dataHora.localeCompare(a.dataHora);

            if (diferencaData !== 0) {
                return diferencaData;
            }

            return b.id - a.id;
        });

    return (
        <section
            aria-labelledby="historico-movimentacoes-titulo"
            className="
                min-w-0 w-full overflow-hidden
                rounded-xl border border-gray-200
                dark:border-slate-700
                bg-white dark:bg-slate-800 shadow-sm
            "
        >

            {/* Cabeçalho */}

            <div
                className="
                    flex min-w-0 items-center
                    justify-between gap-3
                    border-b border-gray-200
                    dark:border-slate-700
                    p-4 sm:p-5
                "
            >
                <div className="min-w-0">
                    <h2
                        id="historico-movimentacoes-titulo"
                        className="
                            text-base sm:text-lg font-semibold
                            text-gray-900 dark:text-slate-100
                        "
                    >
                        Histórico de movimentações
                    </h2>

                    <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
                        {carregando
                            ? 'Carregando movimentações...'
                            : erro
                                ? 'Consulta indisponível'
                                : `${movimentacoes.length} movimentação(ões) encontrada(s)`}
                    </p>
                </div>

                <History
                    size={24}
                    className="shrink-0 text-gray-400 dark:text-slate-400"
                />
            </div>

            {carregando ? (

                /* Carregamento */

                <div
                    role="status"
                    className="
                        flex flex-col sm:flex-row
                        items-center justify-center
                        gap-3 px-4 py-10 sm:py-16
                        text-center text-sm
                        text-gray-500 dark:text-slate-400
                    "
                >
                    <LoaderCircle
                        size={24}
                        className="shrink-0 animate-spin"
                    />

                    Carregando movimentações...
                </div>

            ) : erro ? (

                /* Erro */

                <div
                    role="alert"
                    className="
                        flex min-w-0 flex-col items-center
                        justify-center gap-3
                        px-4 sm:px-6 py-10 sm:py-16
                        text-center
                    "
                >
                    <AlertTriangle
                        size={36}
                        className="text-red-500 dark:text-red-400"
                    />

                    <h3 className="font-medium text-gray-900 dark:text-slate-100">
                        Não foi possível carregar o histórico
                    </h3>

                    <p className="text-sm wrap-anywhere text-gray-500 dark:text-slate-400">
                        {erro}
                    </p>

                    <button
                        type="button"
                        onClick={onRetry}
                        className="
                            mt-2 flex min-h-11
                            w-full sm:w-auto
                            items-center justify-center gap-2
                            rounded-lg border border-gray-300
                            dark:border-slate-600
                            px-4 py-2 text-sm font-medium
                            text-gray-700 dark:text-slate-300
                            hover:bg-gray-50
                            dark:hover:bg-slate-700/50
                            transition-colors cursor-pointer
                            focus-visible:outline-2
                            focus-visible:outline-offset-2
                            focus-visible:outline-blue-500
                        "
                    >
                        <RefreshCw
                            size={16}
                            className="shrink-0"
                        />

                        Tentar novamente
                    </button>
                </div>

            ) : movimentacoesOrdenadas.length === 0 ? (

                /* Estado vazio */

                <div
                    className="
                        flex flex-col items-center
                        justify-center gap-3
                        px-4 sm:px-6 py-10 sm:py-16
                        text-center
                    "
                >
                    <div
                        className="
                            rounded-full bg-gray-100
                            dark:bg-slate-700
                            p-4 text-gray-400
                            dark:text-slate-400
                        "
                    >
                        <History size={32} />
                    </div>

                    <h3 className="font-medium text-gray-900 dark:text-slate-100">
                        Nenhuma movimentação encontrada
                    </h3>

                    <p className="text-sm text-gray-500 dark:text-slate-400">
                        Não existem movimentações para
                        os critérios selecionados.
                    </p>
                </div>

            ) : (
                <>

                    {/* Cards para celulares e tablets */}

                    <div
                        className="
                            grid min-w-0 grid-cols-1
                            sm:grid-cols-2
                            gap-3 p-3 sm:p-4
                            bg-gray-50/70
                            dark:bg-slate-900/30
                            lg:hidden
                        "
                    >
                        {movimentacoesOrdenadas.map(movimentacao => (
                            <MovimentacaoCard
                                key={movimentacao.id}
                                movimentacao={movimentacao}
                            />
                        ))}
                    </div>

                    {/* Tabela para computadores */}

                    <div
                        role="region"
                        aria-label="Tabela de movimentações de estoque"
                        tabIndex={0}
                        className="
                            hidden min-w-0 w-full
                            overflow-x-auto lg:block
                        "
                    >
                        <table className="w-full min-w-[850px] text-left text-sm">
                            <thead
                                className="
                                    border-b border-gray-200
                                    dark:border-slate-700
                                    bg-gray-50 dark:bg-slate-900/50
                                    text-xs font-semibold
                                    uppercase tracking-wide
                                    text-gray-600 dark:text-slate-300
                                "
                            >
                                <tr>
                                    <th scope="col" className="px-4 xl:px-5 py-4">
                                        ID
                                    </th>

                                    <th scope="col" className="px-4 xl:px-5 py-4">
                                        Data e hora
                                    </th>

                                    <th scope="col" className="px-4 xl:px-5 py-4">
                                        Produto
                                    </th>

                                    <th scope="col" className="px-4 xl:px-5 py-4">
                                        Tipo
                                    </th>

                                    <th scope="col" className="px-4 xl:px-5 py-4 text-right">
                                        Quantidade
                                    </th>

                                    <th scope="col" className="px-4 xl:px-5 py-4">
                                        Observação
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                                {movimentacoesOrdenadas.map(movimentacao => (
                                    <tr
                                        key={movimentacao.id}
                                        className="
                                            hover:bg-gray-50
                                            dark:hover:bg-slate-700/50
                                            transition-colors
                                        "
                                    >

                                        {/* ID */}

                                        <td className="whitespace-nowrap px-4 xl:px-5 py-4 text-gray-500 dark:text-slate-400">
                                            #{movimentacao.id}
                                        </td>

                                        {/* Data e hora */}

                                        <td className="whitespace-nowrap px-4 xl:px-5 py-4 text-gray-600 dark:text-slate-300">
                                            {formatarDataHora(
                                                movimentacao.dataHora
                                            )}
                                        </td>

                                        {/* Produto */}

                                        <td className="min-w-40 max-w-72 px-4 xl:px-5 py-4">
                                            <p className="font-medium wrap-anywhere text-gray-900 dark:text-slate-100">
                                                {movimentacao.produtoNome}
                                            </p>

                                            <p className="mt-1 text-xs text-gray-500 dark:text-slate-400">
                                                ID: {movimentacao.produtoId}
                                            </p>
                                        </td>

                                        {/* Tipo */}

                                        <td className="px-4 xl:px-5 py-4">
                                            <TipoMovimentacaoBadge
                                                movimentacao={movimentacao}
                                            />
                                        </td>

                                        {/* Quantidade */}

                                        <td className="whitespace-nowrap px-4 xl:px-5 py-4 text-right">
                                            <QuantidadeMovimentacao
                                                movimentacao={movimentacao}
                                            />
                                        </td>

                                        {/* Observação */}

                                        <td className="max-w-xs wrap-anywhere px-4 xl:px-5 py-4 text-gray-600 dark:text-slate-300">
                                            {movimentacao.observacao?.trim() || '—'}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Rodapé */}

                    <div
                        className="
                            border-t border-gray-200
                            dark:border-slate-700
                            px-4 sm:px-5 py-3 sm:py-4
                            text-sm text-gray-500
                            dark:text-slate-400
                        "
                    >
                        Exibindo {movimentacoesOrdenadas.length}
                        {' '}movimentação(ões)
                    </div>
                </>
            )}
        </section>
    );
}