
import { useEffect, useState } from 'react';

import {
    Search,
    RefreshCw,
    LoaderCircle,
    Package,
    AlertTriangle,
    Plus,
    Pencil,
    Ban,
    CheckCircle2,
    X
} from 'lucide-react';

import { useAuth } from '../hooks/useAuth';
import { listarProdutos } from '../services/produtoService';
import type { ProdutoResponse } from '../types/produto';

import ProdutoFormModal from '../components/produtos/ProdutoFormModal';
import DesativarProdutoModal from '../components/produtos/DesativarProdutoModal';

function formatarMoeda(valor: number): string {
    return valor.toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    });
}

type ModalProduto =
    | { tipo: 'cadastro' }
    | { tipo: 'edicao'; produtoId: number }
    | { tipo: 'desativacao'; produto: ProdutoResponse }
    | null;

const classeInput = `
    min-w-0 w-full rounded-lg border
    border-gray-300 dark:border-slate-600
    bg-white dark:bg-slate-900
    px-3 py-2.5 text-base sm:text-sm
    text-slate-700 dark:text-slate-100
    placeholder:text-gray-400 dark:placeholder:text-slate-500
    outline-none
    focus:border-slate-500 dark:focus:border-blue-500
    focus:ring-2 focus:ring-blue-500/40
`;

const classeLabel = `
    mb-1 block text-sm font-medium
    text-gray-700 dark:text-slate-200
`;

const classeBotaoSecundario = `
    inline-flex min-h-11 min-w-0
    items-center justify-center gap-2
    rounded-lg border border-gray-300 dark:border-slate-600
    bg-white dark:bg-slate-800
    px-3 sm:px-4 py-2 text-sm font-medium
    text-gray-700 dark:text-slate-200
    hover:bg-gray-50 dark:hover:bg-slate-700/50
    disabled:opacity-50 disabled:cursor-not-allowed
    focus-visible:outline-2
    focus-visible:outline-offset-2
    focus-visible:outline-blue-500
    transition-colors cursor-pointer
`;

const classeBotaoPrimario = `
    inline-flex min-h-11 min-w-0
    items-center justify-center gap-2
    rounded-lg bg-slate-800 dark:bg-blue-600
    px-3 sm:px-4 py-2 text-sm font-medium text-white
    hover:bg-slate-700 dark:hover:bg-blue-700
    focus-visible:outline-2
    focus-visible:outline-offset-2
    focus-visible:outline-blue-500
    transition-colors cursor-pointer
`;

interface ProdutoStatusProps {
    ativo: boolean;
}

function ProdutoStatus({ ativo }: ProdutoStatusProps) {
    return (
        <span
            className={`
                inline-flex shrink-0 rounded-full
                px-2.5 py-1 text-xs font-medium
                whitespace-nowrap
                ${ativo
                    ? 'bg-green-100 dark:bg-green-950/50 text-green-700 dark:text-green-300'
                    : 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-300'}
            `}
        >
            {ativo ? 'Ativo' : 'Inativo'}
        </span>
    );
}

interface ProdutoEstoqueProps {
    produto: ProdutoResponse;
}

function ProdutoEstoque({ produto }: ProdutoEstoqueProps) {
    const estoqueBaixo =
        produto.ativo &&
        produto.quantidadeEstoque <= produto.estoqueMinimo;

    return (
        <div className="min-w-0">
            <div
                className={`
                    flex items-center gap-1 font-medium
                    tabular-nums
                    ${estoqueBaixo
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-gray-900 dark:text-slate-100'}
                `}
            >
                {estoqueBaixo && (
                    <AlertTriangle
                        size={15}
                        className="shrink-0"
                    />
                )}

                <span className="wrap-break-word">
                    {produto.quantidadeEstoque}
                </span>
            </div>

            <p className="mt-1 text-xs text-gray-500 dark:text-slate-400">
                Mínimo: {produto.estoqueMinimo}
            </p>
        </div>
    );
}

