import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { usuarioApi } from "@/lib/api/usuario.api"
import type { Usuario } from "@/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Pencil, Trash2, UserCheck, UserX } from "lucide-react"
import { useAuthContext } from "@/hooks/useAuthContext"

const emptyForm = {
    nome: "",
    email: "",
    senha: "",
    cargo: "operador" as string,
}

const cargos = ["operador", "diretor", "admin"]

export default function UsuariosPage() {
    const queryClient = useQueryClient()
    const { usuario: usuarioLogado } = useAuthContext()
    const [dialogOpen, setDialogOpen] = useState(false)
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
    const [editando, setEditando] = useState<Usuario | null>(null)
    const [form, setForm] = useState(emptyForm)

    const { data: usuarios = [], isLoading } = useQuery({
        queryKey: ["usuarios"],
        queryFn: () => usuarioApi.listar(),
    })

    const criarMutation = useMutation({
        mutationFn: (data: typeof emptyForm) => usuarioApi.criar(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["usuarios"] })
            fecharDialog()
        }
    })

    const atualizarMutation = useMutation({
        mutationFn: ({ id, data }: { id: number; data: Partial<Usuario> }) =>
            usuarioApi.atualizar(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["usuarios"] })
            fecharDialog()
        }
    })

    const deletarMutation = useMutation({
        mutationFn: usuarioApi.deletar,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["usuarios"] })
            setDeleteDialogOpen(false)
            setEditando(null)
        }
    })

    const abrirCriar = () => {
        setEditando(null)
        setForm(emptyForm)
        setDialogOpen(true)
    }

    const abrirEditar = (usuario: Usuario) => {
        setEditando(usuario)
        setForm({
            nome: usuario.nome,
            email: usuario.email,
            senha: "",
            cargo: usuario.cargo,
        })
        setDialogOpen(true)
    }

    const fecharDialog = () => {
        setDialogOpen(false)
        setEditando(null)
        setForm(emptyForm)
    }

    const handleSubmit = () => {
        if (!form.nome.trim() || !form.email.trim()) return
        if (editando) {
            atualizarMutation.mutate({
            id: editando.id,
            data: { 
                nome: form.nome, 
                email: form.email, 
                cargo: form.cargo as "operador" | "diretor" | "admin"
            }
        })
        } else {
            if (!form.senha.trim()) return
            criarMutation.mutate(form)
        }
    }

    const toggleAtivo = (usuario: Usuario) => {
        atualizarMutation.mutate({
            id: usuario.id,
            data: { ativo: !usuario.ativo }
        })
    }

    const corCargo = (cargo: string) => {
        if (cargo === "admin") return "destructive"
        if (cargo === "diretor") return "default"
        return "secondary"
    }

    return (
        <div className="p-6 space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Usuários</h1>
                    <p className="text-sm text-gray-500">Gerencie os usuários e cargos do sistema</p>
                </div>
                <Button onClick={abrirCriar} className="gap-2">
                    <Plus size={16} /> Novo Usuário
                </Button>
            </div>

            {isLoading ? (
                <p className="text-center text-gray-400 py-8">Carregando...</p>
            ) : usuarios.length === 0 ? (
                <p className="text-center text-gray-400 py-8">Nenhum usuário cadastrado</p>
            ) : (
                <div className="grid gap-3">
                    {usuarios.map(u => (
                        <Card key={u.id} className={!u.ativo ? "opacity-60" : ""}>
                            <CardContent className="flex items-center justify-between p-4">
                                <div className="flex-1">
                                    <div className="flex items-center gap-2">
                                        <p className="font-medium">{u.nome}</p>
                                        <Badge variant={corCargo(u.cargo)}>
                                            {u.cargo}
                                        </Badge>
                                        {!u.ativo && (
                                            <Badge variant="outline" className="text-gray-400">
                                                Inativo
                                            </Badge>
                                        )}
                                    </div>
                                    <p className="text-sm text-gray-400 mt-0.5">{u.email}</p>
                                    <p className="text-xs text-gray-300 mt-0.5">
                                        Cadastrado em {new Date(u.criado_em).toLocaleDateString("pt-BR")}
                                    </p>
                                </div>
                                <div className="flex gap-2">
                                    {u.id !== usuarioLogado?.id && (
                                        <Button
                                            size="sm"
                                            variant="ghost"
                                            className={u.ativo
                                                ? "text-yellow-500 hover:text-yellow-600 hover:bg-yellow-50"
                                                : "text-green-500 hover:text-green-600 hover:bg-green-50"
                                            }
                                            onClick={() => toggleAtivo(u)}
                                        >
                                            {u.ativo ? <UserX size={15} /> : <UserCheck size={15} />}
                                        </Button>
                                    )}
                                    <Button size="sm" variant="ghost" onClick={() => abrirEditar(u)}>
                                        <Pencil size={15} />
                                    </Button>
                                    {u.id !== usuarioLogado?.id && (
                                        <Button
                                            size="sm"
                                            variant="ghost"
                                            className="text-red-500 hover:text-red-600 hover:bg-red-50"
                                            onClick={() => { setEditando(u); setDeleteDialogOpen(true) }}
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
                        <DialogTitle>{editando ? "Editar Usuário" : "Novo Usuário"}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-2">
                        <div className="space-y-1">
                            <Label>Nome *</Label>
                            <Input
                                value={form.nome}
                                onChange={e => setForm(f => ({ ...f, nome: e.target.value }))}
                                placeholder="Nome completo"
                            />
                        </div>
                        <div className="space-y-1">
                            <Label>E-mail *</Label>
                            <Input
                                type="email"
                                value={form.email}
                                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                                placeholder="email@exemplo.com"
                            />
                        </div>
                        {!editando && (
                            <div className="space-y-1">
                                <Label>Senha *</Label>
                                <Input
                                    type="password"
                                    value={form.senha}
                                    onChange={e => setForm(f => ({ ...f, senha: e.target.value }))}
                                    placeholder="Mínimo 8 caracteres, maiúscula, número e especial"
                                />
                                <p className="text-xs text-gray-400">
                                    A senha deve conter: mínimo 8 caracteres, letra maiúscula, minúscula, número e caractere especial
                                </p>
                            </div>
                        )}
                        <div className="space-y-1">
                            <Label>Cargo *</Label>
                            <Select
                                value={form.cargo}
                                onValueChange={value => setForm(f => ({ ...f, cargo: value }))}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Selecione o cargo" />
                                </SelectTrigger>
                                <SelectContent position="popper" className="bg-white z-9999">
                                    {cargos.map(c => (
                                        <SelectItem key={c} value={c}>
                                            {c.charAt(0).toUpperCase() + c.slice(1)}
                                        </SelectItem>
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
                        Tem certeza que deseja excluir o usuário <strong>{editando?.nome}</strong>? Esta ação não pode ser desfeita.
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