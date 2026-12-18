import type {
    FormaPagamento,
    VendaRequest
} from '../types/venda';

import {
    VERSAO_VENDA_PENDENTE
} from '../types/vendaPendente';

import type {
    VendaPendente,
    ResultadoLeituraVendaPendente,
    ResultadoVerificacaoVendaPendente
} from '../types/vendaPendente';

import {
    LIMITE_MONETARIO_CENTAVOS
} from './monetarioUtils';

export const CHAVE_STORAGE_VENDA_PENDENTE =
    'papelaria-venda-pendente';

const UUID_REGEX =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const FORMAS_PAGAMENTO_VALIDAS: readonly FormaPagamento[] = [
    'DINHEIRO',
    'PIX',
    'CARTAO_DEBITO',
    'CARTAO_CREDITO'
];

function ehObjeto(
    valor: unknown
): valor is Record<string, unknown> {

    return (
        typeof valor === 'object' &&
        valor !== null &&
        !Array.isArray(valor)
    );
}

function possuiCamposExatos(
    objeto: Record<string, unknown>,
    campos: string[]
): boolean {

    const chaves = Object.keys(objeto);

    return (
        chaves.length === campos.length &&
        campos.every(campo =>
            Object.prototype.hasOwnProperty.call(
                objeto,
                campo
            )
        )
    );
}

function identificadorValido(
    valor: unknown
): valor is number {

    return (
        typeof valor === 'number' &&
        Number.isSafeInteger(valor) &&
        valor > 0
    );
}

function quantidadeValida(
    valor: unknown
): valor is number {

    return (
        identificadorValido(valor) &&
        valor <= 2147483647
    );
}

function uuidValido(
    valor: unknown
): valor is string {

    return (
        typeof valor === 'string' &&
        UUID_REGEX.test(valor)
    );
}

function valorMonetarioValido(
    valor: unknown,
    permitirZero: boolean
): valor is number {

    if (
        typeof valor !== 'number' ||
        !Number.isFinite(valor)
    ) {
        return false;
    }

    const centavos = Math.round(valor * 100);

    return (
        Number.isSafeInteger(centavos) &&
        centavos >= 0 &&
        centavos <= LIMITE_MONETARIO_CENTAVOS &&
        centavos / 100 === valor &&
        (permitirZero || centavos > 0)
    );
}

function formaPagamentoValida(
    valor: unknown
): valor is FormaPagamento {

    return (
        typeof valor === 'string' &&
        FORMAS_PAGAMENTO_VALIDAS.some(
            forma => forma === valor
        )
    );
}

function dataIsoValida(
    valor: unknown
): valor is string {

    if (typeof valor !== 'string') {
        return false;
    }

    const data = new Date(valor);

    return (
        Number.isFinite(data.getTime()) &&
        data.toISOString() === valor
    );
}

function normalizarApiUrl(
    valor: string
): string {

    if (!valor.trim()) {
        throw new Error(
            'A URL da API não foi configurada.'
        );
    }

    const url = new URL(
        valor,
        window.location.origin
    );

    if (
        url.protocol !== 'http:' &&
        url.protocol !== 'https:'
    ) {
        throw new Error(
            'O protocolo da API é inválido.'
        );
    }

    if (
        url.username ||
        url.password ||
        url.search ||
        url.hash
    ) {
        throw new Error(
            'A URL da API possui informações inválidas.'
        );
    }

    return url.href.replace(/\/+$/, '');
}

export function obterApiUrlAtual(): string {

    const apiUrl: unknown =
        import.meta.env.VITE_API_URL;

    if (typeof apiUrl !== 'string') {
        throw new Error(
            'A URL da API não foi configurada.'
        );
    }

    return normalizarApiUrl(apiUrl);
}

