import { useSyncExternalStore } from 'react';

import { useAuth } from './useAuth';

import {
    CHAVE_STORAGE_VENDA_PENDENTE,
    verificarVendaPendente
} from '../utils/vendaPendenteStorage';

import {
    EVENTO_STORAGE_ATUALIZADO,
    existeProcessamentoVenda,
    inscreverProcessamentoVenda,
    existeAtendimentoAberto
} from '../utils/protecaoVendaUtils';

import type {
    ResultadoVerificacaoVendaPendente
} from '../types/vendaPendente';

type EstadoPendencia =
    ResultadoVerificacaoVendaPendente['estado'];

function inscreverAlteracoes(
    notificar: () => void
): () => void {

    function tratarStorage(event: StorageEvent) {

        if (
            event.key === CHAVE_STORAGE_VENDA_PENDENTE ||
            event.key === null
        ) {
            notificar();
        }
    }

    function tratarVisibilidade() {

        if (document.visibilityState === 'visible') {
            notificar();
        }
    }

    window.addEventListener(
        'storage',
        tratarStorage
    );

    window.addEventListener(
        EVENTO_STORAGE_ATUALIZADO,
        notificar
    );

    window.addEventListener(
        'focus',
        notificar
    );

    window.addEventListener(
        'pageshow',
        notificar
    );

    document.addEventListener(
        'visibilitychange',
        tratarVisibilidade
    );

    return () => {

        window.removeEventListener(
            'storage',
            tratarStorage
        );

        window.removeEventListener(
            EVENTO_STORAGE_ATUALIZADO,
            notificar
        );

        window.removeEventListener(
            'focus',
            notificar
        );

        window.removeEventListener(
            'pageshow',
            notificar
        );

        document.removeEventListener(
            'visibilitychange',
            tratarVisibilidade
        );
    };
}

function obterEstadoPendencia(
    usuarioId: number | undefined
): EstadoPendencia {

    if (usuarioId === undefined) {
        return 'AUSENTE';
    }

    return verificarVendaPendente(
        usuarioId
    ).estado;
}

function obterMensagemPendencia(
    estado: EstadoPendencia
): string {

    switch (estado) {

        case 'DISPONIVEL':
            return (
                'Existe uma venda pendente de confirmação. ' +
                'Resolva a operação antes de iniciar outra venda.'
            );

        case 'OUTRO_USUARIO':
            return (
                'Existe uma venda pendente de outro operador. ' +
                'Solicite que o responsável acesse o sistema.'
            );

        case 'OUTRO_AMBIENTE':
            return (
                'Existe uma venda pendente pertencente ' +
                'a outro ambiente da aplicação.'
            );

        case 'CORROMPIDA':
            return (
                'Os dados da operação pendente são inválidos. ' +
                'Solicite a verificação do administrador.'
            );

        case 'INDISPONIVEL':
            return (
                'Não foi possível verificar o armazenamento ' +
                'das vendas pendentes.'
            );

        default:
            return '';
    }
}

export function useProtecaoVenda() {

    const { usuario } = useAuth();

    const usuarioId = usuario?.id;

    const estadoPendencia = useSyncExternalStore(
        inscreverAlteracoes,
        () => obterEstadoPendencia(usuarioId)
    );

    const processandoVenda = useSyncExternalStore(
        inscreverProcessamentoVenda,
        existeProcessamentoVenda
    );

    const existePendencia =
        estadoPendencia !== 'AUSENTE';

    const mensagemPendencia =
        obterMensagemPendencia(estadoPendencia);

    function confirmarNavegacao(): boolean {

        // Prioridade 1:
        // operação em processamento.

        if (existeProcessamentoVenda()) {

            window.alert(
                'Existe uma operação de venda em andamento. ' +
                'Aguarde sua conclusão antes de sair do PDV.'
            );

            return false;
        }

        const estadoAtual =
            obterEstadoPendencia(usuarioId);

        const atendimentoAberto =
            existeAtendimentoAberto();

        // Prioridade 2:
        // operação pendente.

        if (estadoAtual !== 'AUSENTE') {

            const avisoAtendimento =
                atendimentoAberto
                    ? '\n\nOs dados locais do atendimento poderão ser descartados.'
                    : '';

            return window.confirm(
                obterMensagemPendencia(estadoAtual) +
                '\n\n' +
                'A navegação não descartará a operação armazenada.' +
                avisoAtendimento +
                '\n\n' +
                'Deseja sair do PDV mesmo assim?'
            );
        }

        // Prioridade 3:
        // atendimento ainda não finalizado.

        if (atendimentoAberto) {

            return window.confirm(
                'Existe um atendimento não finalizado no PDV.' +
                '\n\n' +
                'Ao sair desta página, os produtos, descontos ' +
                'e dados de pagamento ainda não registrados ' +
                'serão descartados.' +
                '\n\n' +
                'Nenhuma venda será registrada por esta ação.' +
                '\n\n' +
                'Deseja abandonar o atendimento?'
            );
        }

        // Nenhuma operação precisa de proteção.

        return true;
    }

    function confirmarLogout(): boolean {

        // Prioridade 1:
        // operação em processamento.

        if (existeProcessamentoVenda()) {

            window.alert(
                'Existe uma operação de venda em andamento. ' +
                'Aguarde sua conclusão antes de encerrar a sessão.'
            );

            return false;
        }

        const estadoAtual =
            obterEstadoPendencia(usuarioId);

        const atendimentoAberto =
            existeAtendimentoAberto();

        // Prioridade 2:
        // operação pendente.

        if (estadoAtual !== 'AUSENTE') {

            const avisoAtendimento =
                atendimentoAberto
                    ? '\n\nOs dados locais do atendimento poderão ser descartados.'
                    : '';

            return window.confirm(
                obterMensagemPendencia(estadoAtual) +
                '\n\n' +
                'Sair do sistema não descartará a operação armazenada.' +
                avisoAtendimento +
                '\n\n' +
                'Deseja encerrar sua sessão mesmo assim?'
            );
        }

        // Prioridade 3:
        // atendimento ainda não finalizado.

        if (atendimentoAberto) {

            return window.confirm(
                'Existe um atendimento não finalizado no PDV.' +
                '\n\n' +
                'Ao encerrar a sessão, os produtos, descontos ' +
                'e dados de pagamento ainda não registrados ' +
                'serão descartados.' +
                '\n\n' +
                'Nenhuma venda será registrada por esta ação.' +
                '\n\n' +
                'Deseja encerrar sua sessão mesmo assim?'
            );
        }

        // Nenhuma operação precisa de proteção.

        return true;
    }

    return {
        estadoPendencia,
        existePendencia,
        mensagemPendencia,
        processandoVenda,
        confirmarNavegacao,
        confirmarLogout
    };
}