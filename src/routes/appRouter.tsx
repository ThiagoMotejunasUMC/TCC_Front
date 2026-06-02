import type { ReactNode } from "react"
import { Routes, Route, Navigate } from "react-router-dom"
import { useAuthContext } from "@/hooks/useAuthContext"
import LoginPage from "@/pages/auth/loginPage"
import EsqueciSenhaPage from "@/pages/auth/esqueciSenhaPage"
import RedefinirSenhaPage from "@/pages/auth/redefinirSenhaPage"
import PrimeiroAcessoPage from "@/pages/auth/primeiroAcessoPage"
import SidebarLayout from "@/pages/layouts/sidebarLayout"
import DashboardPage from "@/pages/app/dashboard/dashboardPage"
import CategoriasPage from "@/pages/app/categorias/categoriasPage"
import ProdutosPage from "@/pages/app/produtos/produtosPage"
import ItensPage from "@/pages/app/itens/itensPage"
import FornecedoresPage from "@/pages/app/fornecedores/fornecedoresPage"
import MovimentacoesPage from "@/pages/app/movimentacoes/movimentacoesPage"
import UsuariosPage from "@/pages/app/usuarios/usuariosPage"
import PerfilPage from "@/pages/app/perfil/perfilPage"
import EspacosPage from "@/pages/app/espacos/espacosPage"

function ProtectedRoute({ children }: { children: ReactNode }) {
    const { loading, usuario } = useAuthContext()
    if (loading) return (
        <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--ibm-gray-10)", fontFamily: "IBM Plex Sans", color: "var(--ibm-gray-70)", fontSize: "14px" }}>
            Carregando...
        </div>
    )
    if (!usuario) return <Navigate to="/login" replace />
    if (usuario.primeiro_acesso) return <Navigate to="/primeiro-acesso" replace />
    return <>{children}</>
}

export default function AppRouter() {
    return (
        <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/esqueci-senha" element={<EsqueciSenhaPage />} />
            <Route path="/redefinir-senha" element={<RedefinirSenhaPage />} />
            <Route path="/primeiro-acesso" element={<PrimeiroAcessoPage />} />

            <Route element={
                <ProtectedRoute>
                    <SidebarLayout />
                </ProtectedRoute>
            }>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/categorias" element={<CategoriasPage />} />
                <Route path="/produtos" element={<ProdutosPage />} />
                <Route path="/itens" element={<ItensPage />} />
                <Route path="/espacos" element={<EspacosPage />} />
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