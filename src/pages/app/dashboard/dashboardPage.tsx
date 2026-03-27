import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { produtoApi } from "@/lib/api/produto.api"
import { fornecedorApi } from "@/lib/api/fornecedor.api"
import { movimentacaoApi } from "@/lib/api/movimentacao.api"
import { variacaoApi } from "@/lib/api/variacao.api"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Package, Truck, ArrowLeftRight, AlertTriangle } from "lucide-react"
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid,
    Tooltip, Legend, ResponsiveContainer,
    PieChart, Pie, Cell
} from "recharts"

type FiltroTipo = "todos" | "entrada" | "saida"
type FiltroPeriodo = "7dias" | "15dias" | "30dias"

const CORES = ["#22c55e", "#ef4444", "#3b82f6", "#f59e0b", "#8b5cf6", "#ec4899"]

export default function DashboardPage() {
    const [filtroTipo, setFiltroTipo] = useState<FiltroTipo>("todos")
    const [filtroPeriodo, setFiltroPeriodo] = useState<FiltroPeriodo>("7dias")

    const { data: produtos = [] } = useQuery({
        queryKey: ["produtos"],
        queryFn: () => produtoApi.listar(),
    })

    const { data: fornecedores = [] } = useQuery({
        queryKey: ["fornecedores"],
        queryFn: () => fornecedorApi.listar(),
    })

    const { data: movimentacoes = [] } = useQuery({
        queryKey: ["movimentacoes"],
        queryFn: () => movimentacaoApi.listar({ limit: 1000 }),
    })

    const { data: alertas = [] } = useQuery({
        queryKey: ["alertas"],
        queryFn: () => variacaoApi.listarAlertas(),
    })

    const diasFiltro = filtroPeriodo === "7dias" ? 7 : filtroPeriodo === "15dias" ? 15 : 30

    const movimentacoesFiltradas = movimentacoes.filter(m => {
        const data = new Date(m.criado_em)
        const limite = new Date()
        limite.setDate(limite.getDate() - diasFiltro)
        const dentroDoPeriodo = data >= limite
        if (filtroTipo === "todos") return dentroDoPeriodo
        return dentroDoPeriodo && m.tipo === filtroTipo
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
            return data >= limite
        }).forEach(m => {
            const chave = new Date(m.criado_em).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })
            if (dias[chave]) {
                if (m.tipo === "entrada") dias[chave].entradas += m.quantidade
                else dias[chave].saidas += m.quantidade
            }
        })

        return Object.values(dias)
    }

    const dadosPizza = () => {
        const motivos: Record<string, number> = {}
        movimentacoesFiltradas.forEach(m => {
            const motivo = m.motivo || "Sem motivo"
            motivos[motivo] = (motivos[motivo] || 0) + m.quantidade
        })
        return Object.entries(motivos).map(([name, value]) => ({ name, value }))
    }

    const totalEntradas = movimentacoesFiltradas
        .filter(m => m.tipo === "entrada")
        .reduce((acc, m) => acc + m.quantidade, 0)

    const totalSaidas = movimentacoesFiltradas
        .filter(m => m.tipo === "saida")
        .reduce((acc, m) => acc + m.quantidade, 0)

    return (
        <div className="p-6 space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
                <p className="text-sm text-gray-500">Visão geral do sistema</p>
            </div>

            {/* Cards de resumo */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-gray-500">Total de Produtos</CardTitle>
                        <Package size={18} className="text-gray-400" />
                    </CardHeader>
                    <CardContent>
                        <p className="text-3xl font-bold">{produtos.length}</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-gray-500">Fornecedores</CardTitle>
                        <Truck size={18} className="text-gray-400" />
                    </CardHeader>
                    <CardContent>
                        <p className="text-3xl font-bold">{fornecedores.length}</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-gray-500">Movimentações</CardTitle>
                        <ArrowLeftRight size={18} className="text-gray-400" />
                    </CardHeader>
                    <CardContent>
                        <p className="text-3xl font-bold">{movimentacoesFiltradas.length}</p>
                        <p className="text-xs text-gray-400 mt-1">
                            +{totalEntradas} entradas · -{totalSaidas} saídas
                        </p>
                    </CardContent>
                </Card>

                <Card className={alertas.length > 0 ? "border-red-200 bg-red-50" : ""}>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-gray-500">Alertas de Estoque</CardTitle>
                        <AlertTriangle size={18} className={alertas.length > 0 ? "text-red-400" : "text-gray-400"} />
                    </CardHeader>
                    <CardContent>
                        <p className={`text-3xl font-bold ${alertas.length > 0 ? "text-red-600" : ""}`}>
                            {alertas.length}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">variações abaixo do mínimo</p>
                    </CardContent>
                </Card>
            </div>

            {/* Gráfico de barras */}
            <Card>
                <CardHeader>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <CardTitle className="text-base">Movimentações por Período</CardTitle>
                        <div className="flex flex-wrap gap-2">
                            <div className="flex gap-1">
                                {(["todos", "entrada", "saida"] as FiltroTipo[]).map(tipo => (
                                    <Button
                                        key={tipo}
                                        size="sm"
                                        variant={filtroTipo === tipo ? "default" : "outline"}
                                        onClick={() => setFiltroTipo(tipo)}
                                        className="text-xs h-7"
                                    >
                                        {tipo === "todos" ? "Todos" : tipo === "entrada" ? "Entradas" : "Saídas"}
                                    </Button>
                                ))}
                            </div>
                            <div className="flex gap-1">
                                {(["7dias", "15dias", "30dias"] as FiltroPeriodo[]).map(periodo => (
                                    <Button
                                        key={periodo}
                                        size="sm"
                                        variant={filtroPeriodo === periodo ? "default" : "outline"}
                                        onClick={() => setFiltroPeriodo(periodo)}
                                        className="text-xs h-7"
                                    >
                                        {periodo === "7dias" ? "7 dias" : periodo === "15dias" ? "15 dias" : "30 dias"}
                                    </Button>
                                ))}
                            </div>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={dadosGrafico()} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                            <XAxis dataKey="data" tick={{ fontSize: 12 }} />
                            <YAxis tick={{ fontSize: 12 }} />
                            <Tooltip />
                            <Legend />
                            {(filtroTipo === "todos" || filtroTipo === "entrada") && (
                                <Bar dataKey="entradas" name="Entradas" fill="#22c55e" radius={[4, 4, 0, 0]} />
                            )}
                            {(filtroTipo === "todos" || filtroTipo === "saida") && (
                                <Bar dataKey="saidas" name="Saídas" fill="#ef4444" radius={[4, 4, 0, 0]} />
                            )}
                        </BarChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>

            {/* Gráfico de pizza por motivo */}
            {dadosPizza().length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Distribuição por Motivo</CardTitle>
                        <p className="text-xs text-gray-400">Baseado nos filtros selecionados acima</p>
                    </CardHeader>
                    <CardContent className="flex flex-col sm:flex-row items-center gap-6">
                        <ResponsiveContainer width="100%" height={250}>
                            <PieChart>
                                <Pie
                                    data={dadosPizza()}
                                    cx="50%"
                                    cy="50%"
                                    outerRadius={90}
                                    dataKey="value"
                                    label={({ name, percent }) =>
                                    `${name} (${((percent ?? 0) * 100).toFixed(0)}%)`
}
                                    labelLine={true}
                                >
                                    {dadosPizza().map((_, index) => (
                                        <Cell key={`cell-${index}`} fill={CORES[index % CORES.length]} />
                                    ))}
                                </Pie>
                                <Tooltip formatter={(value) => [`${value} un.`, "Quantidade"]} />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="flex flex-col gap-2 min-w-160px">
                            {dadosPizza().map((entry, index) => (
                                <div key={entry.name} className="flex items-center gap-2">
                                    <div
                                        className="w-3 h-3 rounded-full shrink-0"
                                        style={{ backgroundColor: CORES[index % CORES.length] }}
                                    />
                                    <span className="text-sm text-gray-600">{entry.name}</span>
                                    <span className="text-sm font-medium ml-auto">{entry.value} un.</span>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Alertas de estoque mínimo */}
            {alertas.length > 0 && (
                <Card className="border-red-200">
                    <CardHeader>
                        <CardTitle className="text-base flex items-center gap-2 text-red-600">
                            <AlertTriangle size={18} />
                            Variações com Estoque Baixo
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-2">
                            {alertas.map(alerta => (
                                <div key={alerta.id} className="flex items-center justify-between p-3 bg-red-50 rounded-md">
                                    <div>
                                        <p className="text-sm font-medium">SKU: {alerta.sku}</p>
                                        <p className="text-xs text-gray-500">
                                            {alerta.cor && `Cor: ${alerta.cor}`}
                                            {alerta.atributos && ` · ${alerta.atributos}`}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <Badge variant="destructive">
                                            {alerta.quantidade_estoque} un.
                                        </Badge>
                                        <p className="text-xs text-gray-400 mt-1">mín: {alerta.estoque_minimo}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    )
}