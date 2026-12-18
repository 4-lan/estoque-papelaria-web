import api, {
    sessaoCorrespondeAoToken
} from './api';

import type {
    VendaRequest,
    VendaResponse,
    VendaPaginacaoParams,
    VendaPeriodoParams,
    VendaFiltroParams,
    VendaPageResponse,
    CancelamentoVendaRequest,
} from '../types/venda';

export type VendaRegistroResultado = {

    venda: VendaResponse;

    novaVenda: boolean;

    statusHttp: 200 | 201;
};

export async function registrarVenda(
    dados: VendaRequest,
    chaveIdempotencia: string,
    tokenOriginal: string,
): Promise<VendaRegistroResultado> {

    // 1. Validar a chave de idempotência.

    if (
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
            .test(chaveIdempotencia)
    ) {

        throw new Error(
            'A chave de idempotência deve ser um UUID válido.'
        );
    }

    // 2. Validar o token original.

    if (
        typeof tokenOriginal !== 'string' ||
        !tokenOriginal.trim()
    ) {

        throw new Error(
            'Não foi possível identificar a sessão ' +
            'original da operação.'
        );
    }

    // 3. Confirmar que a sessão permanece ativa.

    if (
        !sessaoCorrespondeAoToken(tokenOriginal)
    ) {

        throw new Error(
            'A sessão foi alterada antes do registro ' +
            'da venda. Entre novamente no sistema.'
        );
    }

    // 4. Enviar utilizando a autorização original.

    const response = await api.post<VendaResponse>(
        '/vendas',
        dados,
        {
            headers: {

                'Idempotency-Key':
                    chaveIdempotencia,

                Authorization:
                    `Bearer ${tokenOriginal}`,
            },
        },
    );

    // 5. Validar o status HTTP.

    if (
        response.status !== 200 &&
        response.status !== 201
    ) {

        throw new Error(
            'O servidor retornou um status inesperado ' +
            'ao registrar a venda.'
        );
    }

    // 6. Retornar o resultado da operação.

    return {

        venda: response.data,

        novaVenda:
            response.status === 201,

        statusHttp:
            response.status,
    };
}

export async function buscarVendaPorId(
    id: number,
): Promise<VendaResponse> {

    const response = await api.get<VendaResponse>(
        `/vendas/${id}`,
    );

    return response.data;
}

export async function listarVendas(
    params: VendaFiltroParams = {},
): Promise<VendaPageResponse> {

    const response = await api.get<VendaPageResponse>(
        '/vendas',
        {
            params,

            paramsSerializer: {
                indexes: null,
            },
        },
    );

    return response.data;
}

export async function listarVendasPorPeriodo(
    params: VendaPeriodoParams,
): Promise<VendaPageResponse> {

    const response = await api.get<VendaPageResponse>(
        '/vendas/periodo',
        {
            params,

            paramsSerializer: {
                indexes: null,
            },
        },
    );

    return response.data;
}

export async function listarVendasPorUsuario(
    usuarioId: number,
    params: VendaPaginacaoParams = {},
): Promise<VendaPageResponse> {

    const response = await api.get<VendaPageResponse>(
        `/vendas/usuario/${usuarioId}`,
        {
            params,

            paramsSerializer: {
                indexes: null,
            },
        },
    );

    return response.data;
}

export async function cancelarVenda(
    id: number,
    dados: CancelamentoVendaRequest,
): Promise<VendaResponse> {

    const response = await api.patch<VendaResponse>(
        `/vendas/${id}/cancelar`,
        dados,
    );

    return response.data;
}