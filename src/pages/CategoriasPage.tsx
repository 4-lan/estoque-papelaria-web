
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

import { useAuth } from '../hooks/useAuth';

import { listarCategorias } from '../services/categoriaService';

import type { CategoriaResponse } from '../types/categoria';

import CategoriaFormModal from '../components/categorias/CategoriaFormModal';
import ExcluirCategoriaModal from '../components/categorias/ExcluirCategoriaModal';

const classeBotaoSecundario = `
    inline-flex min-h-11 min-w-0
    items-center justify-center gap-2
    rounded-lg border border-gray-300
    bg-white px-3 sm:px-4 py-2
    text-sm font-medium text-gray-700
    hover:bg-gray-50
    dark:border-slate-600 dark:bg-slate-800
    dark:text-slate-300 dark:hover:bg-slate-700/50
    disabled:opacity-50 disabled:cursor-not-allowed
    focus-visible:outline-2
    focus-visible:outline-offset-2
    focus-visible:outline-blue-500
    transition-colors cursor-pointer
`;

const classeBotaoPrimario = `
    inline-flex min-h-11 min-w-0
    items-center justify-center gap-2
    rounded-lg bg-slate-800
    px-3 sm:px-4 py-2
    text-sm font-medium text-white
    hover:bg-slate-700
    dark:bg-blue-600 dark:hover:bg-blue-700
    focus-visible:outline-2
    focus-visible:outline-offset-2
    focus-visible:outline-blue-500
    transition-colors cursor-pointer
`;

interface CategoriaAcaoProps {
    categoria: CategoriaResponse;
    mobile?: boolean;
    onExcluir: (categoria: CategoriaResponse) => void;
}

function CategoriaAcao({
    categoria,
    mobile = false,
    onExcluir
}: CategoriaAcaoProps) {
    return (
        <button
            type="button"
            onClick={() => onExcluir(categoria)}
            title="Excluir categoria"
            aria-label={`Excluir categoria ${categoria.nome}`}
            className={`
                inline-flex min-h-11 items-center
                justify-center gap-2 rounded-lg p-2
                text-sm font-medium text-red-600
                hover:bg-red-50
                dark:text-red-400 dark:hover:bg-red-950/50
                focus-visible:outline-2
                focus-visible:outline-offset-2
                focus-visible:outline-blue-500
                transition-colors cursor-pointer
                ${mobile
                    ? 'w-full border border-red-200 dark:border-red-900'
                    : 'min-w-11'}
            `}
        >
            <Trash2 size={18} className="shrink-0" />

            {mobile && <span>Excluir categoria</span>}
        </button>
    );
}

