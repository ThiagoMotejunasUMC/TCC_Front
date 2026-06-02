import { useState } from "react"
import { Outlet, NavLink, useNavigate, useLocation } from "react-router-dom"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { useAuthContext } from "@/hooks/useAuthContext"
import { notificacaoApi, type Notificacao } from "@/lib/api/notificacao.api"
import {
    LayoutDashboard, Package, Layers, Truck, ArrowLeftRight,
    Users, LogOut, User, Tag, ChevronRight, ChevronLeft,
    Bell, Check, Trash2, Warehouse
} from "lucide-react"

export default function SidebarLayout() {
    const { usuario, logout, isAdmin } = useAuthContext()
    const navigate = useNavigate()
    const location = useLocation()
    const queryClient = useQueryClient()
    const [collapsed, setCollapsed] = useState(false)
    const [notifOpen, setNotifOpen] = useState(false)

    const { data: notificacoes = [] } = useQuery({
        queryKey: ["notificacoes"],
        queryFn: notificacaoApi.listar,
        refetchInterval: 30000,
    })

    const naoLidas = notificacoes.filter((n: Notificacao) => !n.lida).length

    const marcarTodasMutation = useMutation({
        mutationFn: notificacaoApi.marcarTodasLidas,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notificacoes"] })
    })

    const limparMutation = useMutation({
        mutationFn: notificacaoApi.limparLidas,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notificacoes"] })
    })

    const marcarLidaMutation = useMutation({
        mutationFn: (id: number) => notificacaoApi.marcarLida(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notificacoes"] })
    })

    const getBreadcrumb = () => {
        const map: Record<string, string> = {
            "/dashboard": "Dashboard", "/categorias": "Categorias",
            "/produtos": "Produtos", "/itens": "Itens",
            "/fornecedores": "Fornecedores", "/movimentacoes": "Movimentações",
            "/usuarios": "Usuários", "/perfil": "Perfil", "/espacos": "Espaços",
        }
        return map[location.pathname] || "Dashboard"
    }

    const navGroups = [
        {
            label: "PRINCIPAL",
            items: [{ to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, visible: true }]
        },
        {
            label: "ESTOQUE",
            items: [
                { to: "/categorias", label: "Categorias", icon: Tag, visible: true },
                { to: "/produtos", label: "Produtos", icon: Package, visible: true },
                { to: "/itens", label: "Itens", icon: Layers, visible: true },
                { to: "/espacos", label: "Espaços", icon: Warehouse, visible: true },
            ]
        },
        {
            label: "OPERAÇÕES",
            items: [
                { to: "/fornecedores", label: "Fornecedores", icon: Truck, visible: true },
                { to: "/movimentacoes", label: "Movimentações", icon: ArrowLeftRight, visible: true },
            ]
        },
        {
            label: "ADMIN",
            items: [{ to: "/usuarios", label: "Usuários", icon: Users, visible: isAdmin() }]
        },
    ]

    const initials = usuario?.nome?.split(" ").slice(0, 2).map((n: string) => n[0]).join("").toUpperCase() || "U"

    return (
        <div style={{ display: "flex", height: "100vh", fontFamily: "'IBM Plex Sans', sans-serif" }}>
            {/* Sidebar */}
            <aside style={{
                width: collapsed ? "60px" : "200px",
                background: "var(--ibm-gray-100)",
                display: "flex", flexDirection: "column",
                flexShrink: 0, overflowY: "auto",
                overflowX: "hidden",
                transition: "width .2s ease",
                position: "relative",
            }}>
                {/* Logo */}
                <div style={{ padding: "11.5px", borderBottom: "1px solid var(--ibm-gray-80)", display: "flex", alignItems: "center", justifyContent: "space-between", minHeight: "65px" }}>
                    {!collapsed && (
                        <div>
                            <div style={{ color: "#fff", fontSize: "16px", fontWeight: 600 }}>SGE</div>
                            <div style={{ color: "var(--ibm-gray-50)", fontSize: "11px" }}>Ger. de Estoque</div>
                        </div>
                    )}
                    <button
                        onClick={() => setCollapsed(!collapsed)}
                        style={{ background: "transparent", border: "none", cursor: "pointer", color: "var(--ibm-gray-50)", padding: "4px", display: "flex", alignItems: "center", marginLeft: collapsed ? "auto" : "0" }}
                        title={collapsed ? "Expandir menu" : "Recolher menu"}
                    >
                        {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
                    </button>
                </div>

                {/* Nav */}
                <nav style={{ flex: 1 }}>
                    {navGroups.map(group => (
                        <div key={group.label}>
                            {!collapsed && (
                                <div style={{ padding: "12px 16px 4px", color: "var(--ibm-gray-50)", fontSize: "11px", letterSpacing: ".32px", marginTop: "4px" }}>
                                    {group.label}
                                </div>
                            )}
                            {collapsed && <div style={{ height: "8px" }} />}
                            {group.items.filter(i => i.visible).map(item => (
                                <NavLink
                                    key={item.to}
                                    to={item.to}
                                    title={collapsed ? item.label : undefined}
                                    style={({ isActive }) => ({
                                        display: "flex", alignItems: "center",
                                        gap: collapsed ? "0" : "12px",
                                        justifyContent: collapsed ? "center" : "flex-start",
                                        padding: collapsed ? "12px 0" : "10px 16px",
                                        color: isActive ? "#fff" : "var(--ibm-gray-30)",
                                        fontSize: "13px", textDecoration: "none",
                                        background: isActive ? "var(--ibm-gray-80)" : "transparent",
                                        borderLeft: isActive ? "3px solid var(--ibm-blue)" : "3px solid transparent",
                                        transition: "all .1s",
                                    })}
                                >
                                    <item.icon size={16} />
                                    {!collapsed && item.label}
                                </NavLink>
                            ))}
                        </div>
                    ))}
                </nav>

                {/* Footer */}
                <div style={{ borderTop: "1px solid var(--ibm-gray-80)" }}>
                    {!collapsed && (
                        <button
                            onClick={() => navigate("/perfil")}
                            style={{ display: "flex", alignItems: "center", gap: "10px", padding: "12px 16px", width: "100%", background: "transparent", border: "none", cursor: "pointer", textAlign: "left" }}
                            onMouseEnter={e => (e.currentTarget.style.background = "var(--ibm-gray-80)")}
                            onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                        >
                            <div style={{ width: "28px", height: "28px", borderRadius: "50%", background: "var(--ibm-blue)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: "11px", fontWeight: 600, flexShrink: 0 }}>
                                {initials}
                            </div>
                            <div style={{ flex: 1 }}>
                                <div style={{ color: "#fff", fontSize: "12px", fontWeight: 500 }}>{usuario?.nome}</div>
                                <div style={{ color: "var(--ibm-gray-50)", fontSize: "11px" }}>{usuario?.cargo}</div>
                            </div>
                            <User size={14} color="var(--ibm-gray-50)" />
                        </button>
                    )}
                    <button
                        onClick={logout}
                        title={collapsed ? "Sair" : undefined}
                        style={{ display: "flex", alignItems: "center", gap: collapsed ? "0" : "10px", justifyContent: collapsed ? "center" : "flex-start", padding: collapsed ? "12px 0" : "10px 16px", width: "100%", background: "transparent", border: "none", borderTop: "1px solid var(--ibm-gray-80)", cursor: "pointer", color: "var(--ibm-gray-30)", fontSize: "13px", fontFamily: "'IBM Plex Sans', sans-serif" }}
                        onMouseEnter={e => { e.currentTarget.style.background = "var(--ibm-red)"; e.currentTarget.style.color = "#fff" }}
                        onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "var(--ibm-gray-30)" }}
                    >
                        <LogOut size={16} />
                        {!collapsed && "Sair do sistema"}
                    </button>
                </div>
            </aside>

            {/* Main */}
            <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
                {/* Topbar */}
                <div style={{
                    background: "var(--ibm-gray-100)",
                    borderBottom: "1px solid var(--ibm-gray-80)",
                    padding: "0 24px",
                    height: "65px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    flexShrink: 0,
                }}>
                    <div style={{
                        display: "flex", alignItems: "center", gap: "6px",
                        fontSize: "13px", color: "var(--ibm-gray-50)"
                    }}>
                        <span style={{ color: "var(--ibm-gray-70)" }}>SGE</span>
                        <ChevronRight size={14} color="var(--ibm-gray-70)" />
                        <span style={{ color: "var(--ibm-gray-30)" }}>{getBreadcrumb()}</span>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        {/* Sininho */}
                        <div style={{ position: "relative" }}>
                            <button
                                onClick={() => setNotifOpen(!notifOpen)}
                                style={{
                                    display: "flex", alignItems: "center", justifyContent: "center",
                                    width: "36px", height: "36px",
                                    background: "transparent",
                                    border: "1px solid var(--ibm-gray-80)",
                                    cursor: "pointer", position: "relative",
                                }}
                            >
                                <Bell size={16} color={naoLidas > 0 ? "var(--ibm-yellow)" : "var(--ibm-gray-50)"} />
                                {naoLidas > 0 && (
                                    <span style={{
                                        position: "absolute", top: "4px", right: "4px",
                                        width: "14px", height: "14px",
                                        background: "var(--ibm-red)", borderRadius: "50%",
                                        display: "flex", alignItems: "center", justifyContent: "center",
                                        fontSize: "9px", color: "#fff", fontWeight: 600,
                                    }}>
                                        {naoLidas > 9 ? "9+" : naoLidas}
                                    </span>
                                )}
                            </button>

                            {/* Dropdown notificações */}
                            {notifOpen && (
                                <>
                                    <div
                                        style={{ position: "fixed", inset: 0, zIndex: 999 }}
                                        onClick={() => setNotifOpen(false)}
                                    />
                                    <div style={{
                                        position: "absolute",
                                        top: "44px",
                                        right: "0",
                                        width: "360px",
                                        background: "#fff",
                                        border: "1px solid var(--ibm-gray-20)",
                                        boxShadow: "0 4px 16px rgba(0,0,0,.3)",
                                        zIndex: 1000,
                                    }}>
                                        <div style={{
                                            padding: "12px 16px",
                                            borderBottom: "1px solid var(--ibm-gray-20)",
                                            display: "flex", alignItems: "center", justifyContent: "space-between"
                                        }}>
                                            <span style={{ fontSize: "14px", fontWeight: 600, color: "var(--ibm-gray-100)" }}>
                                                Notificações
                                                {naoLidas > 0 && (
                                                    <span style={{
                                                        background: "var(--ibm-red)", color: "#fff",
                                                        borderRadius: "99px", padding: "1px 6px",
                                                        fontSize: "11px", marginLeft: "6px",
                                                    }}>
                                                        {naoLidas}
                                                    </span>
                                                )}
                                            </span>
                                            <div style={{ display: "flex", gap: "4px" }}>
                                                <button
                                                    className="ibm-btn-ghost"
                                                    style={{ padding: "3px 8px", height: "26px", fontSize: "11px", display: "flex", alignItems: "center", gap: "4px" }}
                                                    onClick={() => marcarTodasMutation.mutate()}
                                                >
                                                    <Check size={11} />Marcar todas
                                                </button>
                                                <button
                                                    className="ibm-btn-ghost"
                                                    style={{ padding: "3px 8px", height: "26px", fontSize: "11px", display: "flex", alignItems: "center", gap: "4px", color: "var(--ibm-red)" }}
                                                    onClick={() => limparMutation.mutate()}
                                                >
                                                    <Trash2 size={11} />Limpar lidas
                                                </button>
                                            </div>
                                        </div>

                                        <div style={{ maxHeight: "320px", overflowY: "auto" }}>
                                            {notificacoes.length === 0 ? (
                                                <div style={{ padding: "24px", textAlign: "center", color: "var(--ibm-gray-50)", fontSize: "13px" }}>
                                                    Nenhuma notificação
                                                </div>
                                            ) : (
                                                notificacoes.map((n: Notificacao) => (
                                                    <div
                                                        key={n.id}
                                                        onClick={() => !n.lida && marcarLidaMutation.mutate(n.id)}
                                                        style={{
                                                            padding: "12px 16px",
                                                            borderBottom: "1px solid var(--ibm-gray-10)",
                                                            background: n.lida ? "#fff" : "#f0f4ff",
                                                            cursor: n.lida ? "default" : "pointer",
                                                        }}
                                                    >
                                                        <div style={{ display: "flex", alignItems: "flex-start", gap: "8px" }}>
                                                            <div style={{
                                                                width: "6px", height: "6px", borderRadius: "50%",
                                                                background: n.lida ? "transparent" : "var(--ibm-blue)",
                                                                flexShrink: 0, marginTop: "5px",
                                                            }} />
                                                            <div style={{ flex: 1 }}>
                                                                <div style={{ fontSize: "13px", fontWeight: n.lida ? 400 : 600, color: "var(--ibm-gray-100)" }}>
                                                                    {n.titulo}
                                                                </div>
                                                                <div style={{ fontSize: "12px", color: "var(--ibm-gray-70)", marginTop: "2px", lineHeight: 1.5 }}>
                                                                    {n.mensagem}
                                                                </div>
                                                                <div style={{ fontSize: "11px", color: "var(--ibm-gray-50)", marginTop: "4px" }}>
                                                                    {new Date(n.criado_em).toLocaleDateString("pt-BR")} às {new Date(n.criado_em).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))
                                            )}
                                        </div>

                                        <div style={{
                                            padding: "8px 16px",
                                            borderTop: "1px solid var(--ibm-gray-20)",
                                            background: "var(--ibm-gray-10)",
                                        }}>
                                            <div style={{ fontSize: "11px", color: "var(--ibm-gray-50)", textAlign: "center" }}>
                                                Clique em uma notificação para marcá-la como lida
                                            </div>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>

                        {/* Perfil */}
                        <button
                            onClick={() => navigate("/perfil")}
                            style={{
                                display: "flex", alignItems: "center", gap: "6px",
                                padding: "6px 12px", background: "transparent",
                                border: "1px solid var(--ibm-gray-80)", cursor: "pointer",
                                fontSize: "13px", color: "var(--ibm-gray-30)",
                                fontFamily: "'IBM Plex Sans', sans-serif",
                            }}
                        >
                            <User size={14} color="var(--ibm-gray-50)" />{usuario?.nome}
                        </button>
                    </div>
                </div>

                {/* Content */}
                <main style={{ flex: 1, overflowY: "auto", background: "var(--ibm-gray-10)" }}>
                    <Outlet />
                </main>
            </div>
        </div>
    )
}