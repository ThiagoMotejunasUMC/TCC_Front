import { useState, useEffect } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { categoriaApi } from "@/lib/api/categoria.api"
import type { Categoria } from "@/types"
import { toast } from "sonner"
import { Plus, Pencil, Trash2, Search } from "lucide-react"
import { useAuthContext } from "@/hooks/useAuthContext"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import Pagination from "@/components/pagination"

const emptyForm = { nome: "", descricao: "" }

export default function CategoriasPage() {
    const queryClient = useQueryClient()
    const { isAdmin } = useAuthContext()
    const [busca, setBusca] = useState("")
    const [page, setPage] = useState(1)
    const [pageSize, setPageSize] = useState(20)
    const [dialogOpen, setDialogOpen] = useState(false)
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
    const [editando, setEditando] = useState<Categoria | null>(null)
    const [form, setForm] = useState(emptyForm)

    useEffect(() => { setPage(1) }, [busca])

    const { data: categorias = [], isLoading } = useQuery({
        queryKey: ["categorias"],
        queryFn: () => categoriaApi.listar(),
    })

    const criarMutation = useMutation({
        mutationFn: (data: typeof emptyForm) => categoriaApi.criar(data),
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["categorias"] }); toast.success("Categoria cadastrada!"); fecharDialog() },
        onError: (e: any) => toast.error(e?.response?.data?.detail || "Erro ao cadastrar categoria")
    })

    const atualizarMutation = useMutation({
        mutationFn: ({ id, data }: { id: number; data: Partial<Categoria> }) => categoriaApi.atualizar(id, data),
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["categorias"] }); toast.success("Categoria atualizada!"); fecharDialog() },
        onError: () => toast.error("Erro ao atualizar categoria")
    })

    const deletarMutation = useMutation({
        mutationFn: categoriaApi.deletar,
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["categorias"] }); toast.success("Categoria desativada!"); setDeleteDialogOpen(false); setEditando(null) },
        onError: () => toast.error("Erro ao desativar categoria")
    })

    const fecharDialog = () => { setDialogOpen(false); setEditando(null); setForm(emptyForm) }

    const handleSubmit = () => {
        if (!form.nome.trim()) { toast.warning("Nome obrigatório"); return }
        if (editando) atualizarMutation.mutate({ id: editando.id, data: form })
        else criarMutation.mutate(form)
    }

    const filtradas = categorias.filter(c =>
        c.nome.toLowerCase().includes(busca.toLowerCase())
    )
    const paginadas = filtradas.slice((page - 1) * pageSize, page * pageSize)

    return (
        <div>
            <div className="ibm-page-header">
                <div className="ibm-page-title">Categorias</div>
                <div className="ibm-page-desc">Gerencie as categorias de produtos do sistema</div>
            </div>

            <div style={{ padding: "16px" }}>
                <div className="ibm-section">
                    <div className="ibm-toolbar">
                        <div className="ibm-search">
                            <Search size={16} color="var(--ibm-gray-50)" />
                            <input placeholder="Buscar categoria..." value={busca} onChange={e => setBusca(e.target.value)} />
                        </div>
                        <button className="ibm-btn-primary" onClick={() => { setEditando(null); setForm(emptyForm); setDialogOpen(true) }} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                            <Plus size={16} />Nova Categoria
                        </button>
                    </div>

                    {isLoading ? (
                        <div style={{ padding: "40px", textAlign: "center", color: "var(--ibm-gray-50)" }}>Carregando...</div>
                    ) : filtradas.length === 0 ? (
                        <div style={{ padding: "40px", textAlign: "center", color: "var(--ibm-gray-50)" }}>
                            {busca ? "Nenhuma categoria encontrada" : "Nenhuma categoria cadastrada"}
                        </div>
                    ) : (
                        <>
                            <table className="ibm-table">
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>NOME</th>
                                        <th>DESCRIÇÃO</th>
                                        <th>STATUS</th>
                                        <th>CRIADO EM</th>
                                        <th></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {paginadas.map(c => (
                                        <tr key={c.id} style={{ opacity: c.ativo ? 1 : 0.5 }}>
                                            <td style={{ color: "var(--ibm-gray-50)", fontFamily: "monospace" }}>{c.id}</td>
                                            <td style={{ fontWeight: 500 }}>{c.nome}</td>
                                            <td style={{ color: "var(--ibm-gray-70)" }}>{c.descricao || "—"}</td>
                                            <td>
                                                {c.ativo
                                                    ? <span className="ibm-badge ibm-badge-green"><span className="status-dot dot-green" />Ativa</span>
                                                    : <span className="ibm-badge ibm-badge-gray"><span className="status-dot dot-gray" />Inativa</span>}
                                            </td>
                                            <td style={{ color: "var(--ibm-gray-50)" }}>{new Date(c.criado_em).toLocaleDateString("pt-BR")}</td>
                                            <td>
                                                <div style={{ display: "flex", gap: "4px" }}>
                                                    <button className="ibm-btn-ghost" style={{ padding: "4px 8px", height: "32px" }}
                                                        onClick={() => { setEditando(c); setForm({ nome: c.nome, descricao: c.descricao || "" }); setDialogOpen(true) }}>
                                                        <Pencil size={14} />
                                                    </button>
                                                    {isAdmin() && (
                                                        <button className="ibm-btn-ghost" style={{ padding: "4px 8px", height: "32px", color: "var(--ibm-red)" }}
                                                            onClick={() => { setEditando(c); setDeleteDialogOpen(true) }}>
                                                            <Trash2 size={14} />
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            <Pagination
                                total={filtradas.length}
                                page={page}
                                pageSize={pageSize}
                                onPageChange={setPage}
                                onPageSizeChange={setPageSize}
                            />
                        </>
                    )}
                </div>
            </div>

            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent style={{ borderRadius: 0, maxWidth: "480px" }}>
                    <DialogHeader>
                        <DialogTitle style={{ fontFamily: "IBM Plex Sans", fontWeight: 400, fontSize: "18px" }}>
                            {editando ? "Editar Categoria" : "Nova Categoria"}
                        </DialogTitle>
                    </DialogHeader>
                    <div style={{ display: "flex", flexDirection: "column", gap: "16px", padding: "8px 0" }}>
                        <div className="ibm-field">
                            <label className="ibm-label ibm-label-required">Nome</label>
                            <input className="ibm-input" value={form.nome} onChange={e => setForm(f => ({ ...f, nome: e.target.value }))} placeholder="Nome da categoria" style={{ width: "100%" }} />
                        </div>
                        <div className="ibm-field">
                            <label className="ibm-label">Descrição</label>
                            <input className="ibm-input" value={form.descricao} onChange={e => setForm(f => ({ ...f, descricao: e.target.value }))} placeholder="Descrição da categoria" style={{ width: "100%" }} />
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
                        <DialogTitle style={{ fontFamily: "IBM Plex Sans", fontWeight: 400, fontSize: "18px" }}>Confirmar desativação</DialogTitle>
                    </DialogHeader>
                    <p style={{ fontSize: "14px", color: "var(--ibm-gray-70)", padding: "8px 0" }}>
                        Deseja desativar a categoria <strong>{editando?.nome}</strong>?
                    </p>
                    <DialogFooter style={{ gap: 0 }}>
                        <button className="ibm-btn-secondary" onClick={() => setDeleteDialogOpen(false)}>Cancelar</button>
                        <button className="ibm-btn-danger" onClick={() => editando && deletarMutation.mutate(editando.id)} disabled={deletarMutation.isPending}>
                            {deletarMutation.isPending ? "Desativando..." : "Desativar"}
                        </button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}