import {
  useEffect,
  useRef,
  useState,
} from 'react'

import {
  RefreshCw,
  LoaderCircle,
  AlertCircle,
} from 'lucide-react'

import {
  buscarDashboard,
  buscarResumoFinanceiro,
} from '../services/dashboardService'

import type {
  DashboardResponse,
  DashboardFiltros as DashboardFiltrosDados,
} from '../types/dashboard'

import {
  criarFiltrosDashboard,
  obterPeriodoDashboard,
  validarPeriodoDashboard,
  formatarPeriodoDashboard,
} from '../utils/dashboardUtils'

import DashboardFiltros from '../components/dashboard/DashboardFiltros'
import DashboardIndicadoresFinanceiros from '../components/dashboard/DashboardIndicadoresFinanceiros'
import DashboardComposicaoFaturamento from '../components/dashboard/DashboardComposicaoFaturamento'
import DashboardFormasPagamento from '../components/dashboard/DashboardFormasPagamento'
import DashboardIndicadoresEstoque from '../components/dashboard/DashboardIndicadoresEstoque'
import DashboardVendasRecentes from '../components/dashboard/DashboardVendasRecentes'

type TipoConsulta = 'COMPLETA' | 'FINANCEIRA'

interface ConsultaDashboard {
  tipo: TipoConsulta
  filtros: DashboardFiltrosDados
}

