import {
    LIMITE_MONETARIO_CENTAVOS
} from './monetarioUtils';

export function converterTextoParaCentavos(
    texto: string
): number {

    const valor = texto.trim();

    if (valor === '') {
        return 0;
    }

    if (!/^\d+(?:[,.]\d{1,2})?$/.test(valor)) {
        throw new Error(
            'Informe um valor monetário válido, com até duas casas decimais.'
        );
    }

    const valorNormalizado = valor.replace(',', '.');

    const [parteInteira, parteDecimal = ''] =
        valorNormalizado.split('.');

    const reais = Number(parteInteira);

    const centavos = Number(
        parteDecimal.padEnd(2, '0')
    );

    const total = reais * 100 + centavos;

    if (
        !Number.isSafeInteger(total) ||
        total < 0 ||
        total > LIMITE_MONETARIO_CENTAVOS
    ) {
        throw new Error(
            'Valor monetário fora do limite permitido.'
        );
    }

    return total;
}

export function calcularTotalVenda(
    subtotalCentavos: number,
    descontoCentavos: number,
    podeConcederDesconto: boolean
): number {

    if (
        !Number.isSafeInteger(subtotalCentavos) ||
        subtotalCentavos < 0 ||
        subtotalCentavos > LIMITE_MONETARIO_CENTAVOS
    ) {
        throw new Error('Subtotal da venda inválido.');
    }

    if (
        !Number.isSafeInteger(descontoCentavos) ||
        descontoCentavos < 0 ||
        descontoCentavos > LIMITE_MONETARIO_CENTAVOS
    ) {
        throw new Error('Valor de desconto inválido.');
    }

    if (
        descontoCentavos > 0 &&
        !podeConcederDesconto
    ) {
        throw new Error(
            'Somente administradores podem conceder descontos.'
        );
    }

    if (
        subtotalCentavos === 0 &&
        descontoCentavos === 0
    ) {
        return 0;
    }

    if (descontoCentavos >= subtotalCentavos) {
        throw new Error(
            'O desconto deve ser inferior ao subtotal da venda.'
        );
    }

    return subtotalCentavos - descontoCentavos;
}