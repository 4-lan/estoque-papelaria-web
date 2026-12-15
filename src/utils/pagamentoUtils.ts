import type {
    FormaPagamento,
    PagamentoVendaRequest
} from '../types/venda';

import type {
    PagamentoCarrinho,
    ResumoPagamentos
} from '../types/pagamento';

import {
    LIMITE_MONETARIO_CENTAVOS,
    somarValoresCentavos,
    centavosParaReais
} from './monetarioUtils';

export const FORMAS_PAGAMENTO: {
    valor: FormaPagamento;
    rotulo: string;
}[] = [
    {
        valor: 'DINHEIRO',
        rotulo: 'Dinheiro'
    },
    {
        valor: 'PIX',
        rotulo: 'Pix'
    },
    {
        valor: 'CARTAO_DEBITO',
        rotulo: 'Cartão de débito'
    },
    {
        valor: 'CARTAO_CREDITO',
        rotulo: 'Cartão de crédito'
    }
];

export function obterRotuloFormaPagamento(
    formaPagamento: FormaPagamento
): string {

    return FORMAS_PAGAMENTO.find(
        forma => forma.valor === formaPagamento
    )?.rotulo ?? formaPagamento;
}

export function calcularResumoPagamentos(
    pagamentos: PagamentoCarrinho[],
    totalVendaCentavos: number
): ResumoPagamentos {

    if (
        !Number.isSafeInteger(totalVendaCentavos) ||
        totalVendaCentavos <= 0 ||
        totalVendaCentavos > LIMITE_MONETARIO_CENTAVOS
    ) {
        throw new Error('Total da venda inválido.');
    }

    for (const pagamento of pagamentos) {

        if (
            !Number.isSafeInteger(pagamento.valorCentavos) ||
            pagamento.valorCentavos <= 0 ||
            pagamento.valorCentavos >
                LIMITE_MONETARIO_CENTAVOS
        ) {
            throw new Error('Valor de pagamento inválido.');
        }

        if (
            !FORMAS_PAGAMENTO.some(
                forma =>
                    forma.valor === pagamento.formaPagamento
            )
        ) {
            throw new Error('Forma de pagamento inválida.');
        }
    }

    const totalRecebidoCentavos =
        somarValoresCentavos(
            pagamentos.map(
                pagamento => pagamento.valorCentavos
            )
        );

    const totalDinheiroCentavos =
        somarValoresCentavos(
            pagamentos
                .filter(
                    pagamento =>
                        pagamento.formaPagamento === 'DINHEIRO'
                )
                .map(
                    pagamento => pagamento.valorCentavos
                )
        );

    const restanteCentavos = Math.max(
        0,
        totalVendaCentavos - totalRecebidoCentavos
    );

    const trocoCentavos = Math.max(
        0,
        totalRecebidoCentavos - totalVendaCentavos
    );

    let erro = '';

    if (pagamentos.length === 0) {

        erro = 'Informe pelo menos um pagamento.';

    } else if (restanteCentavos > 0) {

        erro = 'Pagamento insuficiente.';

    } else if (
        trocoCentavos > totalDinheiroCentavos
    ) {

        erro =
            'O troco não pode ser superior ao valor recebido em dinheiro.';
    }

    return {
        totalRecebidoCentavos,
        totalDinheiroCentavos,
        restanteCentavos,
        trocoCentavos,
        pagamentoValido: erro === '',
        erro
    };
}

export function converterPagamentosParaRequest(
    pagamentos: PagamentoCarrinho[],
    totalVendaCentavos: number
): PagamentoVendaRequest[] {

    const resumo = calcularResumoPagamentos(
        pagamentos,
        totalVendaCentavos
    );

    if (!resumo.pagamentoValido) {
        throw new Error(resumo.erro);
    }

    return pagamentos.map(pagamento => ({
        formaPagamento: pagamento.formaPagamento,
        valor: centavosParaReais(
            pagamento.valorCentavos
        )
    }));
}