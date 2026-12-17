import {
  Users,
  UserCheck,
  UserX,
} from 'lucide-react';

import type {
  FuncionarioResumoDados,
} from '../../utils/funcionarioUtils';

interface FuncionarioResumoProps {
  resumo: FuncionarioResumoDados;
  carregando?: boolean;
}

export default function FuncionarioResumo({
  resumo,
  carregando = false,
}: FuncionarioResumoProps) {
  const indicadores = [
    {
      titulo: 'Total de funcionários',
      valor: resumo.total,
      icone: Users,
      corIcone:
        'text-blue-600 dark:text-blue-400',
      fundoIcone:
        'bg-blue-100 dark:bg-blue-950/50',
    },
    {
      titulo: 'Funcionários ativos',
      valor: resumo.ativos,
      icone: UserCheck,
      corIcone:
        'text-green-600 dark:text-green-400',
      fundoIcone:
        'bg-green-100 dark:bg-green-950/50',
    },
    {
      titulo: 'Funcionários inativos',
      valor: resumo.inativos,
      icone: UserX,
      corIcone:
        'text-red-600 dark:text-red-400',
      fundoIcone:
        'bg-red-100 dark:bg-red-950/50',
    },
  ];

  return (
    <div
      aria-busy={carregando}
      className="grid grid-cols-1 gap-4 sm:grid-cols-3"
    >
      {indicadores.map((indicador) => {
        const Icone = indicador.icone;

        return (
          <div
            key={indicador.titulo}
            className="
              rounded-xl border border-slate-200
              dark:border-slate-700
              bg-white dark:bg-slate-800
              p-5 shadow-sm transition-colors
            "
          >
            <div className="flex items-center gap-4">
              <div
                className={`
                  flex h-12 w-12 shrink-0
                  items-center justify-center
                  rounded-xl
                  ${indicador.fundoIcone}
                `}
              >
                <Icone
                  size={24}
                  className={indicador.corIcone}
                />
              </div>

              <div className="min-w-0">
                <p
                  className="
                    text-sm font-medium
                    text-slate-500 dark:text-slate-400
                  "
                >
                  {indicador.titulo}
                </p>

                {carregando ? (
                  <div
                    className="
                      mt-2 h-8 w-12 animate-pulse
                      rounded bg-slate-200
                      dark:bg-slate-700
                    "
                    aria-label="Carregando indicador"
                  />
                ) : (
                  <p
                    className="
                      mt-1 text-2xl font-bold
                      text-slate-900 dark:text-slate-100
                    "
                  >
                    {indicador.valor}
                  </p>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}