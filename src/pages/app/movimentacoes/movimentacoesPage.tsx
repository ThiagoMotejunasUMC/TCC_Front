import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { movimentacaoApi } from "@/lib/api/movimentacao.api"
import { variacaoApi } from "@/lib/api/variacao.api"
import { produtoApi } from "@/lib/api/produto.api"
import type { Movimentacao } from "@/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Download, ArrowDownCircle, ArrowUpCircle } from "lucide-react"
import { useAuthContext } from "@/hooks/useAuthContext"

const emptyForm = {
    variacao_id: "" as string | number,
    tipo: "" as string,
    motivo: "" as string,
    quantidade: "" as string | number,
    observacao: "" as string,
}

const motivos = {
    entrada: ["Compra", "Devolução", "Ajuste de inventário"],
    saida: ["Venda", "Descarte", "Ajuste de inventário"],
}

export default function MovimentacoesPage() {
    const queryClient = useQueryClient()
    const { isDiretor } = useAuthContext()
    const [dialogOpen, setDialogOpen] = useState(false)
    const [filtroTipo, setFiltroTipo] = useState<string>("")
    const [form, setForm] = useState(emptyForm)

    const { data: movimentacoes = [], isLoading } = useQuery({
        queryKey: ["movimentacoes", filtroTipo],
        queryFn: () => movimentacaoApi.listar({ tipo: filtroTipo || undefined, limit: 100 }),
    })

    const { data: variacoes = [] } = useQuery({
        queryKey: ["variacoes"],
        queryFn: () => variacaoApi.listar(),
    })

    const { data: produtos = [] } = useQuery({
        queryKey: ["produtos"],
        queryFn: () => produtoApi.listar(),
    })

    const registrarMutation = useMutation({
        mutationFn: () => movimentacaoApi.registrar({
            variacao_id: Number(form.variacao_id),
            tipo: form.tipo,
            motivo: form.motivo || undefined,
            quantidade: Number(form.quantidade),
            observacao: form.observacao || undefined,
        }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["movimentacoes"] })
            queryClient.invalidateQueries({ queryKey: ["variacoes"] })
            queryClient.invalidateQueries({ queryKey: ["alertas"] })
            queryClient.invalidateQueries({ queryKey: ["produtos"] })
            fecharDialog()
        }
    })

    const fecharDialog = () => {
        setDialogOpen(false)
        setForm(emptyForm)
    }

    const handleSubmit = () => {
        if (!form.variacao_id || !form.tipo || !form.quantidade) return
        registrarMutation.mutate()
    }

    const nomeVariacao = (mov: Movimentacao) => {
        const variacao = variacoes.find(v => v.id === mov.variacao_id)
        if (!variacao) return `Variação #${mov.variacao_id}`
        const produto = produtos.find(p => p.id === variacao.produto_id)
        return `${produto?.nome || "Produto"} — ${variacao.sku}`
    }

    return (
        <div className="p-6 space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Movimentações</h1>
                    <p className="text-sm text-gray-500">Registre entradas e saídas de estoque</p>
                </div>
                <div className="flex gap-2">
                    {isDiretor() && (
                        <Button variant="outline" className="gap-2" onClick={() => movimentacaoApi.exportarCsv()}>
                            <Download size={16} /> Exportar CSV
                        </Button>
                    )}
                    <Button onClick={() => setDialogOpen(true)} className="gap-2">
                        <Plus size={16} /> Nova Movimentação
                    </Button>
                </div>
            </div>

            {/* Filtro por tipo */}
            <div className="flex gap-2">
                <Button
                    variant={filtroTipo === "" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setFiltroTipo("")}
                >
                    Todas
                </Button>
                <Button
                    variant={filtroTipo === "entrada" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setFiltroTipo("entrada")}
                    className="gap-1"
                >
                    <ArrowDownCircle size={14} /> Entradas
                </Button>
                <Button
                    variant={filtroTipo === "saida" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setFiltroTipo("saida")}
                    className="gap-1"
                >
                    <ArrowUpCircle size={14} /> Saídas
                </Button>
            </div>

            {isLoading ? (
                <p className="text-center text-gray-400 py-8">Carregando...</p>
            ) : movimentacoes.length === 0 ? (
                <p className="text-center text-gray-400 py-8">Nenhuma movimentação registrada</p>
            ) : (
                <div className="grid gap-3">
                    {movimentacoes.map(m => (
                        <Card key={m.id}>
                            <CardContent className="flex items-center justify-between p-4">
                                <div className="flex items-center gap-3">
                                    {m.tipo === "entrada" ? (
                                        <ArrowDownCircle size={20} className="text-green-500 shrink-0" />
                                    ) : (
                                        <ArrowUpCircle size={20} className="text-red-500 shrink-0" />
                                    )}
                                    <div>
                                        <p className="font-medium">{nomeVariacao(m)}</p>
                                        <p className="text-sm text-gray-400">
                                            {m.motivo || "Sem motivo"}
                                            {m.observacao && ` · ${m.observacao}`}
                                        </p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <Badge variant={m.tipo === "entrada" ? "default" : "secondary"}>
                                        {m.tipo === "entrada" ? "+" : "-"}{m.quantidade} un.
                                    </Badge>
                                    <p className="text-xs text-gray-400 mt-1">
                                        {new Date(m.criado_em).toLocaleDateString("pt-BR")} às{" "}
                                        {new Date(m.criado_em).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}

            {/* Dialog Nova Movimentação */}
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent className="max-w-lg">
                    <DialogHeader>
                        <DialogTitle>Nova Movimentação</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-2">
                        <div className="space-y-1">
                            <Label>Tipo *</Label>
                            <Select
                                value={form.tipo}
                                onValueChange={value => setForm(f => ({ ...f, tipo: value, motivo: "" }))}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Selecione o tipo" />
                                </SelectTrigger>
                                <SelectContent position="popper" className="bg-white z-9999">
                                    <SelectItem value="entrada">Entrada</SelectItem>
                                    <SelectItem value="saida">Saída</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-1">
                            <Label>Variação *</Label>
                            <Select
                                value={String(form.variacao_id)}
                                onValueChange={value => setForm(f => ({ ...f, variacao_id: value }))}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Selecione a variação" />
                                </SelectTrigger>
                                <SelectContent position="popper" className="bg-white z-9999">
                                    {variacoes.map(v => {
                                        const produto = produtos.find(p => p.id === v.produto_id)
                                        return (
                                            <SelectItem key={v.id} value={String(v.id)}>
                                                {produto?.nome} — {v.sku} (Estoque: {v.quantidade_estoque})
                                            </SelectItem>
                                        )
                                    })}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-1">
                            <Label>Motivo</Label>
                            <Select
                                value={form.motivo}
                                onValueChange={value => setForm(f => ({ ...f, motivo: value }))}
                                disabled={!form.tipo}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Selecione o motivo" />
                                </SelectTrigger>
                                <SelectContent position="popper" className="bg-white z-9999">
                                    {(motivos[form.tipo as keyof typeof motivos] || []).map(m => (
                                        <SelectItem key={m} value={m}>{m}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-1">
                            <Label>Quantidade *</Label>
                            <Input
                                type="number"
                                value={form.quantidade}
                                onChange={e => setForm(f => ({ ...f, quantidade: e.target.value }))}
                                placeholder="0"
                                min={1}
                            />
                        </div>
                        <div className="space-y-1">
                            <Label>Observação</Label>
                            <Input
                                value={form.observacao}
                                onChange={e => setForm(f => ({ ...f, observacao: e.target.value }))}
                                placeholder="Observação opcional"
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={fecharDialog}>Cancelar</Button>
                        <Button
                            onClick={handleSubmit}
                            disabled={registrarMutation.isPending}
                        >
                            {registrarMutation.isPending ? "Registrando..." : "Registrar"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}