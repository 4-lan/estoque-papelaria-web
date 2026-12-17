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

import {
    listarProdutos
} from '../services/produtoService';

import type {
    ProdutoResponse
} from '../types/produto';

import ProdutoFormModal from
    '../components/produtos/ProdutoFormModal';

import DesativarProdutoModal from
    '../components/produtos/DesativarProdutoModal';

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

export default function ProdutosPage() {

    const { usuario } = useAuth();

    const isAdmin = usuario?.perfil === 'ADMIN';

    const [produtos, setProdutos] =
        useState<ProdutoResponse[]>([]);

    const [busca, setBusca] =
        useState('');

    const [categoria, setCategoria] =
        useState('');

    const [situacao, setSituacao] =
        useState('TODOS');

    const [carregando, setCarregando] =
        useState(true);

    const [erro, setErro] =
        useState('');

    const [sucesso, setSucesso] =
        useState('');

    const [atualizacao, setAtualizacao] =
        useState(0);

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
        if (!isAdmin) return;

        setSucesso('');
        setModal({ tipo: 'cadastro' });
    }

    function abrirEdicao(produtoId: number) {
        if (!isAdmin) return;

        setSucesso('');

        setModal({
            tipo: 'edicao',
            produtoId
        });
    }

    function abrirDesativacao(
        produto: ProdutoResponse
    ) {
        if (!isAdmin || !produto.ativo) return;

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
                            text-2xl font-bold text-gray-900 dark:text-slate-100
                        "
                    >
                        Produtos
                    </h1>

                    <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
                        {isAdmin
                            ? 'Consulte e gerencie os produtos da papelaria.'
                            : 'Consulte os produtos cadastrados na papelaria.'}
                    </p>
                </div>

                <div className="flex items-center gap-3">

                    <button
                        type="button"
                        onClick={atualizarProdutos}
                        disabled={carregando}
                        className="
                            flex items-center gap-2
                            rounded-lg border border-gray-300 dark:border-slate-600
                            bg-white dark:bg-slate-800 px-4 py-2 text-sm
                            font-medium text-gray-700 dark:text-slate-200
                            hover:bg-gray-50 dark:hover:bg-slate-700/50
                            disabled:opacity-50 disabled:cursor-not-allowed
                            focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 transition-colors
                        "
                    >
                        <RefreshCw
                            size={16}
                            className={
                                carregando
                                    ? 'animate-spin'
                                    : ''
                            }
                        />

                        Atualizar
                    </button>

                    {isAdmin && (
                        <button
                            type="button"
                            onClick={abrirCadastro}
                            className="
                                flex items-center gap-2
                                rounded-lg bg-slate-800 dark:bg-blue-600
                                px-4 py-2 text-sm
                                font-medium text-white
                                hover:bg-slate-700 dark:hover:bg-blue-700
                            focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 transition-colors
                        "
                        >
                            <Plus size={18} />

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
                        flex items-center justify-between
                        gap-3 rounded-lg border
                        border-green-200 dark:border-green-900 bg-green-50 dark:bg-green-950/50
                        p-4 text-sm text-green-700 dark:text-green-300
                    "
                >
                    <div className="flex items-center gap-2">
                        <CheckCircle2 size={20} />

                        {sucesso}
                    </div>

                    <button
                        type="button"
                        onClick={() => setSucesso('')}
                        aria-label="Fechar mensagem"
                        className="
                            rounded p-1 hover:bg-green-100 dark:hover:bg-green-900
                            focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 transition-colors
                        "
                    >
                        <X size={18} />
                    </button>
                </div>
            )}

            {/* Filtros */}

            <div
                className="
                    rounded-lg border border-gray-200 dark:border-slate-700
                    bg-white dark:bg-slate-800 p-5 shadow-sm
                "
            >
                <div
                    className="
                        grid grid-cols-1 gap-4
                        lg:grid-cols-4
                    "
                >

                    {/* Busca */}

                    <div>
                        <label
                            htmlFor="busca"
                            className="
                                mb-1 block text-sm
                                font-medium text-gray-700 dark:text-slate-200
                            "
                        >
                            Buscar produto
                        </label>

                        <div className="relative">
                            <Search
                                size={18}
                                className="
                                    absolute left-3 top-1/2
                                    -translate-y-1/2
                                    text-gray-400 dark:text-slate-400
                                "
                            />

                            <input
                                id="busca"
                                type="text"
                                value={busca}
                                onChange={e =>
                                    setBusca(e.target.value)
                                }
                                placeholder="Nome ou código"
                                className="
                                    w-full rounded-lg border
                                    border-gray-300 dark:border-slate-600 py-2.5
                                    pl-10 pr-3 text-sm
                                    outline-none
                                    focus:border-slate-500 dark:focus:border-blue-500
                                    bg-white dark:bg-slate-900
                                    text-slate-700 dark:text-slate-100
                                    placeholder:text-gray-400 dark:placeholder:text-slate-500
                                    focus:ring-2 focus:ring-blue-500/40
                                "
                            />
                        </div>
                    </div>

                    {/* Categoria */}

                    <div>
                        <label
                            htmlFor="categoria"
                            className="
                                mb-1 block text-sm
                                font-medium text-gray-700 dark:text-slate-200
                            "
                        >
                            Categoria
                        </label>

                        <select
                            id="categoria"
                            value={categoria}
                            onChange={e =>
                                setCategoria(e.target.value)
                            }
                            className="
                                w-full rounded-lg border
                                border-gray-300 dark:border-slate-600 px-3
                                py-2.5 text-sm outline-none
                                focus:border-slate-500 dark:focus:border-blue-500
                                    bg-white dark:bg-slate-900
                                    text-slate-700 dark:text-slate-100
                                    placeholder:text-gray-400 dark:placeholder:text-slate-500
                                    focus:ring-2 focus:ring-blue-500/40
                            "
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

                    <div>
                        <label
                            htmlFor="situacao"
                            className="
                                mb-1 block text-sm
                                font-medium text-gray-700 dark:text-slate-200
                            "
                        >
                            Situação
                        </label>

                        <select
                            id="situacao"
                            value={situacao}
                            onChange={e =>
                                setSituacao(e.target.value)
                            }
                            className="
                                w-full rounded-lg border
                                border-gray-300 dark:border-slate-600 px-3
                                py-2.5 text-sm outline-none
                                focus:border-slate-500 dark:focus:border-blue-500
                                    bg-white dark:bg-slate-900
                                    text-slate-700 dark:text-slate-100
                                    placeholder:text-gray-400 dark:placeholder:text-slate-500
                                    focus:ring-2 focus:ring-blue-500/40
                            "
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

                    <div className="flex items-end">
                        <button
                            type="button"
                            onClick={limparFiltros}
                            className="
                                w-full rounded-lg border
                                border-gray-300 dark:border-slate-600 px-4
                                py-2.5 text-sm font-medium
                                text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-700/50
                            focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 transition-colors
                        "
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
                        flex items-center justify-center
                        gap-2 rounded-lg border
                        border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800
                        p-12 text-gray-500 dark:text-slate-400
                    "
                >
                    <LoaderCircle
                        size={22}
                        className="animate-spin text-blue-600 dark:text-blue-400"
                    />

                    Carregando produtos...
                </div>
            )}

            {/* Erro */}

            {!carregando && erro && (
                <div
                    role="alert"
                    className="
                        flex items-center gap-2
                        rounded-lg border border-red-200 dark:border-red-900
                        bg-red-50 dark:bg-red-950/50 p-4 text-sm text-red-700 dark:text-red-300
                    "
                >
                    <AlertTriangle size={20} />

                    {erro}
                </div>
            )}

            {/* Tabela de produtos */}

            {!carregando && !erro && (
                <div
                    className="
                        overflow-hidden rounded-lg
                        border border-gray-200 dark:border-slate-700
                        bg-white dark:bg-slate-800 shadow-sm
                    "
                >
                    <div
                        className="
                            flex items-center justify-between
                            border-b border-gray-200 dark:border-slate-700 p-5
                        "
                    >
                        <div>
                            <h2
                                className="
                                    font-semibold text-gray-900 dark:text-slate-100
                                "
                            >
                                Produtos cadastrados
                            </h2>

                            <p
                                className="
                                    mt-1 text-sm text-gray-500 dark:text-slate-400
                                "
                            >
                                {produtosFiltrados.length}{' '}
                                produto(s) encontrado(s).
                            </p>
                        </div>

                        <Package
                            size={22}
                            className="text-gray-400 dark:text-slate-400"
                        />
                    </div>

                    {produtosFiltrados.length === 0 ? (
                        <div
                            className="
                                flex flex-col items-center
                                justify-center p-12
                                text-center
                            "
                        >
                            <Package
                                size={42}
                                className="mb-3 text-gray-300 dark:text-slate-500"
                            />

                            <p
                                className="
                                    font-medium text-gray-700 dark:text-slate-200
                                "
                            >
                                Nenhum produto encontrado
                            </p>

                            <p
                                className="
                                    mt-1 text-sm text-gray-500 dark:text-slate-400
                                "
                            >
                                Tente alterar os filtros
                                utilizados.
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">

                            <table
                                className="
                                    w-full text-left text-sm
                                "
                            >
                                <thead
                                    className="
                                        bg-gray-50 dark:bg-slate-900/50 text-gray-600 dark:text-slate-300
                                    "
                                >
                                    <tr>
                                        <th className="px-5 py-3 font-medium">
                                            Código
                                        </th>

                                        <th className="px-5 py-3 font-medium">
                                            Produto
                                        </th>

                                        <th className="px-5 py-3 font-medium">
                                            Categoria
                                        </th>

                                        <th className="px-5 py-3 font-medium">
                                            Preço de venda
                                        </th>

                                        <th className="px-5 py-3 font-medium">
                                            Estoque
                                        </th>

                                        <th className="px-5 py-3 font-medium">
                                            Status
                                        </th>

                                        {isAdmin && (
                                            <th
                                                className="
                                                    px-5 py-3
                                                    text-center
                                                    font-medium
                                                "
                                            >
                                                Ações
                                            </th>
                                        )}
                                    </tr>
                                </thead>

                                <tbody
                                    className="
                                        divide-y divide-gray-200 dark:divide-slate-700
                                    "
                                >
                                    {produtosFiltrados.map(produto => {

                                        const estoqueBaixo =
                                            produto.ativo &&
                                            produto.quantidadeEstoque
                                                <= produto.estoqueMinimo;

                                        return (
                                            <tr
                                                key={produto.id}
                                                className="hover:bg-gray-50 dark:hover:bg-slate-700/50"
                                            >
                                                <td
                                                    className="
                                                        whitespace-nowrap
                                                        px-5 py-4
                                                        text-gray-600 dark:text-slate-300
                                                    "
                                                >
                                                    {produto.codigo || '—'}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <p
                                                        className="
                                                            font-medium
                                                            text-gray-900 dark:text-slate-100
                                                        "
                                                    >
                                                        {produto.nome}
                                                    </p>

                                                    {produto.descricao && (
                                                        <p
                                                            className="
                                                                mt-1 text-xs
                                                                text-gray-500 dark:text-slate-400
                                                            "
                                                        >
                                                            {produto.descricao}
                                                        </p>
                                                    )}
                                                </td>

                                                <td
                                                    className="
                                                        px-5 py-4
                                                        text-gray-600 dark:text-slate-300
                                                    "
                                                >
                                                    {produto.categoriaNome}
                                                </td>

                                                <td
                                                    className="
                                                        whitespace-nowrap
                                                        px-5 py-4
                                                        font-medium
                                                        text-gray-900 dark:text-slate-100
                                                    "
                                                >
                                                    {formatarMoeda(
                                                        produto.precoVenda
                                                    )}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <div
                                                        className={`
                                                            flex items-center
                                                            gap-1 font-medium
                                                            ${estoqueBaixo
                                                                ? 'text-amber-600 dark:text-amber-400'
                                                                : 'text-gray-900 dark:text-slate-100'}
                                                        `}
                                                    >
                                                        {estoqueBaixo && (
                                                            <AlertTriangle
                                                                size={15}
                                                            />
                                                        )}

                                                        {produto.quantidadeEstoque}
                                                    </div>

                                                    <p
                                                        className="
                                                            mt-1 text-xs
                                                            text-gray-500 dark:text-slate-400
                                                        "
                                                    >
                                                        Mínimo:{' '}
                                                        {produto.estoqueMinimo}
                                                    </p>
                                                </td>

                                                <td className="px-5 py-4">
                                                    <span
                                                        className={`
                                                            inline-flex
                                                            rounded-full
                                                            px-2.5 py-1
                                                            text-xs
                                                            font-medium
                                                            ${produto.ativo
                                                                ? 'bg-green-100 dark:bg-green-950/50 text-green-700 dark:text-green-300'
                                                                : 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-300'}
                                                        `}
                                                    >
                                                        {produto.ativo
                                                            ? 'Ativo'
                                                            : 'Inativo'}
                                                    </span>
                                                </td>

                                                {/* Ações administrativas */}

                                                {isAdmin && (
                                                    <td className="px-5 py-4">
                                                        <div
                                                            className="
                                                                flex items-center
                                                                justify-center
                                                                gap-2
                                                            "
                                                        >
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    abrirEdicao(
                                                                        produto.id
                                                                    )
                                                                }
                                                                title="Editar produto"
                                                                aria-label={
                                                                    `Editar ${produto.nome}`
                                                                }
                                                                className="
                                                                    rounded-lg p-2
                                                                    text-blue-600 dark:text-blue-400
                                                                    hover:bg-blue-50 dark:hover:bg-blue-950/50
                            focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 transition-colors
                        "
                                                            >
                                                                <Pencil size={18} />
                                                            </button>

                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    abrirDesativacao(
                                                                        produto
                                                                    )
                                                                }
                                                                disabled={
                                                                    !produto.ativo
                                                                }
                                                                title={
                                                                    produto.ativo
                                                                        ? 'Desativar produto'
                                                                        : 'Produto já desativado'
                                                                }
                                                                aria-label={
                                                                    `Desativar ${produto.nome}`
                                                                }
                                                                className="
                                                                    rounded-lg p-2
                                                                    text-red-600 dark:text-red-400
                                                                    hover:bg-red-50 dark:hover:bg-red-950/50
                                                                    disabled:cursor-not-allowed
                                                                    disabled:text-gray-300 dark:disabled:text-slate-600
                                                                    disabled:hover:bg-transparent dark:disabled:hover:bg-transparent
                            focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 transition-colors
                        "
                                                            >
                                                                <Ban size={18} />
                                                            </button>
                                                        </div>
                                                    </td>
                                                )}
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}

                    <div
                        className="
                            border-t border-gray-200 dark:border-slate-700
                            px-5 py-3 text-sm text-gray-500 dark:text-slate-400
                        "
                    >
                        Exibindo {produtosFiltrados.length} de{' '}
                        {produtos.length} produtos.
                    </div>
                </div>
            )}

            {/* Modal de cadastro */}

            {isAdmin && modal?.tipo === 'cadastro' && (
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

            {isAdmin && modal?.tipo === 'edicao' && (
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

            {isAdmin && modal?.tipo === 'desativacao' && (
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