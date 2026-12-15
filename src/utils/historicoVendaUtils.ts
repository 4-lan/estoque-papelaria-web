
import type {
  StatusVenda,
  VendaFiltros,
  VendaFiltroParams,
} from '../types/venda';

export function criarFiltrosIniciais(): VendaFiltros {
  return {
    dataInicial: '',
    dataFinal: '',
    usuarioId: '',
    status: 'TODOS',
  };
}

export function validarFiltrosVenda(
  filtros: VendaFiltros,
): string | null {
  if (
    filtros.dataInicial &&
    filtros.dataFinal &&
    filtros.dataInicial > filtros.dataFinal
  ) {
    return 'A data inicial não pode ser posterior à data final.';
  }

  if (filtros.usuarioId !== '') {
    const usuarioId = Number(filtros.usuarioId);

    if (
      !Number.isSafeInteger(usuarioId) ||
      usuarioId <= 0
    ) {
      return 'Selecione um usuário válido.';
    }
  }

  return null;
}

export function montarParametrosHistorico(
  filtros: VendaFiltros,
  page = 0,
  size = 10,
): VendaFiltroParams {
  const erro = validarFiltrosVenda(filtros);

  if (erro) {
    throw new Error(erro);
  }

  const params: VendaFiltroParams = {
    page,
    size,
    sort: ['dataHora,desc', 'id,desc'],
  };

  if (filtros.dataInicial) {
    params.dataInicial = filtros.dataInicial;
  }

  if (filtros.dataFinal) {
    params.dataFinal = filtros.dataFinal;
  }

  if (filtros.usuarioId !== '') {
    params.usuarioId = Number(filtros.usuarioId);
  }

  if (filtros.status !== 'TODOS') {
    params.status = filtros.status;
  }

  return params;
}

export function obterRotuloStatusVenda(
  status: StatusVenda,
): string {
  switch (status) {
    case 'CONCLUIDA':
      return 'Concluída';

    case 'CANCELADA':
      return 'Cancelada';

    default:
      return status;
  }
}