interface ProdutoAcoesProps {
    produto: ProdutoResponse;
    podeDesativar: boolean;
    mobile?: boolean;
    onEditar: (produtoId: number) => void;
    onDesativar: (produto: ProdutoResponse) => void;
}

function ProdutoAcoes({
    produto,
    podeDesativar,
    mobile = false,
    onEditar,
    onDesativar
}: ProdutoAcoesProps) {
    return (
        <div
            className={
                mobile
                    ? `grid gap-2 ${
                        podeDesativar
                            ? 'grid-cols-2'
                            : 'grid-cols-1'
                    }`
                    : 'flex items-center justify-center gap-2'
            }
        >
            <button
                type="button"
                onClick={() => onEditar(produto.id)}
                title="Editar produto"
                aria-label={`Editar ${produto.nome}`}
                className={`
                    inline-flex min-h-11 items-center
                    justify-center gap-2 rounded-lg p-2
                    text-sm font-medium
                    text-blue-600 dark:text-blue-400
                    hover:bg-blue-50 dark:hover:bg-blue-950/50
                    focus-visible:outline-2
                    focus-visible:outline-offset-2
                    focus-visible:outline-blue-500
                    transition-colors cursor-pointer
                    ${mobile
                        ? 'min-w-0 border border-blue-200 dark:border-blue-900'
                        : 'min-w-11'}
                `}
            >
                <Pencil size={18} className="shrink-0" />

                {mobile && <span>Editar</span>}
            </button>

            {podeDesativar && (
                <button
                    type="button"
                    onClick={() => onDesativar(produto)}
                    disabled={!produto.ativo}
                    title={
                        produto.ativo
                            ? 'Desativar produto'
                            : 'Produto já desativado'
                    }
                    aria-label={`Desativar ${produto.nome}`}
                    className={`
                        inline-flex min-h-11 items-center
                        justify-center gap-2 rounded-lg p-2
                        text-sm font-medium
                        text-red-600 dark:text-red-400
                        hover:bg-red-50 dark:hover:bg-red-950/50
                        disabled:cursor-not-allowed
                        disabled:text-gray-300 dark:disabled:text-slate-600
                        disabled:hover:bg-transparent
                        dark:disabled:hover:bg-transparent
                        focus-visible:outline-2
                        focus-visible:outline-offset-2
                        focus-visible:outline-blue-500
                        transition-colors cursor-pointer
                        ${mobile
                            ? 'min-w-0 border border-red-200 dark:border-red-900'
                            : 'min-w-11'}
                    `}
                >
                    <Ban size={18} className="shrink-0" />

                    {mobile && <span>Desativar</span>}
                </button>
            )}
        </div>
    );
}

