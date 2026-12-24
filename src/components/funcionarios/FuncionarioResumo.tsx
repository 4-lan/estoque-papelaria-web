
import {
  Users,
  ShieldCheck,
  UserRound,
  UserCheck,
} from 'lucide-react';

import type {
  UsuarioResumoDados,
} from '../../utils/funcionarioUtils';

interface FuncionarioResumoProps {
  resumo: UsuarioResumoDados;
  carregando?: boolean;
}

export default function FuncionarioResumo({
  resumo,
  carregando = false,
}: FuncionarioResumoProps) {
  const indicadores = [
    {
      titulo: 'Total de usuários',
      valor: resumo.total,
      detalhe: `${resumo.inativos} inativo(s)`,
      icone: Users,
      corIcone:
        'text-blue-600 dark:text-blue-400',
      fundoIcone:
        'bg-blue-100 dark:bg-blue-950/50',
    },
    {
      titulo: 'Administradores',
      valor: resumo.administradores,
      detalhe:
        `${resumo.administradoresAtivos} ativo(s)`,
      icone: ShieldCheck,
      corIcone:
        'text-purple-600 dark:text-purple-400',
      fundoIcone:
        'bg-purple-100 dark:bg-purple-950/50',
    },
    {
      titulo: 'Funcionários',
      valor: resumo.funcionarios,
      detalhe:
        `${resumo.funcionariosAtivos} ativo(s)`,
      icone: UserRound,
      corIcone:
        'text-cyan-600 dark:text-cyan-400',
      fundoIcone:
        'bg-cyan-100 dark:bg-cyan-950/50',
    },
    {
      titulo: 'Usuários ativos',
      valor: resumo.ativos,
      detalhe:
        `De ${resumo.total} usuário(s)`,
      icone: UserCheck,
      corIcone:
        'text-green-600 dark:text-green-400',
      fundoIcone:
        'bg-green-100 dark:bg-green-950/50',
    },
  ];

  return (
    <section
      aria-label="Resumo dos usuários"
      aria-busy={carregando}
      className="
        grid min-w-0 w-full
        grid-cols-1 gap-3
        min-[360px]:grid-cols-2
        sm:gap-4 xl:grid-cols-4
      "
    >
      {indicadores.map((indicador) => {
        const Icone = indicador.icone;

        return (
          <article
            key={indicador.titulo}
            className="
              min-w-0 rounded-xl
              border border-slate-200
              dark:border-slate-700
              bg-white dark:bg-slate-800
              p-3 sm:p-5 shadow-sm
              transition-colors
            "
          >
            <div
              className="
                flex min-w-0 flex-col
                items-start gap-3
                sm:flex-row sm:items-center
                sm:gap-4
                xl:flex-col xl:items-start
                2xl:flex-row 2xl:items-center
              "
            >
              <div
                className={`
                  flex h-10 w-10 shrink-0
                  items-center justify-center
                  rounded-xl
                  sm:h-12 sm:w-12
                  ${indicador.fundoIcone}
                `}
              >
                <Icone
                  className={`
                    h-5 w-5 sm:h-6 sm:w-6
                    ${indicador.corIcone}
                  `}
                />
              </div>

              <div className="min-w-0 flex-1">
                <p
                  className="
                    text-xs font-medium
                    sm:text-sm wrap-anywhere
                    text-slate-500
                    dark:text-slate-400
                  "
                >
                  {indicador.titulo}
                </p>

                {carregando ? (
                  <>
                    <div
                      className="
                        mt-2 h-7 w-12 max-w-full
                        animate-pulse rounded
                        bg-slate-200
                        dark:bg-slate-700
                        sm:h-8
                      "
                      aria-label="Carregando indicador"
                    />

                    <div
                      className="
                        mt-2 h-3 w-20 max-w-full
                        animate-pulse rounded
                        bg-slate-200
                        dark:bg-slate-700
                      "
                    />
                  </>
                ) : (
                  <>
                    <p
                      className="
                        mt-1 text-xl font-bold
                        sm:text-2xl tabular-nums
                        wrap-anywhere
                        text-slate-900
                        dark:text-slate-100
                      "
                    >
                      {indicador.valor}
                    </p>

                    <p
                      className="
                        mt-1 text-xs
                        text-slate-500
                        dark:text-slate-400
                        wrap-anywhere
                      "
                    >
                      {indicador.detalhe}
                    </p>
                  </>
                )}
              </div>
            </div>
          </article>
        );
      })}
    </section>
  );
}
