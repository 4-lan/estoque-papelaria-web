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

const CLASSE_FOCO = `
  transition-colors
  focus-visible:outline-2
  focus-visible:outline-offset-2
  focus-visible:outline-red-500
`;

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

  const classeInformacao = `
    min-w-0 rounded-lg border border-slate-200
    dark:border-slate-700
    bg-slate-50 dark:bg-slate-900/50
    p-3
  `;

  const classeRotulo = `
    text-xs text-slate-500
    dark:text-slate-400 wrap-anywhere
  `;

  const classeValor = `
    mt-1 min-w-0 text-sm font-semibold
    text-slate-800 dark:text-slate-100
    wrap-anywhere
  `;

  return (
    <div
      className="
        fixed inset-0 z-50 flex items-center
        justify-center bg-black/50
        dark:bg-black/70 p-2 sm:p-4
      "
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="cancelamento-venda-titulo"
        aria-busy={processando}
        className="
          flex min-w-0 w-full max-w-2xl
          max-h-[calc(100dvh-1rem)]
          sm:max-h-[90dvh]
          flex-col overflow-hidden rounded-xl
          bg-white dark:bg-slate-800
          shadow-2xl
        "
      >
        {/* Cabeçalho */}

        <header
          className="
            flex min-w-0 shrink-0 items-center
            justify-between gap-2 sm:gap-3
            border-b border-slate-200
            dark:border-slate-700
            p-3 sm:p-5
          "
        >
          <div className="flex min-w-0 items-center gap-3">
            <div
              className="
                shrink-0 rounded-lg bg-red-100
                dark:bg-red-950/50
                p-2.5 sm:p-3 text-red-600
                dark:text-red-400
              "
            >
              <Ban size={24} />
            </div>

            <div className="min-w-0">
              <h2
                id="cancelamento-venda-titulo"
                className="
                  text-lg sm:text-xl font-semibold
                  text-slate-800 dark:text-slate-100
                  wrap-anywhere
                "
              >
                Cancelar venda
              </h2>

              <p
                className="
                  mt-1 text-xs sm:text-sm
                  text-slate-500 dark:text-slate-400
                  wrap-anywhere
                "
              >
                Venda {formatarNumeroVenda(venda.id)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={fecharModal}
            disabled={processando}
            aria-label="Fechar cancelamento"
            className={`
              flex h-11 w-11 shrink-0
              items-center justify-center rounded-lg
              text-slate-500 dark:text-slate-400
              enabled:hover:bg-slate-100
              dark:enabled:hover:bg-slate-700
              dark:enabled:hover:text-slate-100
              disabled:cursor-not-allowed
              disabled:opacity-50
              ${CLASSE_FOCO}
            `}
          >
            <X size={22} />
          </button>
        </header>

        {/* Formulário */}

        <form
          onSubmit={confirmarCancelamento}
          className="
            flex min-h-0 min-w-0
            flex-1 flex-col
          "
        >
          <div
            className="
              min-h-0 min-w-0 flex-1
              space-y-4 sm:space-y-5
              overflow-y-auto overscroll-contain
              p-3 sm:p-5
            "
          >
            {/* Informações gerais */}

            <div
              className="
                grid min-w-0 grid-cols-1 gap-3
                min-[360px]:grid-cols-2
              "
            >
              <div className={classeInformacao}>
                <p className={classeRotulo}>
                  Atendente
                </p>

                <p className={classeValor}>
                  {venda.usuarioNome}
                </p>
              </div>

              <div className={classeInformacao}>
                <p className={classeRotulo}>
                  Valor da venda
                </p>

                <p
                  className="
                    mt-1 min-w-0 text-base sm:text-lg
                    font-bold text-slate-800
                    dark:text-slate-100
                    tabular-nums wrap-anywhere
                  "
                >
                  {formatarMoedaComprovante(
                    venda.valorTotal,
                  )}
                </p>
              </div>

              <div className={classeInformacao}>
                <p className={classeRotulo}>
                  Data e hora
                </p>

                <p className={classeValor}>
                  {formatarDataHoraVenda(
                    venda.dataHora,
                  )}
                </p>
              </div>

              <div className={classeInformacao}>
                <p className={classeRotulo}>
                  Status atual
                </p>

                <span
                  className={`
                    mt-1 inline-flex max-w-full rounded-full
                    px-2.5 py-1 text-xs font-semibold
                    ${
                      vendaConcluida
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                        : 'bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-300'
                    }
                  `}
                >
                  {obterRotuloStatusVenda(
                    venda.status,
                  )}
                </span>
              </div>
            </div>

            {/* Produtos previstos para estorno */}

            <section className="min-w-0">
              <div
                className="
                  mb-3 flex min-w-0
                  items-center gap-2
                "
              >
                <Package
                  size={20}
                  className="
                    shrink-0 text-slate-500
                    dark:text-slate-400
                  "
                />

                <h3
                  className="
                    min-w-0 font-semibold text-slate-800
                    dark:text-slate-100 wrap-anywhere
                  "
                >
                  {vendaConcluida
                    ? 'Produtos previstos para estorno'
                    : 'Produtos da venda original'}
                </h3>
              </div>

              <div
                className="
                  min-w-0 divide-y divide-slate-100
                  dark:divide-slate-700
                  sm:max-h-48 sm:overflow-y-auto
                  rounded-lg border border-slate-200
                  dark:border-slate-700
                "
              >
                {venda.itens.map((item) => (
                  <div
                    key={item.id}
                    className="
                      flex min-w-0 flex-wrap
                      items-center justify-between
                      gap-2 sm:gap-3
                      px-3 py-3 sm:px-4
                    "
                  >
                    <div className="min-w-0 flex-1">
                      <p
                        className="
                          wrap-anywhere text-sm font-medium
                          text-slate-700 dark:text-slate-200
                        "
                      >
                        {item.produtoNome}
                      </p>

                      <p
                        className="
                          mt-1 text-xs text-slate-400
                          dark:text-slate-400
                          wrap-anywhere
                        "
                      >
                        Produto #{item.produtoId}
                      </p>
                    </div>

                    <span
                      className={`
                        min-w-0 max-w-full rounded-full
                        px-2.5 py-1 text-xs font-semibold
                        tabular-nums wrap-anywhere
                        ${
                          vendaConcluida
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                            : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                        }
                      `}
                    >
                      {vendaConcluida ? '+' : ''}
                      {item.quantidade} un.
                    </span>
                  </div>
                ))}
              </div>

              <p
                className="
                  mt-2 text-right text-xs
                  text-slate-500 dark:text-slate-400
                  wrap-anywhere
                "
              >
                Total de unidades: {totalUnidades}
              </p>
            </section>

            {/* Consequências do cancelamento */}

            {vendaConcluida && (
              <div
                className="
                  min-w-0 rounded-lg border border-amber-200
                  dark:border-amber-900
                  bg-amber-50 dark:bg-amber-950/50
                  p-3 sm:p-4
                "
              >
                <div
                  className="
                    mb-2 flex min-w-0 items-center gap-2
                    text-amber-800 dark:text-amber-300
                  "
                >
                  <AlertTriangle
                    size={20}
                    className="shrink-0"
                  />

                  <h3 className="font-semibold">
                    Atenção
                  </h3>
                </div>

                <ul
                  className="
                    min-w-0 list-disc space-y-2
                    pl-5 text-sm leading-relaxed
                    text-amber-800 dark:text-amber-300
                  "
                >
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

            {/* Venda indisponível para cancelamento */}

            {!vendaConcluida && (
              <div
                role="alert"
                className="
                  min-w-0 rounded-lg border border-red-200
                  dark:border-red-900
                  bg-red-50 dark:bg-red-950/50
                  p-3 sm:p-4 text-sm text-red-700
                  dark:text-red-300 wrap-anywhere
                "
              >
                Esta venda não está disponível
                para cancelamento.
              </div>
            )}

            {/* Resultado incerto */}

            {resultadoIncerto && (
              <div
                role="alert"
                className="
                  flex min-w-0 items-start gap-2
                  rounded-lg border border-amber-300
                  dark:border-amber-800
                  bg-amber-50 dark:bg-amber-950/50
                  p-3 sm:p-4 text-sm text-amber-800
                  dark:text-amber-300
                "
              >
                <AlertTriangle
                  size={20}
                  className="mt-0.5 shrink-0"
                />

                <p className="min-w-0 wrap-anywhere">
                  Não foi possível confirmar o resultado
                  do cancelamento. A operação pode ter
                  sido concluída no servidor. Não tente
                  cancelar novamente antes de consultar
                  o status atualizado da venda.
                </p>
              </div>
            )}

            {/* Motivo do cancelamento */}

            <div className="min-w-0">
              <label
                htmlFor="motivo-cancelamento"
                className="
                  mb-2 block text-sm font-medium
                  text-slate-700 dark:text-slate-200
                "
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
                className="
                  min-w-0 w-full max-w-full
                  resize-y rounded-lg
                  border border-slate-300
                  dark:border-slate-600
                  bg-white dark:bg-slate-900
                  px-3 py-2.5 text-base sm:text-sm
                  text-slate-700 dark:text-slate-100
                  placeholder:text-slate-400
                  dark:placeholder:text-slate-400
                  outline-none transition-colors
                  focus:border-red-500 focus:ring-2
                  focus:ring-red-100
                  dark:focus:ring-red-500/40
                  disabled:cursor-not-allowed
                  disabled:bg-slate-100
                  dark:disabled:bg-slate-700
                  disabled:opacity-60
                "
              />

              <p
                className="
                  mt-1 text-right text-xs
                  text-slate-500 dark:text-slate-400
                  tabular-nums
                "
              >
                {motivo.length}/{LIMITE_MOTIVO} caracteres
              </p>
            </div>

            {/* Confirmação obrigatória */}

            <label
              className="
                flex min-w-0 min-h-11
                items-start gap-3 rounded-lg
                border border-slate-200
                dark:border-slate-700
                bg-white dark:bg-slate-900/30
                p-3
              "
            >
              <input
                type="checkbox"
                checked={confirmado}
                disabled={bloqueado}
                onChange={(event) => {
                  setConfirmado(event.target.checked);
                  setErroValidacao('');
                }}
                className={`
                  mt-0.5 h-5 w-5 shrink-0
                  accent-red-600
                  disabled:cursor-not-allowed
                  disabled:opacity-60
                  ${CLASSE_FOCO}
                `}
              />

              <span
                className="
                  min-w-0 text-sm leading-relaxed
                  text-slate-700 dark:text-slate-200
                  wrap-anywhere
                "
              >
                Estou ciente das consequências
                e confirmo o cancelamento desta venda.
              </span>
            </label>

            {/* Erros */}

            {(erroValidacao || erro) && (
              <div
                role="alert"
                className="
                  flex min-w-0 items-start gap-2
                  rounded-lg border border-red-200
                  dark:border-red-900
                  bg-red-50 dark:bg-red-950/50
                  p-3 text-sm text-red-700
                  dark:text-red-300
                "
              >
                <AlertCircle
                  size={19}
                  className="mt-0.5 shrink-0"
                />

                <span className="min-w-0 wrap-anywhere">
                  {erroValidacao || erro}
                </span>
              </div>
            )}
          </div>

          {/* Rodapé fixo dentro do modal */}

          <footer
            className="
              flex min-w-0 shrink-0 flex-col-reverse
              gap-2 sm:flex-row sm:flex-wrap
              sm:justify-end sm:gap-3
              border-t border-slate-200
              dark:border-slate-700
              bg-white dark:bg-slate-900/50
              p-3 sm:p-4
            "
          >
            <button
              type="button"
              onClick={fecharModal}
              disabled={processando}
              className={`
                min-h-11 w-full sm:w-auto
                rounded-lg border border-slate-300
                dark:border-slate-600
                bg-white dark:bg-slate-800
                px-5 py-2.5 text-sm font-medium
                text-slate-700 dark:text-slate-200
                enabled:hover:bg-slate-50
                dark:enabled:hover:bg-slate-700
                disabled:cursor-not-allowed
                disabled:opacity-50
                ${CLASSE_FOCO}
              `}
            >
              {resultadoIncerto ? 'Fechar' : 'Voltar'}
            </button>

            <button
              type="submit"
              disabled={!podeConfirmar}
              className={`
                flex min-h-11 min-w-0 w-full sm:w-auto
                items-center justify-center gap-2
                rounded-lg bg-red-600
                px-4 sm:px-5 py-2.5
                text-sm font-semibold
                text-white enabled:hover:bg-red-700
                disabled:cursor-not-allowed
                disabled:opacity-50
                ${CLASSE_FOCO}
              `}
            >
              {processando ? (
                <LoaderCircle
                  size={18}
                  className="shrink-0 animate-spin"
                />
              ) : (
                <Ban size={18} className="shrink-0" />
              )}

              <span className="min-w-0 wrap-anywhere">
                {processando
                  ? 'Cancelando venda...'
                  : 'Confirmar cancelamento'}
              </span>
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}