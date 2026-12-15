import { useReducer } from 'react';

import type { ProdutoResponse } from '../types/produto';
import type { ItemCarrinho } from '../types/carrinho';
import type { ItemVendaRequest } from '../types/venda';

import {
    reaisParaCentavos,
    calcularSubtotalItem,
    somarValoresCentavos
} from '../utils/monetarioUtils';

const LIMITE_QUANTIDADE = 2147483647;

interface EstadoCarrinho {
    itens: ItemCarrinho[];
    erro: string;
}

type AcaoCarrinho =
    | {
        tipo: 'ADICIONAR';
        produto: ProdutoResponse;
    }
    | {
        tipo: 'AUMENTAR';
        produtoId: number;
    }
    | {
        tipo: 'DIMINUIR';
        produtoId: number;
    }
    | {
        tipo: 'ALTERAR_QUANTIDADE';
        produtoId: number;
        quantidade: number;
    }
    | {
        tipo: 'REMOVER';
        produtoId: number;
    }
    | {
        tipo: 'LIMPAR';
    }
    | {
        tipo: 'LIMPAR_ERRO';
    };

const estadoInicial: EstadoCarrinho = {
    itens: [],
    erro: ''
};

function calcularSubtotalCarrinho(
    itens: ItemCarrinho[]
): number {

    return somarValoresCentavos(
        itens.map(item =>
            calcularSubtotalItem(
                item.precoUnitarioCentavos,
                item.quantidade
            )
        )
    );
}

function validarItens(
    itens: ItemCarrinho[]
): EstadoCarrinho {

    calcularSubtotalCarrinho(itens);

    return {
        itens,
        erro: ''
    };
}

function alterarQuantidadeItem(
    itens: ItemCarrinho[],
    produtoId: number,
    quantidade: number
): EstadoCarrinho {

    const item = itens.find(
        item => item.produtoId === produtoId
    );

    if (!item) {
        throw new Error('Produto não encontrado no carrinho.');
    }

    if (
        !Number.isInteger(quantidade) ||
        quantidade < 0 ||
        quantidade > LIMITE_QUANTIDADE
    ) {
        throw new Error('Informe uma quantidade inteira válida.');
    }

    if (quantidade === 0) {
        return validarItens(
            itens.filter(item =>
                item.produtoId !== produtoId
            )
        );
    }

    if (quantidade > item.estoqueDisponivel) {
        throw new Error(
            `Estoque insuficiente para ${item.produtoNome}. ` +
            `Quantidade disponível: ${item.estoqueDisponivel}.`
        );
    }

    const novosItens = itens.map(item =>
        item.produtoId === produtoId
            ? { ...item, quantidade }
            : item
    );

    return validarItens(novosItens);
}

