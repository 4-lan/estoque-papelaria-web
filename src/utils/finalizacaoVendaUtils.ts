import type { ItemCarrinho } from '../types/carrinho';

import type { ProdutoResponse } from '../types/produto';

import type {
    VendaRequest,
    PagamentoVendaRequest
} from '../types/venda';

import {
    LIMITE_MONETARIO_CENTAVOS,
    calcularSubtotalItem,
    somarValoresCentavos,
    centavosParaReais,
    formatarCentavos
} from './monetarioUtils';

import {
    calcularTotalVenda
} from './vendaUtils';

import {
    calcularResumoPagamentos
} from './pagamentoUtils';

export interface DadosFinalizacaoVenda {
    itens: ItemCarrinho[];
    descontoCentavos: number;
    pagamentos: PagamentoVendaRequest[];
    podeConcederDesconto: boolean;
}

function converterReaisParaCentavos(valor: number): number {

    const centavos = Math.round(valor * 100);

    if (
        !Number.isFinite(valor) ||
        !Number.isSafeInteger(centavos) ||
        centavos < 0 ||
        centavos > LIMITE_MONETARIO_CENTAVOS ||
        centavos / 100 !== valor
    ) {
        throw new Error('Valor monetário inválido.');
    }

    return centavos;
}

export function validarProdutosAtualizados(
    itens: ItemCarrinho[],
    produtosAtualizados: ProdutoResponse[]
): void {

    if (itens.length === 0) {
        throw new Error('O carrinho está vazio.');
    }

    const produtosPorId = new Map(
        produtosAtualizados.map(produto => [
            produto.id,
            produto
        ])
    );

    for (const item of itens) {

        const produto = produtosPorId.get(
            item.produtoId
        );

        if (!produto) {
            throw new Error(
                `O produto "${item.produtoNome}" não foi encontrado.`
            );
        }

        if (!produto.ativo) {
            throw new Error(
                `O produto "${produto.nome}" está inativo.`
            );
        }

        if (
            !Number.isInteger(item.quantidade) ||
            item.quantidade <= 0 ||
            item.quantidade > 2147483647
        ) {
            throw new Error(
                `Quantidade inválida para "${produto.nome}".`
            );
        }

        if (
            produto.quantidadeEstoque <
            item.quantidade
        ) {
            throw new Error(
                `Estoque insuficiente para "${produto.nome}". ` +
                `Disponível: ${produto.quantidadeEstoque}. ` +
                `Solicitado: ${item.quantidade}.`
            );
        }

        const precoAtualCentavos =
            converterReaisParaCentavos(
                produto.precoVenda
            );

        if (
            precoAtualCentavos !==
            item.precoUnitarioCentavos
        ) {
            throw new Error(
                `O preço de "${produto.nome}" foi alterado de ` +
                `${formatarCentavos(item.precoUnitarioCentavos)} para ` +
                `${formatarCentavos(precoAtualCentavos)}. ` +
                'Atualize o carrinho antes de continuar.'
            );
        }
    }
}

export function montarVendaRequest({
    itens,
    descontoCentavos,
    pagamentos,
    podeConcederDesconto
}: DadosFinalizacaoVenda): VendaRequest {

    if (itens.length === 0) {
        throw new Error('O carrinho está vazio.');
    }

    const produtosIdentificados = new Set<number>();

    for (const item of itens) {

        if (
            !Number.isSafeInteger(item.produtoId) ||
            item.produtoId <= 0
        ) {
            throw new Error('Identificador de produto inválido.');
        }

        if (
            !Number.isInteger(item.quantidade) ||
            item.quantidade <= 0 ||
            item.quantidade > 2147483647
        ) {
            throw new Error(
                `Quantidade inválida para "${item.produtoNome}".`
            );
        }

        if (produtosIdentificados.has(item.produtoId)) {
            throw new Error(
                'Existem produtos duplicados no carrinho.'
            );
        }

        produtosIdentificados.add(item.produtoId);
    }

    const subtotalCentavos = somarValoresCentavos(
        itens.map(item =>
            calcularSubtotalItem(
                item.precoUnitarioCentavos,
                item.quantidade
            )
        )
    );

    const totalVendaCentavos = calcularTotalVenda(
        subtotalCentavos,
        descontoCentavos,
        podeConcederDesconto
    );

    if (totalVendaCentavos <= 0) {
        throw new Error(
            'O total da venda deve ser maior que zero.'
        );
    }

    const pagamentosInternos = pagamentos.map(
        (pagamento, indice) => ({
            id: indice + 1,
            formaPagamento: pagamento.formaPagamento,
            valorCentavos: converterReaisParaCentavos(
                pagamento.valor
            )
        })
    );

    const resumoPagamentos = calcularResumoPagamentos(
        pagamentosInternos,
        totalVendaCentavos
    );

    if (!resumoPagamentos.pagamentoValido) {
        throw new Error(resumoPagamentos.erro);
    }

    return {
        itens: itens.map(item => ({
            produtoId: item.produtoId,
            quantidade: item.quantidade
        })),

        pagamentos: pagamentosInternos.map(pagamento => ({
            formaPagamento: pagamento.formaPagamento,
            valor: centavosParaReais(
                pagamento.valorCentavos
            )
        })),

        desconto: centavosParaReais(
            descontoCentavos
        )
    };
}