import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';

import {
    X,
    LoaderCircle,
    AlertTriangle,
    Info,
    Save
} from 'lucide-react';

import axios from 'axios';

import {
    buscarProdutoAdminPorId,
    cadastrarProduto,
    atualizarProduto
} from '../../services/produtoService';

import {
    listarCategorias
} from '../../services/categoriaService';

import type {
    CategoriaResponse
} from '../../types/categoria';

import type {
    ProdutoRequest
} from '../../types/produto';

interface ProdutoFormModalProps {
    produtoId?: number;
    onClose: () => void;
    onSuccess: () => void;
}

interface ProdutoForm {
    nome: string;
    descricao: string;
    codigo: string;
    precoCusto: string;
    precoVenda: string;
    estoqueMinimo: string;
    categoriaId: string;
}

const formularioInicial: ProdutoForm = {
    nome: '',
    descricao: '',
    codigo: '',
    precoCusto: '',
    precoVenda: '',
    estoqueMinimo: '0',
    categoriaId: ''
};

export default function ProdutoFormModal({
    produtoId,
    onClose,
    onSuccess
}: ProdutoFormModalProps) {

    const editando = produtoId !== undefined;

    const [formulario, setFormulario] =
        useState<ProdutoForm>(formularioInicial);

    const [categorias, setCategorias] =
        useState<CategoriaResponse[]>([]);

    const [carregando, setCarregando] =
        useState(true);

    const [salvando, setSalvando] =
        useState(false);

    const [erro, setErro] =
        useState('');

    const [erroCarregamento, setErroCarregamento] =
        useState(false);

    useEffect(() => {
        let ativo = true;

        async function carregarDados() {
            try {
                const categoriasPromise = listarCategorias();

                const produtoPromise =
                    produtoId !== undefined
                        ? buscarProdutoAdminPorId(produtoId)
                        : Promise.resolve(null);

                const [categoriasResponse, produto] =
                    await Promise.all([
                        categoriasPromise,
                        produtoPromise
                    ]);

                if (!ativo) return;

                setCategorias(categoriasResponse);

                if (produto) {
                    setFormulario({
                        nome: produto.nome,
                        descricao: produto.descricao ?? '',
                        codigo: produto.codigo ?? '',
                        precoCusto: String(produto.precoCusto),
                        precoVenda: String(produto.precoVenda),
                        estoqueMinimo: String(
                            produto.estoqueMinimo
                        ),
                        categoriaId: String(
                            produto.categoriaId
                        )
                    });
                }

            } catch {
                if (ativo) {
                    setErro(
                        'Não foi possível carregar os dados do formulário.'
                    );

                    setErroCarregamento(true);
                }

            } finally {
                if (ativo) {
                    setCarregando(false);
                }
            }
        }

        void carregarDados();

        return () => {
            ativo = false;
        };

    }, [produtoId]);

    function atualizarCampo(
        campo: keyof ProdutoForm,
        valor: string
    ) {
        setFormulario(anterior => ({
            ...anterior,
            [campo]: valor
        }));
    }

    async function handleSubmit(
        event: FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        if (salvando || carregando || erroCarregamento) {
            return;
        }

        setErro('');

        if (!formulario.nome.trim()) {
            setErro('Informe o nome do produto.');
            return;
        }

        if (!formulario.categoriaId) {
            setErro('Selecione uma categoria.');
            return;
        }

        if (
            formulario.precoCusto.trim() === '' ||
            formulario.precoVenda.trim() === '' ||
            formulario.estoqueMinimo.trim() === ''
        ) {
            setErro('Preencha todos os campos obrigatórios.');
            return;
        }

        const precoCusto = Number(formulario.precoCusto);
        const precoVenda = Number(formulario.precoVenda);
        const estoqueMinimo = Number(formulario.estoqueMinimo);
        const categoriaId = Number(formulario.categoriaId);

        if (!Number.isFinite(precoCusto) || precoCusto < 0) {
            setErro('Informe um preço de custo válido.');
            return;
        }

        if (!Number.isFinite(precoVenda) || precoVenda <= 0) {
            setErro('O preço de venda deve ser maior que zero.');
            return;
        }

        if (
            !Number.isInteger(estoqueMinimo) ||
            estoqueMinimo < 0
        ) {
            setErro(
                'O estoque mínimo deve ser um número inteiro não negativo.'
            );
            return;
        }

        if (!categorias.some(c => c.id === categoriaId)) {
            setErro('Selecione uma categoria válida.');
            return;
        }

        const dados: ProdutoRequest = {
            nome: formulario.nome.trim(),
            descricao: formulario.descricao.trim() || null,
            codigo: formulario.codigo.trim() || null,
            precoCusto,
            precoVenda,
            estoqueMinimo,
            categoriaId
        };

        setSalvando(true);

        try {
            if (produtoId !== undefined) {
                await atualizarProduto(produtoId, dados);
            } else {
                await cadastrarProduto(dados);
            }

        } catch (error) {
            if (axios.isAxiosError(error)) {
                const status = error.response?.status;

                const resposta = error.response?.data;

                if (!error.response) {
                    setErro(
                        'Não foi possível conectar ao servidor.'
                    );

                } else if (status === 403) {
                    setErro(
                        'Você não possui permissão para realizar esta operação.'
                    );

                } else if (status === 401) {
                    setErro(
                        'Sua sessão expirou. Faça login novamente.'
                    );

                } else if (status === 404) {
                    setErro(
                        'Produto ou categoria não encontrado.'
                    );

                } else if (status === 409) {
                    setErro(
                        typeof resposta?.mensagem === 'string'
                            ? resposta.mensagem
                            : 'Existe um conflito com os dados informados.'
                    );

                } else if (status === 400) {
                    setErro(
                        typeof resposta?.mensagem === 'string'
                            ? resposta.mensagem
                            : 'Verifique os dados informados.'
                    );

                } else {
                    setErro(
                        'Não foi possível salvar o produto. Tente novamente.'
                    );
                }

            } else {
                setErro('Ocorreu um erro inesperado.');
            }

            return;

        } finally {
            setSalvando(false);
        }

        onSuccess();
    }

    const classeInput = `
        w-full rounded-lg border border-gray-300 dark:border-slate-600
        bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100
        placeholder:text-gray-400 dark:placeholder:text-slate-400
        px-3 py-2.5 text-sm outline-none
        focus:border-slate-500 dark:focus:border-blue-500
        focus:ring-2 focus:ring-slate-200 dark:focus:ring-blue-500/30
        disabled:bg-gray-100 dark:disabled:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60
    `;

    const camposBloqueados =
        salvando || erroCarregamento;

    return (
        <div
            className="
                fixed inset-0 z-50 flex items-center
                justify-center bg-black/50 dark:bg-black/70 p-4
            "
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="titulo-produto-modal"
                className="
                    flex max-h-[90vh] w-full max-w-2xl
                    flex-col rounded-xl bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 shadow-xl
                "
            >
                {/* Cabeçalho */}

                <div
                    className="
                        flex items-start justify-between
                        border-b border-gray-200 dark:border-slate-700 p-6
                    "
                >
                    <div>
                        <h2
                            id="titulo-produto-modal"
                            className="
                                text-xl font-semibold
                                text-gray-900 dark:text-slate-100
                            "
                        >
                            {editando
                                ? 'Editar produto'
                                : 'Novo produto'}
                        </h2>

                        <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
                            {editando
                                ? 'Atualize os dados do produto.'
                                : 'Preencha os dados para cadastrar um produto.'}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={salvando}
                        aria-label="Fechar formulário"
                        className="
                            rounded-lg p-2 text-gray-500 dark:text-slate-400
                            hover:bg-gray-100 dark:hover:bg-slate-700
                            disabled:opacity-50
                            transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500
                        "
                    >
                        <X size={20} />
                    </button>
                </div>

                {carregando ? (
                    <div
                        role="status"
                        className="
                            flex items-center justify-center
                            gap-2 p-12 text-gray-500 dark:text-slate-400
                        "
                    >
                        <LoaderCircle
                            size={22}
                            className="animate-spin"
                        />

                        Carregando dados...
                    </div>
                ) : (
                    <form
                        onSubmit={handleSubmit}
                        className="flex min-h-0 flex-col"
                    >
                        <div className="space-y-5 overflow-y-auto p-6">

                            {/* Mensagem de erro */}

                            {erro && (
                                <div
                                    role="alert"
                                    className="
                                        flex items-start gap-2
                                        rounded-lg border border-red-200 dark:border-red-900
                                        bg-red-50 dark:bg-red-950/50 p-3 text-sm text-red-700 dark:text-red-300
                                    "
                                >
                                    <AlertTriangle
                                        size={18}
                                        className="shrink-0"
                                    />

                                    {erro}
                                </div>
                            )}

                            {/* Nome */}

                            <div>
                                <label
                                    htmlFor="produto-nome"
                                    className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300"
                                >
                                    Nome do produto *
                                </label>

                                <input
                                    id="produto-nome"
                                    type="text"
                                    required
                                    maxLength={150}
                                    value={formulario.nome}
                                    onChange={e =>
                                        atualizarCampo(
                                            'nome',
                                            e.target.value
                                        )
                                    }
                                    disabled={camposBloqueados}
                                    placeholder="Ex.: Caderno universitário"
                                    className={classeInput}
                                />
                            </div>

                            {/* Descrição */}

                            <div>
                                <label
                                    htmlFor="produto-descricao"
                                    className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300"
                                >
                                    Descrição
                                </label>

                                <textarea
                                    id="produto-descricao"
                                    rows={3}
                                    maxLength={255}
                                    value={formulario.descricao}
                                    onChange={e =>
                                        atualizarCampo(
                                            'descricao',
                                            e.target.value
                                        )
                                    }
                                    disabled={camposBloqueados}
                                    placeholder="Descrição do produto"
                                    className={classeInput}
                                />
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                                {/* Código */}

                                <div>
                                    <label
                                        htmlFor="produto-codigo"
                                        className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300"
                                    >
                                        Código
                                    </label>

                                    <input
                                        id="produto-codigo"
                                        type="text"
                                        maxLength={50}
                                        value={formulario.codigo}
                                        onChange={e =>
                                            atualizarCampo(
                                                'codigo',
                                                e.target.value
                                            )
                                        }
                                        disabled={camposBloqueados}
                                        placeholder="Ex.: CAD-001"
                                        className={classeInput}
                                    />
                                </div>

                                {/* Categoria */}

                                <div>
                                    <label
                                        htmlFor="produto-categoria"
                                        className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300"
                                    >
                                        Categoria *
                                    </label>

                                    <select
                                        id="produto-categoria"
                                        required
                                        value={formulario.categoriaId}
                                        onChange={e =>
                                            atualizarCampo(
                                                'categoriaId',
                                                e.target.value
                                            )
                                        }
                                        disabled={camposBloqueados}
                                        className={classeInput}
                                    >
                                        <option value="">
                                            Selecione uma categoria
                                        </option>

                                        {categorias.map(categoria => (
                                            <option
                                                key={categoria.id}
                                                value={categoria.id}
                                            >
                                                {categoria.nome}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Preço de custo */}

                                <div>
                                    <label
                                        htmlFor="produto-custo"
                                        className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300"
                                    >
                                        Preço de custo (R$) *
                                    </label>

                                    <input
                                        id="produto-custo"
                                        type="number"
                                        required
                                        min="0"
                                        step="0.01"
                                        value={formulario.precoCusto}
                                        onChange={e =>
                                            atualizarCampo(
                                                'precoCusto',
                                                e.target.value
                                            )
                                        }
                                        disabled={camposBloqueados}
                                        placeholder="0,00"
                                        className={classeInput}
                                    />
                                </div>

                                {/* Preço de venda */}

                                <div>
                                    <label
                                        htmlFor="produto-venda"
                                        className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300"
                                    >
                                        Preço de venda (R$) *
                                    </label>

                                    <input
                                        id="produto-venda"
                                        type="number"
                                        required
                                        min="0.01"
                                        step="0.01"
                                        value={formulario.precoVenda}
                                        onChange={e =>
                                            atualizarCampo(
                                                'precoVenda',
                                                e.target.value
                                            )
                                        }
                                        disabled={camposBloqueados}
                                        placeholder="0,00"
                                        className={classeInput}
                                    />
                                </div>

                                {/* Estoque mínimo */}

                                <div>
                                    <label
                                        htmlFor="produto-estoque-minimo"
                                        className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300"
                                    >
                                        Estoque mínimo *
                                    </label>

                                    <input
                                        id="produto-estoque-minimo"
                                        type="number"
                                        required
                                        min="0"
                                        max="2147483647"
                                        step="1"
                                        value={formulario.estoqueMinimo}
                                        onChange={e =>
                                            atualizarCampo(
                                                'estoqueMinimo',
                                                e.target.value
                                            )
                                        }
                                        disabled={camposBloqueados}
                                        className={classeInput}
                                    />
                                </div>
                            </div>

                            {categorias.length === 0 &&
                                !erroCarregamento && (
                                    <div
                                        className="
                                            rounded-lg bg-amber-50 dark:bg-amber-950/50
                                            p-3 text-sm text-amber-800 dark:text-amber-300
                                        "
                                    >
                                        Nenhuma categoria cadastrada.
                                        Cadastre uma categoria antes
                                        de salvar o produto.
                                    </div>
                                )}

                            {/* Informação sobre estoque */}

                            <div
                                className="
                                    flex items-start gap-2
                                    rounded-lg bg-blue-50 dark:bg-blue-950/50
                                    p-3 text-sm text-blue-700 dark:text-blue-300
                                "
                            >
                                <Info
                                    size={18}
                                    className="shrink-0"
                                />

                                {editando
                                    ? 'A quantidade em estoque não será alterada por este formulário.'
                                    : 'O produto será cadastrado com estoque zero. As entradas serão registradas na página de estoque.'}
                            </div>
                        </div>

                        {/* Rodapé */}

                        <div
                            className="
                                flex justify-end gap-3
                                border-t border-gray-200 dark:border-slate-700 p-5
                            "
                        >
                            <button
                                type="button"
                                onClick={onClose}
                                disabled={salvando}
                                className="
                                    rounded-lg border border-gray-300 dark:border-slate-600
                                    px-4 py-2.5 text-sm font-medium
                                    text-gray-700 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-700
                                    disabled:opacity-50
                            transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500
                        "
                            >
                                Cancelar
                            </button>

                            <button
                                type="submit"
                                disabled={
                                    camposBloqueados ||
                                    categorias.length === 0
                                }
                                className="
                                    flex items-center gap-2
                                    rounded-lg bg-slate-800 dark:bg-blue-600
                                    px-4 py-2.5 text-sm font-medium
                                    text-white hover:bg-slate-700 dark:hover:bg-blue-700
                                    disabled:cursor-not-allowed
                                    disabled:opacity-50
                            transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500
                        "
                            >
                                {salvando ? (
                                    <LoaderCircle
                                        size={18}
                                        className="animate-spin"
                                    />
                                ) : (
                                    <Save size={18} />
                                )}

                                {salvando
                                    ? 'Salvando...'
                                    : editando
                                        ? 'Salvar alterações'
                                        : 'Salvar produto'}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}