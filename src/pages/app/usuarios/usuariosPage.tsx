import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { usuarioApi } from "@/lib/api/usuario.api"
import type { Usuario } from "@/types"
import { toast } from "sonner"
import { Plus, Pencil, Trash2, UserCheck, UserX } from "lucide-react"
import { useAuthContext } from "@/hooks/useAuthContext"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const emptyForm = { nome: "", email: "", senha: "", cargo: "operador" }
const cargos = ["operador", "diretor", "admin"]

const cargoConfig: Record<string, string> = {
    admin: "ibm-badge-red",
    diretor: "ibm-badge-blue",
    operador: "ibm-badge-gray",
}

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
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["usuarios"] }); toast.success("Usuário cadastrado!"); fecharDialog() },
        onError: (e: any) => toast.error(e?.response?.data?.detail || "Erro ao cadastrar usuário")
    })

    const atualizarMutation = useMutation({
        mutationFn: ({ id, data }: { id: number; data: Partial<Usuario> }) => usuarioApi.atualizar(id, data),
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["usuarios"] }); toast.success("Usuário atualizado!"); fecharDialog() },
        onError: () => toast.error("Erro ao atualizar usuário")
    })

    const deletarMutation = useMutation({
        mutationFn: usuarioApi.deletar,
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["usuarios"] }); toast.success("Usuário removido!"); setDeleteDialogOpen(false); setEditando(null) },
        onError: () => toast.error("Erro ao remover usuário")
    })

    const fecharDialog = () => { setDialogOpen(false); setEditando(null); setForm(emptyForm) }

    const handleSubmit = () => {
        if (!form.nome.trim() || !form.email.trim()) { toast.warning("Nome e e-mail obrigatórios"); return }
        if (editando) {
            atualizarMutation.mutate({ id: editando.id, data: { nome: form.nome, email: form.email, cargo: form.cargo as "operador" | "diretor" | "admin" } })
        } else {
            if (!form.senha.trim()) { toast.warning("Senha obrigatória"); return }
            criarMutation.mutate(form)
        }
    }

    const toggleAtivo = (u: Usuario) => {
        atualizarMutation.mutate({ id: u.id, data: { ativo: !u.ativo } })
    }

    const initials = (nome: string) => nome.split(" ").slice(0, 2).map(n => n[0]).join("").toUpperCase()

    return (
        <div>
            <div className="ibm-page-header">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div>
                        <div className="ibm-page-title">Usuários</div>
                        <div className="ibm-page-desc">Gerencie os usuários e cargos do sistema</div>
                    </div>
                    <button className="ibm-btn-primary" onClick={() => { setEditando(null); setForm(emptyForm); setDialogOpen(true) }} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                        <Plus size={16} />Novo Usuário
                    </button>
                </div>
            </div>

            <div style={{ padding: "16px" }}>
                <div className="ibm-section">
                    {isLoading ? (
                        <div style={{ padding: "40px", textAlign: "center", color: "var(--ibm-gray-50)" }}>Carregando...</div>
                    ) : (
                        <table className="ibm-table">
                            <thead>
                                <tr>
                                    <th>USUÁRIO</th>
                                    <th>E-MAIL</th>
                                    <th>CARGO</th>
                                    <th>STATUS</th>
                                    <th>CADASTRO</th>
                                    <th></th>
                                </tr>
                            </thead>
                            <tbody>
                                {usuarios.map(u => (
                                    <tr key={u.id} style={{ opacity: u.ativo ? 1 : 0.5 }}>
                                        <td>
                                            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                                                <div style={{
                                                    width: "32px", height: "32px", borderRadius: "50%",
                                                    background: u.cargo === "admin" ? "var(--ibm-red)" : u.cargo === "diretor" ? "var(--ibm-blue)" : "var(--ibm-gray-70)",
                                                    display: "flex", alignItems: "center", justifyContent: "center",
                                                    color: "#fff", fontSize: "12px", fontWeight: 600, flexShrink: 0
                                                }}>
                                                    {initials(u.nome)}
                                                </div>
                                                <span style={{ fontWeight: 500 }}>{u.nome}</span>
                                                {u.id === usuarioLogado?.id && (
                                                    <span className="ibm-badge ibm-badge-teal" style={{ fontSize: "11px" }}>Você</span>
                                                )}
                                            </div>
                                        </td>
                                        <td style={{ color: "var(--ibm-gray-70)" }}>{u.email}</td>
                                        <td>
                                            <span className={`ibm-badge ${cargoConfig[u.cargo] || "ibm-badge-gray"}`}>
                                                {u.cargo}
                                            </span>
                                        </td>
                                        <td>
                                            {u.ativo
                                                ? <span className="ibm-badge ibm-badge-green"><span className="status-dot dot-green" />Ativo</span>
                                                : <span className="ibm-badge ibm-badge-gray"><span className="status-dot dot-gray" />Inativo</span>}
                                        </td>
                                        <td style={{ color: "var(--ibm-gray-50)", fontSize: "12px" }}>
                                            {new Date(u.criado_em).toLocaleDateString("pt-BR")}
                                        </td>
                                        <td>
                                            <div style={{ display: "flex", gap: "4px" }}>
                                                {u.id !== usuarioLogado?.id && (
                                                    <button
                                                        className="ibm-btn-ghost"
                                                        style={{ padding: "4px 8px", height: "32px", color: u.ativo ? "var(--ibm-yellow)" : "var(--ibm-green)" }}
                                                        onClick={() => toggleAtivo(u)}
                                                        title={u.ativo ? "Desativar" : "Ativar"}
                                                    >
                                                        {u.ativo ? <UserX size={14} /> : <UserCheck size={14} />}
                                                    </button>
                                                )}
                                                <button className="ibm-btn-ghost" style={{ padding: "4px 8px", height: "32px" }}
                                                    onClick={() => { setEditando(u); setForm({ nome: u.nome, email: u.email, senha: "", cargo: u.cargo }); setDialogOpen(true) }}>
                                                    <Pencil size={14} />
                                                </button>
                                                {u.id !== usuarioLogado?.id && (
                                                    <button className="ibm-btn-ghost" style={{ padding: "4px 8px", height: "32px", color: "var(--ibm-red)" }}
                                                        onClick={() => { setEditando(u); setDeleteDialogOpen(true) }}>
                                                        <Trash2 size={14} />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent style={{ borderRadius: 0, maxWidth: "480px" }}>
                    <DialogHeader>
                        <DialogTitle style={{ fontFamily: "IBM Plex Sans", fontWeight: 400, fontSize: "18px" }}>
                            {editando ? "Editar Usuário" : "Novo Usuário"}
                        </DialogTitle>
                    </DialogHeader>
                    <div style={{ display: "flex", flexDirection: "column", gap: "16px", padding: "8px 0" }}>
                        <div className="ibm-field">
                            <label className="ibm-label ibm-label-required">Nome</label>
                            <input className="ibm-input" value={form.nome} onChange={e => setForm(f => ({ ...f, nome: e.target.value }))} placeholder="Nome completo" style={{ width: "100%" }} />
                        </div>
                        <div className="ibm-field">
                            <label className="ibm-label ibm-label-required">E-mail</label>
                            <input type="email" className="ibm-input" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="email@exemplo.com" style={{ width: "100%" }} />
                        </div>
                        {!editando && (
                            <div className="ibm-field">
                                <label className="ibm-label ibm-label-required">Senha</label>
                                <input type="password" className="ibm-input" value={form.senha} onChange={e => setForm(f => ({ ...f, senha: e.target.value }))} placeholder="Mín. 8 caracteres, maiúscula, número e especial" style={{ width: "100%" }} />
                                <span style={{ fontSize: "11px", color: "var(--ibm-gray-50)", marginTop: "4px" }}>
                                    Requisitos ISO 27001: mínimo 8 caracteres, maiúscula, minúscula, número e caractere especial
                                </span>
                            </div>
                        )}
                        <div className="ibm-field">
                            <label className="ibm-label ibm-label-required">Cargo</label>
                            <Select value={form.cargo} onValueChange={v => setForm(f => ({ ...f, cargo: v }))}>
                                <SelectTrigger style={{ borderRadius: 0, border: "none", borderBottom: "1px solid var(--ibm-gray-50)", background: "var(--ibm-gray-10)", height: "40px" }}>
                                    <SelectValue placeholder="Selecione o cargo" />
                                </SelectTrigger>
                                <SelectContent position="popper" className="bg-white z-9999">
                                    {cargos.map(c => <SelectItem key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <DialogFooter style={{ gap: 0 }}>
                        <button className="ibm-btn-secondary" onClick={fecharDialog}>Cancelar</button>
                        <button className="ibm-btn-primary" onClick={handleSubmit} disabled={criarMutation.isPending || atualizarMutation.isPending}>
                            {criarMutation.isPending || atualizarMutation.isPending ? "Salvando..." : "Salvar"}
                        </button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <DialogContent style={{ borderRadius: 0, maxWidth: "480px" }}>
                    <DialogHeader>
                        <DialogTitle style={{ fontFamily: "IBM Plex Sans", fontWeight: 400, fontSize: "18px" }}>Confirmar exclusão</DialogTitle>
                    </DialogHeader>
                    <p style={{ fontSize: "14px", color: "var(--ibm-gray-70)", padding: "8px 0" }}>
                        Deseja remover o usuário <strong>{editando?.nome}</strong>? Esta ação não pode ser desfeita.
                    </p>
                    <DialogFooter style={{ gap: 0 }}>
                        <button className="ibm-btn-secondary" onClick={() => setDeleteDialogOpen(false)}>Cancelar</button>
                        <button className="ibm-btn-danger" onClick={() => editando && deletarMutation.mutate(editando.id)} disabled={deletarMutation.isPending}>
                            {deletarMutation.isPending ? "Removendo..." : "Remover"}
                        </button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}