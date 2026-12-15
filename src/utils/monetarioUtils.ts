export const LIMITE_MONETARIO_CENTAVOS = 999999999999;

export function reaisParaCentavos(valor: number): number {
    if (!Number.isFinite(valor) || valor < 0) {
        throw new Error('Valor monetário inválido.');
    }

    const centavos = Math.round(valor * 100);

    if (
        !Number.isSafeInteger(centavos) ||
        centavos > LIMITE_MONETARIO_CENTAVOS ||
        Math.abs(valor - centavos / 100) > 0.000001
    ) {
        throw new Error('Valor monetário fora do limite permitido.');
    }

    return centavos;
}

export function centavosParaReais(centavos: number): number {
    if (
        !Number.isSafeInteger(centavos) ||
        centavos < 0 ||
        centavos > LIMITE_MONETARIO_CENTAVOS
    ) {
        throw new Error('Valor em centavos inválido.');
    }

    return centavos / 100;
}

export function formatarCentavos(centavos: number): string {
    return centavosParaReais(centavos).toLocaleString(
        'pt-BR',
        {
            style: 'currency',
            currency: 'BRL'
        }
    );
}

export function calcularSubtotalItem(
    precoUnitarioCentavos: number,
    quantidade: number
): number {

    if (
        !Number.isSafeInteger(precoUnitarioCentavos) ||
        precoUnitarioCentavos <= 0 ||
        precoUnitarioCentavos > LIMITE_MONETARIO_CENTAVOS ||
        !Number.isSafeInteger(quantidade) ||
        quantidade <= 0 ||
        quantidade > 2147483647
    ) {
        throw new Error('Preço ou quantidade inválidos.');
    }

    const subtotal = precoUnitarioCentavos * quantidade;

    if (
        !Number.isSafeInteger(subtotal) ||
        subtotal > LIMITE_MONETARIO_CENTAVOS
    ) {
        throw new Error('Subtotal excede o limite monetário permitido.');
    }

    return subtotal;
}

export function somarValoresCentavos(
    valores: number[]
): number {

    let total = 0;

    for (const valor of valores) {
        if (
            !Number.isSafeInteger(valor) ||
            valor < 0 ||
            valor > LIMITE_MONETARIO_CENTAVOS
        ) {
            throw new Error('Valor monetário inválido.');
        }

        total += valor;

        if (
            !Number.isSafeInteger(total) ||
            total > LIMITE_MONETARIO_CENTAVOS
        ) {
            throw new Error('Total excede o limite monetário permitido.');
        }
    }

    return total;
}