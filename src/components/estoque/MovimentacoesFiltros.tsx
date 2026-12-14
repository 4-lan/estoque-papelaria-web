import { useState } from 'react';
import type { FormEvent } from 'react';

import {
    ListFilter,
    Search,
    X,
    AlertTriangle
} from 'lucide-react';

import type {
    ProdutoResponse
} from '../../types/produto';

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

    const classeCampo = `
        w-full rounded-lg border border-gray-300
        bg-white px-3 py-2.5 text-sm
        text-gray-700 outline-none
        focus:border-slate-500
        disabled:bg-gray-100
    `;

    return (
        <section
            className="
                rounded-xl border border-gray-200
                bg-white p-5 shadow-sm
            "
        >

            {/* Cabeçalho */}

            <div className="mb-5 flex items-center gap-2">

                <ListFilter
                    size={20}
                    className="text-gray-500"
                />

                <h2
                    className="
                        text-base font-semibold
                        text-gray-900
                    "
                >
                    Filtros de movimentações
                </h2>
            </div>

            <form onSubmit={handleSubmit}>

                <div
                    className="
                        grid grid-cols-1 gap-4
                        md:grid-cols-2 xl:grid-cols-4
                    "
                >

                    {/* Produto */}

                    <div>
                        <label
                            htmlFor="filtro-movimentacao-produto"
                            className="
                                mb-1 block text-sm
                                font-medium text-gray-700
                            "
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

                    <div>
                        <label
                            htmlFor="filtro-movimentacao-tipo"
                            className="
                                mb-1 block text-sm
                                font-medium text-gray-700
                            "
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

                    <div>
                        <label
                            htmlFor="filtro-movimentacao-inicio"
                            className="
                                mb-1 block text-sm
                                font-medium text-gray-700
                            "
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

                    <div>
                        <label
                            htmlFor="filtro-movimentacao-fim"
                            className="
                                mb-1 block text-sm
                                font-medium text-gray-700
                            "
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
                            mt-4 flex items-center gap-2
                            rounded-lg border border-red-200
                            bg-red-50 p-3 text-sm text-red-700
                        "
                    >
                        <AlertTriangle
                            size={18}
                            className="shrink-0"
                        />

                        {erro}
                    </div>
                )}

                {/* Botões */}

                <div
                    className="
                        mt-5 flex flex-wrap items-center
                        justify-end gap-3
                        border-t border-gray-100 pt-4
                    "
                >
                    <button
                        type="button"
                        onClick={limparFiltros}
                        disabled={carregando}
                        className="
                            flex items-center gap-2
                            rounded-lg border border-gray-300
                            px-4 py-2.5 text-sm font-medium
                            text-gray-700 hover:bg-gray-50
                            disabled:cursor-not-allowed
                            disabled:opacity-50
                        "
                    >
                        <X size={16} />

                        Limpar filtros
                    </button>

                    <button
                        type="submit"
                        disabled={carregando || !!erro}
                        className="
                            flex items-center gap-2
                            rounded-lg bg-slate-800
                            px-4 py-2.5 text-sm font-medium
                            text-white hover:bg-slate-700
                            disabled:cursor-not-allowed
                            disabled:opacity-50
                        "
                    >
                        <Search size={16} />

                        {carregando
                            ? 'Consultando...'
                            : 'Aplicar filtros'}
                    </button>
                </div>

                {possuiFiltros && (
                    <p className="mt-3 text-xs text-gray-500">
                        Clique em Aplicar filtros para atualizar
                        os resultados com os critérios selecionados.
                    </p>
                )}
            </form>
        </section>
    );
}