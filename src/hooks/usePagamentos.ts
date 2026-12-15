import { useReducer, useState } from 'react';

import type { FormaPagamento } from '../types/venda';

import type {
    PagamentoCarrinho
} from '../types/pagamento';

import {
    converterTextoParaCentavos
} from '../utils/vendaUtils';

import {
    somarValoresCentavos
} from '../utils/monetarioUtils';

import {
    calcularResumoPagamentos,
    converterPagamentosParaRequest
} from '../utils/pagamentoUtils';

interface EstadoPagamentos {
    pagamentos: PagamentoCarrinho[];
    proximoId: number;
    erro: string;
}

type AcaoPagamento =
    | {
        tipo: 'ADICIONAR';
        formaPagamento: FormaPagamento;
        valorTexto: string;
    }
    | {
        tipo: 'REMOVER';
        id: number;
    }
    | {
        tipo: 'LIMPAR';
    }
    | {
        tipo: 'LIMPAR_ERRO';
    };

const estadoInicial: EstadoPagamentos = {
    pagamentos: [],
    proximoId: 1,
    erro: ''
};

function pagamentosReducer(
    estado: EstadoPagamentos,
    acao: AcaoPagamento
): EstadoPagamentos {

    try {

        switch (acao.tipo) {

            case 'ADICIONAR': {

                const valorCentavos =
                    converterTextoParaCentavos(
                        acao.valorTexto
                    );

                if (valorCentavos <= 0) {
                    throw new Error(
                        'O valor do pagamento deve ser maior que zero.'
                    );
                }

                const novoPagamento: PagamentoCarrinho = {
                    id: estado.proximoId,
                    formaPagamento: acao.formaPagamento,
                    valorCentavos
                };

                const novosPagamentos = [
                    ...estado.pagamentos,
                    novoPagamento
                ];

                somarValoresCentavos(
                    novosPagamentos.map(
                        pagamento => pagamento.valorCentavos
                    )
                );

                return {
                    pagamentos: novosPagamentos,
                    proximoId: estado.proximoId + 1,
                    erro: ''
                };
            }

            case 'REMOVER':

                return {
                    ...estado,
                    pagamentos: estado.pagamentos.filter(
                        pagamento => pagamento.id !== acao.id
                    ),
                    erro: ''
                };

            case 'LIMPAR':

                return estadoInicial;

            case 'LIMPAR_ERRO':

                return {
                    ...estado,
                    erro: ''
                };

            default:

                return estado;
        }

    } catch (error) {

        return {
            ...estado,
            erro: error instanceof Error
                ? error.message
                : 'Não foi possível adicionar o pagamento.'
        };
    }
}

export function usePagamentos(
    totalVendaCentavos: number
) {

    const [estado, dispatch] = useReducer(
        pagamentosReducer,
        estadoInicial
    );

    const [formaPagamento, setFormaPagamento] =
        useState<FormaPagamento>('DINHEIRO');

    const [valorTexto, setValorTexto] =
        useState('');

    const resumo = calcularResumoPagamentos(
        estado.pagamentos,
        totalVendaCentavos
    );

    let valorDigitadoCentavos = 0;
    let erroValor = '';

    try {

        valorDigitadoCentavos =
            converterTextoParaCentavos(valorTexto);

        if (valorTexto.trim() !== '') {

            if (valorDigitadoCentavos <= 0) {
                throw new Error(
                    'Informe um valor maior que zero.'
                );
            }

            somarValoresCentavos([
                resumo.totalRecebidoCentavos,
                valorDigitadoCentavos
            ]);
        }

    } catch (error) {

        erroValor = error instanceof Error
            ? error.message
            : 'Valor inválido.';
    }

    const podeAdicionar =
        valorDigitadoCentavos > 0 &&
        !erroValor;

    function alterarFormaPagamento(
        forma: FormaPagamento
    ) {
        setFormaPagamento(forma);
    }

    function alterarValor(valor: string) {

        setValorTexto(valor);

        dispatch({
            tipo: 'LIMPAR_ERRO'
        });
    }

    function preencherValorRestante() {

        if (resumo.restanteCentavos <= 0) {
            return;
        }

        alterarValor(
            (resumo.restanteCentavos / 100)
                .toFixed(2)
                .replace('.', ',')
        );
    }

    function preencherValorRapido(valor: number) {

        alterarValor(
            valor.toFixed(2).replace('.', ',')
        );
    }

    function adicionarPagamento() {

        if (!podeAdicionar) {
            return;
        }

        dispatch({
            tipo: 'ADICIONAR',
            formaPagamento,
            valorTexto
        });

        setValorTexto('');
    }

    function removerPagamento(id: number) {

        dispatch({
            tipo: 'REMOVER',
            id
        });
    }

    function limparPagamentos() {

        dispatch({
            tipo: 'LIMPAR'
        });

        setValorTexto('');
        setFormaPagamento('DINHEIRO');
    }

    function obterPagamentosParaVenda() {

        return converterPagamentosParaRequest(
            estado.pagamentos,
            totalVendaCentavos
        );
    }

    return {
        pagamentos: estado.pagamentos,
        formaPagamento,
        valorTexto,
        resumo,
        erro: estado.erro,
        erroValor,
        podeAdicionar,
        alterarFormaPagamento,
        alterarValor,
        preencherValorRestante,
        preencherValorRapido,
        adicionarPagamento,
        removerPagamento,
        limparPagamentos,
        obterPagamentosParaVenda
    };
}