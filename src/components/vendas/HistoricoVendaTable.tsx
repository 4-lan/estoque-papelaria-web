
import {
  Receipt,
  Eye,
  Printer,
  Ban,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
  Inbox,
} from 'lucide-react';

import type { VendaResponse } from '../../types/venda';

import {
  formatarMoedaComprovante,
  formatarNumeroVenda,
  formatarDataHoraVenda,
} from '../../utils/comprovanteUtils';

import {
  obterRotuloStatusVenda,
} from '../../utils/historicoVendaUtils';

interface HistoricoVendaTableProps {
  vendas: VendaResponse[];
  carregando: boolean;
  erro: string;
  bloqueado?: boolean;
  onRetry: () => void;
  onDetalhes: (venda: VendaResponse) => void;
  onReimprimir: (venda: VendaResponse) => void;
  onCancelar: (venda: VendaResponse) => void;
}

export default function HistoricoVendaTable({
  vendas,
  carregando,
  erro,
  bloqueado = false,
  onRetry,
  onDetalhes,
  onReimprimir,
  onCancelar,
}: HistoricoVendaTableProps) {
  const classeCabecalho =
    'px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500';

  const classeCelula =
    'px-4 py-4 text-sm text-slate-700';

  const classeAcao = `
    rounded-lg border border-slate-200 p-2
    transition disabled:cursor-not-allowed
    disabled:opacity-40
  `;

  return (
    <section
      aria-busy={carregando}
      className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
    >
      <div className="flex items-center gap-3 border-b border-slate-200 p-5">
        <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
          <Receipt size={21} />
        </div>

        <div>
          <h2 className="text-lg font-semibold text-slate-800">
            Histórico de vendas
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Consulte os registros e detalhes das vendas.
          </p>
        </div>
      </div>

      {carregando ? (
        <div
          role="status"
          className="flex min-h-64 flex-col items-center justify-center gap-3 p-6"
        >
          <LoaderCircle
            size={32}
            className="animate-spin text-blue-600"
          />

          <p className="text-sm text-slate-500">
            Carregando vendas...
          </p>
        </div>
      ) : erro ? (
        <div
          role="alert"
          className="flex min-h-64 flex-col items-center justify-center gap-3 p-6 text-center"
        >
          <AlertCircle
            size={36}
            className="text-red-500"
          />

          <h3 className="font-semibold text-slate-800">
            Não foi possível carregar as vendas
          </h3>

          <p className="text-sm text-slate-500">
            {erro}
          </p>

          <button
            type="button"
            onClick={onRetry}
            disabled={bloqueado}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Tentar novamente
          </button>
        </div>
      ) : vendas.length === 0 ? (
        <div className="flex min-h-64 flex-col items-center justify-center gap-3 p-6 text-center">
          <div className="rounded-full bg-slate-100 p-4">
            <Inbox
              size={32}
              className="text-slate-400"
            />
          </div>

          <h3 className="font-semibold text-slate-800">
            Nenhuma venda encontrada
          </h3>

          <p className="text-sm text-slate-500">
            Não existem vendas para os filtros selecionados.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px]">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th scope="col" className={classeCabecalho}>
                  Venda
                </th>

                <th scope="col" className={classeCabecalho}>
                  Data e hora
                </th>

                <th scope="col" className={classeCabecalho}>
                  Atendente
                </th>

                <th scope="col" className={classeCabecalho}>
                  Unidades
                </th>

                <th scope="col" className={classeCabecalho}>
                  Desconto
                </th>

                <th scope="col" className={classeCabecalho}>
                  Total
                </th>

                <th scope="col" className={classeCabecalho}>
                  Status
                </th>

                <th scope="col" className={classeCabecalho}>
                  Ações
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {vendas.map((venda) => {
                const cancelada =
                  venda.status === 'CANCELADA';

                const totalUnidades = venda.itens.reduce(
                  (total, item) =>
                    total + item.quantidade,
                  0,
                );

                const numeroVenda =
                  formatarNumeroVenda(venda.id);

                return (
                  <tr
                    key={venda.id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className={classeCelula}>
                      <span className="font-semibold text-slate-800">
                        {numeroVenda}
                      </span>
                    </td>

                    <td className={classeCelula}>
                      <span className="whitespace-nowrap">
                        {formatarDataHoraVenda(venda.dataHora)}
                      </span>
                    </td>

                    <td className={classeCelula}>
                      {venda.usuarioNome}
                    </td>

                    <td className={classeCelula}>
                      {totalUnidades}
                    </td>

                    <td className={classeCelula}>
                      <span
                        className={
                          venda.desconto > 0
                            ? 'font-medium text-amber-600'
                            : 'text-slate-400'
                        }
                      >
                        {formatarMoedaComprovante(
                          venda.desconto,
                        )}
                      </span>
                    </td>

                    <td className={classeCelula}>
                      <span className="whitespace-nowrap font-semibold text-slate-800">
                        {formatarMoedaComprovante(
                          venda.valorTotal,
                        )}
                      </span>
                    </td>

                    <td className={classeCelula}>
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                          cancelada
                            ? 'bg-red-100 text-red-700'
                            : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {obterRotuloStatusVenda(
                          venda.status,
                        )}
                      </span>
                    </td>

                    <td className={classeCelula}>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          title="Visualizar detalhes"
                          aria-label={`Visualizar venda ${numeroVenda}`}
                          disabled={bloqueado}
                          onClick={() => onDetalhes(venda)}
                          className={`${classeAcao} text-blue-600 hover:bg-blue-50`}
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          type="button"
                          title="Reimprimir comprovante"
                          aria-label={`Reimprimir venda ${numeroVenda}`}
                          disabled={bloqueado}
                          onClick={() => onReimprimir(venda)}
                          className={`${classeAcao} text-slate-600 hover:bg-slate-100`}
                        >
                          <Printer size={17} />
                        </button>

                        <button
                          type="button"
                          title={
                            cancelada
                              ? 'Venda já cancelada'
                              : 'Cancelar venda'
                          }
                          aria-label={`Cancelar venda ${numeroVenda}`}
                          disabled={
                            bloqueado ||
                            venda.status !== 'CONCLUIDA'
                          }
                          onClick={() => onCancelar(venda)}
                          className={`${classeAcao} text-red-600 hover:bg-red-50`}
                        >
                          <Ban size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
