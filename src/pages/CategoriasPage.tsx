import { useEffect, useState } from 'react';

import {
    Search,
    RefreshCw,
    Plus,
    Tags,
    Trash2,
    LoaderCircle,
    AlertTriangle,
    CheckCircle2,
    X
} from 'lucide-react';

import axios from 'axios';

import {
    listarCategorias
} from '../services/categoriaService';

import type {
    CategoriaResponse
} from '../types/categoria';

import CategoriaFormModal
    from '../components/categorias/CategoriaFormModal';

import ExcluirCategoriaModal
    from '../components/categorias/ExcluirCategoriaModal';

export default function CategoriasPage() {

    const [categorias, setCategorias] =
        useState<CategoriaResponse[]>([]);

    const [busca, setBusca] = useState('');

    const [carregando, setCarregando] = useState(true);

    const [erro, setErro] = useState('');

    const [sucesso, setSucesso] = useState('');

    const [atualizacao, setAtualizacao] = useState(0);

    const [modalCadastroAberto, setModalCadastroAberto] =
        useState(false);

    const [categoriaParaExcluir, setCategoriaParaExcluir] =
        useState<CategoriaResponse | null>(null);

    // Carregamento das categorias

    useEffect(() => {

        let ativo = true;

        async function carregarCategorias() {

            try {

                const dados = await listarCategorias();

                if (ativo) {
                    setCategorias(dados);
                }

            } catch (error) {

                if (!ativo) return;

                if (axios.isAxiosError(error)) {

                    if (!error.response) {

                        setErro(
                            'Não foi possível conectar ao servidor.'
                        );

                    } else if (error.response.status === 401) {

                        setErro(
                            'Sua sessão expirou. Faça login novamente.'
                        );

                    } else if (error.response.status === 403) {

                        setErro(
                            'Você não possui permissão para consultar categorias.'
                        );

                    } else {

                        setErro(
                            'Não foi possível carregar as categorias.'
                        );
                    }

                } else {

                    setErro('Ocorreu um erro inesperado.');
                }

            } finally {

                if (ativo) {
                    setCarregando(false);
                }
            }
        }

        carregarCategorias();

        return () => {
            ativo = false;
        };

    }, [atualizacao]);

    // Atualização da listagem

    function atualizarCategorias() {

        setCarregando(true);
        setErro('');
        setAtualizacao(valor => valor + 1);
    }

    // Cadastro bem-sucedido

    function handleCadastroSucesso() {

        setModalCadastroAberto(false);

        setSucesso('Categoria cadastrada com sucesso!');

        atualizarCategorias();
    }

    // Exclusão bem-sucedida

    function handleExclusaoSucesso() {

        setCategoriaParaExcluir(null);

        setSucesso('Categoria excluída com sucesso!');

        atualizarCategorias();
    }

    // Filtro e ordenação

    const buscaNormalizada = busca.trim().toLowerCase();

    const categoriasFiltradas = categorias
        .filter(categoria =>
            categoria.nome
                .toLowerCase()
                .includes(buscaNormalizada)
        )
        .sort((a, b) =>
            a.nome.localeCompare(b.nome, 'pt-BR')
        );

    return (
        <div className="space-y-6">

            {/* Cabeçalho */}

            <div
                className="
                    flex flex-wrap items-center
                    justify-between gap-4
                "
            >
                <div>
                    <h1
                        className="
                            text-2xl font-bold
                            text-gray-900
                            dark:text-slate-100
                        "
                    >
                        Categorias
                    </h1>

                    <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
                        Gerencie as categorias dos produtos
                        da papelaria.
                    </p>
                </div>

                <div className="flex items-center gap-3">

                    <button
                        type="button"
                        onClick={atualizarCategorias}
                        disabled={carregando}
                        className="
                            flex items-center gap-2
                            rounded-lg border border-gray-300
                            bg-white px-4 py-2
                            text-sm font-medium text-gray-700
                            hover:bg-gray-50
                            disabled:opacity-50
                            dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 transition-colors
                        "
                    >
                        <RefreshCw
                            size={16}
                            className={
                                carregando ? 'animate-spin' : ''
                            }
                        />

                        Atualizar
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            setSucesso('');
                            setModalCadastroAberto(true);
                        }}
                        className="
                            flex items-center gap-2
                            rounded-lg bg-slate-800
                            px-4 py-2 text-sm font-medium
                            text-white hover:bg-slate-700
                            dark:bg-blue-600 dark:hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 transition-colors
                        "
                    >
                        <Plus size={18} />

                        Nova categoria
                    </button>
                </div>
            </div>

            {/* Mensagem de sucesso */}

            {sucesso && (
                <div
                    role="status"
                    className="
                        flex items-center justify-between
                        gap-3 rounded-lg border
                        border-green-200 bg-green-50
                        p-4 text-sm text-green-700
                        dark:border-green-900 dark:bg-green-950/50 dark:text-green-300
                    "
                >
                    <div className="flex items-center gap-2">

                        <CheckCircle2
                            size={20}
                            className="shrink-0"
                        />

                        {sucesso}
                    </div>

                    <button
                        type="button"
                        onClick={() => setSucesso('')}
                        aria-label="Fechar mensagem de sucesso"
                        className="
                            rounded p-1
                            hover:bg-green-100
                            dark:hover:bg-green-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 transition-colors
                        "
                    >
                        <X size={18} />
                    </button>
                </div>
            )}

            {/* Filtro de busca */}

            <div
                className="
                    rounded-xl border border-gray-200
                    bg-white p-5 shadow-sm
                    dark:border-slate-700 dark:bg-slate-800
                "
            >
                <label
                    htmlFor="busca-categoria"
                    className="
                        mb-2 block text-sm
                        font-medium text-gray-700
                        dark:text-slate-300
                    "
                >
                    Buscar categoria
                </label>

                <div className="flex flex-wrap gap-3">

                    <div className="relative min-w-48 flex-1">

                        <Search
                            size={18}
                            className="
                                absolute left-3 top-1/2
                                -translate-y-1/2
                                text-gray-400
                                dark:text-slate-400
                            "
                        />

                        <input
                            id="busca-categoria"
                            type="text"
                            value={busca}
                            onChange={event =>
                                setBusca(event.target.value)
                            }
                            placeholder="Nome da categoria"
                            className="
                                w-full rounded-lg border
                                border-gray-300 py-2.5
                                pl-10 pr-3 text-sm
                                outline-none
                                focus:border-slate-500
                                dark:border-slate-600 dark:focus:border-blue-500 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-400 focus:ring-2 focus:ring-blue-500/50
                            "
                        />
                    </div>

                    <button
                        type="button"
                        onClick={() => setBusca('')}
                        className="
                            rounded-lg border border-gray-300
                            px-5 py-2.5 text-sm font-medium
                            text-gray-700 hover:bg-gray-50
                            dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 transition-colors
                        "
                    >
                        Limpar busca
                    </button>
                </div>
            </div>

            {/* Carregamento */}

            {carregando && (
                <div
                    role="status"
                    className="
                        flex flex-col items-center
                        justify-center gap-3 rounded-xl
                        border border-gray-200
                        bg-white p-12
                        dark:border-slate-700 dark:bg-slate-800
                    "
                >
                    <LoaderCircle
                        size={32}
                        className="
                            animate-spin text-slate-600
                            dark:text-slate-300
                        "
                    />

                    <p className="text-sm text-gray-500 dark:text-slate-400">
                        Carregando categorias...
                    </p>
                </div>
            )}

            {/* Mensagem de erro */}

            {!carregando && erro && (
                <div
                    role="alert"
                    className="
                        rounded-xl border border-red-200
                        bg-red-50 p-5
                        dark:border-red-900 dark:bg-red-950/50
                    "
                >
                    <div
                        className="
                            flex items-center gap-2
                            text-sm text-red-700
                            dark:text-red-300
                        "
                    >
                        <AlertTriangle
                            size={20}
                            className="shrink-0"
                        />

                        {erro}
                    </div>

                    <button
                        type="button"
                        onClick={atualizarCategorias}
                        className="
                            mt-4 rounded-lg border
                            border-red-200 bg-white
                            px-4 py-2 text-sm
                            font-medium text-red-700
                            hover:bg-red-100
                            dark:border-red-900 dark:text-red-300 dark:hover:bg-red-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 transition-colors dark:bg-red-950
                        "
                    >
                        Tentar novamente
                    </button>
                </div>
            )}

            {/* Listagem */}

            {!carregando && !erro && (
                <div
                    className="
                        overflow-hidden rounded-xl
                        border border-gray-200
                        bg-white shadow-sm
                        dark:border-slate-700 dark:bg-slate-800
                    "
                >

                    {/* Cabeçalho da tabela */}

                    <div
                        className="
                            flex items-center
                            justify-between
                            border-b border-gray-200 p-5
                            dark:border-slate-700
                        "
                    >
                        <div>
                            <h2
                                className="
                                    font-semibold text-gray-900
                                    dark:text-slate-100
                                "
                            >
                                Categorias cadastradas
                            </h2>

                            <p
                                className="
                                    mt-1 text-sm text-gray-500
                                    dark:text-slate-400
                                "
                            >
                                {categoriasFiltradas.length}
                                {' '}categoria(s) encontrada(s).
                            </p>
                        </div>

                        <Tags
                            size={22}
                            className="text-gray-400 dark:text-slate-400"
                        />
                    </div>

                    {categoriasFiltradas.length === 0 ? (

                        /* Estado vazio */

                        <div
                            className="
                                flex flex-col items-center
                                justify-center gap-3 p-12
                                text-center
                            "
                        >
                            <Tags
                                size={40}
                                className="text-gray-300 dark:text-slate-500"
                            />

                            <h3
                                className="
                                    font-medium text-gray-700
                                    dark:text-slate-300
                                "
                            >
                                {categorias.length === 0
                                    ? 'Nenhuma categoria cadastrada'
                                    : 'Nenhuma categoria encontrada'}
                            </h3>

                            <p className="text-sm text-gray-500 dark:text-slate-400">
                                {categorias.length === 0
                                    ? 'Cadastre uma categoria para começar.'
                                    : 'Tente utilizar outro termo na busca.'}
                            </p>

                            <button
                                type="button"
                                onClick={() => {
                                    if (categorias.length === 0) {
                                        setSucesso('');
                                        setModalCadastroAberto(true);
                                    } else {
                                        setBusca('');
                                    }
                                }}
                                className="
                                    mt-2 rounded-lg border
                                    border-gray-300 px-4 py-2
                                    text-sm font-medium
                                    text-gray-700
                                    hover:bg-gray-50
                                    dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 transition-colors
                                "
                            >
                                {categorias.length === 0
                                    ? 'Nova categoria'
                                    : 'Limpar busca'}
                            </button>
                        </div>

                    ) : (

                        /* Tabela */

                        <div className="overflow-x-auto">

                            <table className="w-full text-left">

                                <thead
                                    className="
                                        bg-gray-50 text-xs
                                        font-medium text-gray-600
                                        dark:bg-slate-900/50 dark:text-slate-300
                                    "
                                >
                                    <tr>
                                        <th className="px-5 py-4">
                                            ID
                                        </th>

                                        <th className="px-5 py-4">
                                            Categoria
                                        </th>

                                        <th className="px-5 py-4">
                                            Descrição
                                        </th>

                                        <th
                                            className="
                                                px-5 py-4
                                                text-center
                                            "
                                        >
                                            Ações
                                        </th>
                                    </tr>
                                </thead>

                                <tbody
                                    className="
                                        divide-y divide-gray-200
                                        dark:divide-slate-700
                                    "
                                >
                                    {categoriasFiltradas.map(
                                        categoria => (
                                            <tr
                                                key={categoria.id}
                                                className="
                                                    hover:bg-gray-50
                                                    dark:hover:bg-slate-700/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 transition-colors
                                                "
                                            >
                                                <td
                                                    className="
                                                        px-5 py-4
                                                        text-sm
                                                        text-gray-500
                                                        dark:text-slate-400
                                                    "
                                                >
                                                    #{categoria.id}
                                                </td>

                                                <td
                                                    className="
                                                        px-5 py-4
                                                    "
                                                >
                                                    <div
                                                        className="
                                                            flex items-center
                                                            gap-3
                                                        "
                                                    >
                                                        <div
                                                            className="
                                                                shrink-0 rounded-lg
                                                                bg-slate-100 p-2
                                                                text-slate-600
                                                                dark:bg-slate-700 dark:text-slate-300
                                                            "
                                                        >
                                                            <Tags size={18} />
                                                        </div>

                                                        <span
                                                            className="
                                                                break-words
                                                                text-sm font-medium
                                                                text-gray-900
                                                                dark:text-slate-100
                                                            "
                                                        >
                                                            {categoria.nome}
                                                        </span>
                                                    </div>
                                                </td>

                                                <td
                                                    className="
                                                        max-w-md break-words
                                                        px-5 py-4 text-sm
                                                        text-gray-600
                                                        dark:text-slate-300
                                                    "
                                                >
                                                    {categoria.descricao || '—'}
                                                </td>

                                                <td
                                                    className="
                                                        px-5 py-4
                                                        text-center
                                                    "
                                                >
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setSucesso('');
                                                            setCategoriaParaExcluir(
                                                                categoria
                                                            );
                                                        }}
                                                        title="Excluir categoria"
                                                        aria-label={
                                                            `Excluir categoria ${categoria.nome}`
                                                        }
                                                        className="
                                                            rounded-lg p-2
                                                            text-red-600
                                                            hover:bg-red-50
                                                            dark:text-red-400 dark:hover:bg-red-950/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 transition-colors
                                                        "
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                </td>
                                            </tr>
                                        )
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* Rodapé da tabela */}

                    <div
                        className="
                            border-t border-gray-200
                            px-5 py-4 text-sm
                            text-gray-500
                            dark:border-slate-700 dark:text-slate-400
                        "
                    >
                        Exibindo {categoriasFiltradas.length}
                        {' '}de {categorias.length} categorias.
                    </div>
                </div>
            )}

            {/* Modal de cadastro */}

            {modalCadastroAberto && (
                <CategoriaFormModal
                    onClose={() =>
                        setModalCadastroAberto(false)
                    }
                    onSuccess={handleCadastroSucesso}
                />
            )}

            {/* Modal de exclusão */}

            {categoriaParaExcluir && (
                <ExcluirCategoriaModal
                    categoria={categoriaParaExcluir}
                    onClose={() =>
                        setCategoriaParaExcluir(null)
                    }
                    onSuccess={handleExclusaoSucesso}
                />
            )}
        </div>
    );
}