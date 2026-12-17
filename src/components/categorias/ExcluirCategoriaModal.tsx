import { useState } from 'react';

import {
    X,
    Tags,
    Trash2,
    LoaderCircle,
    AlertTriangle
} from 'lucide-react';

import axios from 'axios';

import {
    excluirCategoria
} from '../../services/categoriaService';

import type {
    CategoriaResponse
} from '../../types/categoria';

interface ExcluirCategoriaModalProps {
    categoria: CategoriaResponse;
    onClose: () => void;
    onSuccess: () => void;
}

export default function ExcluirCategoriaModal({
    categoria,
    onClose,
    onSuccess
}: ExcluirCategoriaModalProps) {

    const [excluindo, setExcluindo] = useState(false);

    const [erro, setErro] = useState('');

    async function handleExcluir() {

        if (excluindo) return;

        setErro('');
        setExcluindo(true);

        try {

            await excluirCategoria(categoria.id);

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

                } else if (status === 401) {

                    setErro(
                        'Sua sessão expirou. Faça login novamente.'
                    );

                } else if (status === 403) {

                    setErro(
                        'Você não possui permissão para excluir categorias.'
                    );

                } else if (status === 404) {

                    setErro(
                        mensagemBackend ||
                        'A categoria não foi encontrada.'
                    );

                } else if (status === 409) {

                    setErro(
                        mensagemBackend ||
                        'Não é possível excluir esta categoria, pois existem registros vinculados.'
                    );

                } else {

                    setErro(
                        'Não foi possível excluir a categoria. Tente novamente.'
                    );
                }

            } else {

                setErro('Ocorreu um erro inesperado.');
            }

            return;

        } finally {

            setExcluindo(false);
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
                aria-labelledby="titulo-excluir-categoria"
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
                                rounded-lg bg-red-100
                                p-3 text-red-600 dark:bg-red-950/50 dark:text-red-400
                            "
                        >
                            <Trash2 size={24} />
                        </div>

                        <div>
                            <h2
                                id="titulo-excluir-categoria"
                                className="
                                    text-lg font-semibold
                                    text-gray-900 dark:text-slate-100
                                "
                            >
                                Excluir categoria
                            </h2>

                            <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
                                Confirme a exclusão da categoria.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={excluindo}
                        aria-label="Fechar confirmação"
                        className="
                            rounded-lg p-2 text-gray-500
                            hover:bg-gray-100
                            disabled:opacity-50 dark:text-slate-400 dark:hover:bg-slate-700 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 disabled:cursor-not-allowed
                        "
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Conteúdo */}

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

                    <p className="text-sm text-gray-700 dark:text-slate-300">
                        Tem certeza de que deseja excluir
                        a seguinte categoria?
                    </p>

                    {/* Categoria selecionada */}

                    <div
                        className="
                            rounded-lg border border-gray-200
                            bg-gray-50 p-4 dark:border-slate-700 dark:bg-slate-900/50
                        "
                    >
                        <div className="flex items-center gap-2">

                            <Tags
                                size={20}
                                className="shrink-0 text-gray-500 dark:text-slate-400"
                            />

                            <span
                                className="
                                    break-words font-medium
                                    text-gray-900 dark:text-slate-100
                                "
                            >
                                {categoria.nome}
                            </span>
                        </div>

                        <p
                            className="
                                mt-2 break-words text-sm
                                text-gray-500 dark:text-slate-400
                            "
                        >
                            {categoria.descricao ||
                                'Nenhuma descrição informada.'}
                        </p>
                    </div>

                    {/* Aviso */}

                    <div
                        className="
                            flex items-start gap-2
                            rounded-lg border border-amber-200
                            bg-amber-50 p-3
                            text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-300
                        "
                    >
                        <AlertTriangle
                            size={18}
                            className="shrink-0"
                        />

                        <p>
                            Esta ação é permanente. Categorias
                            que possuem produtos vinculados
                            não poderão ser excluídas.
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
                        disabled={excluindo}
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
                        type="button"
                        onClick={handleExcluir}
                        disabled={excluindo}
                        className="
                            flex items-center gap-2
                            rounded-lg bg-red-600
                            px-4 py-2.5 text-sm font-medium
                            text-white hover:bg-red-700
                            disabled:cursor-not-allowed
                            disabled:opacity-50 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500
                        "
                    >
                        {excluindo ? (
                            <LoaderCircle
                                size={18}
                                className="animate-spin"
                            />
                        ) : (
                            <Trash2 size={18} />
                        )}

                        {excluindo
                            ? 'Excluindo...'
                            : 'Excluir categoria'}
                    </button>
                </div>
            </div>
        </div>
    );
}