export default function ProdutosPage() {
    const { usuario } = useAuth();

    // Permissões de gerenciamento

    const isAdmin = usuario?.perfil === 'ADMIN';

    const podeGerenciarProdutos =
        isAdmin || usuario?.perfil === 'FUNCIONARIO';

    const podeDesativarProdutos = isAdmin;

    const [produtos, setProdutos] =
        useState<ProdutoResponse[]>([]);

    const [busca, setBusca] = useState('');
    const [categoria, setCategoria] = useState('');
    const [situacao, setSituacao] = useState('TODOS');

    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState('');
    const [sucesso, setSucesso] = useState('');
    const [atualizacao, setAtualizacao] = useState(0);

    const [modal, setModal] =
        useState<ModalProduto>(null);

    // Carregamento dos produtos

    useEffect(() => {
        let ativo = true;

        async function carregarProdutos() {
            try {
                const dados = await listarProdutos();

                if (ativo) {
                    setProdutos(dados);
                }
            } catch {
                if (ativo) {
                    setErro(
                        'Não foi possível carregar os produtos.'
                    );
                }
            } finally {
                if (ativo) {
                    setCarregando(false);
                }
            }
        }

        void carregarProdutos();

        return () => {
            ativo = false;
        };
    }, [atualizacao]);

    // Atualização da listagem

    function atualizarProdutos() {
        setCarregando(true);
        setErro('');
        setAtualizacao(anterior => anterior + 1);
    }

    // Limpeza dos filtros

    function limparFiltros() {
        setBusca('');
        setCategoria('');
        setSituacao('TODOS');
    }

    // Controle dos modais

    function abrirCadastro() {
        if (!podeGerenciarProdutos) return;

        setSucesso('');
        setModal({ tipo: 'cadastro' });
    }

    function abrirEdicao(produtoId: number) {
        if (!podeGerenciarProdutos) return;

        setSucesso('');

        setModal({
            tipo: 'edicao',
            produtoId
        });
    }

    function abrirDesativacao(produto: ProdutoResponse) {
        if (!podeDesativarProdutos || !produto.ativo) {
            return;
        }

        setSucesso('');

        setModal({
            tipo: 'desativacao',
            produto
        });
    }

    function fecharModal() {
        setModal(null);
    }

    function concluirOperacao(mensagem: string) {
        setModal(null);
        setSucesso(mensagem);
        atualizarProdutos();
    }

    // Categorias disponíveis nos produtos

    const categorias = Array.from(
        new Map(
            produtos.map(produto => [
                produto.categoriaId,
                produto.categoriaNome
            ])
        )
    ).sort((a, b) => a[1].localeCompare(b[1]));

    // Filtros

    const termoBusca = busca.trim().toLowerCase();

    const produtosFiltrados = produtos
        .filter(produto => {
            const correspondeBusca =
                produto.nome
                    .toLowerCase()
                    .includes(termoBusca) ||
                (produto.codigo ?? '')
                    .toLowerCase()
                    .includes(termoBusca);

            const correspondeCategoria =
                categoria === '' ||
                String(produto.categoriaId) === categoria;

            const correspondeSituacao =
                situacao === 'TODOS' ||
                (situacao === 'ATIVOS' && produto.ativo) ||
                (situacao === 'INATIVOS' && !produto.ativo);

            return (
                correspondeBusca &&
                correspondeCategoria &&
                correspondeSituacao
            );
        })
        .sort((a, b) => a.nome.localeCompare(b.nome));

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
                        Produtos
                    </h1>

                    <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
                        {podeGerenciarProdutos
                            ? 'Consulte e gerencie os produtos da papelaria.'
                            : 'Consulte os produtos cadastrados na papelaria.'}
                    </p>
                </div>

                <div
                    className={`
                        grid w-full gap-2
                        sm:flex sm:w-auto sm:items-center sm:gap-3
                        ${podeGerenciarProdutos
                            ? 'grid-cols-2'
                            : 'grid-cols-1'}
                    `}
                >
                    <button
                        type="button"
                        onClick={atualizarProdutos}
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

                    {podeGerenciarProdutos && (
                        <button
                            type="button"
                            onClick={abrirCadastro}
                            className={classeBotaoPrimario}
                        >
                            <Plus size={18} className="shrink-0" />

                            Novo produto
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
                        aria-label="Fechar mensagem"
                        className="
                            shrink-0 rounded p-1
                            hover:bg-green-100 dark:hover:bg-green-900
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

            {/* Filtros */}

            <div
                className="
                    min-w-0 rounded-lg border
                    border-gray-200 dark:border-slate-700
                    bg-white dark:bg-slate-800
                    p-4 sm:p-5 shadow-sm
                "
            >
                <div
                    className="
                        grid min-w-0 grid-cols-1 gap-3
                        sm:grid-cols-2 sm:gap-4
                        xl:grid-cols-4
                    "
                >

                    {/* Busca */}

                    <div className="min-w-0">
                        <label
                            htmlFor="busca"
                            className={classeLabel}
                        >
                            Buscar produto
                        </label>

                        <div className="relative min-w-0">
                            <Search
                                size={18}
                                className="
                                    pointer-events-none absolute
                                    left-3 top-1/2 -translate-y-1/2
                                    text-gray-400 dark:text-slate-400
                                "
                            />

                            <input
                                id="busca"
                                type="text"
                                value={busca}
                                onChange={e => setBusca(e.target.value)}
                                placeholder="Nome ou código"
                                className={`${classeInput} pl-10`}
                            />
                        </div>
                    </div>

                    {/* Categoria */}

                    <div className="min-w-0">
                        <label
                            htmlFor="categoria"
                            className={classeLabel}
                        >
                            Categoria
                        </label>

                        <select
                            id="categoria"
                            value={categoria}
                            onChange={e => setCategoria(e.target.value)}
                            className={classeInput}
                        >
                            <option value="">
                                Todas as categorias
                            </option>

                            {categorias.map(([id, nome]) => (
                                <option key={id} value={id}>
                                    {nome}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Situação */}

                    <div className="min-w-0">
                        <label
                            htmlFor="situacao"
                            className={classeLabel}
                        >
                            Situação
                        </label>

                        <select
                            id="situacao"
                            value={situacao}
                            onChange={e => setSituacao(e.target.value)}
                            className={classeInput}
                        >
                            <option value="TODOS">
                                Todos os produtos
                            </option>

                            <option value="ATIVOS">
                                Ativos
                            </option>

                            <option value="INATIVOS">
                                Inativos
                            </option>
                        </select>
                    </div>

                    <div className="flex min-w-0 items-end">
                        <button
                            type="button"
                            onClick={limparFiltros}
                            className={`${classeBotaoSecundario} w-full`}
                        >
                            Limpar filtros
                        </button>
                    </div>
                </div>
            </div>

            {/* Carregamento */}

            {carregando && (
                <div
                    role="status"
                    className="
                        flex items-center justify-center gap-2
                        rounded-lg border
                        border-gray-200 dark:border-slate-700
                        bg-white dark:bg-slate-800
                        p-8 sm:p-12 text-sm
                        text-gray-500 dark:text-slate-400
                    "
                >
                    <LoaderCircle
                        size={22}
                        className="shrink-0 animate-spin text-blue-600 dark:text-blue-400"
                    />

                    Carregando produtos...
                </div>
            )}

            {/* Erro */}

            {!carregando && erro && (
                <div
                    role="alert"
                    className="
                        flex items-start gap-2 rounded-lg border
                        border-red-200 dark:border-red-900
                        bg-red-50 dark:bg-red-950/50
                        p-4 text-sm
                        text-red-700 dark:text-red-300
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
            )}

            {/* Listagem de produtos */}

            {!carregando && !erro && (
                <section
                    aria-labelledby="produtos-listagem-titulo"
                    className="
                        min-w-0 w-full overflow-hidden
                        rounded-lg border
                        border-gray-200 dark:border-slate-700
                        bg-white dark:bg-slate-800 shadow-sm
                    "
                >
                    <div
                        className="
                            flex items-center justify-between gap-3
                            border-b border-gray-200 dark:border-slate-700
                            p-4 sm:p-5
                        "
                    >
                        <div className="min-w-0">
                            <h2
                                id="produtos-listagem-titulo"
                                className="font-semibold text-gray-900 dark:text-slate-100"
                            >
                                Produtos cadastrados
                            </h2>

                            <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
                                {produtosFiltrados.length}{' '}
                                produto(s) encontrado(s).
                            </p>
                        </div>

                        <Package
                            size={22}
                            className="shrink-0 text-gray-400 dark:text-slate-400"
                        />
                    </div>

                    {produtosFiltrados.length === 0 ? (
                        <div
                            className="
                                flex flex-col items-center
                                justify-center p-8 sm:p-12
                                text-center
                            "
                        >
                            <Package
                                size={42}
                                className="mb-3 text-gray-300 dark:text-slate-500"
                            />

                            <p className="font-medium text-gray-700 dark:text-slate-200">
                                Nenhum produto encontrado
                            </p>

                            <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
                                Tente alterar os filtros utilizados.
                            </p>
                        </div>
                    ) : (
                        <>

                            {/* Cards para celulares */}

                            <div
                                className="
                                    grid min-w-0 grid-cols-1 gap-3
                                    bg-gray-50/70 dark:bg-slate-900/30
                                    p-3 sm:grid-cols-2 sm:p-4
                                    lg:hidden
                                "
                            >
                                {produtosFiltrados.map(produto => (
                                    <article
                                        key={produto.id}
                                        className="
                                            min-w-0 rounded-lg border
                                            border-gray-200 dark:border-slate-700
                                            bg-white dark:bg-slate-800
                                            p-4 shadow-sm
                                        "
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <h3 className="font-semibold wrap-break-word text-gray-900 dark:text-slate-100">
                                                    {produto.nome}
                                                </h3>

                                                <p className="mt-1 text-xs wrap-break-word text-gray-500 dark:text-slate-400">
                                                    Código: {produto.codigo || '—'}
                                                </p>
                                            </div>

                                            <ProdutoStatus ativo={produto.ativo} />
                                        </div>

                                        {produto.descricao && (
                                            <p className="mt-3 text-sm wrap-break-word text-gray-500 dark:text-slate-400">
                                                {produto.descricao}
                                            </p>
                                        )}

                                        <div className="mt-3">
                                            <p className="text-xs text-gray-500 dark:text-slate-400">
                                                Categoria
                                            </p>

                                            <p className="mt-1 text-sm font-medium wrap-break-word text-gray-700 dark:text-slate-200">
                                                {produto.categoriaNome}
                                            </p>
                                        </div>

                                        <div
                                            className="
                                                mt-4 grid grid-cols-2 gap-3
                                                border-t border-gray-100
                                                dark:border-slate-700 pt-3
                                            "
                                        >
                                            <div className="min-w-0">
                                                <p className="mb-1 text-xs text-gray-500 dark:text-slate-400">
                                                    Preço de venda
                                                </p>

                                                <p className="text-lg font-bold wrap-break-word tabular-nums text-gray-900 dark:text-slate-100">
                                                    {formatarMoeda(produto.precoVenda)}
                                                </p>
                                            </div>

                                            <div className="min-w-0">
                                                <p className="mb-1 text-xs text-gray-500 dark:text-slate-400">
                                                    Estoque
                                                </p>

                                                <ProdutoEstoque produto={produto} />
                                            </div>
                                        </div>

                                        {podeGerenciarProdutos && (
                                            <div className="mt-4 border-t border-gray-100 dark:border-slate-700 pt-3">
                                                <ProdutoAcoes
                                                    produto={produto}
                                                    podeDesativar={podeDesativarProdutos}
                                                    mobile
                                                    onEditar={abrirEdicao}
                                                    onDesativar={abrirDesativacao}
                                                />
                                            </div>
                                        )}
                                    </article>
                                ))}
                            </div>

                            {/* Tabela para telas maiores */}

                            <div
                                className="
                                    hidden min-w-0 w-full
                                    overflow-x-auto lg:block
                                "
                                role="region"
                                aria-label="Tabela de produtos"
                                tabIndex={0}
                            >
                                <table
                                    className={`
                                        w-full text-left text-sm
                                        ${podeDesativarProdutos
                                            ? 'min-w-[900px]'
                                            : podeGerenciarProdutos
                                                ? 'min-w-[820px]'
                                                : 'min-w-[760px]'}
                                    `}
                                >
                                    <thead className="bg-gray-50 dark:bg-slate-900/50 text-gray-600 dark:text-slate-300">
                                        <tr>
                                            <th scope="col" className="px-4 xl:px-5 py-3 font-medium">
                                                Código
                                            </th>

                                            <th scope="col" className="px-4 xl:px-5 py-3 font-medium">
                                                Produto
                                            </th>

                                            <th scope="col" className="px-4 xl:px-5 py-3 font-medium">
                                                Categoria
                                            </th>

                                            <th scope="col" className="px-4 xl:px-5 py-3 font-medium whitespace-nowrap">
                                                Preço de venda
                                            </th>

                                            <th scope="col" className="px-4 xl:px-5 py-3 font-medium">
                                                Estoque
                                            </th>

                                            <th scope="col" className="px-4 xl:px-5 py-3 font-medium">
                                                Status
                                            </th>

                                            {podeGerenciarProdutos && (
                                                <th scope="col" className="px-4 xl:px-5 py-3 text-center font-medium">
                                                    Ações
                                                </th>
                                            )}
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                        {produtosFiltrados.map(produto => (
                                            <tr
                                                key={produto.id}
                                                className="hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors"
                                            >
                                                <td className="max-w-40 px-4 xl:px-5 py-4 wrap-break-word text-gray-600 dark:text-slate-300">
                                                    {produto.codigo || '—'}
                                                </td>

                                                <td className="min-w-40 max-w-80 px-4 xl:px-5 py-4">
                                                    <p className="font-medium wrap-break-word text-gray-900 dark:text-slate-100">
                                                        {produto.nome}
                                                    </p>

                                                    {produto.descricao && (
                                                        <p className="mt-1 text-xs wrap-break-word text-gray-500 dark:text-slate-400">
                                                            {produto.descricao}
                                                        </p>
                                                    )}
                                                </td>

                                                <td className="max-w-48 px-4 xl:px-5 py-4 wrap-break-word text-gray-600 dark:text-slate-300">
                                                    {produto.categoriaNome}
                                                </td>

                                                <td className="whitespace-nowrap px-4 xl:px-5 py-4 font-medium tabular-nums text-gray-900 dark:text-slate-100">
                                                    {formatarMoeda(produto.precoVenda)}
                                                </td>

                                                <td className="px-4 xl:px-5 py-4">
                                                    <ProdutoEstoque produto={produto} />
                                                </td>

                                                <td className="px-4 xl:px-5 py-4">
                                                    <ProdutoStatus ativo={produto.ativo} />
                                                </td>

                                                {podeGerenciarProdutos && (
                                                    <td className="px-4 xl:px-5 py-4">
                                                        <ProdutoAcoes
                                                            produto={produto}
                                                            podeDesativar={podeDesativarProdutos}
                                                            onEditar={abrirEdicao}
                                                            onDesativar={abrirDesativacao}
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

                    <div
                        className="
                            border-t border-gray-200 dark:border-slate-700
                            px-4 sm:px-5 py-3 text-sm
                            text-gray-500 dark:text-slate-400
                        "
                    >
                        Exibindo {produtosFiltrados.length} de{' '}
                        {produtos.length} produtos.
                    </div>
                </section>
            )}

            {/* Modal de cadastro */}

            {podeGerenciarProdutos && modal?.tipo === 'cadastro' && (
                <ProdutoFormModal
                    key="cadastro"
                    onClose={fecharModal}
                    onSuccess={() =>
                        concluirOperacao(
                            'Produto cadastrado com sucesso!'
                        )
                    }
                />
            )}

            {/* Modal de edição */}

            {podeGerenciarProdutos && modal?.tipo === 'edicao' && (
                <ProdutoFormModal
                    key={`edicao-${modal.produtoId}`}
                    produtoId={modal.produtoId}
                    onClose={fecharModal}
                    onSuccess={() =>
                        concluirOperacao(
                            'Produto atualizado com sucesso!'
                        )
                    }
                />
            )}

            {/* Modal de desativação */}

            {podeDesativarProdutos && modal?.tipo === 'desativacao' && (
                <DesativarProdutoModal
                    produto={modal.produto}
                    onClose={fecharModal}
                    onSuccess={() =>
                        concluirOperacao(
                            'Produto desativado com sucesso!'
                        )
                    }
                />
            )}
        </div>
    );
}
