import type {
    MovimentacaoFiltros,
    MovimentacaoResponse,
    MovimentacaoPeriodoParams
} from '../types/movimentacao';

export const FILTROS_MOVIMENTACAO_INICIAIS:
    MovimentacaoFiltros = {

    produtoId: '',
    tipoMovimentacao: 'TODOS',
    dataInicial: '',
    dataFinal: ''
};

// Converter datas para o formato esperado pelo backend

export function montarPeriodoMovimentacao(
    filtros: MovimentacaoFiltros
): MovimentacaoPeriodoParams | null {

    const { dataInicial, dataFinal } = filtros;

    if (!dataInicial && !dataFinal) {
        return null;
    }

    if (!dataInicial || !dataFinal) {

        throw new Error(
            'Informe as datas inicial e final.'
        );
    }

    if (dataInicial > dataFinal) {

        throw new Error(
            'A data inicial não pode ser posterior à data final.'
        );
    }

    return {
        dataInicial: `${dataInicial}T00:00:00`,
        dataFinal: `${dataFinal}T23:59:59.999999`
    };
}

// Aplicar filtros locais de produto e tipo

export function filtrarMovimentacoes(
    movimentacoes: MovimentacaoResponse[],
    filtros: MovimentacaoFiltros
): MovimentacaoResponse[] {

    return movimentacoes.filter(movimentacao => {

        const correspondeProduto =
            filtros.produtoId === '' ||
            movimentacao.produtoId ===
                Number(filtros.produtoId);

        const correspondeTipo =
            filtros.tipoMovimentacao === 'TODOS' ||
            movimentacao.tipoMovimentacao ===
                filtros.tipoMovimentacao;

        return correspondeProduto && correspondeTipo;
    });
}