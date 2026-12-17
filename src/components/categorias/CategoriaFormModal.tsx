import { useState } from 'react';
import type { FormEvent } from 'react';

import {
    X,
    Tags,
    Save,
    LoaderCircle,
    AlertTriangle,
    Info
} from 'lucide-react';

import axios from 'axios';

import {
    criarCategoria
} from '../../services/categoriaService';

interface CategoriaFormModalProps {
    onClose: () => void;
    onSuccess: () => void;
}

export default function CategoriaFormModal({
    onClose,
    onSuccess
}: CategoriaFormModalProps) {

    const [nome, setNome] = useState('');

    const [descricao, setDescricao] = useState('');

    const [salvando, setSalvando] = useState(false);

    const [erro, setErro] = useState('');

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {

        event.preventDefault();

        if (salvando) return;

        setErro('');

        // Validação do formulário

        const nomeNormalizado = nome.trim();
        const descricaoNormalizada = descricao.trim();

        if (!nomeNormalizado) {
            setErro('O nome da categoria é obrigatório.');
            return;
        }

        if (nomeNormalizado.length > 100) {
            setErro(
                'O nome deve possuir no máximo 100 caracteres.'
            );
            return;
        }

        if (descricaoNormalizada.length > 255) {
            setErro(
                'A descrição deve possuir no máximo 255 caracteres.'
            );
            return;
        }

        setSalvando(true);

        try {

            await criarCategoria({
                nome: nomeNormalizado,
                descricao: descricaoNormalizada || null
            });

        } catch (error) {

            if (axios.isAxiosError(error)) {

                const status = error.response?.status;
                const resposta = error.response?.data;

                const mensagemBackend =
                    typeof resposta === 'string'
                        ? resposta.trim()
                        : typeof resposta?.mensagem === 'string'
                            ? resposta.mensagem
                            : '';

                if (!error.response) {

                    setErro(
                        'Não foi possível conectar ao servidor.'
                    );

                } else if (status === 400) {

                    setErro(
                        mensagemBackend ||
                        'Verifique os dados informados.'
                    );

                } else if (status === 401) {

                    setErro(
                        'Sua sessão expirou. Faça login novamente.'
                    );

                } else if (status === 403) {

                    setErro(
                        'Você não possui permissão para cadastrar categorias.'
                    );

                } else if (status === 409) {

                    setErro(
                        mensagemBackend ||
                        'Já existe uma categoria com esse nome.'
                    );

                } else {

                    setErro(
                        'Não foi possível cadastrar a categoria. Tente novamente.'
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

    return (
        <div
            className="
                fixed inset-0 z-50 flex items-center
                justify-center bg-black/50 p-4 dark:bg-black/70
            "
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="titulo-categoria"
                className="
                    flex max-h-[90vh] w-full max-w-lg
                    flex-col rounded-xl bg-white shadow-xl dark:bg-slate-800 border border-gray-200 dark:border-slate-700
                "
            >

                {/* Cabeçalho */}

                <div
                    className="
                        flex items-start justify-between
                        border-b border-gray-200 p-6 dark:border-slate-700
                    "
                >
                    <div className="flex items-center gap-3">

                        <div
                            className="
                                rounded-lg bg-slate-100
                                p-3 text-slate-700 dark:bg-slate-700 dark:text-slate-200
                            "
                        >
                            <Tags size={24} />
                        </div>

                        <div>
                            <h2
                                id="titulo-categoria"
                                className="
                                    text-lg font-semibold
                                    text-gray-900 dark:text-slate-100
                                "
                            >
                                Nova categoria
                            </h2>

                            <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
                                Cadastre uma categoria para
                                organizar os produtos.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={salvando}
                        aria-label="Fechar formulário"
                        className="
                            rounded-lg p-2 text-gray-500
                            hover:bg-gray-100
                            disabled:opacity-50 dark:text-slate-400 dark:hover:bg-slate-700 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 disabled:cursor-not-allowed
                        "
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Formulário */}

                <form
                    onSubmit={handleSubmit}
                    className="flex min-h-0 flex-1 flex-col"
                >
                    <div className="space-y-5 overflow-y-auto p-6">

                        {/* Mensagem de erro */}

                        {erro && (
                            <div
                                role="alert"
                                className="
                                    flex items-start gap-2
                                    rounded-lg border border-red-200
                                    bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300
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
                                htmlFor="categoria-nome"
                                className="
                                    mb-1 block text-sm
                                    font-medium text-gray-700 dark:text-slate-300
                                "
                            >
                                Nome da categoria *
                            </label>

                            <input
                                id="categoria-nome"
                                type="text"
                                value={nome}
                                onChange={event =>
                                    setNome(event.target.value)
                                }
                                placeholder="Ex.: Material escolar"
                                maxLength={100}
                                required
                                disabled={salvando}
                                className="
                                    w-full rounded-lg border
                                    border-gray-300 px-3 py-2.5
                                    text-sm outline-none
                                    focus:border-slate-500
                                    disabled:bg-gray-100 dark:border-slate-600 dark:disabled:bg-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500 focus:ring-2 focus:ring-blue-500/40 dark:focus:border-blue-500 disabled:opacity-60 disabled:cursor-not-allowed
                                "
                            />

                            <p
                                className="
                                    mt-1 text-right
                                    text-xs text-gray-500 dark:text-slate-400
                                "
                            >
                                {nome.length}/100 caracteres
                            </p>
                        </div>

                        {/* Descrição */}

                        <div>
                            <label
                                htmlFor="categoria-descricao"
                                className="
                                    mb-1 block text-sm
                                    font-medium text-gray-700 dark:text-slate-300
                                "
                            >
                                Descrição
                            </label>

                            <textarea
                                id="categoria-descricao"
                                value={descricao}
                                onChange={event =>
                                    setDescricao(event.target.value)
                                }
                                placeholder="Descreva a categoria (opcional)"
                                maxLength={255}
                                rows={4}
                                disabled={salvando}
                                className="
                                    w-full resize-y rounded-lg
                                    border border-gray-300
                                    px-3 py-2.5 text-sm
                                    outline-none
                                    focus:border-slate-500
                                    disabled:bg-gray-100 dark:border-slate-600 dark:disabled:bg-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500 focus:ring-2 focus:ring-blue-500/40 dark:focus:border-blue-500 disabled:opacity-60 disabled:cursor-not-allowed
                                "
                            />

                            <p
                                className="
                                    mt-1 text-right
                                    text-xs text-gray-500 dark:text-slate-400
                                "
                            >
                                {descricao.length}/255 caracteres
                            </p>
                        </div>

                        {/* Informação */}

                        <div
                            className="
                                flex items-start gap-2
                                rounded-lg bg-blue-50
                                p-3 text-sm text-blue-700 dark:bg-blue-950/50 dark:text-blue-300
                            "
                        >
                            <Info
                                size={18}
                                className="shrink-0"
                            />

                            <p>
                                As categorias ajudam a organizar
                                os produtos e facilitam as
                                consultas de estoque.
                            </p>
                        </div>
                    </div>

                    {/* Rodapé */}

                    <div
                        className="
                            flex justify-end gap-3
                            border-t border-gray-200 p-5 dark:border-slate-700
                        "
                    >
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={salvando}
                            className="
                                rounded-lg border border-gray-300
                                px-4 py-2.5 text-sm font-medium
                                text-gray-700 hover:bg-gray-50
                                disabled:opacity-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 disabled:cursor-not-allowed
                            "
                        >
                            Cancelar
                        </button>

                        <button
                            type="submit"
                            disabled={salvando}
                            className="
                                flex items-center gap-2
                                rounded-lg bg-slate-800
                                px-4 py-2.5 text-sm font-medium
                                text-white hover:bg-slate-700
                                disabled:cursor-not-allowed
                                disabled:opacity-50 dark:bg-blue-600 dark:hover:bg-blue-700 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500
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
                                : 'Salvar categoria'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}