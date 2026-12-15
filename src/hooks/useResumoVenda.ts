import { useState } from 'react';

import {
    converterTextoParaCentavos,
    calcularTotalVenda
} from '../utils/vendaUtils';

interface ResultadoResumoVenda {
    descontoCentavos: number;
    totalCentavos: number | null;
    erro: string;
}

function calcularResumo(
    subtotalCentavos: number,
    descontoTexto: string,
    podeConcederDesconto: boolean
): ResultadoResumoVenda {

    try {

        const descontoCentavos =
            podeConcederDesconto
                ? converterTextoParaCentavos(descontoTexto)
                : 0;

        const totalCentavos = calcularTotalVenda(
            subtotalCentavos,
            descontoCentavos,
            podeConcederDesconto
        );

        return {
            descontoCentavos,
            totalCentavos,
            erro: ''
        };

    } catch (error) {

        return {
            descontoCentavos: 0,
            totalCentavos: null,
            erro: error instanceof Error
                ? error.message
                : 'Não foi possível calcular o total da venda.'
        };
    }
}

export function useResumoVenda(
    subtotalCentavos: number,
    podeConcederDesconto: boolean
) {

    const [descontoTexto, setDescontoTexto] =
        useState('');

    const descontoAtual =
        podeConcederDesconto && subtotalCentavos > 0
            ? descontoTexto
            : '';

    const resultado = calcularResumo(
        subtotalCentavos,
        descontoAtual,
        podeConcederDesconto
    );

    const {
        descontoCentavos,
        totalCentavos,
        erro
    } = resultado;

    const percentualDesconto =
        subtotalCentavos > 0 && !erro
            ? descontoCentavos / subtotalCentavos * 100
            : 0;

    const podeProsseguir =
        subtotalCentavos > 0 &&
        totalCentavos !== null &&
        totalCentavos > 0 &&
        !erro;

    function alterarDesconto(valor: string) {

        if (
            !podeConcederDesconto ||
            subtotalCentavos === 0
        ) {
            return;
        }

        setDescontoTexto(valor);
    }

    function limparDesconto() {
        setDescontoTexto('');
    }

    return {
        descontoTexto: descontoAtual,
        descontoCentavos,
        totalCentavos,
        percentualDesconto,
        erro,
        podeProsseguir,
        alterarDesconto,
        limparDesconto
    };
}