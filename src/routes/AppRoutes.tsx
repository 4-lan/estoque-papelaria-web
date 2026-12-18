import {
    Routes,
    Route,
    Navigate
} from 'react-router-dom';

import { useAuth } from '../hooks/useAuth';

import {
    useProtecaoVenda
} from '../hooks/useProtecaoVenda';

import ProtectedRoute from './ProtectedRoute';

import MainLayout from '../layouts/MainLayout';

import LoginPage from '../pages/LoginPage';
import AcessoNegadoPage from '../pages/AcessoNegadoPage';
import DashboardPage from '../pages/DashboardPage';
import ProdutosPage from '../pages/ProdutosPage';
import CategoriasPage from '../pages/CategoriasPage';
import EstoquePage from '../pages/EstoquePage';
import VendasPage from '../pages/VendasPage';
import HistoricoVendasPage from '../pages/HistoricoVendasPage';
import FuncionariosPage from '../pages/FuncionariosPage';

function AppRoutes() {

    const {
        autenticado,
        usuario
    } = useAuth();

    const {
        existePendencia
    } = useProtecaoVenda();

    const rotaInicial = !autenticado
        ? '/login'
        : existePendencia
            ? '/vendas'
            : usuario?.perfil === 'ADMIN'
                ? '/dashboard'
                : '/vendas';

    return (

        <Routes>

            <Route

                path="/"

                element={
                    <Navigate
                        to={rotaInicial}
                        replace
                    />
                }

            />

            <Route

                path="/login"

                element={
                    autenticado
                        ? <Navigate
                            to={rotaInicial}
                            replace
                        />
                        : <LoginPage />
                }

            />

            <Route element={<ProtectedRoute />}>

                <Route

                    path="/acesso-negado"

                    element={<AcessoNegadoPage />}

                />

                <Route element={<MainLayout />}>

                    {/* Rotas compartilhadas */}

                    <Route

                        element={
                            <ProtectedRoute
                                perfisPermitidos={[
                                    'ADMIN',
                                    'FUNCIONARIO'
                                ]}
                            />
                        }

                    >

                        <Route

                            path="/produtos"

                            element={<ProdutosPage />}

                        />

                        <Route

                            path="/vendas"

                            element={<VendasPage />}

                        />

                    </Route>

                    {/* Rotas administrativas */}

                    <Route

                        element={
                            <ProtectedRoute
                                perfisPermitidos={[
                                    'ADMIN'
                                ]}
                            />
                        }

                    >

                        <Route

                            path="/dashboard"

                            element={<DashboardPage />}

                        />

                        <Route

                            path="/categorias"

                            element={<CategoriasPage />}

                        />

                        <Route

                            path="/estoque"

                            element={<EstoquePage />}

                        />

                        <Route

                            path="/vendas/historico"

                            element={<HistoricoVendasPage />}

                        />

                        <Route

                            path="/funcionarios"

                            element={<FuncionariosPage />}

                        />

                    </Route>

                </Route>

            </Route>

            <Route

                path="*"

                element={
                    <Navigate
                        to={rotaInicial}
                        replace
                    />
                }

            />

        </Routes>
    );
}

export default AppRoutes;