function requestValido(
    valor: unknown
): valor is VendaRequest {

    if (
        !ehObjeto(valor) ||
        !possuiCamposExatos(
            valor,
            ['itens', 'pagamentos', 'desconto']
        )
    ) {
        return false;
    }

    if (
        !Array.isArray(valor.itens) ||
        valor.itens.length === 0 ||
        !Array.isArray(valor.pagamentos) ||
        valor.pagamentos.length === 0
    ) {
        return false;
    }

    const produtosIdentificados =
        new Set<number>();

    for (const item of valor.itens) {

        if (
            !ehObjeto(item) ||
            !possuiCamposExatos(
                item,
                ['produtoId', 'quantidade']
            ) ||
            !identificadorValido(item.produtoId) ||
            !quantidadeValida(item.quantidade)
        ) {
            return false;
        }

        if (
            produtosIdentificados.has(
                item.produtoId
            )
        ) {
            return false;
        }

        produtosIdentificados.add(
            item.produtoId
        );
    }

    let totalPagamentosCentavos = 0;

    for (const pagamento of valor.pagamentos) {

        if (
            !ehObjeto(pagamento) ||
            !possuiCamposExatos(
                pagamento,
                ['formaPagamento', 'valor']
            ) ||
            !formaPagamentoValida(
                pagamento.formaPagamento
            ) ||
            !valorMonetarioValido(
                pagamento.valor,
                false
            )
        ) {
            return false;
        }

        totalPagamentosCentavos += Math.round(
            pagamento.valor * 100
        );

        if (
            !Number.isSafeInteger(
                totalPagamentosCentavos
            ) ||
            totalPagamentosCentavos >
                LIMITE_MONETARIO_CENTAVOS
        ) {
            return false;
        }
    }

    if (
        valor.desconto !== null &&
        !valorMonetarioValido(
            valor.desconto,
            true
        )
    ) {
        return false;
    }

    return true;
}

function operacaoValida(
    valor: unknown
): valor is VendaPendente {

    if (
        !ehObjeto(valor) ||
        !possuiCamposExatos(
            valor,
            [
                'versao',
                'chaveIdempotencia',
                'usuarioId',
                'apiUrl',
                'criadaEm',
                'request'
            ]
        )
    ) {
        return false;
    }

    if (
        valor.versao !==
            VERSAO_VENDA_PENDENTE ||
        !uuidValido(valor.chaveIdempotencia) ||
        !identificadorValido(valor.usuarioId) ||
        typeof valor.apiUrl !== 'string' ||
        !dataIsoValida(valor.criadaEm) ||
        !requestValido(valor.request)
    ) {
        return false;
    }

    try {

        return (
            normalizarApiUrl(valor.apiUrl) ===
            valor.apiUrl
        );

    } catch {

        return false;
    }
}

function copiarRequest(
    request: VendaRequest
): VendaRequest {

    return {
        itens: request.itens.map(item => ({
            produtoId: item.produtoId,
            quantidade: item.quantidade
        })),

        pagamentos: request.pagamentos.map(
            pagamento => ({
                formaPagamento:
                    pagamento.formaPagamento,

                valor: pagamento.valor
            })
        ),

        desconto: request.desconto
    };
}

function operacoesIguais(
    primeira: VendaPendente,
    segunda: VendaPendente
): boolean {

    return (
        primeira.versao === segunda.versao &&
        primeira.chaveIdempotencia ===
            segunda.chaveIdempotencia &&
        primeira.usuarioId === segunda.usuarioId &&
        primeira.apiUrl === segunda.apiUrl &&
        primeira.criadaEm === segunda.criadaEm &&
        JSON.stringify(
            copiarRequest(primeira.request)
        ) === JSON.stringify(
            copiarRequest(segunda.request)
        )
    );
}

export function lerVendaPendente():
    ResultadoLeituraVendaPendente {

    let conteudo: string | null;

    try {

        conteudo = window.localStorage.getItem(
            CHAVE_STORAGE_VENDA_PENDENTE
        );

    } catch {

        return {
            estado: 'INDISPONIVEL',
            mensagem:
                'Não foi possível acessar o armazenamento ' +
                'das vendas pendentes.'
        };
    }

    if (conteudo === null) {

        return {
            estado: 'AUSENTE'
        };
    }

    try {

        const dados: unknown =
            JSON.parse(conteudo);

        if (!operacaoValida(dados)) {

            return {
                estado: 'CORROMPIDA',
                mensagem:
                    'Existe uma operação pendente com ' +
                    'dados inválidos ou versão incompatível. ' +
                    'Solicite a verificação do administrador.'
            };
        }

        return {
            estado: 'DISPONIVEL',
            operacao: dados
        };

    } catch {

        return {
            estado: 'CORROMPIDA',
            mensagem:
                'Não foi possível interpretar a operação ' +
                'pendente armazenada. Solicite a ' +
                'verificação do administrador.'
        };
    }
}

