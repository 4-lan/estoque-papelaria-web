
let processamentoAtual: symbol | null = null;

export function existeProcessamentoSenha(): boolean {

    return processamentoAtual !== null;
}

export function iniciarProcessamentoSenha(): () => void {

    if (processamentoAtual !== null) {

        throw new Error(
            'Já existe uma alteração de senha em andamento.'
        );
    }

    const identificador = Symbol(
        'processamento-senha'
    );

    processamentoAtual = identificador;

    let encerrado = false;

    return () => {

        if (encerrado) {
            return;
        }

        encerrado = true;

        if (processamentoAtual === identificador) {

            processamentoAtual = null;
        }
    };
}

export function confirmarSaidaDuranteAlteracaoSenha(): boolean {

    if (!existeProcessamentoSenha()) {

        return true;
    }

    window.alert(
        'Existe uma alteração de senha em andamento. ' +
        'Aguarde a conclusão da operação.'
    );

    return false;
}