function carrinhoReducer(
    estado: EstadoCarrinho,
    acao: AcaoCarrinho
): EstadoCarrinho {

    try {
        switch (acao.tipo) {

            case 'ADICIONAR': {
                const produto = acao.produto;

                if (!produto.ativo) {
                    throw new Error(
                        'Não é possível adicionar um produto inativo.'
                    );
                }

                if (
                    !Number.isInteger(produto.quantidadeEstoque) ||
                    produto.quantidadeEstoque <= 0 ||
                    produto.quantidadeEstoque > LIMITE_QUANTIDADE
                ) {
                    throw new Error(
                        'Produto sem estoque disponível ou estoque inválido.'
                    );
                }

                const precoUnitarioCentavos =
                    reaisParaCentavos(produto.precoVenda);

                if (precoUnitarioCentavos <= 0) {
                    throw new Error(
                        'O produto possui um preço de venda inválido.'
                    );
                }

                const itemExistente = estado.itens.find(
                    item => item.produtoId === produto.id
                );

                if (itemExistente) {

                    const novaQuantidade =
                        itemExistente.quantidade + 1;

                    if (
                        novaQuantidade > produto.quantidadeEstoque ||
                        novaQuantidade > LIMITE_QUANTIDADE
                    ) {
                        throw new Error(
                            `Estoque insuficiente para ${produto.nome}. ` +
                            `Quantidade disponível: ${produto.quantidadeEstoque}.`
                        );
                    }

                    const novosItens = estado.itens.map(item =>
                        item.produtoId === produto.id
                            ? {
                                ...item,
                                produtoNome: produto.nome,
                                codigo: produto.codigo,
                                quantidade: novaQuantidade,
                                precoUnitarioCentavos,
                                estoqueDisponivel:
                                    produto.quantidadeEstoque
                            }
                            : item
                    );

                    return validarItens(novosItens);
                }

                const novoItem: ItemCarrinho = {
                    produtoId: produto.id,
                    produtoNome: produto.nome,
                    codigo: produto.codigo,
                    precoUnitarioCentavos,
                    quantidade: 1,
                    estoqueDisponivel: produto.quantidadeEstoque
                };

                return validarItens([
                    ...estado.itens,
                    novoItem
                ]);
            }

            case 'AUMENTAR': {
                const item = estado.itens.find(
                    item => item.produtoId === acao.produtoId
                );

                if (!item) {
                    throw new Error(
                        'Produto não encontrado no carrinho.'
                    );
                }

                return alterarQuantidadeItem(
                    estado.itens,
                    acao.produtoId,
                    item.quantidade + 1
                );
            }

            case 'DIMINUIR': {
                const item = estado.itens.find(
                    item => item.produtoId === acao.produtoId
                );

                if (!item) {
                    throw new Error(
                        'Produto não encontrado no carrinho.'
                    );
                }

                return alterarQuantidadeItem(
                    estado.itens,
                    acao.produtoId,
                    item.quantidade - 1
                );
            }

            case 'ALTERAR_QUANTIDADE':
                return alterarQuantidadeItem(
                    estado.itens,
                    acao.produtoId,
                    acao.quantidade
                );

            case 'REMOVER':
                return validarItens(
                    estado.itens.filter(item =>
                        item.produtoId !== acao.produtoId
                    )
                );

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
                : 'Não foi possível atualizar o carrinho.'
        };
    }
}

export function useCarrinho() {

    const [estado, dispatch] = useReducer(
        carrinhoReducer,
        estadoInicial
    );

    const { itens, erro } = estado;

    const subtotalCentavos =
        calcularSubtotalCarrinho(itens);

    const totalUnidades = itens.reduce(
        (total, item) => total + item.quantidade,
        0
    );

    const totalProdutos = itens.length;

    const carrinhoVazio = itens.length === 0;

    function adicionarProduto(produto: ProdutoResponse) {
        dispatch({
            tipo: 'ADICIONAR',
            produto
        });
    }

    function aumentarQuantidade(produtoId: number) {
        dispatch({
            tipo: 'AUMENTAR',
            produtoId
        });
    }

    function diminuirQuantidade(produtoId: number) {
        dispatch({
            tipo: 'DIMINUIR',
            produtoId
        });
    }

    function alterarQuantidade(
        produtoId: number,
        quantidade: number
    ) {
        dispatch({
            tipo: 'ALTERAR_QUANTIDADE',
            produtoId,
            quantidade
        });
    }

    function removerProduto(produtoId: number) {
        dispatch({
            tipo: 'REMOVER',
            produtoId
        });
    }

    function limparCarrinho() {
        dispatch({
            tipo: 'LIMPAR'
        });
    }

    function limparErro() {
        dispatch({
            tipo: 'LIMPAR_ERRO'
        });
    }

    function obterItensParaVenda(): ItemVendaRequest[] {
        return itens.map(item => ({
            produtoId: item.produtoId,
            quantidade: item.quantidade
        }));
    }

    return {
        itens,
        erro,
        subtotalCentavos,
        totalUnidades,
        totalProdutos,
        carrinhoVazio,
        adicionarProduto,
        aumentarQuantidade,
        diminuirQuantidade,
        alterarQuantidade,
        removerProduto,
        limparCarrinho,
        limparErro,
        obterItensParaVenda
    };
}