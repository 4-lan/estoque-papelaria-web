import { useState } from 'react';

import {
    CheckCircle2,
    Printer,
    ShoppingCart,
    Store,
    Receipt,
    AlertTriangle,
    X
} from 'lucide-react';

import type {
    VendaResponse
} from '../../types/venda';

import {
    obterRotuloFormaPagamento
} from '../../utils/pagamentoUtils';

import {
    NOME_PAPELARIA,
    formatarMoedaComprovante,
    formatarNumeroVenda,
    formatarDataHoraVenda,
    imprimirComprovante
} from '../../utils/comprovanteUtils';

type ComprovanteVendaModalProps = { venda: VendaResponse } & (
    | { modo?: 'PDV'; onNovaVenda: () => void; onClose?: never }
    | { modo: 'HISTORICO'; onClose: () => void; onNovaVenda?: never }
);

const CLASSE_FOCO = `
    transition-colors
    focus-visible:outline-2
    focus-visible:outline-offset-2
    focus-visible:outline-blue-500
`;

export default function ComprovanteVendaModal({
    venda,
    modo = 'PDV',
    onNovaVenda,
    onClose
}: ComprovanteVendaModalProps) {

    const [erroImpressao, setErroImpressao] =
        useState('');

    const totalUnidades = venda.itens.reduce(
        (total, item) => total + item.quantidade,
        0
    );

    const vendaCancelada =
        venda.status === 'CANCELADA';

    const historico = modo === 'HISTORICO';

    function handleImprimir() {

        setErroImpressao('');

        try {

            imprimirComprovante(venda);

        } catch (error) {

            setErroImpressao(
                error instanceof Error
                    ? error.message
                    : 'Não foi possível imprimir o comprovante.'
            );
        }
    }

    return (

        <div
            className="
                fixed inset-0 z-50 flex
                items-center justify-center
                bg-black/50 dark:bg-black/70
                p-4
            "
        >

            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="titulo-comprovante"
                className="
                    flex max-h-[92vh] w-full max-w-xl
                    flex-col overflow-hidden rounded-xl
                    bg-white dark:bg-slate-800
                    shadow-xl
                "
            >

                {/* Cabeçalho */}

                <div
                    className="
                        shrink-0 border-b border-gray-200
                        dark:border-slate-700
                        p-6 text-center
                    "
                >

                    <div
                        className={`
                            mx-auto mb-3 flex h-16 w-16
                            items-center justify-center
                            rounded-full
                            ${
                                vendaCancelada
                                    ? 'bg-red-100 dark:bg-red-950/50'
                                    : historico
                                        ? 'bg-blue-100 dark:bg-blue-950/50'
                                        : 'bg-green-100 dark:bg-green-950/50'
                            }
                        `}
                    >

                        {vendaCancelada ? (

                            <AlertTriangle
                                size={36}
                                className="
                                    text-red-600
                                    dark:text-red-400
                                "
                            />

                        ) : historico ? (

                            <Receipt
                                size={36}
                                className="
                                    text-blue-600
                                    dark:text-blue-400
                                "
                            />

                        ) : (

                            <CheckCircle2
                                size={36}
                                className="
                                    text-green-600
                                    dark:text-green-400
                                "
                            />

                        )}

                    </div>

                    <h2
                        id="titulo-comprovante"
                        className={`
                            text-2xl font-bold
                            ${
                                vendaCancelada
                                    ? 'text-red-700 dark:text-red-400'
                                    : historico
                                        ? 'text-blue-700 dark:text-blue-400'
                                        : 'text-green-700 dark:text-green-400'
                            }
                        `}
                    >

                        {vendaCancelada
                            ? 'Venda cancelada'
                            : historico
                                ? 'Comprovante de venda'
                                : 'Venda realizada com sucesso!'}

                    </h2>

                    <p
                        className="
                            mt-2 text-sm text-gray-500
                            dark:text-slate-400
                        "
                    >

                        {vendaCancelada
                            ? 'Esta venda foi cancelada.'
                            : historico
                                ? 'Consulta do comprovante registrado.'
                                : 'A venda foi registrada e o estoque atualizado.'}

                    </p>

                    <span
                        className="
                            mt-3 inline-flex rounded-full
                            bg-slate-100 dark:bg-slate-700
                            px-3 py-1 text-sm font-semibold
                            text-slate-700 dark:text-slate-200
                        "
                    >

                        Venda {formatarNumeroVenda(venda.id)}

                    </span>

                </div>

                {/* Conteúdo */}

                <div
                    className="
                        min-h-0 flex-1 overflow-y-auto
                        bg-gray-100 dark:bg-slate-900
                        p-5
                    "
                >

                    {/* Erro de impressão */}

                    {erroImpressao && (

                        <div
                            role="alert"
                            className="
                                mb-4 flex items-start gap-2
                                rounded-lg border border-red-200
                                dark:border-red-900
                                bg-red-50 dark:bg-red-950/50
                                p-3
                            "
                        >

                            <AlertTriangle
                                size={19}
                                className="
                                    shrink-0 text-red-600
                                    dark:text-red-400
                                "
                            />

                            <p
                                className="
                                    flex-1 text-sm text-red-700
                                    dark:text-red-300
                                "
                            >

                                {erroImpressao}

                            </p>

                            <button
                                type="button"
                                onClick={() =>
                                    setErroImpressao('')
                                }
                                aria-label="Fechar erro de impressão"
                                className={`
                                    shrink-0 rounded
                                    text-red-500
                                    dark:text-red-400
                                    hover:text-red-700
                                    dark:hover:text-red-200
                                    ${CLASSE_FOCO}
                                `}
                            >

                                <X size={17} />

                            </button>

                        </div>

                    )}

                    {/* Comprovante - aparência de papel preservada */}

                    <article
                        className="
                            mx-auto max-w-md rounded-sm
                            border border-gray-200
                            bg-white p-5 text-gray-900
                            shadow-sm
                            [color-scheme:light]
                        "
                    >

                        {/* Identificação da papelaria */}

                        <header className="text-center">

                            <Store
                                size={30}
                                className="mx-auto mb-2 text-slate-700"
                            />

                            <h3 className="text-lg font-bold text-gray-900">

                                {NOME_PAPELARIA}

                            </h3>

                            <p className="mt-1 text-xs font-medium tracking-wide text-gray-500">

                                COMPROVANTE NÃO FISCAL

                            </p>

                        </header>

                        {vendaCancelada && (

                            <div className="mt-4 rounded-lg border border-red-300 bg-red-50 p-3 text-center text-sm font-bold text-red-700">

                                VENDA CANCELADA

                            </div>

                        )}

                        <div className="my-4 border-t border-dashed border-gray-300" />

                        {/* Informações da venda */}

                        <div className="space-y-2 text-sm text-gray-700">

                            <p>

                                <strong>Venda: </strong>

                                {formatarNumeroVenda(venda.id)}

                            </p>

                            <p>

                                <strong>Data: </strong>

                                {formatarDataHoraVenda(
                                    venda.dataHora
                                )}

                            </p>

                            <p className="break-words">

                                <strong>Atendente: </strong>

                                {venda.usuarioNome}

                            </p>

                        </div>

                        <div className="my-4 border-t border-dashed border-gray-300" />

                        {/* Produtos */}

                        <table className="w-full text-sm">

                            <thead>

                                <tr className="border-b border-gray-200 text-xs text-gray-500">

                                    <th className="pb-2 text-left font-medium">
                                        Produto
                                    </th>

                                    <th className="px-2 pb-2 text-center font-medium">
                                        Qtd.
                                    </th>

                                    <th className="pb-2 text-right font-medium">
                                        Total
                                    </th>

                                </tr>

                            </thead>

                            <tbody className="divide-y divide-gray-100">

                                {venda.itens.map(item => (

                                    <tr key={item.id}>

                                        <td className="py-3 pr-2 align-top">

                                            <p className="break-words font-medium text-gray-800">

                                                {item.produtoNome}

                                            </p>

                                            <p className="mt-1 text-xs text-gray-500">

                                                {formatarMoedaComprovante(
                                                    item.precoUnitario
                                                )}

                                                {' / un.'}

                                            </p>

                                        </td>

                                        <td className="px-2 py-3 text-center align-top text-gray-700">

                                            {item.quantidade}

                                        </td>

                                        <td className="whitespace-nowrap py-3 text-right align-top font-medium text-gray-800">

                                            {formatarMoedaComprovante(
                                                item.subtotal
                                            )}

                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                        <div className="my-4 border-t border-dashed border-gray-300" />

                        {/* Resumo financeiro */}

                        <div className="space-y-3 text-sm">

                            <div className="flex justify-between gap-3">

                                <span className="text-gray-600">
                                    Total de unidades
                                </span>

                                <span className="font-medium text-gray-900">

                                    {totalUnidades}

                                </span>

                            </div>

                            <div className="flex justify-between gap-3">

                                <span className="text-gray-600">
                                    Subtotal
                                </span>

                                <span className="font-medium text-gray-900">

                                    {formatarMoedaComprovante(
                                        venda.valorSubtotal
                                    )}

                                </span>

                            </div>

                            <div className="flex justify-between gap-3">

                                <span className="text-gray-600">
                                    Desconto
                                </span>

                                <span className="font-medium text-red-600">

                                    {venda.desconto > 0 ? '- ' : ''}

                                    {formatarMoedaComprovante(
                                        venda.desconto
                                    )}

                                </span>

                            </div>

                            <div className="flex items-center justify-between gap-3 rounded-lg bg-gray-100 p-3">

                                <span className="font-bold text-gray-900">
                                    TOTAL
                                </span>

                                <span className="break-words text-right text-xl font-bold text-gray-900">

                                    {formatarMoedaComprovante(
                                        venda.valorTotal
                                    )}

                                </span>

                            </div>

                        </div>

                        <div className="my-4 border-t border-dashed border-gray-300" />

                        {/* Formas de pagamento */}

                        <h4 className="mb-3 text-xs font-bold uppercase tracking-wide text-gray-700">

                            Formas de pagamento

                        </h4>

                        <div className="space-y-2">

                            {venda.pagamentos.map(pagamento => (

                                <div
                                    key={pagamento.id}
                                    className="flex justify-between gap-3 text-sm"
                                >

                                    <span className="text-gray-600">

                                        {obterRotuloFormaPagamento(
                                            pagamento.formaPagamento
                                        )}

                                    </span>

                                    <span className="font-medium text-gray-900">

                                        {formatarMoedaComprovante(
                                            pagamento.valor
                                        )}

                                    </span>

                                </div>

                            ))}

                        </div>

                        <div className="my-4 border-t border-dashed border-gray-300" />

                        {/* Valor recebido e troco */}

                        <div className="space-y-3">

                            <div className="flex justify-between gap-3 text-sm">

                                <span className="text-gray-600">
                                    Valor recebido
                                </span>

                                <span className="font-semibold text-gray-900">

                                    {formatarMoedaComprovante(
                                        venda.valorRecebido
                                    )}

                                </span>

                            </div>

                            <div className="flex items-center justify-between gap-3 rounded-lg border border-green-200 bg-green-50 p-3">

                                <span className="font-semibold text-green-800">
                                    Troco
                                </span>

                                <span className="break-words text-right text-xl font-bold text-green-700">

                                    {formatarMoedaComprovante(
                                        venda.troco
                                    )}

                                </span>

                            </div>

                        </div>

                        <div className="my-4 border-t border-dashed border-gray-300" />

                        {/* Rodapé do comprovante */}

                        <footer className="text-center">

                            <p className="text-sm font-semibold text-gray-800">

                                Obrigado pela preferência!

                            </p>

                            <p className="mt-1 text-xs text-gray-500">

                                Volte sempre!

                            </p>

                            <p className="mt-3 text-[10px] text-gray-500">

                                Este comprovante não possui valor fiscal.

                            </p>

                        </footer>

                    </article>

                </div>

                {/* Botões de ação */}

                <div
                    className="
                        shrink-0 border-t border-gray-200
                        dark:border-slate-700
                        bg-white dark:bg-slate-800
                        p-5
                    "
                >

                    <div
                        className="
                            mb-4 flex items-start gap-2
                            text-xs text-gray-500
                            dark:text-slate-400
                        "
                    >

                        <Receipt
                            size={16}
                            className="shrink-0"
                        />

                        <p>

                            Você pode imprimir o comprovante ou
                            salvá-lo em PDF pelo navegador.

                        </p>

                    </div>

                    <div className="flex flex-wrap gap-3">

                        <button
                            type="button"
                            onClick={handleImprimir}
                            className={`
                                flex flex-1 items-center
                                justify-center gap-2 rounded-lg
                                border border-gray-300
                                dark:border-slate-600
                                bg-white dark:bg-slate-800
                                px-4 py-3 font-medium
                                text-gray-700
                                dark:text-slate-200
                                hover:bg-gray-100
                                dark:hover:bg-slate-700
                                ${CLASSE_FOCO}
                            `}
                        >

                            <Printer size={20} />

                            {historico ? 'Reimprimir' : 'Imprimir'}

                        </button>

                        <button
                            type="button"
                            onClick={historico ? onClose : onNovaVenda}
                            className={`
                                flex flex-1 items-center
                                justify-center gap-2
                                rounded-lg px-4 py-3
                                font-semibold text-white
                                ${CLASSE_FOCO}
                                ${
                                    historico
                                        ? 'bg-slate-800 hover:bg-slate-900 dark:bg-blue-600 dark:hover:bg-blue-700'
                                        : 'bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-800'
                                }
                            `}
                        >

                            {historico
                                ? <X size={20} />
                                : <ShoppingCart size={20} />}

                            {historico ? 'Fechar' : 'Nova venda'}

                        </button>

                    </div>

                </div>

            </section>

        </div>
    );
}