import { ShieldAlert } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

function AcessoNegadoPage() {
  const { usuario } = useAuth();

  const rotaInicial = usuario?.perfil === "ADMIN" ? "/dashboard" : "/vendas";

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-white border border-gray-200 rounded-lg shadow-sm p-8 text-center">
        <ShieldAlert size={48} className="text-red-600 mx-auto mb-4" />

        <h1 className="text-2xl font-bold text-slate-800">Acesso negado</h1>

        <p className="text-sm text-gray-500 mt-3">
          Você não possui permissão para acessar esta página.
        </p>

        <Link
          to={rotaInicial}
          className="block w-full bg-slate-800 hover:bg-slate-700 text-white font-medium py-2.5 rounded-md mt-6"
        >
          Voltar ao início
        </Link>
      </div>
    </div>
  );
}

export default AcessoNegadoPage;
