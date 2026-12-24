export const EVENTO_STORAGE_ATUALIZADO =
    'papelaria-venda-pendente-atualizada';

export const EVENTO_PROCESSAMENTO_VENDA =
    'papelaria-processamento-venda-atualizado';

export const NOME_BLOQUEIO_VENDA =
    'papelaria-bloqueio-finalizacao-venda';

let processamentoAtual: symbol | null = null;

// Atendimentos ainda não finalizados.

const atendimentosAbertos = new Set<symbol>();

export function existeAtendimentoAberto(): boolean {

    return atendimentosAbertos.size > 0;
}

export function registrarAtendimentoAberto(): () => void {

    const identificador = Symbol(
        'atendimento-aberto'
    );

    atendimentosAbertos.add(identificador);

    let encerrado = false;

    return () => {

        if (encerrado) {
            return;
        }

        encerrado = true;

        atendimentosAbertos.delete(
            identificador
        );
    };
}

// Processamento de vendas.

export function existeProcessamentoVenda(): boolean {

    return processamentoAtual !== null;
}

export function notificarAlteracaoStorage(): void {

    window.dispatchEvent(
        new Event(EVENTO_STORAGE_ATUALIZADO)
    );
}

function notificarProcessamento(): void {

    window.dispatchEvent(
        new Event(EVENTO_PROCESSAMENTO_VENDA)
    );
}

export function iniciarProcessamentoVenda(): () => void {

    if (processamentoAtual !== null) {

        throw new Error(
            'Já existe uma operação de venda em andamento.'
        );
    }

    const identificador = Symbol(
        'processamento-venda'
    );

    processamentoAtual = identificador;

    notificarProcessamento();

    let encerrado = false;

    return () => {

        if (encerrado) {
            return;
        }

        encerrado = true;

        if (processamentoAtual !== identificador) {
            return;
        }

        processamentoAtual = null;

        notificarProcessamento();
    };
}

export function inscreverProcessamentoVenda(
    notificar: () => void
): () => void {

    window.addEventListener(
        EVENTO_PROCESSAMENTO_VENDA,
        notificar
    );

    return () => {

        window.removeEventListener(
            EVENTO_PROCESSAMENTO_VENDA,
            notificar
        );
    };
}