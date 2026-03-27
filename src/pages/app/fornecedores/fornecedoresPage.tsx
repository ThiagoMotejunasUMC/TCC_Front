import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { fornecedorApi } from "@/lib/api/fornecedor.api"
import { viacepApi } from "@/lib/api/viacep.api"
import type { Fornecedor } from "@/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Plus, Pencil, Trash2, Search } from "lucide-react"
import { useAuthContext } from "@/hooks/useAuthContext"


const emptyForm = {
    nome: "", cnpj: "", email: "", telefone: "",
    cep: "", logradouro: "", numero: "", bairro: "", cidade: "", estado: ""
}

export default function FornecedoresPage() {
    const queryClient = useQueryClient()
    const { isDiretor } = useAuthContext()
    const [busca, setBusca] = useState("")
    const [dialogOpen, setDialogOpen] = useState(false)
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
    const [editando, setEditando] = useState<Fornecedor | null>(null)
    const [form, setForm] = useState(emptyForm)
    const [buscandoCep, setBuscandoCep] = useState(false)

    const { data: fornecedores = [], isLoading } = useQuery({
        queryKey: ["fornecedores", busca],
        queryFn: () => fornecedorApi.listar(busca || undefined),
    })

    const criarMutation = useMutation({
        mutationFn: fornecedorApi.criar,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["fornecedores"] })
            fecharDialog()
        }
    })

    const atualizarMutation = useMutation({
        mutationFn: ({ id, data }: { id: number; data: Partial<Fornecedor> }) =>
            fornecedorApi.atualizar(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["fornecedores"] })
            fecharDialog()
        }
    })

    const deletarMutation = useMutation({
        mutationFn: fornecedorApi.deletar,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["fornecedores"] })
            setDeleteDialogOpen(false)
            setEditando(null)
        }
    })

    const buscarCep = async () => {
        if (form.cep.length < 8) return
        setBuscandoCep(true)
        try {
            const dados = await viacepApi.buscar(form.cep)
            setForm(f => ({
                ...f,
                logradouro: dados.logradouro || "",
                bairro: dados.bairro || "",
                cidade: dados.cidade || "",
                estado: dados.estado || ""
            }))
        } catch {
            alert("CEP não encontrado")
        } finally {
            setBuscandoCep(false)
        }
    }

    const abrirCriar = () => {
        setEditando(null)
        setForm(emptyForm)
        setDialogOpen(true)
    }

    const abrirEditar = (fornecedor: Fornecedor) => {
        setEditando(fornecedor)
        setForm({
            nome: fornecedor.nome || "",
            cnpj: fornecedor.cnpj || "",
            email: fornecedor.email || "",
            telefone: fornecedor.telefone || "",
            cep: fornecedor.cep || "",
            logradouro: fornecedor.logradouro || "",
            numero: fornecedor.numero || "",
            bairro: fornecedor.bairro || "",
            cidade: fornecedor.cidade || "",
            estado: fornecedor.estado || ""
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
                    <h1 className="text-2xl font-bold text-gray-800">Fornecedores</h1>
                    <p className="text-sm text-gray-500">Gerencie os fornecedores do sistema</p>
                </div>
                <Button onClick={abrirCriar} className="gap-2">
                    <Plus size={16} /> Novo Fornecedor
                </Button>
            </div>

            <div className="relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <Input
                    placeholder="Buscar fornecedor..."
                    value={busca}
                    onChange={e => setBusca(e.target.value)}
                    className="pl-9"
                />
            </div>

            {isLoading ? (
                <p className="text-center text-gray-400 py-8">Carregando...</p>
            ) : fornecedores.length === 0 ? (
                <p className="text-center text-gray-400 py-8">Nenhum fornecedor cadastrado</p>
            ) : (
                <div className="grid gap-3">
                    {fornecedores.map(f => (
                        <Card key={f.id}>
                            <CardContent className="flex items-center justify-between p-4">
                                <div>
                                    <p className="font-medium">{f.nome}</p>
                                    <p className="text-sm text-gray-400">
                                        {[f.cidade, f.estado].filter(Boolean).join(" - ")}
                                        {f.cnpj && ` · CNPJ: ${f.cnpj}`}
                                    </p>
                                </div>
                                <div className="flex gap-2">
                                    <Button size="sm" variant="ghost" onClick={() => abrirEditar(f)}>
                                        <Pencil size={15} />
                                    </Button>
                                    {isDiretor() && (
                                        <Button size="sm" variant="ghost" className="text-red-500 hover:text-red-600 hover:bg-red-50"
                                            onClick={() => { setEditando(f); setDeleteDialogOpen(true) }}>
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
                <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>{editando ? "Editar Fornecedor" : "Novo Fornecedor"}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-2">
                        <div className="space-y-1">
                            <Label>Nome *</Label>
                            <Input value={form.nome} onChange={e => setForm(f => ({ ...f, nome: e.target.value }))} placeholder="Nome do fornecedor" />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                                <Label>CNPJ</Label>
                                <Input value={form.cnpj} onChange={e => setForm(f => ({ ...f, cnpj: e.target.value }))} placeholder="00.000.000/0000-00" />
                            </div>
                            <div className="space-y-1">
                                <Label>Telefone</Label>
                                <Input value={form.telefone} onChange={e => setForm(f => ({ ...f, telefone: e.target.value }))} placeholder="(11) 99999-9999" />
                            </div>
                        </div>
                        <div className="space-y-1">
                            <Label>E-mail</Label>
                            <Input value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="contato@fornecedor.com" />
                        </div>

                        <div className="border-t pt-3">
                            <p className="text-sm font-medium text-gray-600 mb-3">Endereço</p>
                            <div className="flex gap-2 mb-3">
                                <div className="flex-1 space-y-1">
                                    <Label>CEP</Label>
                                    <Input
                                        value={form.cep}
                                        onChange={e => setForm(f => ({ ...f, cep: e.target.value }))}
                                        placeholder="00000-000"
                                        maxLength={9}
                                    />
                                </div>
                                <div className="flex items-end">
                                    <Button variant="outline" onClick={buscarCep} disabled={buscandoCep}>
                                        {buscandoCep ? "Buscando..." : "Buscar CEP"}
                                    </Button>
                                </div>
                            </div>
                            <div className="space-y-3">
                                <div className="space-y-1">
                                    <Label>Logradouro</Label>
                                    <Input value={form.logradouro} onChange={e => setForm(f => ({ ...f, logradouro: e.target.value }))} placeholder="Rua, Avenida..." />
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-1">
                                        <Label>Número</Label>
                                        <Input value={form.numero} onChange={e => setForm(f => ({ ...f, numero: e.target.value }))} placeholder="123" />
                                    </div>
                                    <div className="space-y-1">
                                        <Label>Bairro</Label>
                                        <Input value={form.bairro} onChange={e => setForm(f => ({ ...f, bairro: e.target.value }))} placeholder="Bairro" />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-1">
                                        <Label>Cidade</Label>
                                        <Input value={form.cidade} onChange={e => setForm(f => ({ ...f, cidade: e.target.value }))} placeholder="Cidade" />
                                    </div>
                                    <div className="space-y-1">
                                        <Label>Estado</Label>
                                        <Input value={form.estado} onChange={e => setForm(f => ({ ...f, estado: e.target.value }))} placeholder="SP" maxLength={2} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={fecharDialog}>Cancelar</Button>
                        <Button onClick={handleSubmit} disabled={criarMutation.isPending || atualizarMutation.isPending}>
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
                        Tem certeza que deseja excluir o fornecedor <strong>{editando?.nome}</strong>? Esta ação não pode ser desfeita.
                    </p>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>Cancelar</Button>
                        <Button variant="destructive" onClick={() => editando && deletarMutation.mutate(editando.id)}
                            disabled={deletarMutation.isPending}>
                            {deletarMutation.isPending ? "Excluindo..." : "Excluir"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}