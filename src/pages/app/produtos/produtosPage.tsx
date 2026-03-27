import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { produtoApi } from "@/lib/api/produto.api"
import { fornecedorApi } from "@/lib/api/fornecedor.api"
import type { Produto } from "@/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Pencil, Trash2, Search, Layers } from "lucide-react"
import { useAuthContext } from "@/hooks/useAuthContext"
import { useNavigate } from "react-router-dom"

const emptyForm = {
    nome: "",
    descricao: "",
    categoria: "",
    fornecedor_id: "" as string | number,
}

const categorias = [
    "Eletrônicos", "Roupas", "Alimentos", "Bebidas",
    "Ferramentas", "Móveis", "Papelaria", "Outros"
]

export default function ProdutosPage() {
    const queryClient = useQueryClient()
    const { isDiretor } = useAuthContext()
    const navigate = useNavigate()
    const [busca, setBusca] = useState("")
    const [dialogOpen, setDialogOpen] = useState(false)
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
    const [editando, setEditando] = useState<Produto | null>(null)
    const [form, setForm] = useState(emptyForm)

    const { data: produtos = [], isLoading } = useQuery({
        queryKey: ["produtos", busca],
        queryFn: () => produtoApi.listar({ busca: busca || undefined }),
    })

    const { data: fornecedores = [] } = useQuery({
        queryKey: ["fornecedores"],
        queryFn: () => fornecedorApi.listar(),
    })

    const criarMutation = useMutation({
        mutationFn: (data: typeof emptyForm) => produtoApi.criar({
            nome: data.nome,
            descricao: data.descricao || undefined,
            categoria: data.categoria || undefined,
            fornecedor_id: data.fornecedor_id ? Number(data.fornecedor_id) : undefined,
        }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["produtos"] })
            fecharDialog()
        }
    })

    const atualizarMutation = useMutation({
        mutationFn: ({ id, data }: { id: number; data: typeof emptyForm }) =>
            produtoApi.atualizar(id, {
                nome: data.nome,
                descricao: data.descricao || undefined,
                categoria: data.categoria || undefined,
                fornecedor_id: data.fornecedor_id ? Number(data.fornecedor_id) : undefined,
            }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["produtos"] })
            fecharDialog()
        }
    })

    const deletarMutation = useMutation({
        mutationFn: produtoApi.deletar,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["produtos"] })
            setDeleteDialogOpen(false)
            setEditando(null)
        }
    })

    const abrirCriar = () => {
        setEditando(null)
        setForm(emptyForm)
        setDialogOpen(true)
    }

    const abrirEditar = (produto: Produto) => {
        setEditando(produto)
        setForm({
            nome: produto.nome || "",
            descricao: produto.descricao || "",
            categoria: produto.categoria || "",
            fornecedor_id: produto.fornecedor_id || "",
        })
        setDialogOpen(true)
    }

    const fecharDialog = () => {
        setDialogOpen(false)
        setEditando(null)
        setForm(emptyForm)
    }

    const handleSubmit = () => {
        if (!form.nome.trim()) return
        if (editando) {
            atualizarMutation.mutate({ id: editando.id, data: form })
        } else {
            criarMutation.mutate(form)
        }
    }

    return (
        <div className="p-6 space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Produtos</h1>
                    <p className="text-sm text-gray-500">Gerencie os produtos do sistema</p>
                </div>
                <Button onClick={abrirCriar} className="gap-2">
                    <Plus size={16} /> Novo Produto
                </Button>
            </div>

            <div className="relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <Input
                    placeholder="Buscar produto..."
                    value={busca}
                    onChange={e => setBusca(e.target.value)}
                    className="pl-9"
                />
            </div>

            {isLoading ? (
                <p className="text-center text-gray-400 py-8">Carregando...</p>
            ) : produtos.length === 0 ? (
                <p className="text-center text-gray-400 py-8">Nenhum produto cadastrado</p>
            ) : (
                <div className="grid gap-3">
                    {produtos.map(p => (
                        <Card key={p.id}>
                            <CardContent className="flex items-center justify-between p-4">
                                <div className="flex-1">
                                    <div className="flex items-center gap-2">
                                        <p className="font-medium">{p.nome}</p>
                                        {p.categoria && (
                                            <Badge variant="secondary">{p.categoria}</Badge>
                                        )}
                                    </div>
                                    <p className="text-sm text-gray-400 mt-0.5">
                                        {p.descricao || "Sem descrição"}
                                        {p.variacoes?.length > 0 && ` · ${p.variacoes.length} variação(ões)`}
                                    </p>
                                </div>
                                <div className="flex gap-2">
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="gap-1"
                                        onClick={() => navigate(`/variacoes?produto_id=${p.id}`)}
                                    >
                                        <Layers size={14} />
                                        Variações
                                    </Button>
                                    <Button size="sm" variant="ghost" onClick={() => abrirEditar(p)}>
                                        <Pencil size={15} />
                                    </Button>
                                    {isDiretor() && (
                                        <Button
                                            size="sm"
                                            variant="ghost"
                                            className="text-red-500 hover:text-red-600 hover:bg-red-50"
                                            onClick={() => { setEditando(p); setDeleteDialogOpen(true) }}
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
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen} modal={false}>
                <DialogContent className="max-w-lg">
                    <DialogHeader>
                        <DialogTitle>{editando ? "Editar Produto" : "Novo Produto"}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-2">
                        <div className="space-y-1">
                            <Label>Nome *</Label>
                            <Input
                                value={form.nome}
                                onChange={e => setForm(f => ({ ...f, nome: e.target.value }))}
                                placeholder="Nome do produto"
                            />
                        </div>
                        <div className="space-y-1">
                            <Label>Descrição</Label>
                            <Input
                                value={form.descricao}
                                onChange={e => setForm(f => ({ ...f, descricao: e.target.value }))}
                                placeholder="Descrição do produto"
                            />
                        </div>
                        <div className="space-y-1">
                            <Label>Categoria</Label>
                            <Select
                                value={form.categoria}
                                onValueChange={value => setForm(f => ({ ...f, categoria: value }))}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Selecione uma categoria" />
                                </SelectTrigger>
                                <SelectContent position="popper" className="bg-white z-9999">
                                    {categorias.map(cat => (
                                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-1">
                            <Label>Fornecedor</Label>
                            <Select
                                value={String(form.fornecedor_id)}
                                onValueChange={value => setForm(f => ({ ...f, fornecedor_id: value }))}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Selecione um fornecedor" />
                                </SelectTrigger>
                                <SelectContent position="popper" className="bg-white z-9999">
                                    {fornecedores.map(f => (
                                        <SelectItem key={f.id} value={String(f.id)}>{f.nome}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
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
                        Tem certeza que deseja excluir o produto <strong>{editando?.nome}</strong>?
                        Todas as variações também serão excluídas. Esta ação não pode ser desfeita.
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