export function verificarVendaPendente(
    usuarioId: number
): ResultadoVerificacaoVendaPendente {

    if (!identificadorValido(usuarioId)) {

        return {
            estado: 'INDISPONIVEL',
            mensagem:
                'Não foi possível identificar o operador.'
        };
    }

    let apiUrl: string;

    try {

        apiUrl = obterApiUrlAtual();

    } catch {

        return {
            estado: 'INDISPONIVEL',
            mensagem:
                'Não foi possível identificar o ambiente da API.'
        };
    }

    const resultado = lerVendaPendente();

    if (resultado.estado !== 'DISPONIVEL') {
        return resultado;
    }

    const operacao = resultado.operacao;

    if (operacao.apiUrl !== apiUrl) {

        return {
            estado: 'OUTRO_AMBIENTE',
            mensagem:
                'Existe uma venda pendente pertencente ' +
                'a outro ambiente da aplicação.'
        };
    }

    if (operacao.usuarioId !== usuarioId) {

        return {
            estado: 'OUTRO_USUARIO',
            mensagem:
                'Existe uma venda pendente pertencente ' +
                'a outro operador. Solicite que o operador ' +
                'responsável acesse o sistema.'
        };
    }

    return {
        estado: 'DISPONIVEL',
        operacao
    };
}

export function criarVendaPendente(
    usuarioId: number,
    request: VendaRequest
): VendaPendente {

    if (!identificadorValido(usuarioId)) {

        throw new Error(
            'Identificador do operador inválido.'
        );
    }

    if (!requestValido(request)) {

        throw new Error(
            'Os dados da operação de venda são inválidos.'
        );
    }

    const apiUrl = obterApiUrlAtual();

    if (
        typeof globalThis.crypto?.randomUUID !==
        'function'
    ) {

        throw new Error(
            'O navegador não permite gerar uma chave ' +
            'segura de idempotência.'
        );
    }

    const operacao: VendaPendente = {
        versao: VERSAO_VENDA_PENDENTE,

        chaveIdempotencia:
            globalThis.crypto.randomUUID(),

        usuarioId,

        apiUrl,

        criadaEm:
            new Date().toISOString(),

        request:
            copiarRequest(request)
    };

    if (!operacaoValida(operacao)) {

        throw new Error(
            'Não foi possível criar uma operação válida.'
        );
    }

    return operacao;
}

export function salvarVendaPendente(
    operacao: VendaPendente
): void {

    if (!operacaoValida(operacao)) {

        throw new Error(
            'Não é possível armazenar uma operação inválida.'
        );
    }

    if (
        operacao.apiUrl !== obterApiUrlAtual()
    ) {

        throw new Error(
            'A operação pertence a outro ambiente da API.'
        );
    }

    const resultado = lerVendaPendente();

    if (resultado.estado !== 'AUSENTE') {

        throw new Error(
            'Existe uma operação pendente ou não foi ' +
            'possível verificar o armazenamento. ' +
            'Nenhuma nova operação será armazenada.'
        );
    }

    try {

        window.localStorage.setItem(
            CHAVE_STORAGE_VENDA_PENDENTE,
            JSON.stringify(operacao)
        );

    } catch {

        throw new Error(
            'Não foi possível armazenar a venda pendente. ' +
            'A venda não deve ser enviada ao servidor.'
        );
    }

    const verificacao = lerVendaPendente();

    if (
        verificacao.estado !== 'DISPONIVEL' ||
        !operacoesIguais(
            verificacao.operacao,
            operacao
        )
    ) {

        throw new Error(
            'Não foi possível confirmar o armazenamento ' +
            'da operação. A venda não deve ser enviada.'
        );
    }
}

export function removerVendaPendente(
    operacao: VendaPendente,
    usuarioId: number
): void {

    if (
        !operacaoValida(operacao) ||
        operacao.usuarioId !== usuarioId
    ) {

        throw new Error(
            'O operador não corresponde à operação pendente.'
        );
    }

    const resultado =
        verificarVendaPendente(usuarioId);

    if (resultado.estado !== 'DISPONIVEL') {

        throw new Error(
            'Não foi possível localizar a operação ' +
            'pendente para remoção.'
        );
    }

    if (
        !operacoesIguais(
            resultado.operacao,
            operacao
        )
    ) {

        throw new Error(
            'A operação armazenada não corresponde ' +
            'à operação que será removida.'
        );
    }

    try {

        window.localStorage.removeItem(
            CHAVE_STORAGE_VENDA_PENDENTE
        );

    } catch {

        throw new Error(
            'Não foi possível remover a operação pendente.'
        );
    }

    const verificacao = lerVendaPendente();

    if (verificacao.estado !== 'AUSENTE') {

        throw new Error(
            'Não foi possível confirmar a remoção ' +
            'da operação pendente.'
        );
    }
}