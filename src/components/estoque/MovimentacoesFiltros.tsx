import { useState } from 'react';
import type { FormEvent } from 'react';

import {
    ListFilter,
    Search,
    X,
    AlertTriangle
} from 'lucide-react';

import type { ProdutoResponse } from '../../types/produto';

import type {
    MovimentacaoFiltros,
    TipoMovimentacao
} from '../../types/movimentacao';

interface MovimentacoesFiltrosProps {
    produtos: ProdutoResponse[];
    carregando: boolean;
    onAplicar: (filtros: MovimentacaoFiltros) => void;
    onLimpar: () => void;
}

const classeCampo = `
    min-w-0 w-full max-w-full min-h-11
    rounded-lg border border-gray-300
    dark:border-slate-600
    bg-white dark:bg-slate-900
    px-3 py-2.5 text-base sm:text-sm
    text-gray-700 dark:text-slate-100
    outline-none
    focus:border-slate-500
    dark:focus:border-blue-500
    focus:ring-2 focus:ring-blue-500/40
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
    flex min-h-11 min-w-0 w-full sm:w-auto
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

export default function MovimentacoesFiltros({
    produtos,
    carregando,
    onAplicar,
    onLimpar
}: MovimentacoesFiltrosProps) {

    const [produtoId, setProdutoId] = useState('');

    const [tipoMovimentacao, setTipoMovimentacao] =
        useState<TipoMovimentacao | 'TODOS'>('TODOS');

    const [dataInicial, setDataInicial] = useState('');
    const [dataFinal, setDataFinal] = useState('');

    // Ordenar produtos sem modificar o array original

    const produtosOrdenados = [...produtos].sort(
        (a, b) => a.nome.localeCompare(b.nome, 'pt-BR')
    );

    // Validação do período

    const periodoIncompleto =
        (!!dataInicial && !dataFinal) ||
        (!dataInicial && !!dataFinal);

    const periodoInvalido =
        !!dataInicial &&
        !!dataFinal &&
        dataInicial > dataFinal;

    const erro = periodoIncompleto
        ? 'Informe as datas inicial e final.'
        : periodoInvalido
            ? 'A data inicial não pode ser posterior à data final.'
            : '';

    const possuiFiltros =
        produtoId !== '' ||
        tipoMovimentacao !== 'TODOS' ||
        dataInicial !== '' ||
        dataFinal !== '';

    // Aplicar filtros

    function handleSubmit(
        event: FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        if (carregando || erro) {
            return;
        }

        onAplicar({
            produtoId,
            tipoMovimentacao,
            dataInicial,
            dataFinal
        });
    }

    // Limpar filtros

    function limparFiltros() {
        setProdutoId('');
        setTipoMovimentacao('TODOS');
        setDataInicial('');
        setDataFinal('');

        onLimpar();
    }

    return (
        <section
            className="
                min-w-0 w-full rounded-xl
                border border-gray-200
                dark:border-slate-700
                bg-white dark:bg-slate-800
                p-4 sm:p-5 shadow-sm
            "
        >

            {/* Cabeçalho */}

            <div className="mb-4 sm:mb-5 flex items-center gap-2">
                <ListFilter
                    size={20}
                    className="
                        shrink-0 text-gray-500
                        dark:text-slate-400
                    "
                />

                <h2 className="text-base font-semibold text-gray-900 dark:text-slate-100">
                    Filtros de movimentações
                </h2>
            </div>

            <form
                onSubmit={handleSubmit}
                className="min-w-0"
            >
                <div
                    className="
                        grid min-w-0 grid-cols-1
                        sm:grid-cols-2 xl:grid-cols-4
                        gap-3 sm:gap-4
                    "
                >

                    {/* Produto */}

                    <div className="min-w-0">
                        <label
                            htmlFor="filtro-movimentacao-produto"
                            className={classeLabel}
                        >
                            Produto
                        </label>

                        <select
                            id="filtro-movimentacao-produto"
                            value={produtoId}
                            onChange={event =>
                                setProdutoId(event.target.value)
                            }
                            disabled={carregando}
                            className={classeCampo}
                        >
                            <option value="">
                                Todos os produtos
                            </option>

                            {produtosOrdenados.map(produto => (
                                <option
                                    key={produto.id}
                                    value={produto.id}
                                >
                                    {produto.nome}

                                    {produto.codigo
                                        ? ` — ${produto.codigo}`
                                        : ''}

                                    {!produto.ativo
                                        ? ' (Inativo)'
                                        : ''}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Tipo de movimentação */}

                    <div className="min-w-0">
                        <label
                            htmlFor="filtro-movimentacao-tipo"
                            className={classeLabel}
                        >
                            Tipo de movimentação
                        </label>

                        <select
                            id="filtro-movimentacao-tipo"
                            value={tipoMovimentacao}
                            onChange={event =>
                                setTipoMovimentacao(
                                    event.target.value as
                                        TipoMovimentacao | 'TODOS'
                                )
                            }
                            disabled={carregando}
                            className={classeCampo}
                        >
                            <option value="TODOS">
                                Todos os tipos
                            </option>

                            <option value="ENTRADA">
                                Entrada
                            </option>

                            <option value="SAIDA">
                                Saída
                            </option>
                        </select>
                    </div>

                    {/* Data inicial */}

                    <div className="min-w-0">
                        <label
                            htmlFor="filtro-movimentacao-inicio"
                            className={classeLabel}
                        >
                            Data inicial
                        </label>

                        <input
                            id="filtro-movimentacao-inicio"
                            type="date"
                            value={dataInicial}
                            onChange={event =>
                                setDataInicial(event.target.value)
                            }
                            disabled={carregando}
                            className={classeCampo}
                        />
                    </div>

                    {/* Data final */}

                    <div className="min-w-0">
                        <label
                            htmlFor="filtro-movimentacao-fim"
                            className={classeLabel}
                        >
                            Data final
                        </label>

                        <input
                            id="filtro-movimentacao-fim"
                            type="date"
                            value={dataFinal}
                            onChange={event =>
                                setDataFinal(event.target.value)
                            }
                            disabled={carregando}
                            className={classeCampo}
                        />
                    </div>
                </div>

                {/* Erro de validação */}

                {erro && (
                    <div
                        role="alert"
                        className="
                            mt-4 flex min-w-0
                            items-start gap-2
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
                            {erro}
                        </span>
                    </div>
                )}

                {/* Botões */}

                <div
                    className="
                        mt-4 sm:mt-5 grid grid-cols-1
                        min-[360px]:grid-cols-2
                        sm:flex sm:flex-wrap
                        sm:items-center sm:justify-end
                        gap-2 sm:gap-3
                        border-t border-gray-100
                        dark:border-slate-700 pt-4
                    "
                >
                    <button
                        type="button"
                        onClick={limparFiltros}
                        disabled={carregando}
                        className={`
                            ${classeBotao}
                            border border-gray-300
                            dark:border-slate-600
                            text-gray-700 dark:text-slate-300
                            hover:bg-gray-50
                            dark:hover:bg-slate-700/50
                        `}
                    >
                        <X size={16} className="shrink-0" />

                        Limpar filtros
                    </button>

                    <button
                        type="submit"
                        disabled={carregando || !!erro}
                        className={`
                            ${classeBotao}
                            bg-slate-800 dark:bg-blue-600
                            text-white hover:bg-slate-700
                            dark:hover:bg-blue-700
                        `}
                    >
                        <Search size={16} className="shrink-0" />

                        {carregando
                            ? 'Consultando...'
                            : 'Aplicar filtros'}
                    </button>
                </div>

                {possuiFiltros && (
                    <p className="mt-3 text-xs text-gray-500 dark:text-slate-400">
                        Clique em Aplicar filtros para atualizar
                        os resultados com os critérios selecionados.
                    </p>
                )}
            </form>
        </section>
    );
}