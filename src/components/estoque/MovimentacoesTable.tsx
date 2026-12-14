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
            className="
                overflow-hidden rounded-xl
                border border-gray-200 bg-white
                shadow-sm
            "
        >

            {/* Cabeçalho */}

            <div
                className="
                    flex items-center justify-between
                    border-b border-gray-200 p-5
                "
            >
                <div>
                    <h2
                        className="
                            text-lg font-semibold
                            text-gray-900
                        "
                    >
                        Histórico de movimentações
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        {carregando
                            ? 'Carregando movimentações...'
                            : erro
                                ? 'Consulta indisponível'
                                : `${movimentacoes.length} movimentação(ões) encontrada(s)`}
                    </p>
                </div>

                <History
                    size={24}
                    className="text-gray-400"
                />
            </div>

            {/* Carregamento */}

            {carregando ? (

                <div
                    role="status"
                    className="
                        flex items-center justify-center
                        gap-3 py-16 text-sm text-gray-500
                    "
                >
                    <LoaderCircle
                        size={24}
                        className="animate-spin"
                    />

                    Carregando movimentações...
                </div>

            ) : erro ? (

                /* Erro */

                <div
                    role="alert"
                    className="
                        flex flex-col items-center
                        justify-center gap-3 px-6 py-16
                        text-center
                    "
                >
                    <AlertTriangle
                        size={36}
                        className="text-red-500"
                    />

                    <h3 className="font-medium text-gray-900">
                        Não foi possível carregar o histórico
                    </h3>

                    <p className="text-sm text-gray-500">
                        {erro}
                    </p>

                    <button
                        type="button"
                        onClick={onRetry}
                        className="
                            mt-2 flex items-center gap-2
                            rounded-lg border border-gray-300
                            px-4 py-2 text-sm font-medium
                            text-gray-700 hover:bg-gray-50
                        "
                    >
                        <RefreshCw size={16} />

                        Tentar novamente
                    </button>
                </div>

            ) : movimentacoesOrdenadas.length === 0 ? (

                /* Estado vazio */

                <div
                    className="
                        flex flex-col items-center
                        justify-center gap-3 px-6 py-16
                        text-center
                    "
                >
                    <div
                        className="
                            rounded-full bg-gray-100
                            p-4 text-gray-400
                        "
                    >
                        <History size={32} />
                    </div>

                    <h3 className="font-medium text-gray-900">
                        Nenhuma movimentação encontrada
                    </h3>

                    <p className="text-sm text-gray-500">
                        Não existem movimentações para
                        os critérios selecionados.
                    </p>
                </div>

            ) : (

                /* Tabela */

                <>
                    <div className="overflow-x-auto">

                        <table
                            className="
                                w-full min-w-[850px]
                                text-left text-sm
                            "
                        >
                            <thead
                                className="
                                    border-b border-gray-200
                                    bg-gray-50 text-xs
                                    font-semibold uppercase
                                    tracking-wide text-gray-600
                                "
                            >
                                <tr>
                                    <th scope="col" className="px-5 py-4">
                                        ID
                                    </th>

                                    <th scope="col" className="px-5 py-4">
                                        Data e hora
                                    </th>

                                    <th scope="col" className="px-5 py-4">
                                        Produto
                                    </th>

                                    <th scope="col" className="px-5 py-4">
                                        Tipo
                                    </th>

                                    <th
                                        scope="col"
                                        className="px-5 py-4 text-right"
                                    >
                                        Quantidade
                                    </th>

                                    <th scope="col" className="px-5 py-4">
                                        Observação
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100">

                                {movimentacoesOrdenadas.map(
                                    movimentacao => {

                                        const isEntrada =
                                            movimentacao.tipoMovimentacao
                                            === 'ENTRADA';

                                        const IconeMovimentacao =
                                            isEntrada
                                                ? ArrowDownToLine
                                                : ArrowUpFromLine;

                                        return (
                                            <tr
                                                key={movimentacao.id}
                                                className="hover:bg-gray-50"
                                            >

                                                {/* ID */}

                                                <td
                                                    className="
                                                        whitespace-nowrap
                                                        px-5 py-4
                                                        text-gray-500
                                                    "
                                                >
                                                    #{movimentacao.id}
                                                </td>

                                                {/* Data e hora */}

                                                <td
                                                    className="
                                                        whitespace-nowrap
                                                        px-5 py-4
                                                        text-gray-600
                                                    "
                                                >
                                                    {formatarDataHora(
                                                        movimentacao.dataHora
                                                    )}
                                                </td>

                                                {/* Produto */}

                                                <td className="px-5 py-4">

                                                    <p
                                                        className="
                                                            font-medium
                                                            text-gray-900
                                                        "
                                                    >
                                                        {movimentacao.produtoNome}
                                                    </p>

                                                    <p
                                                        className="
                                                            mt-1 text-xs
                                                            text-gray-500
                                                        "
                                                    >
                                                        ID: {movimentacao.produtoId}
                                                    </p>
                                                </td>

                                                {/* Tipo */}

                                                <td className="px-5 py-4">

                                                    <span
                                                        className={`
                                                            inline-flex
                                                            items-center gap-1.5
                                                            whitespace-nowrap
                                                            rounded-full
                                                            px-2.5 py-1
                                                            text-xs font-medium
                                                            ${isEntrada
                                                                ? 'bg-green-100 text-green-700'
                                                                : 'bg-red-100 text-red-700'}
                                                        `}
                                                    >
                                                        <IconeMovimentacao
                                                            size={14}
                                                        />

                                                        {isEntrada
                                                            ? 'Entrada'
                                                            : 'Saída'}
                                                    </span>
                                                </td>

                                                {/* Quantidade */}

                                                <td
                                                    className={`
                                                        whitespace-nowrap
                                                        px-5 py-4 text-right
                                                        font-semibold
                                                        tabular-nums
                                                        ${isEntrada
                                                            ? 'text-green-700'
                                                            : 'text-red-700'}
                                                    `}
                                                >
                                                    {isEntrada ? '+' : '−'}

                                                    {movimentacao.quantidade
                                                        .toLocaleString('pt-BR')}
                                                </td>

                                                {/* Observação */}

                                                <td
                                                    className="
                                                        max-w-xs break-words
                                                        px-5 py-4
                                                        text-gray-600
                                                    "
                                                >
                                                    {movimentacao.observacao
                                                        ?.trim() || '—'}
                                                </td>
                                            </tr>
                                        );
                                    }
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Rodapé */}

                    <div
                        className="
                            border-t border-gray-200
                            px-5 py-4 text-sm text-gray-500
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