function DashboardPage() {
  const [filtros, setFiltros] =
    useState<DashboardFiltrosDados>(
      criarFiltrosDashboard,
    )

  const [filtrosAplicados, setFiltrosAplicados] =
    useState<DashboardFiltrosDados>(filtros)

  const [consulta, setConsulta] =
    useState<ConsultaDashboard>({
      tipo: 'COMPLETA',
      filtros,
    })

  const [dados, setDados] =
    useState<DashboardResponse | null>(null)

  const [carregando, setCarregando] =
    useState(true)

  const [erro, setErro] = useState('')

  const consultaEmAndamento = useRef(true)

  useEffect(() => {
    let ativo = true

    async function carregarDashboard() {
      try {
        if (consulta.tipo === 'COMPLETA') {
          const resultado = await buscarDashboard(
            consulta.filtros,
          )

          if (!ativo) {
            return
          }

          setDados(resultado)
        } else {
          const resultado =
            await buscarResumoFinanceiro(
              consulta.filtros,
            )

          if (!ativo) {
            return
          }

          setDados((anteriores) =>
            anteriores
              ? {
                  ...anteriores,
                  vendas: resultado,
                }
              : null,
          )
        }

        setFiltrosAplicados(consulta.filtros)
        setErro('')
      } catch {
        if (ativo) {
          if (consulta.tipo === 'COMPLETA') {
            setDados(null)
          }

          setErro(
            consulta.tipo === 'COMPLETA'
              ? 'Não foi possível carregar o dashboard. Tente novamente.'
              : 'Não foi possível atualizar os indicadores financeiros. Tente novamente.',
          )
        }
      } finally {
        if (ativo) {
          consultaEmAndamento.current = false
          setCarregando(false)
        }
      }
    }

    void carregarDashboard()

    return () => {
      ativo = false
    }
  }, [consulta])

  function iniciarConsulta(
    tipo: TipoConsulta,
    periodo: DashboardFiltrosDados,
  ) {
    if (consultaEmAndamento.current) {
      return
    }

    const erroValidacao =
      validarPeriodoDashboard(periodo)

    if (erroValidacao) {
      setErro(erroValidacao)
      return
    }

    consultaEmAndamento.current = true

    setCarregando(true)
    setErro('')

    setConsulta({
      tipo,
      filtros: { ...periodo },
    })
  }

  function alterarFiltros(
    novosFiltros: DashboardFiltrosDados,
  ) {
    if (consultaEmAndamento.current) {
      return
    }

    setFiltros(novosFiltros)
  }

  function aplicarFiltros(
    novosFiltros: DashboardFiltrosDados,
  ) {
    iniciarConsulta(
      dados ? 'FINANCEIRA' : 'COMPLETA',
      novosFiltros,
    )
  }

  function atualizarDashboard() {
    if (consultaEmAndamento.current) {
      return
    }

    const possuiAlteracoes =
      filtros.periodo !== filtrosAplicados.periodo ||
      filtros.dataInicial !== filtrosAplicados.dataInicial ||
      filtros.dataFinal !== filtrosAplicados.dataFinal

    const periodoAtualizado =
      filtrosAplicados.periodo === 'PERSONALIZADO'
        ? { ...filtrosAplicados }
        : obterPeriodoDashboard(
            filtrosAplicados.periodo,
          )

    if (!possuiAlteracoes) {
      setFiltros(periodoAtualizado)
    }

    iniciarConsulta(
      'COMPLETA',
      periodoAtualizado,
    )
  }

  function tentarNovamente() {
    iniciarConsulta(
      consulta.tipo,
      consulta.filtros,
    )
  }

  const carregandoCompleto =
    carregando && consulta.tipo === 'COMPLETA'

  const carregandoFinanceiro =
    carregando && consulta.tipo === 'FINANCEIRA'

  const exibirEstoqueEVendasRecentes =
    dados !== null &&
    !carregandoCompleto &&
    !(erro && consulta.tipo === 'COMPLETA')

  const exibirFinanceiro =
    dados !== null &&
    !carregando &&
    !erro

  return (
    <div className="min-w-0 w-full space-y-4 sm:space-y-6">

      <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">

        <div className="min-w-0">

          <h1 className="text-xl sm:text-2xl font-bold text-slate-800 dark:text-slate-100">
            Dashboard
          </h1>

          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">
            Visão geral da Papelaria Papel e Carinho
          </p>

        </div>

        <button
          type="button"
          disabled={carregando}
          onClick={atualizarDashboard}
          className="w-full sm:w-auto min-h-11 inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md px-4 py-2 text-sm font-medium cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
        >
          <RefreshCw
            size={18}
            className={
              carregando ? 'animate-spin' : ''
            }
          />

          {carregando
            ? 'Atualizando...'
            : 'Atualizar dashboard'}
        </button>

      </div>

      <DashboardFiltros
        filtros={filtros}
        filtrosAplicados={filtrosAplicados}
        carregando={carregando}
        onChange={alterarFiltros}
        onAplicar={aplicarFiltros}
      />

      {carregandoCompleto && (
        <div
          role="status"
          className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg p-5 sm:p-10 flex flex-col items-center justify-center gap-3 shadow-sm text-center"
        >
          <LoaderCircle
            size={32}
            className="animate-spin text-blue-600 dark:text-blue-400"
          />

          <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
            Carregando informações do dashboard...
          </p>
        </div>
      )}

      {carregandoFinanceiro && (
        <div
          role="status"
          className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg p-5 sm:p-8 flex flex-col items-center justify-center gap-3 shadow-sm text-center"
        >
          <LoaderCircle
            size={28}
            className="animate-spin text-blue-600 dark:text-blue-400"
          />

          <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
            Atualizando indicadores financeiros...
          </p>

          <p className="text-xs text-gray-500 dark:text-slate-400">
            {formatarPeriodoDashboard(
              consulta.filtros,
            )}
          </p>

        </div>
      )}

      {erro && !carregando && (
        <div
          role="alert"
          className="bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 rounded-lg p-4 flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-4"
        >
          <div className="flex min-w-0 items-start gap-3">

            <AlertCircle
              size={22}
              className="text-red-600 dark:text-red-400 shrink-0"
            />

            <div className="min-w-0">

              <p className="text-sm font-semibold text-red-800 dark:text-red-200">
                Erro ao carregar informações
              </p>

              <p className="text-sm text-red-700 dark:text-red-300 mt-1 wrap-anywhere">
                {erro}
              </p>

              <p className="text-xs text-red-700 dark:text-red-300 mt-1">
                Período solicitado:{' '}
                {formatarPeriodoDashboard(
                  consulta.filtros,
                )}
              </p>

            </div>

          </div>

          <button
            type="button"
            onClick={tentarNovamente}
            className="w-full sm:w-auto min-h-11 inline-flex items-center justify-center gap-2 bg-white dark:bg-red-950 border border-red-300 dark:border-red-800 rounded-md px-4 py-2 text-sm font-medium text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-900 cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500"
          >
            <RefreshCw size={16} />

            Tentar novamente
          </button>

        </div>
      )}

      {exibirFinanceiro && dados && (
        <>
          <DashboardIndicadoresFinanceiros
            resumo={dados.vendas}
          />

          <div className="min-w-0 grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6 items-start">

            <DashboardComposicaoFaturamento
              resumo={dados.vendas}
            />

            <DashboardFormasPagamento
              resumo={dados.vendas}
            />

          </div>
        </>
      )}

      {exibirEstoqueEVendasRecentes && dados && (
        <>
          <DashboardIndicadoresEstoque
            resumo={dados.estoque}
          />

          <DashboardVendasRecentes
            vendas={dados.vendasRecentes}
          />
        </>
      )}

    </div>
  )
}

export default DashboardPage