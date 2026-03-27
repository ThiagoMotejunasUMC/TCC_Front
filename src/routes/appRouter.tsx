import type { ReactNode } from "react"
import { Routes, Route, Navigate } from "react-router-dom"
import { useAuthContext } from "@/hooks/useAuthContext"
import LoginPage from "@/pages/auth/loginPage"
import SidebarLayout from "@/pages/layouts/sidebarLayout"
import DashboardPage from "@/pages/app/dashboard/dashboardPage"
import FornecedoresPage from "@/pages/app/fornecedores/fornecedoresPage"
import ProdutosPage from "@/pages/app/produtos/produtosPage"
import VariacoesPage from "@/pages/app/variacoes/variacoesPage"
import MovimentacoesPage from "@/pages/app/movimentacoes/movimentacoesPage"
import UsuariosPage from "@/pages/app/usuarios/usuariosPage"
import PerfilPage from "@/pages/app/perfil/perfilPage"

function ProtectedRoute({ children }: { children: ReactNode }) {
    const { loading, usuario } = useAuthContext()
    if (loading) return <div>Carregando...</div>
    if (!usuario) return <Navigate to="/login" replace />
    return <>{children}</>
}

export default function AppRouter() {
    return (
        <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route element={
                <ProtectedRoute>
                    <SidebarLayout />
                </ProtectedRoute>
            }>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/produtos" element={<ProdutosPage />} />
                <Route path="/variacoes" element={<VariacoesPage />} />
                <Route path="/fornecedores" element={<FornecedoresPage />} />
                <Route path="/movimentacoes" element={<MovimentacoesPage />} />
                <Route path="/usuarios" element={<UsuariosPage />} />
                <Route path="/perfil" element={<PerfilPage />} />
            </Route>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
    )
}