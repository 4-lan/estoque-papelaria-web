
import { useRef, useState } from 'react';
import type { FormEvent } from 'react';

import {
  X,
  Ban,
  AlertTriangle,
  AlertCircle,
  Package,
  LoaderCircle,
} from 'lucide-react';

import type {
  VendaResponse,
  CancelamentoVendaRequest,
} from '../../types/venda';

import {
  formatarMoedaComprovante,
  formatarNumeroVenda,
  formatarDataHoraVenda,
} from '../../utils/comprovanteUtils';

import {
  obterRotuloStatusVenda,
} from '../../utils/historicoVendaUtils';

interface CancelamentoVendaModalProps {
  venda: VendaResponse;
  salvando: boolean;
  erro: string;
  resultadoIncerto?: boolean;
  onClose: () => void;
  onConfirmar: (
    dados: CancelamentoVendaRequest,
  ) => Promise<void>;
}

const LIMITE_MOTIVO = 255;

export default function CancelamentoVendaModal({
  venda,
  salvando,
  erro,
  resultadoIncerto = false,
  onClose,
  onConfirmar,
}: CancelamentoVendaModalProps) {
  const [motivo, setMotivo] = useState('');
  const [confirmado, setConfirmado] = useState(false);
  const [erroValidacao, setErroValidacao] = useState('');
  const [enviando, setEnviando] = useState(false);

  const operacaoEmAndamento = useRef(false);

  const vendaConcluida =
    venda.status === 'CONCLUIDA';

  const processando = salvando || enviando;

  const bloqueado =
    processando ||
    resultadoIncerto ||
    !vendaConcluida;

  const motivoNormalizado = motivo.trim();

  const podeConfirmar =
    !bloqueado &&
    confirmado &&
    motivoNormalizado.length > 0 &&
    motivo.length <= LIMITE_MOTIVO;

  const totalUnidades = venda.itens.reduce(
    (total, item) => total + item.quantidade,
    0,
  );

  function fecharModal() {
    if (
      processando ||
      operacaoEmAndamento.current
    ) {
      return;
    }

    onClose();
  }

  async function confirmarCancelamento(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (
      bloqueado ||
      operacaoEmAndamento.current
    ) {
      return;
    }

    if (!motivoNormalizado) {
      setErroValidacao(
        'O motivo do cancelamento é obrigatório.',
      );
      return;
    }

    if (motivo.length > LIMITE_MOTIVO) {
      setErroValidacao(
        'O motivo deve possuir no máximo 255 caracteres.',
      );
      return;
    }

    if (!confirmado) {
      setErroValidacao(
        'Confirme que está ciente das consequências.',
      );
      return;
    }

    operacaoEmAndamento.current = true;
    setEnviando(true);
    setErroValidacao('');

    try {
      await onConfirmar({
        motivo: motivoNormalizado,
      });
    } catch {
      setErroValidacao(
        'Não foi possível confirmar o resultado. ' +
        'Feche o modal e consulte o status da venda ' +
        'antes de tentar novamente.',
      );
    } finally {
      operacaoEmAndamento.current = false;
      setEnviando(false);
    }
  }

  const classeInformacao =
    'rounded-lg border border-slate-200 bg-slate-50 p-3';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="cancelamento-venda-titulo"
        aria-busy={processando}
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl"
      >
        {/* Cabeçalho */}
        <header className="flex items-center justify-between gap-3 border-b border-slate-200 p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-red-100 p-3 text-red-600">
              <Ban size={24} />
            </div>

            <div>
              <h2
                id="cancelamento-venda-titulo"
                className="text-xl font-semibold text-slate-800"
              >
                Cancelar venda
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Venda {formatarNumeroVenda(venda.id)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={fecharModal}
            disabled={processando}
            aria-label="Fechar cancelamento"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X size={22} />
          </button>
        </header>

        <form
          onSubmit={confirmarCancelamento}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="flex-1 space-y-5 overflow-y-auto p-5">
            {/* Informações gerais */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className={classeInformacao}>
                <p className="text-xs text-slate-500">
                  Atendente
                </p>

                <p className="mt-1 break-words text-sm font-semibold text-slate-800">
                  {venda.usuarioNome}
                </p>
              </div>

              <div className={classeInformacao}>
                <p className="text-xs text-slate-500">
                  Valor da venda
                </p>

                <p className="mt-1 text-lg font-bold text-slate-800">
                  {formatarMoedaComprovante(
                    venda.valorTotal,
                  )}
                </p>
              </div>

              <div className={classeInformacao}>
                <p className="text-xs text-slate-500">
                  Data e hora
                </p>

                <p className="mt-1 text-sm font-semibold text-slate-800">
                  {formatarDataHoraVenda(
                    venda.dataHora,
                  )}
                </p>
              </div>

              <div className={classeInformacao}>
                <p className="text-xs text-slate-500">
                  Status atual
                </p>

                <span
                  className={`mt-1 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                    vendaConcluida
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-red-100 text-red-700'
                  }`}
                >
                  {obterRotuloStatusVenda(
                    venda.status,
                  )}
                </span>
              </div>
            </div>

            {/* Produtos */}
            <section>
              <div className="mb-3 flex items-center gap-2">
                <Package
                  size={20}
                  className="text-slate-500"
                />

                <h3 className="font-semibold text-slate-800">
                  {vendaConcluida
                    ? 'Produtos previstos para estorno'
                    : 'Produtos da venda original'}
                </h3>
              </div>

              <div className="max-h-48 divide-y divide-slate-100 overflow-y-auto rounded-lg border border-slate-200">
                {venda.itens.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="break-words text-sm font-medium text-slate-700">
                        {item.produtoNome}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        Produto #{item.produtoId}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
                        vendaConcluida
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {vendaConcluida ? '+' : ''}
                      {item.quantidade} un.
                    </span>
                  </div>
                ))}
              </div>

              <p className="mt-2 text-right text-xs text-slate-500">
                Total de unidades: {totalUnidades}
              </p>
            </section>

            {/* Consequências */}
            {vendaConcluida && (
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
                <div className="mb-2 flex items-center gap-2 text-amber-800">
                  <AlertTriangle size={20} />

                  <h3 className="font-semibold">
                    Atenção
                  </h3>
                </div>

                <ul className="list-disc space-y-2 pl-5 text-sm text-amber-800">
                  <li>
                    Os produtos retornarão ao estoque
                    após a confirmação do cancelamento
                    pelo servidor.
                  </li>

                  <li>
                    A venda deixará de compor o
                    faturamento das vendas concluídas.
                  </li>

                  <li>
                    O registro original será preservado
                    para auditoria.
                  </li>

                  <li>
                    O cancelamento não poderá ser
                    desfeito pelo sistema.
                  </li>

                  <li>
                    A devolução financeira ao cliente
                    deverá ser realizada separadamente,
                    quando aplicável.
                  </li>
                </ul>
              </div>
            )}

            {!vendaConcluida && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
              >
                Esta venda não está disponível
                para cancelamento.
              </div>
            )}

            {/* Resultado incerto */}
            {resultadoIncerto && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-800"
              >
                <AlertTriangle
                  size={20}
                  className="shrink-0"
                />

                <p>
                  Não foi possível confirmar o resultado
                  do cancelamento. A operação pode ter
                  sido concluída no servidor. Não tente
                  cancelar novamente antes de consultar
                  o status atualizado da venda.
                </p>
              </div>
            )}

            {/* Motivo */}
            <div>
              <label
                htmlFor="motivo-cancelamento"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Motivo do cancelamento *
              </label>

              <textarea
                id="motivo-cancelamento"
                value={motivo}
                required
                maxLength={LIMITE_MOTIVO}
                rows={4}
                disabled={bloqueado}
                placeholder="Informe o motivo do cancelamento..."
                onChange={(event) => {
                  setMotivo(event.target.value);
                  setErroValidacao('');
                }}
                className="w-full resize-y rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100 disabled:bg-slate-100 disabled:opacity-60"
              />

              <p className="mt-1 text-right text-xs text-slate-500">
                {motivo.length}/{LIMITE_MOTIVO} caracteres
              </p>
            </div>

            {/* Confirmação */}
            <label className="flex items-start gap-3 rounded-lg border border-slate-200 p-3">
              <input
                type="checkbox"
                checked={confirmado}
                disabled={bloqueado}
                onChange={(event) => {
                  setConfirmado(event.target.checked);
                  setErroValidacao('');
                }}
                className="mt-0.5 h-4 w-4 shrink-0 accent-red-600"
              />

              <span className="text-sm text-slate-700">
                Estou ciente das consequências
                e confirmo o cancelamento desta venda.
              </span>
            </label>

            {/* Erros */}
            {(erroValidacao || erro) && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                <AlertCircle
                  size={19}
                  className="shrink-0"
                />

                <span>
                  {erroValidacao || erro}
                </span>
              </div>
            )}
          </div>

          {/* Rodapé */}
          <footer className="flex flex-wrap justify-end gap-3 border-t border-slate-200 bg-white p-4">
            <button
              type="button"
              onClick={fecharModal}
              disabled={processando}
              className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {resultadoIncerto ? 'Fechar' : 'Voltar'}
            </button>

            <button
              type="submit"
              disabled={!podeConfirmar}
              className="flex items-center justify-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {processando ? (
                <LoaderCircle
                  size={18}
                  className="animate-spin"
                />
              ) : (
                <Ban size={18} />
              )}

              {processando
                ? 'Cancelando venda...'
                : 'Confirmar cancelamento'}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}
