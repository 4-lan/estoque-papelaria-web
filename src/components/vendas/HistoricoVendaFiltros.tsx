import { useState } from 'react';
import type { FormEvent } from 'react';

import {
  ListFilter,
  Search,
  X,
  AlertCircle,
  LoaderCircle,
} from 'lucide-react';

import type {
  VendaFiltros,
  StatusVenda,
} from '../../types/venda';

import {
  criarFiltrosIniciais,
  validarFiltrosVenda,
} from '../../utils/historicoVendaUtils';

interface AtendenteFiltro {
  id: number;
  nome: string;
  ativo: boolean;
}

interface HistoricoVendaFiltrosProps {
  atendentes: AtendenteFiltro[];
  carregando?: boolean;
  carregandoAtendentes?: boolean;
  erroAtendentes?: string;
  onAplicar: (filtros: VendaFiltros) => void;
  onLimpar: () => void;
}

const CLASSE_FOCO = `
  transition-colors
  focus-visible:outline-2
  focus-visible:outline-offset-2
  focus-visible:outline-blue-500
`;

export default function HistoricoVendaFiltros({
  atendentes,
  carregando = false,
  carregandoAtendentes = false,
  erroAtendentes = '',
  onAplicar,
  onLimpar,
}: HistoricoVendaFiltrosProps) {
  const [filtros, setFiltros] = useState<VendaFiltros>(
    criarFiltrosIniciais,
  );

  const [erro, setErro] = useState('');

  const atendentesOrdenados = [...atendentes].sort(
    (a, b) => a.nome.localeCompare(b.nome, 'pt-BR'),
  );

  const possuiFiltros =
    filtros.dataInicial !== '' ||
    filtros.dataFinal !== '' ||
    filtros.usuarioId !== '' ||
    filtros.status !== 'TODOS';

  function alterarFiltro<K extends keyof VendaFiltros>(
    campo: K,
    valor: VendaFiltros[K],
  ) {
    setFiltros((anteriores) => ({
      ...anteriores,
      [campo]: valor,
    }));

    setErro('');
  }

  function aplicarFiltros(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (carregando) {
      return;
    }

    const erroValidacao = validarFiltrosVenda(filtros);

    if (erroValidacao) {
      setErro(erroValidacao);
      return;
    }

    setErro('');
    onAplicar({ ...filtros });
  }

  function limparFiltros() {
    if (carregando) {
      return;
    }

    setFiltros(criarFiltrosIniciais());
    setErro('');

    onLimpar();
  }

  const classeCampo = `
    w-full rounded-lg border border-slate-300
    dark:border-slate-600
    bg-white dark:bg-slate-900
    px-3 py-2.5 text-sm
    text-slate-700 dark:text-slate-100
    outline-none transition-colors
    focus:border-blue-500 focus:ring-2
    focus:ring-blue-100
    dark:focus:ring-blue-500/40
    disabled:cursor-not-allowed
    disabled:bg-slate-100
    dark:disabled:bg-slate-700
    disabled:text-slate-400
    dark:disabled:text-slate-400
  `;

  return (
    <section
      className="
        rounded-xl border border-slate-200
        dark:border-slate-700
        bg-white dark:bg-slate-800
        p-5 shadow-sm
      "
    >
      <div className="mb-5 flex items-start gap-3">
        <div
          className="
            rounded-lg bg-blue-50
            dark:bg-blue-950/50
            p-2.5 text-blue-600
            dark:text-blue-400
          "
        >
          <ListFilter size={21} />
        </div>

        <div>
          <h2
            className="
              text-lg font-semibold
              text-slate-800 dark:text-slate-100
            "
          >
            Filtros de vendas
          </h2>

          <p
            className="
              mt-1 text-sm text-slate-500
              dark:text-slate-400
            "
          >
            Encontre vendas por período, atendente e status.
          </p>
        </div>
      </div>

      <form onSubmit={aplicarFiltros}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div>
            <label
              htmlFor="historico-data-inicial"
              className="
                mb-1.5 block text-sm font-medium
                text-slate-700 dark:text-slate-200
              "
            >
              Data inicial
            </label>

            <input
              id="historico-data-inicial"
              type="date"
              value={filtros.dataInicial}
              onChange={(event) =>
                alterarFiltro(
                  'dataInicial',
                  event.target.value,
                )
              }
              disabled={carregando}
              className={classeCampo}
            />
          </div>

          <div>
            <label
              htmlFor="historico-data-final"
              className="
                mb-1.5 block text-sm font-medium
                text-slate-700 dark:text-slate-200
              "
            >
              Data final
            </label>

            <input
              id="historico-data-final"
              type="date"
              value={filtros.dataFinal}
              onChange={(event) =>
                alterarFiltro(
                  'dataFinal',
                  event.target.value,
                )
              }
              disabled={carregando}
              className={classeCampo}
            />
          </div>

          <div>
            <label
              htmlFor="historico-atendente"
              className="
                mb-1.5 block text-sm font-medium
                text-slate-700 dark:text-slate-200
              "
            >
              Atendente
            </label>

            <select
              id="historico-atendente"
              value={filtros.usuarioId}
              onChange={(event) =>
                alterarFiltro(
                  'usuarioId',
                  event.target.value,
                )
              }
              disabled={
                carregando ||
                carregandoAtendentes ||
                Boolean(erroAtendentes)
              }
              className={classeCampo}
            >
              <option value="">
                {carregandoAtendentes
                  ? 'Carregando atendentes...'
                  : 'Todos os atendentes'}
              </option>

              {atendentesOrdenados.map((atendente) => (
                <option
                  key={atendente.id}
                  value={String(atendente.id)}
                >
                  {atendente.nome}
                  {!atendente.ativo ? ' (Inativo)' : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="historico-status"
              className="
                mb-1.5 block text-sm font-medium
                text-slate-700 dark:text-slate-200
              "
            >
              Status
            </label>

            <select
              id="historico-status"
              value={filtros.status}
              onChange={(event) =>
                alterarFiltro(
                  'status',
                  event.target.value as StatusVenda | 'TODOS',
                )
              }
              disabled={carregando}
              className={classeCampo}
            >
              <option value="TODOS">
                Todos os status
              </option>

              <option value="CONCLUIDA">
                Concluída
              </option>

              <option value="CANCELADA">
                Cancelada
              </option>
            </select>
          </div>
        </div>

        {erroAtendentes && (
          <div
            role="alert"
            className="
              mt-4 flex items-center gap-2
              rounded-lg border border-amber-200
              dark:border-amber-900
              bg-amber-50 dark:bg-amber-950/50
              p-3 text-sm text-amber-700
              dark:text-amber-300
            "
          >
            <AlertCircle
              size={18}
              className="shrink-0"
            />

            <span>{erroAtendentes}</span>
          </div>
        )}

        {erro && (
          <div
            role="alert"
            className="
              mt-4 flex items-center gap-2
              rounded-lg border border-red-200
              dark:border-red-900
              bg-red-50 dark:bg-red-950/50
              p-3 text-sm text-red-700
              dark:text-red-300
            "
          >
            <AlertCircle
              size={18}
              className="shrink-0"
            />

            <span>{erro}</span>
          </div>
        )}

        <div
          className="
            mt-5 flex flex-wrap items-center
            justify-between gap-3
            border-t border-slate-100
            dark:border-slate-700
            pt-4
          "
        >
          <span
            className="
              text-xs text-slate-500
              dark:text-slate-400
            "
          >
            {possuiFiltros
              ? 'Existem filtros preenchidos.'
              : 'Nenhum filtro preenchido.'}
          </span>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={limparFiltros}
              disabled={carregando}
              className={`
                flex items-center gap-2 rounded-lg
                border border-slate-300
                dark:border-slate-600
                bg-white dark:bg-slate-800
                px-4 py-2.5 text-sm font-medium
                text-slate-700 dark:text-slate-200
                hover:bg-slate-50
                dark:hover:bg-slate-700
                disabled:cursor-not-allowed
                disabled:opacity-50
                ${CLASSE_FOCO}
              `}
            >
              <X size={16} />

              Limpar filtros
            </button>

            <button
              type="submit"
              disabled={
                carregando ||
                (
                  filtros.usuarioId !== '' &&
                  (
                    carregandoAtendentes ||
                    Boolean(erroAtendentes)
                  )
                )
              }
              className={`
                flex items-center gap-2 rounded-lg
                bg-blue-600 px-4 py-2.5
                text-sm font-medium text-white
                hover:bg-blue-700
                dark:hover:bg-blue-700
                disabled:cursor-not-allowed
                disabled:opacity-50
                ${CLASSE_FOCO}
              `}
            >
              {carregando ? (
                <LoaderCircle
                  size={16}
                  className="animate-spin"
                />
              ) : (
                <Search size={16} />
              )}

              {carregando
                ? 'Consultando...'
                : 'Aplicar filtros'}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}