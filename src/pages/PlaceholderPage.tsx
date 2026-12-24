interface PlaceholderPageProps {
  titulo: string
  descricao: string
}

function PlaceholderPage({
  titulo,
  descricao,
}: PlaceholderPageProps) {
  return (
    <div
      className="
        min-w-0 w-full
        space-y-4 sm:space-y-6
      "
    >
      {/* Cabeçalho */}

      <div className="min-w-0">
        <h1
          className="
            text-xl sm:text-2xl
            font-bold wrap-anywhere
            text-slate-800
            dark:text-slate-100
          "
        >
          {titulo}
        </h1>

        <p
          className="
            mt-1 text-sm wrap-anywhere
            text-gray-500
            dark:text-slate-400
          "
        >
          {descricao}
        </p>
      </div>

      {/* Conteúdo provisório */}

      <div
        className="
          min-w-0 w-full
          rounded-xl border
          border-gray-200
          dark:border-slate-700
          bg-white dark:bg-slate-800
          p-4 sm:p-8
          shadow-sm transition-colors
        "
      >
        <p
          className="
            text-center text-sm
            wrap-anywhere
            text-gray-500
            dark:text-slate-400
          "
        >
          Funcionalidade em desenvolvimento.
        </p>
      </div>
    </div>
  )
}

export default PlaceholderPage