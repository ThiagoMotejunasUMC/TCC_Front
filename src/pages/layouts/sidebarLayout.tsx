import { Outlet, NavLink, useNavigate } from "react-router-dom"
import { useAuthContext } from "@/hooks/useAuthContext"
import {
    LayoutDashboard,
    Package,
    Layers,
    Truck,
    ArrowLeftRight,
    Users,
    LogOut,
    User,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"

export default function SidebarLayout() {
    const { usuario, logout, isAdmin } = useAuthContext()
    const navigate = useNavigate()

    const navItems = [
        { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, visible: true },
        { to: "/produtos", label: "Produtos", icon: Package, visible: true },
        { to: "/variacoes", label: "Variações", icon: Layers, visible: true },
        { to: "/fornecedores", label: "Fornecedores", icon: Truck, visible: true },
        { to: "/movimentacoes", label: "Movimentações", icon: ArrowLeftRight, visible: true },
        { to: "/usuarios", label: "Usuários", icon: Users, visible: isAdmin() },
    ]

    return (
        <div className="flex h-screen bg-gray-100">
            <aside className="w-64 bg-white shadow-md flex flex-col">
                <div className="p-6 border-b">
                    <h1 className="text-xl font-bold text-gray-800">SGE</h1>
                    <p className="text-xs text-gray-500">Gerenciamento de Estoque</p>
                </div>

                <nav className="flex-1 p-4 space-y-1">
                    {navItems.filter(item => item.visible).map(item => (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            className={({ isActive }) =>
                                `flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                                    isActive
                                        ? "bg-gray-900 text-white"
                                        : "text-gray-600 hover:bg-gray-100"
                                }`
                            }
                        >
                            <item.icon size={18} />
                            {item.label}
                        </NavLink>
                    ))}
                </nav>

                <Separator />

                <div className="p-4 space-y-2">
                    <button
                        onClick={() => navigate("/perfil")}
                        className="flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium text-gray-600 hover:bg-gray-100 w-full transition-colors"
                    >
                        <User size={18} />
                        <div className="text-left">
                            <p className="text-sm font-medium">{usuario?.nome}</p>
                            <p className="text-xs text-gray-400 capitalize">{usuario?.cargo}</p>
                        </div>
                    </button>
                    <Button
                        variant="ghost"
                        className="w-full justify-start gap-3 text-red-500 hover:text-red-600 hover:bg-red-50"
                        onClick={logout}
                    >
                        <LogOut size={18} />
                        Sair
                    </Button>
                </div>
            </aside>

            <main className="flex-1 overflow-auto">
                <Outlet />
            </main>
        </div>
    )
}