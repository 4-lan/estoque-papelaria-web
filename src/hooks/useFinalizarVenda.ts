import { useRef, useState } from 'react';

import axios from 'axios';

import type {
    VendaResponse
} from '../types/venda';

import {
    listarProdutos
} from '../services/produtoService';

import {
    registrarVenda
} from '../services/vendaService';

import {
    montarVendaRequest,
    validarProdutosAtualizados
} from '../utils/finalizacaoVendaUtils';

import type {
    DadosFinalizacaoVenda
} from '../utils/finalizacaoVendaUtils';

type EstadoFinalizacao =
    | 'OCIOSO'
    | 'VALIDANDO'
    | 'REGISTRANDO'
    | 'CONCLUIDA'
    | 'ERRO'
    | 'RESULTADO_INCERTO';

function obterMensagemErro(error: unknown): string {

    if (axios.isAxiosError(error)) {

        const status = error.response?.status;
        const dados = error.response?.data;

        if (status === 401) {
            return 'Sua sessão expirou. Entre novamente no sistema.';
        }

        if (status === 403) {
            return 'Você não possui permissão para realizar esta operação.';
        }

        if (
            status === 400 ||
            status === 404 ||
            status === 409 ||
            status === 422
        ) {

            if (
                typeof dados === 'string' &&
                dados.trim()
            ) {
                return dados;
            }

            if (
                dados &&
                typeof dados.mensagem === 'string'
            ) {
                return dados.mensagem;
            }

            if (
                dados &&
                typeof dados.message === 'string'
            ) {
                return dados.message;
            }

            return 'Os dados da venda foram rejeitados pelo servidor.';
        }

        if (!error.response) {
            return 'Não foi possível estabelecer comunicação com o servidor.';
        }

        return 'Não foi possível concluir a operação.';
    }

    if (error instanceof Error) {
        return error.message;
    }

    return 'Ocorreu um erro inesperado.';
}

function resultadoPodeSerIncerto(
    error: unknown
): boolean {

    if (!axios.isAxiosError(error)) {
        return true;
    }

    const status = error.response?.status;

    if (status === undefined) {
        return true;
    }

    return ![
        400,
        401,
        403,
        404,
        409,
        422
    ].includes(status);
}

export function useFinalizarVenda() {

    const [estado, setEstado] =
        useState<EstadoFinalizacao>('OCIOSO');

    const [erro, setErro] =
        useState('');

    const [vendaConcluida, setVendaConcluida] =
        useState<VendaResponse | null>(null);

    const operacaoEmAndamento = useRef(false);

    const resultadoIncertoRef = useRef(false);

    const vendaConcluidaRef = useRef(false);

    const salvando =
        estado === 'VALIDANDO' ||
        estado === 'REGISTRANDO';

    const resultadoIncerto =
        estado === 'RESULTADO_INCERTO';

    async function finalizarVenda(
        dados: DadosFinalizacaoVenda
    ): Promise<VendaResponse | null> {

        if (
            operacaoEmAndamento.current ||
            resultadoIncertoRef.current ||
            vendaConcluidaRef.current
        ) {
            return null;
        }

        operacaoEmAndamento.current = true;

        setErro('');
        setEstado('VALIDANDO');

        let requisicaoVendaIniciada = false;

        try {

            // 1. Validar e montar a requisição.

            const request = montarVendaRequest(dados);

            // 2. Consultar informações atualizadas.

            const produtosAtualizados =
                await listarProdutos();

            // 3. Validar preços e estoque.

            validarProdutosAtualizados(
                dados.itens,
                produtosAtualizados
            );

            // 4. Registrar a venda no backend.

            setEstado('REGISTRANDO');

            requisicaoVendaIniciada = true;

            const venda = await registrarVenda(
                request
            );

            // 5. Armazenar a venda confirmada.

            vendaConcluidaRef.current = true;

            setVendaConcluida(venda);
            setEstado('CONCLUIDA');

            return venda;

        } catch (error) {

            // Uma falha após o início do POST pode
            // significar que a venda foi registrada,
            // mas a resposta não chegou ao frontend.

            if (
                requisicaoVendaIniciada &&
                resultadoPodeSerIncerto(error)
            ) {

                resultadoIncertoRef.current = true;

                setEstado('RESULTADO_INCERTO');

                setErro(
                    'Não foi possível confirmar o resultado da venda. ' +
                    'Ela pode ter sido registrada no servidor. ' +
                    'Não tente finalizar novamente. ' +
                    'Solicite ao administrador que verifique o histórico de vendas.'
                );

                return null;
            }

            setEstado('ERRO');

            setErro(
                obterMensagemErro(error)
            );

            return null;

        } finally {

            operacaoEmAndamento.current = false;
        }
    }

    function limparErro() {

        if (
            operacaoEmAndamento.current ||
            resultadoIncertoRef.current ||
            vendaConcluidaRef.current
        ) {
            return;
        }

        setErro('');
        setEstado('OCIOSO');
    }

    function prepararNovaVenda(): boolean {

        if (
            operacaoEmAndamento.current ||
            resultadoIncertoRef.current
        ) {
            return false;
        }

        vendaConcluidaRef.current = false;

        setVendaConcluida(null);
        setErro('');
        setEstado('OCIOSO');

        return true;
    }

    return {
        estado,
        erro,
        salvando,
        resultadoIncerto,
        vendaConcluida,
        finalizarVenda,
        limparErro,
        prepararNovaVenda
    };
}