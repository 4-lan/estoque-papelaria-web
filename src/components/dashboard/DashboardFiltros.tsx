import {
  CalendarDays,
  Search,
  RotateCcw,
  AlertCircle,
} from 'lucide-react'

import type { FormEvent } from 'react'

import type {
  DashboardFiltros as DashboardFiltrosDados,
  DashboardPeriodo,
} from '../../types/dashboard'

import {
  criarFiltrosDashboard,
  obterDataAtual,
  obterPeriodoDashboard,
  validarPeriodoDashboard,
  formatarPeriodoDashboard,
} from '../../utils/dashboardUtils'

interface DashboardFiltrosProps {
  filtros: DashboardFiltrosDados
  filtrosAplicados: DashboardFiltrosDados
  carregando?: boolean
  onChange: (filtros: DashboardFiltrosDados) => void
  onAplicar: (filtros: DashboardFiltrosDados) => void
}

const periodos: {
  valor: DashboardPeriodo
  label: string
}[] = [
  { valor: 'HOJE', label: 'Hoje' },
  { valor: 'ONTEM', label: 'Ontem' },
  {
    valor: 'ULTIMOS_7_DIAS',
    label: 'Últimos 7 dias',
  },
  { valor: 'MES_ATUAL', label: 'Este mês' },
  { valor: 'MES_ANTERIOR', label: 'Mês anterior' },
  { valor: 'PERSONALIZADO', label: 'Personalizado' },
]

function DashboardFiltros({
  filtros,
  filtrosAplicados,
  carregando = false,
  onChange,
  onAplicar,
}: DashboardFiltrosProps) {
  const erro = validarPeriodoDashboard(filtros)

  const possuiAlteracoes =
    filtros.periodo !== filtrosAplicados.periodo ||
    filtros.dataInicial !== filtrosAplicados.dataInicial ||
    filtros.dataFinal !== filtrosAplicados.dataFinal

  const hoje = obterDataAtual()

  function selecionarPeriodo(
    periodo: DashboardPeriodo,
  ) {
    if (carregando) {
      return
    }

    if (periodo === 'PERSONALIZADO') {
      onChange({
        ...filtros,
        periodo: 'PERSONALIZADO',
      })

      return
    }

    onChange(obterPeriodoDashboard(periodo))
  }

  function alterarData(
    campo: 'dataInicial' | 'dataFinal',
    valor: string,
  ) {
    if (carregando) {
      return
    }

    onChange({
      ...filtros,
      periodo: 'PERSONALIZADO',
      [campo]: valor,
    })
  }

  function aplicarFiltros(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault()

    if (carregando || erro || !possuiAlteracoes) {
      return
    }

    onAplicar(filtros)
  }

  function limparFiltros() {
    if (carregando) {
      return
    }

    onChange(criarFiltrosDashboard())
  }

  return (
    <form
      noValidate
      onSubmit={aplicarFiltros}
      className="min-w-0 w-full bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg p-4 sm:p-5 shadow-sm space-y-4 sm:space-y-5"
    >

      <div className="flex items-start gap-3">

        <div className="shrink-0 bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 rounded-lg p-2.5">
          <CalendarDays size={22} />
        </div>

        <div className="min-w-0">

          <h2 className="text-base sm:text-lg font-semibold text-slate-800 dark:text-slate-100">
            Período de análise
          </h2>

          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">
            Selecione o período dos indicadores financeiros.
          </p>

        </div>

      </div>

      <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">

        {periodos.map((periodo) => {
          const selecionado =
            filtros.periodo === periodo.valor

          return (
            <button
              key={periodo.valor}
              type="button"
              disabled={carregando}
              aria-pressed={selecionado}
              onClick={() =>
                selecionarPeriodo(periodo.valor)
              }
              className={`min-w-0 min-h-11 w-full sm:w-auto px-2 sm:px-4 py-2 rounded-md border text-sm font-medium transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 ${
                selecionado
                  ? 'bg-blue-600 border-blue-600 text-white'
                  : 'bg-white dark:bg-slate-900 border-gray-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-700'
              }`}
            >
              {periodo.label}
            </button>
          )
        })}

      </div>

      <div className="min-w-0 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">

        <div className="min-w-0">

          <label
            htmlFor="dashboard-data-inicial"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2"
          >
            Data inicial
          </label>

          <input
            id="dashboard-data-inicial"
            type="date"
            value={filtros.dataInicial}
            max={hoje}
            disabled={carregando}
            onChange={(event) =>
              alterarData(
                'dataInicial',
                event.target.value,
              )
            }
            className="block w-full min-w-0 max-w-full min-h-11 bg-white dark:bg-slate-900 border border-gray-300 dark:border-slate-600 rounded-md px-3 py-2 text-base sm:text-sm text-slate-700 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 dark:disabled:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
          />

        </div>

        <div className="min-w-0">

          <label
            htmlFor="dashboard-data-final"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2"
          >
            Data final
          </label>

          <input
            id="dashboard-data-final"
            type="date"
            value={filtros.dataFinal}
            max={hoje}
            disabled={carregando}
            onChange={(event) =>
              alterarData(
                'dataFinal',
                event.target.value,
              )
            }
            className="block w-full min-w-0 max-w-full min-h-11 bg-white dark:bg-slate-900 border border-gray-300 dark:border-slate-600 rounded-md px-3 py-2 text-base sm:text-sm text-slate-700 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 dark:disabled:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
          />

        </div>

        <div className="flex min-w-0 items-end">

          <button
            type="submit"
            disabled={
              carregando ||
              Boolean(erro) ||
              !possuiAlteracoes
            }
            className="w-full min-h-11 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md px-4 py-2 text-sm font-medium cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
          >
            <Search
              size={16}
              className="shrink-0"
            />

            Aplicar período
          </button>

        </div>

        <div className="flex min-w-0 items-end">

          <button
            type="button"
            disabled={carregando}
            onClick={limparFiltros}
            className="w-full min-h-11 flex items-center justify-center gap-2 bg-white dark:bg-slate-900 border border-gray-300 dark:border-slate-600 rounded-md px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-700 cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
          >
            <RotateCcw
              size={16}
              className="shrink-0"
            />

            Voltar para hoje
          </button>

        </div>

      </div>

      {erro && (
        <div
          role="alert"
          className="flex items-start gap-2 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300 rounded-md p-3 text-sm"
        >
          <AlertCircle
            size={18}
            className="shrink-0"
          />

          <span className="min-w-0 wrap-anywhere">
            {erro}
          </span>
        </div>
      )}

      <div className="border-t border-gray-200 dark:border-slate-700 pt-4 flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2">

        <p className="text-sm text-gray-500 dark:text-slate-400">
          Período aplicado:{' '}

          <span className="font-semibold text-slate-700 dark:text-slate-200">
            {formatarPeriodoDashboard(
              filtrosAplicados,
            )}
          </span>
        </p>

        {possuiAlteracoes && !erro && (
          <span className="self-start text-xs text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-900 rounded-md px-3 py-1">
            Alterações ainda não aplicadas
          </span>
        )}

      </div>

    </form>
  )
}

export default DashboardFiltros