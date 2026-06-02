import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { useAuthContext } from "@/hooks/useAuthContext"
import { produtoApi } from "@/lib/api/produto.api"
import { fornecedorApi } from "@/lib/api/fornecedor.api"
import { movimentacaoApi } from "@/lib/api/movimentacao.api"
import { itemApi } from "@/lib/api/item.api"
import { categoriaApi } from "@/lib/api/categoria.api"
import { Package, Truck, ArrowLeftRight, AlertTriangle, Layers } from "lucide-react"
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid,
    Tooltip, Legend, ResponsiveContainer,
    PieChart, Pie, Cell
} from "recharts"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import SearchDialog from "@/components/search-dialog"

type FiltroTipo = "todos" | "entrada" | "saida"
type FiltroPeriodo = "7dias" | "15dias" | "30dias"

const CORES = ["#0f62fe", "#24a148", "#f1c21b", "#009d9a", "#da1e28", "#8a3ffc"]

export default function DashboardPage() {
    const { usuario } = useAuthContext()
    const [filtroTipo, setFiltroTipo] = useState<FiltroTipo>("todos")
    const [filtroPeriodo, setFiltroPeriodo] = useState<FiltroPeriodo>("7dias")
    const [filtroCategoria, setFiltroCategoria] = useState<number | string>("")
    const [categoriaDialogOpen, setCategoriaDialogOpen] = useState(false)
    const [categoriaNome, setCategoriaNome] = useState("Todas")

    const { data: produtos = [] } = useQuery({ queryKey: ["produtos"], queryFn: () => produtoApi.listar() })
    const { data: fornecedores = [] } = useQuery({ queryKey: ["fornecedores"], queryFn: () => fornecedorApi.listar() })
    const { data: movimentacoes = [] } = useQuery({ queryKey: ["movimentacoes"], queryFn: () => movimentacaoApi.listar({ limit: 1000 }) })
    const { data: alertas = [] } = useQuery({ queryKey: ["alertas"], queryFn: () => itemApi.listarAlertas() })
    const { data: categorias = [] } = useQuery({ queryKey: ["categorias"], queryFn: () => categoriaApi.listar(true) })
    const { data: itens = [] } = useQuery({ queryKey: ["itens"], queryFn: () => itemApi.listar() })

    const diasFiltro = filtroPeriodo === "7dias" ? 7 : filtroPeriodo === "15dias" ? 15 : 30
    const produtosFiltrados = filtroCategoria ? produtos.filter(p => p.categoria_id === Number(filtroCategoria)) : produtos
    const produtoIdsFiltrados = new Set(produtosFiltrados.map(p => p.id))
    const itensFiltrados = filtroCategoria ? itens.filter(i => produtoIdsFiltrados.has(i.produto_id)) : itens
    const itemIdsFiltrados = new Set(itensFiltrados.map(i => i.id))

    const movimentacoesFiltradas = movimentacoes.filter(m => {
        const data = new Date(m.criado_em)
        const limite = new Date()
        limite.setDate(limite.getDate() - diasFiltro)
        const dentroDoPeriodo = data >= limite
        const dentroCategoria = filtroCategoria ? itemIdsFiltrados.has(m.item_id) : true
        if (filtroTipo === "todos") return dentroDoPeriodo && dentroCategoria
        return dentroDoPeriodo && dentroCategoria && m.tipo === filtroTipo
    })

    const dadosGrafico = () => {
        const dias: Record<string, { data: string; entradas: number; saidas: number }> = {}
        for (let i = diasFiltro - 1; i >= 0; i--) {
            const d = new Date()
            d.setDate(d.getDate() - i)
            const chave = d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })
            dias[chave] = { data: chave, entradas: 0, saidas: 0 }
        }
        movimentacoes.filter(m => {
            const data = new Date(m.criado_em)
            const limite = new Date()
            limite.setDate(limite.getDate() - diasFiltro)
            const dentroCategoria = filtroCategoria ? itemIdsFiltrados.has(m.item_id) : true
            return data >= limite && dentroCategoria
        }).forEach(m => {
            const chave = new Date(m.criado_em).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })
            if (dias[chave]) {
                if (m.tipo === "entrada") dias[chave].entradas += 1
                else dias[chave].saidas += 1
            }
        })
        return Object.values(dias)
    }

    const dadosPizza = () => {
        const motivos: Record<string, number> = {}
        movimentacoesFiltradas.forEach(m => {
            const motivo = m.motivo || "Sem motivo"
            motivos[motivo] = (motivos[motivo] || 0) + 1
        })
        return Object.entries(motivos).map(([name, value]) => ({ name, value }))
    }

    const totalEntradas = movimentacoesFiltradas.filter(m => m.tipo === "entrada").length
    const totalSaidas = movimentacoesFiltradas.filter(m => m.tipo === "saida").length

    const filterBtnStyle = (active: boolean) => ({
        padding: "6px 12px",
        fontSize: "12px",
        border: "1px solid var(--ibm-gray-20)",
        background: active ? "var(--ibm-blue)" : "#fff",
        color: active ? "#fff" : "var(--ibm-gray-70)",
        cursor: "pointer",
        fontFamily: "'IBM Plex Sans', sans-serif",
        borderRadius: 0,
    })

    return (
        <div style={{ padding: "0" }}>
            {/* Page Header */}
            <div style={{
                background: "var(--ibm-gray-100)",
                padding: "24px 32px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
            }}>
                <div>
                    <div style={{
                        fontSize: "22px",
                        fontWeight: 300,
                        color: "#fff",
                        marginBottom: "4px",
                    }}>
                        Olá, <strong style={{ fontWeight: 600 }}>{usuario?.nome?.split(" ")[0]}</strong> 
                    </div>
                    <div style={{ fontSize: "13px", color: "var(--ibm-gray-50)" }}>
                        {format(new Date(), "EEEE, dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
                        {" · "}
                        Sistema de Gerenciamento de Estoque
                    </div>
                </div>
                <div style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-end",
                    gap: "4px"
                }}>
                    <span className={`ibm-badge ${
                        usuario?.cargo === "admin" ? "ibm-badge-red" :
                        usuario?.cargo === "diretor" ? "ibm-badge-blue" :
                        "ibm-badge-gray"
                    }`} style={{ fontSize: "12px", padding: "4px 12px" }}>
                        {usuario?.cargo}
                    </span>
                    <span style={{ fontSize: "11px", color: "var(--ibm-gray-50)" }}>
                        {usuario?.email}
                    </span>
                </div>
            </div>

            <div style={{ padding: "16px", display: "flex", flexDirection: "column", gap: "16px" }}>
                {/* Metric Cards */}
                <div style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(4, 1fr)",
                    gap: "1px",
                    background: "var(--ibm-gray-20)",
                    border: "1px solid var(--ibm-gray-20)",
                }}>
                    {/* Produtos — azul */}
                    <div style={{ background: "#fff", padding: "20px", position: "relative", borderTop: "3px solid #0f62fe" }}>
                        <div style={{ fontSize: "11px", color: "var(--ibm-gray-70)", letterSpacing: ".32px", marginBottom: "8px" }}>
                            TOTAL DE PRODUTOS
                        </div>
                        <div style={{ fontSize: "36px", fontWeight: 300, color: "#0f62fe", lineHeight: 1 }}>
                            {produtosFiltrados.length}
                        </div>
                        <div style={{ fontSize: "12px", color: "var(--ibm-gray-50)", marginTop: "6px" }}>
                            {categorias.length} categorias cadastradas
                        </div>
                        <Package size={22} style={{ position: "absolute", top: "20px", right: "20px", color: "#0f62fe", opacity: 0.3 }} />
                    </div>

                    {/* Itens — verde */}
                    <div style={{ background: "#fff", padding: "20px", position: "relative", borderTop: "3px solid #24a148" }}>
                        <div style={{ fontSize: "11px", color: "var(--ibm-gray-70)", letterSpacing: ".32px", marginBottom: "8px" }}>
                            ITENS EM ESTOQUE
                        </div>
                        <div style={{ fontSize: "36px", fontWeight: 300, color: "#24a148", lineHeight: 1 }}>
                            {itensFiltrados.length}
                        </div>
                        <div style={{ fontSize: "12px", color: "var(--ibm-gray-50)", marginTop: "6px" }}>
                            {itensFiltrados.filter(i => i.status === "disponivel").length} disponíveis
                        </div>
                        <Layers size={22} style={{ position: "absolute", top: "20px", right: "20px", color: "#24a148", opacity: 0.3 }} />
                    </div>

                    {/* Movimentações — teal */}
                    <div style={{ background: "#fff", padding: "20px", position: "relative", borderTop: "3px solid #009d9a" }}>
                        <div style={{ fontSize: "11px", color: "var(--ibm-gray-70)", letterSpacing: ".32px", marginBottom: "8px" }}>
                            MOVIMENTAÇÕES
                        </div>
                        <div style={{ fontSize: "36px", fontWeight: 300, color: "#009d9a", lineHeight: 1 }}>
                            {movimentacoesFiltradas.length}
                        </div>
                        <div style={{ fontSize: "12px", color: "var(--ibm-gray-50)", marginTop: "6px" }}>
                            +{totalEntradas} entradas · -{totalSaidas} saídas
                        </div>
                        <ArrowLeftRight size={22} style={{ position: "absolute", top: "20px", right: "20px", color: "#009d9a", opacity: 0.3 }} />
                    </div>

                    {/* Alertas */}
                    <div style={{
                        background: alertas.length > 0 ? "#fff1f1" : "#fff",
                        padding: "20px",
                        position: "relative",
                        borderTop: `3px solid ${alertas.length > 0 ? "#da1e28" : "var(--ibm-gray-20)"}`,
                    }}>
                        <div style={{ fontSize: "11px", color: "var(--ibm-gray-70)", letterSpacing: ".32px", marginBottom: "8px" }}>
                            ALERTAS DE ESTOQUE
                        </div>
                        <div style={{ fontSize: "36px", fontWeight: 300, color: alertas.length > 0 ? "#da1e28" : "var(--ibm-gray-50)", lineHeight: 1 }}>
                            {alertas.length}
                        </div>
                        <div style={{ fontSize: "12px", color: "var(--ibm-gray-50)", marginTop: "6px" }}>
                            {alertas.length > 0 ? "produtos abaixo do mínimo" : "estoque em dia"}
                        </div>
                        <AlertTriangle size={22} style={{
                            position: "absolute", top: "20px", right: "20px",
                            color: alertas.length > 0 ? "#da1e28" : "var(--ibm-gray-30)",
                            opacity: alertas.length > 0 ? 0.5 : 0.3
                        }} />
                    </div>
                </div>

                {/* Gráficos */}
                <div className="ibm-section">
                    <div className="ibm-section-header">
                        <div className="ibm-section-title">Movimentações por período</div>
                        <div style={{ display: "flex", gap: "0", flexWrap: "wrap", alignItems: "center" }}>

                            {/* Filtro Categoria — SearchDialog */}
                            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginRight: "8px" }}>
                                <span style={{ fontSize: "12px", color: "var(--ibm-gray-50)" }}>CATEGORIA</span>
                                <button
                                    onClick={() => setCategoriaDialogOpen(true)}
                                    style={{
                                        height: "32px",
                                        padding: "0 12px",
                                        background: filtroCategoria ? "var(--ibm-blue)" : "#fff",
                                        border: "1px solid var(--ibm-gray-20)",
                                        cursor: "pointer",
                                        fontSize: "12px",
                                        fontFamily: "IBM Plex Sans",
                                        color: filtroCategoria ? "#fff" : "var(--ibm-gray-70)",
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "6px",
                                        borderRadius: 0,
                                    }}
                                >
                                    {categoriaNome}
                                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none"
                                        stroke={filtroCategoria ? "#fff" : "var(--ibm-gray-50)"}
                                        strokeWidth="2">
                                        <circle cx="11" cy="11" r="8" />
                                        <path d="m21 21-4.35-4.35" />
                                    </svg>
                                </button>
                                {filtroCategoria && (
                                    <button
                                        onClick={() => {
                                            setFiltroCategoria("")
                                            setCategoriaNome("Todas")
                                        }}
                                        style={{
                                            height: "32px",
                                            padding: "0 10px",
                                            background: "transparent",
                                            border: "none",
                                            cursor: "pointer",
                                            fontSize: "12px",
                                            fontFamily: "IBM Plex Sans",
                                            color: "var(--ibm-red)",
                                            display: "flex",
                                            alignItems: "center",
                                            gap: "4px",
                                            borderRadius: 0,
                                        }}
                                    >
                                        ✕ Limpar
                                    </button>
                                )}
                            </div>

                            {/* Filtro Tipo */}
                            <div style={{ display: "flex", marginRight: "8px" }}>
                                {(["todos", "entrada", "saida"] as FiltroTipo[]).map(t => (
                                    <button key={t} style={filterBtnStyle(filtroTipo === t)} onClick={() => setFiltroTipo(t)}>
                                        {t === "todos" ? "Todos" : t === "entrada" ? "Entradas" : "Saídas"}
                                    </button>
                                ))}
                            </div>

                            {/* Filtro Período */}
                            <div style={{ display: "flex" }}>
                                {(["7dias", "15dias", "30dias"] as FiltroPeriodo[]).map(p => (
                                    <button key={p} style={filterBtnStyle(filtroPeriodo === p)} onClick={() => setFiltroPeriodo(p)}>
                                        {p === "7dias" ? "7 dias" : p === "15dias" ? "15 dias" : "30 dias"}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "1px", background: "var(--ibm-gray-20)" }}>
                        {/* Bar Chart */}
                        <div style={{ background: "#fff", padding: "16px" }}>
                            <ResponsiveContainer width="100%" height={220}>
                                <BarChart data={dadosGrafico()} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="var(--ibm-gray-10)" vertical={false} />
                                    <XAxis dataKey="data" tick={{ fontSize: 11, fill: "var(--ibm-gray-70)", fontFamily: "IBM Plex Sans" }} axisLine={false} tickLine={false} />
                                    <YAxis tick={{ fontSize: 11, fill: "var(--ibm-gray-70)", fontFamily: "IBM Plex Sans" }} axisLine={false} tickLine={false} />
                                    <Tooltip contentStyle={{ fontFamily: "IBM Plex Sans", fontSize: 12, border: "none", boxShadow: "0 2px 8px rgba(0,0,0,.2)", borderRadius: 0 }} />
                                    <Legend wrapperStyle={{ fontSize: 12, fontFamily: "IBM Plex Sans" }} />
                                    {(filtroTipo === "todos" || filtroTipo === "entrada") && (
                                        <Bar dataKey="entradas" name="Entradas" fill="var(--ibm-green)" radius={[0, 0, 0, 0]} />
                                    )}
                                    {(filtroTipo === "todos" || filtroTipo === "saida") && (
                                        <Bar dataKey="saidas" name="Saídas" fill="var(--ibm-red)" radius={[0, 0, 0, 0]} />
                                    )}
                                </BarChart>
                            </ResponsiveContainer>
                        </div>

                        {/* Pie Chart */}
                        <div style={{ background: "#fff", padding: "16px" }}>
                            <div style={{ fontSize: "12px", fontWeight: 600, color: "var(--ibm-gray-100)", marginBottom: "12px" }}>
                                Distribuição por motivo
                            </div>
                            {dadosPizza().length > 0 ? (
                                <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                                    <PieChart width={160} height={160}>
                                        <Pie data={dadosPizza()} cx={75} cy={75} innerRadius={45} outerRadius={75} dataKey="value" strokeWidth={0}>
                                            {dadosPizza().map((_, i) => (
                                                <Cell key={i} fill={CORES[i % CORES.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip contentStyle={{ fontFamily: "IBM Plex Sans", fontSize: 12, border: "none", boxShadow: "0 2px 8px rgba(0,0,0,.2)", borderRadius: 0 }} />
                                    </PieChart>
                                    <div style={{ width: "100%", marginTop: "8px" }}>
                                        {dadosPizza().map((entry, i) => (
                                            <div key={entry.name} style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
                                                <div style={{ width: "10px", height: "10px", background: CORES[i % CORES.length], flexShrink: 0 }} />
                                                <span style={{ fontSize: "12px", color: "var(--ibm-gray-70)", flex: 1 }}>{entry.name}</span>
                                                <span style={{ fontSize: "12px", fontWeight: 500, color: "var(--ibm-gray-100)" }}>{entry.value}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ) : (
                                <div style={{ textAlign: "center", color: "var(--ibm-gray-50)", fontSize: "13px", paddingTop: "40px" }}>
                                    Sem dados para o período
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Alertas de estoque */}
                {alertas.length > 0 && (
                    <div style={{ background: "#fff", border: "1px solid var(--ibm-gray-20)", borderLeft: "3px solid var(--ibm-red)" }}>
                        <div style={{ padding: "12px 16px", borderBottom: "1px solid var(--ibm-gray-10)", display: "flex", alignItems: "center", gap: "8px" }}>
                            <AlertTriangle size={16} color="var(--ibm-red)" />
                            <span style={{ fontSize: "14px", fontWeight: 600, color: "var(--ibm-red)" }}>
                                Produtos com estoque abaixo do mínimo
                            </span>
                        </div>
                        <table className="ibm-table">
                            <thead>
                                <tr>
                                    <th>PRODUTO</th>
                                    <th>DISPONÍVEL</th>
                                    <th>MÍNIMO</th>
                                    <th>SITUAÇÃO</th>
                                </tr>
                            </thead>
                            <tbody>
                                {alertas.map(a => (
                                    <tr key={a.produto_id}>
                                        <td style={{ fontWeight: 500 }}>{a.produto_nome}</td>
                                        <td>{a.quantidade_disponivel}</td>
                                        <td>{a.estoque_minimo}</td>
                                        <td>
                                            <span className="ibm-badge ibm-badge-red">
                                                <span className="status-dot dot-red" />
                                                Estoque crítico
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Fornecedores + Produtos por categoria */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                    <div className="ibm-section">
                        <div className="ibm-section-header">
                            <div className="ibm-section-title">Fornecedores</div>
                        </div>
                        <div style={{ padding: "16px", display: "flex", alignItems: "center", gap: "16px" }}>
                            <Truck size={32} color="var(--ibm-gray-30)" />
                            <div>
                                <div style={{ fontSize: "32px", fontWeight: 300 }}>{fornecedores.length}</div>
                                <div style={{ fontSize: "12px", color: "var(--ibm-gray-70)" }}>fornecedores cadastrados</div>
                            </div>
                        </div>
                    </div>
                    <div className="ibm-section">
                        <div className="ibm-section-header">
                            <div className="ibm-section-title">Produtos por categoria</div>
                        </div>
                        <div style={{ padding: "8px 0" }}>
                            {categorias.slice(0, 4).map(c => {
                                const count = produtos.filter(p => p.categoria_id === c.id).length
                                const pct = produtos.length > 0 ? Math.round((count / produtos.length) * 100) : 0
                                return (
                                    <div key={c.id} style={{ padding: "6px 16px" }}>
                                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                                            <span style={{ fontSize: "12px", color: "var(--ibm-gray-70)" }}>{c.nome}</span>
                                            <span style={{ fontSize: "12px", fontWeight: 500 }}>{count}</span>
                                        </div>
                                        <div style={{ height: "4px", background: "var(--ibm-gray-10)", position: "relative" }}>
                                            <div style={{ position: "absolute", left: 0, top: 0, height: "100%", width: `${pct}%`, background: "var(--ibm-blue)" }} />
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                </div>
            </div>

            {/* SearchDialog Categoria */}
            <SearchDialog
                open={categoriaDialogOpen}
                onClose={() => setCategoriaDialogOpen(false)}
                onSelect={(id, nome) => {
                    if (id === 0) {
                        setFiltroCategoria("")
                        setCategoriaNome("Todas")
                    } else {
                        setFiltroCategoria(id)
                        setCategoriaNome(nome)
                    }
                }}
                titulo="Filtrar por Categoria"
                items={[
                    {
                        id: 0,
                        nome: "Todas as categorias",
                        descricao: `${produtos.length} produtos no total`,
                    },
                    ...categorias.map(c => ({
                        id: c.id,
                        nome: c.nome,
                        descricao: `${produtos.filter(p => p.categoria_id === c.id).length} produto(s)`,
                        badge: !c.ativo ? "Inativa" : undefined,
                    }))
                ]}
                selectedId={filtroCategoria ? Number(filtroCategoria) : 0}
            />
        </div>
    )
}