import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { variacaoApi } from "@/lib/api/variacao.api"
import { produtoApi } from "@/lib/api/produto.api"
import type { Variacao } from "@/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Pencil, Trash2, AlertTriangle } from "lucide-react"
import { useAuthContext } from "@/hooks/useAuthContext"
import { useSearchParams } from "react-router-dom"

const emptyForm = {
    produto_id: "" as string | number,
    sku: "",
    cor: "",
    atributos: "",
    preco: "" as string | number,
    quantidade_estoque: "" as string | number,
    estoque_minimo: "" as string | number,
}

export default function VariacoesPage() {
    const queryClient = useQueryClient()
    const { isDiretor } = useAuthContext()
    const [searchParams] = useSearchParams()
    const produtoIdFiltro = searchParams.get("produto_id")

    const [dialogOpen, setDialogOpen] = useState(false)
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
    const [editando, setEditando] = useState<Variacao | null>(null)
    const [form, setForm] = useState(emptyForm)

    const { data: variacoes = [], isLoading } = useQuery({
        queryKey: ["variacoes", produtoIdFiltro],
        queryFn: () => variacaoApi.listar(produtoIdFiltro ? Number(produtoIdFiltro) : undefined),
    })

    const { data: produtos = [] } = useQuery({
        queryKey: ["produtos"],
        queryFn: () => produtoApi.listar(),
    })

    const criarMutation = useMutation({
        mutationFn: (data: typeof emptyForm) => variacaoApi.criar({
            produto_id: Number(data.produto_id),
            sku: data.sku,
            cor: data.cor || undefined,
            atributos: data.atributos || undefined,
            preco: Number(data.preco),
            quantidade_estoque: data.quantidade_estoque ? Number(data.quantidade_estoque) : 0,
            estoque_minimo: data.estoque_minimo ? Number(data.estoque_minimo) : 5,
        }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["variacoes"] })
            queryClient.invalidateQueries({ queryKey: ["produtos"] })
            fecharDialog()
        }
    })

    const atualizarMutation = useMutation({
        mutationFn: ({ id, data }: { id: number; data: typeof emptyForm }) =>
            variacaoApi.atualizar(id, {
                sku: data.sku,
                cor: data.cor || undefined,
                atributos: data.atributos || undefined,
                preco: Number(data.preco),
                estoque_minimo: Number(data.estoque_minimo),
            }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["variacoes"] })
            queryClient.invalidateQueries({ queryKey: ["produtos"] })
            fecharDialog()
        }
    })

    const deletarMutation = useMutation({
        mutationFn: variacaoApi.deletar,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["variacoes"] })
            queryClient.invalidateQueries({ queryKey: ["produtos"] })
            setDeleteDialogOpen(false)
            setEditando(null)
        }
    })

    const abrirCriar = () => {
        setEditando(null)
        setForm({
            ...emptyForm,
            produto_id: produtoIdFiltro || "",
        })
        setDialogOpen(true)
    }

    const abrirEditar = (variacao: Variacao) => {
        setEditando(variacao)
        setForm({
            produto_id: variacao.produto_id,
            sku: variacao.sku,
            cor: variacao.cor || "",
            atributos: variacao.atributos || "",
            preco: variacao.preco,
            quantidade_estoque: variacao.quantidade_estoque,
            estoque_minimo: variacao.estoque_minimo,
        })
        setDialogOpen(true)
    }

    const fecharDialog = () => {
        setDialogOpen(false)
        setEditando(null)
        setForm(emptyForm)
    }

    const handleSubmit = () => {
        if (!form.sku.trim() || !form.produto_id || !form.preco) return
        if (editando) {
            atualizarMutation.mutate({ id: editando.id, data: form })
        } else {
            criarMutation.mutate(form)
        }
    }

    const nomeProduto = (id: number) => produtos.find(p => p.id === id)?.nome || `Produto #${id}`

    return (
        <div className="p-6 space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Variações</h1>
                    <p className="text-sm text-gray-500">
                        {produtoIdFiltro
                            ? `Variações de: ${nomeProduto(Number(produtoIdFiltro))}`
                            : "Gerencie as variações dos produtos"}
                    </p>
                </div>
                <Button onClick={abrirCriar} className="gap-2">
                    <Plus size={16} /> Nova Variação
                </Button>
            </div>

            {isLoading ? (
                <p className="text-center text-gray-400 py-8">Carregando...</p>
            ) : variacoes.length === 0 ? (
                <p className="text-center text-gray-400 py-8">Nenhuma variação cadastrada</p>
            ) : (
                <div className="grid gap-3">
                    {variacoes.map(v => (
                        <Card key={v.id} className={v.alerta_estoque ? "border-red-200" : ""}>
                            <CardContent className="flex items-center justify-between p-4">
                                <div className="flex-1">
                                    <div className="flex items-center gap-2">
                                        <p className="font-medium">{v.sku}</p>
                                        {v.alerta_estoque && (
                                            <Badge variant="destructive" className="gap-1">
                                                <AlertTriangle size={11} />
                                                Estoque baixo
                                            </Badge>
                                        )}
                                    </div>
                                    <p className="text-sm text-gray-400 mt-0.5">
                                        {nomeProduto(v.produto_id)}
                                        {v.cor && ` · ${v.cor}`}
                                        {v.atributos && ` · ${v.atributos}`}
                                    </p>
                                    <div className="flex gap-3 mt-1">
                                        <span className="text-sm font-medium text-green-600">
                                            R$ {v.preco.toFixed(2)}
                                        </span>
                                        <span className="text-sm text-gray-500">
                                            Estoque: {v.quantidade_estoque} / Mín: {v.estoque_minimo}
                                        </span>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <Button size="sm" variant="ghost" onClick={() => abrirEditar(v)}>
                                        <Pencil size={15} />
                                    </Button>
                                    {isDiretor() && (
                                        <Button
                                            size="sm"
                                            variant="ghost"
                                            className="text-red-500 hover:text-red-600 hover:bg-red-50"
                                            onClick={() => { setEditando(v); setDeleteDialogOpen(true) }}
                                        >
                                            <Trash2 size={15} />
                                        </Button>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}

            {/* Dialog Criar/Editar */}
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent className="max-w-lg">
                    <DialogHeader>
                        <DialogTitle>{editando ? "Editar Variação" : "Nova Variação"}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-2">
                        <div className="space-y-1">
                            <Label>Produto *</Label>
                            <Select
                                value={String(form.produto_id)}
                                onValueChange={value => setForm(f => ({ ...f, produto_id: value }))}
                                disabled={!!editando}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Selecione um produto" />
                                </SelectTrigger>
                                <SelectContent position="popper" className="bg-white z-9999">
                                    {produtos.map(p => (
                                        <SelectItem key={p.id} value={String(p.id)}>{p.nome}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-1">
                            <Label>SKU *</Label>
                            <Input
                                value={form.sku}
                                onChange={e => setForm(f => ({ ...f, sku: e.target.value }))}
                                placeholder="Ex: IPH17-PRO-PT-256"
                                disabled={!!editando}
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                                <Label>Cor</Label>
                                <Input
                                    value={form.cor}
                                    onChange={e => setForm(f => ({ ...f, cor: e.target.value }))}
                                    placeholder="Ex: Preto"
                                />
                            </div>
                            <div className="space-y-1">
                                <Label>Atributos</Label>
                                <Input
                                    value={form.atributos}
                                    onChange={e => setForm(f => ({ ...f, atributos: e.target.value }))}
                                    placeholder="Ex: 256GB"
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-3 gap-3">
                            <div className="space-y-1">
                                <Label>Preço *</Label>
                                <Input
                                    type="number"
                                    value={form.preco}
                                    onChange={e => setForm(f => ({ ...f, preco: e.target.value }))}
                                    placeholder="0.00"
                                    min={0}
                                    step={0.01}
                                />
                            </div>
                            <div className="space-y-1">
                                <Label>Qtd. Estoque</Label>
                                <Input
                                    type="number"
                                    value={form.quantidade_estoque}
                                    onChange={e => setForm(f => ({ ...f, quantidade_estoque: e.target.value }))}
                                    placeholder="0"
                                    min={0}
                                    disabled={!!editando}
                                />
                            </div>
                            <div className="space-y-1">
                                <Label>Estoque Mín.</Label>
                                <Input
                                    type="number"
                                    value={form.estoque_minimo}
                                    onChange={e => setForm(f => ({ ...f, estoque_minimo: e.target.value }))}
                                    placeholder="5"
                                    min={0}
                                />
                            </div>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={fecharDialog}>Cancelar</Button>
                        <Button
                            onClick={handleSubmit}
                            disabled={criarMutation.isPending || atualizarMutation.isPending}
                        >
                            {criarMutation.isPending || atualizarMutation.isPending ? "Salvando..." : "Salvar"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Dialog Deletar */}
            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Confirmar exclusão</DialogTitle>
                    </DialogHeader>
                    <p className="text-sm text-gray-600">
                        Tem certeza que deseja excluir a variação <strong>{editando?.sku}</strong>? Esta ação não pode ser desfeita.
                    </p>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>Cancelar</Button>
                        <Button
                            variant="destructive"
                            onClick={() => editando && deletarMutation.mutate(editando.id)}
                            disabled={deletarMutation.isPending}
                        >
                            {deletarMutation.isPending ? "Excluindo..." : "Excluir"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}