export default function CategoriasPage() {
    const { usuario } = useAuth();

    // Permissões de gerenciamento

    const podeCadastrarCategorias =
        usuario?.perfil === 'ADMIN' ||
        usuario?.perfil === 'FUNCIONARIO';

    const podeExcluirCategorias =
        usuario?.perfil === 'ADMIN';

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

        void carregarCategorias();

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

    // Controle dos modais

    function abrirCadastro() {
        if (!podeCadastrarCategorias) {
            return;
        }

        setSucesso('');
        setModalCadastroAberto(true);
    }

    function abrirExclusao(categoria: CategoriaResponse) {
        if (!podeExcluirCategorias) {
            return;
        }

        setSucesso('');
        setCategoriaParaExcluir(categoria);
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
        <div className="min-w-0 w-full space-y-4 sm:space-y-6">

            {/* Cabeçalho */}

            <div
                className="
                    flex flex-col gap-4
                    sm:flex-row sm:flex-wrap
                    sm:items-center sm:justify-between
                "
            >
                <div className="min-w-0">
                    <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-slate-100">
                        Categorias
                    </h1>

                    <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
                        {podeExcluirCategorias
                            ? 'Gerencie as categorias dos produtos da papelaria.'
                            : 'Consulte e cadastre categorias dos produtos da papelaria.'}
                    </p>
                </div>

                <div
                    className={`
                        grid w-full gap-2
                        sm:flex sm:w-auto
                        sm:items-center sm:gap-3
                        ${podeCadastrarCategorias
                            ? 'grid-cols-2'
                            : 'grid-cols-1'}
                    `}
                >
                    <button
                        type="button"
                        onClick={atualizarCategorias}
                        disabled={carregando}
                        className={classeBotaoSecundario}
                    >
                        <RefreshCw
                            size={16}
                            className={`
                                shrink-0
                                ${carregando ? 'animate-spin' : ''}
                            `}
                        />

                        Atualizar
                    </button>

                    {podeCadastrarCategorias && (
                        <button
                            type="button"
                            onClick={abrirCadastro}
                            className={classeBotaoPrimario}
                        >
                            <Plus size={18} className="shrink-0" />

                            Nova categoria
                        </button>
                    )}
                </div>
            </div>

            {/* Mensagem de sucesso */}

            {sucesso && (
                <div
                    role="status"
                    className="
                        flex items-start justify-between gap-3
                        rounded-lg border
                        border-green-200 dark:border-green-900
                        bg-green-50 dark:bg-green-950/50
                        p-3 sm:p-4 text-sm
                        text-green-700 dark:text-green-300
                    "
                >
                    <div className="flex min-w-0 items-start gap-2">
                        <CheckCircle2
                            size={20}
                            className="shrink-0"
                        />

                        <span className="min-w-0 wrap-break-word">
                            {sucesso}
                        </span>
                    </div>

                    <button
                        type="button"
                        onClick={() => setSucesso('')}
                        aria-label="Fechar mensagem de sucesso"
                        className="
                            shrink-0 rounded p-1
                            hover:bg-green-100
                            dark:hover:bg-green-900
                            focus-visible:outline-2
                            focus-visible:outline-offset-2
                            focus-visible:outline-blue-500
                            transition-colors cursor-pointer
                        "
                    >
                        <X size={18} />
                    </button>
                </div>
            )}

            {/* Filtro de busca */}

            <div
                className="
                    min-w-0 rounded-xl border
                    border-gray-200 dark:border-slate-700
                    bg-white dark:bg-slate-800
                    p-4 sm:p-5 shadow-sm
                "
            >
                <label
                    htmlFor="busca-categoria"
                    className="
                        mb-2 block text-sm font-medium
                        text-gray-700 dark:text-slate-300
                    "
                >
                    Buscar categoria
                </label>

                <div
                    className="
                        flex min-w-0 flex-col gap-3
                        sm:flex-row sm:items-center
                    "
                >
                    <div className="relative min-w-0 flex-1">
                        <Search
                            size={18}
                            className="
                                pointer-events-none absolute
                                left-3 top-1/2 -translate-y-1/2
                                text-gray-400 dark:text-slate-400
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
                                min-w-0 w-full rounded-lg border
                                border-gray-300 dark:border-slate-600
                                bg-white dark:bg-slate-900
                                py-2.5 pl-10 pr-3
                                text-base sm:text-sm
                                text-slate-800 dark:text-slate-100
                                placeholder:text-gray-400
                                dark:placeholder:text-slate-400
                                outline-none
                                focus:border-slate-500
                                dark:focus:border-blue-500
                                focus:ring-2 focus:ring-blue-500/50
                            "
                        />
                    </div>

                    <button
                        type="button"
                        onClick={() => setBusca('')}
                        className={`
                            ${classeBotaoSecundario}
                            w-full sm:w-auto
                        `}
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
                        dark:border-slate-700
                        bg-white dark:bg-slate-800
                        p-8 sm:p-12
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
                        min-w-0 rounded-xl border
                        border-red-200 dark:border-red-900
                        bg-red-50 dark:bg-red-950/50
                        p-4 sm:p-5
                    "
                >
                    <div
                        className="
                            flex items-start gap-2
                            text-sm text-red-700
                            dark:text-red-300
                        "
                    >
                        <AlertTriangle
                            size={20}
                            className="shrink-0"
                        />

                        <span className="min-w-0 wrap-break-word">
                            {erro}
                        </span>
                    </div>

                    <button
                        type="button"
                        onClick={atualizarCategorias}
                        className="
                            mt-4 inline-flex min-h-11
                            w-full sm:w-auto
                            items-center justify-center
                            rounded-lg border border-red-200
                            bg-white px-4 py-2
                            text-sm font-medium text-red-700
                            hover:bg-red-100
                            dark:border-red-900 dark:bg-red-950
                            dark:text-red-300 dark:hover:bg-red-900
                            focus-visible:outline-2
                            focus-visible:outline-offset-2
                            focus-visible:outline-blue-500
                            transition-colors cursor-pointer
                        "
                    >
                        Tentar novamente
                    </button>
                </div>
            )}

            {/* Listagem */}

            {!carregando && !erro && (
                <section
                    aria-labelledby="categorias-listagem-titulo"
                    className="
                        min-w-0 w-full overflow-hidden
                        rounded-xl border
                        border-gray-200 dark:border-slate-700
                        bg-white dark:bg-slate-800 shadow-sm
                    "
                >

                    {/* Cabeçalho da listagem */}

                    <div
                        className="
                            flex items-center justify-between gap-3
                            border-b border-gray-200
                            dark:border-slate-700
                            p-4 sm:p-5
                        "
                    >
                        <div className="min-w-0">
                            <h2
                                id="categorias-listagem-titulo"
                                className="
                                    font-semibold text-gray-900
                                    dark:text-slate-100
                                "
                            >
                                Categorias cadastradas
                            </h2>

                            <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
                                {categoriasFiltradas.length}{' '}
                                categoria(s) encontrada(s).
                            </p>
                        </div>

                        <Tags
                            size={22}
                            className="shrink-0 text-gray-400 dark:text-slate-400"
                        />
                    </div>

                    {categoriasFiltradas.length === 0 ? (

                        /* Estado vazio */

                        <div
                            className="
                                flex flex-col items-center
                                justify-center gap-3
                                p-8 sm:p-12 text-center
                            "
                        >
                            <Tags
                                size={40}
                                className="text-gray-300 dark:text-slate-500"
                            />

                            <h3 className="font-medium text-gray-700 dark:text-slate-300">
                                {categorias.length === 0
                                    ? 'Nenhuma categoria cadastrada'
                                    : 'Nenhuma categoria encontrada'}
                            </h3>

                            <p className="text-sm text-gray-500 dark:text-slate-400">
                                {categorias.length === 0
                                    ? podeCadastrarCategorias
                                        ? 'Cadastre uma categoria para começar.'
                                        : 'Ainda não existem categorias disponíveis.'
                                    : 'Tente utilizar outro termo na busca.'}
                            </p>

                            {categorias.length === 0 ? (
                                podeCadastrarCategorias && (
                                    <button
                                        type="button"
                                        onClick={abrirCadastro}
                                        className={`${classeBotaoSecundario} mt-2`}
                                    >
                                        Nova categoria
                                    </button>
                                )
                            ) : (
                                <button
                                    type="button"
                                    onClick={() => setBusca('')}
                                    className={`${classeBotaoSecundario} mt-2`}
                                >
                                    Limpar busca
                                </button>
                            )}
                        </div>

                    ) : (
                        <>

                            {/* Cards para celulares e tablets */}

                            <div
                                className="
                                    grid min-w-0 grid-cols-1
                                    gap-3 p-3
                                    sm:grid-cols-2 sm:p-4
                                    bg-gray-50/70
                                    dark:bg-slate-900/30
                                    lg:hidden
                                "
                            >
                                {categoriasFiltradas.map(categoria => (
                                    <article
                                        key={categoria.id}
                                        className="
                                            flex min-w-0 flex-col
                                            rounded-lg border
                                            border-gray-200
                                            dark:border-slate-700
                                            bg-white dark:bg-slate-800
                                            p-4 shadow-sm
                                        "
                                    >
                                        <div className="flex min-w-0 items-start gap-3">
                                            <div
                                                className="
                                                    shrink-0 rounded-lg
                                                    bg-slate-100 p-2.5
                                                    text-slate-600
                                                    dark:bg-slate-700
                                                    dark:text-slate-300
                                                "
                                            >
                                                <Tags size={20} />
                                            </div>

                                            <div className="min-w-0 flex-1">
                                                <h3 className="font-semibold wrap-break-word text-gray-900 dark:text-slate-100">
                                                    {categoria.nome}
                                                </h3>

                                                <p className="mt-1 text-xs text-gray-500 dark:text-slate-400">
                                                    ID: #{categoria.id}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="mt-4 min-w-0 flex-1">
                                            <p className="text-xs font-medium text-gray-500 dark:text-slate-400">
                                                Descrição
                                            </p>

                                            <p className="mt-1 text-sm wrap-break-word text-gray-600 dark:text-slate-300">
                                                {categoria.descricao ||
                                                    'Nenhuma descrição informada.'}
                                            </p>
                                        </div>

                                        {podeExcluirCategorias && (
                                            <div
                                                className="
                                                    mt-4 border-t
                                                    border-gray-100
                                                    dark:border-slate-700
                                                    pt-3
                                                "
                                            >
                                                <CategoriaAcao
                                                    categoria={categoria}
                                                    mobile
                                                    onExcluir={abrirExclusao}
                                                />
                                            </div>
                                        )}
                                    </article>
                                ))}
                            </div>

                            {/* Tabela para computadores */}

                            <div
                                role="region"
                                aria-label="Tabela de categorias"
                                tabIndex={0}
                                className="
                                    hidden min-w-0 w-full
                                    overflow-x-auto lg:block
                                "
                            >
                                <table
                                    className={`
                                        w-full text-left
                                        ${podeExcluirCategorias
                                            ? 'min-w-[640px]'
                                            : 'min-w-[520px]'}
                                    `}
                                >
                                    <thead
                                        className="
                                            bg-gray-50
                                            dark:bg-slate-900/50
                                            text-xs font-medium
                                            text-gray-600
                                            dark:text-slate-300
                                        "
                                    >
                                        <tr>
                                            <th
                                                scope="col"
                                                className="px-4 xl:px-5 py-4"
                                            >
                                                ID
                                            </th>

                                            <th
                                                scope="col"
                                                className="px-4 xl:px-5 py-4"
                                            >
                                                Categoria
                                            </th>

                                            <th
                                                scope="col"
                                                className="px-4 xl:px-5 py-4"
                                            >
                                                Descrição
                                            </th>

                                            {podeExcluirCategorias && (
                                                <th
                                                    scope="col"
                                                    className="px-4 xl:px-5 py-4 text-center"
                                                >
                                                    Ações
                                                </th>
                                            )}
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                        {categoriasFiltradas.map(categoria => (
                                            <tr
                                                key={categoria.id}
                                                className="
                                                    hover:bg-gray-50
                                                    dark:hover:bg-slate-700/50
                                                    transition-colors
                                                "
                                            >
                                                <td
                                                    className="
                                                        px-4 xl:px-5 py-4
                                                        text-sm whitespace-nowrap
                                                        text-gray-500
                                                        dark:text-slate-400
                                                    "
                                                >
                                                    #{categoria.id}
                                                </td>

                                                <td className="min-w-40 max-w-72 px-4 xl:px-5 py-4">
                                                    <div className="flex min-w-0 items-center gap-3">
                                                        <div
                                                            className="
                                                                shrink-0 rounded-lg
                                                                bg-slate-100 p-2
                                                                text-slate-600
                                                                dark:bg-slate-700
                                                                dark:text-slate-300
                                                            "
                                                        >
                                                            <Tags size={18} />
                                                        </div>

                                                        <span
                                                            className="
                                                                min-w-0 wrap-break-word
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
                                                        max-w-md wrap-break-word
                                                        px-4 xl:px-5 py-4
                                                        text-sm text-gray-600
                                                        dark:text-slate-300
                                                    "
                                                >
                                                    {categoria.descricao || '—'}
                                                </td>

                                                {podeExcluirCategorias && (
                                                    <td className="px-4 xl:px-5 py-4 text-center">
                                                        <CategoriaAcao
                                                            categoria={categoria}
                                                            onExcluir={abrirExclusao}
                                                        />
                                                    </td>
                                                )}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </>
                    )}

                    {/* Rodapé da listagem */}

                    <div
                        className="
                            border-t border-gray-200
                            dark:border-slate-700
                            px-4 sm:px-5 py-3 sm:py-4
                            text-sm text-gray-500
                            dark:text-slate-400
                        "
                    >
                        Exibindo {categoriasFiltradas.length}{' '}
                        de {categorias.length} categorias.
                    </div>
                </section>
            )}

            {/* Modal de cadastro */}

            {podeCadastrarCategorias && modalCadastroAberto && (
                <CategoriaFormModal
                    onClose={() =>
                        setModalCadastroAberto(false)
                    }
                    onSuccess={handleCadastroSucesso}
                />
            )}

            {/* Modal de exclusão */}

            {podeExcluirCategorias && categoriaParaExcluir && (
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
