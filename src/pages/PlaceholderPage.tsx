
interface PlaceholderPageProps {
  titulo: string
  descricao: string
}

function PlaceholderPage({
  titulo,
  descricao,
}: PlaceholderPageProps) {
  return (
    <div>

      <h1 className="text-2xl font-bold text-slate-800">
        {titulo}
      </h1>

      <p className="text-sm text-gray-500 mt-1">
        {descricao}
      </p>

      <div className="bg-white border border-gray-200 rounded-lg p-8 mt-6">

        <p className="text-gray-500 text-center">
          Funcionalidade em desenvolvimento.
        </p>

      </div>

    </div>
  )
}

export default PlaceholderPage
