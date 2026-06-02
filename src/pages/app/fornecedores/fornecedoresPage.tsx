import { useState, useEffect } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { fornecedorApi } from "@/lib/api/fornecedor.api"
import { viacepApi } from "@/lib/api/viacep.api"
import type { Fornecedor } from "@/types"
import { toast } from "sonner"
import { Plus, Pencil, Trash2, Search, MapPin } from "lucide-react"
import { useAuthContext } from "@/hooks/useAuthContext"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import Pagination from "@/components/pagination"

const emptyForm = {
    nome: "", cnpj: "", email: "", telefone: "", celular: "",
    site: "", observacao: "", cep: "", logradouro: "",
    numero: "", complemento: "", bairro: "", cidade: "", estado: ""
}

export default function FornecedoresPage() {
    const queryClient = useQueryClient()
    const { isDiretor } = useAuthContext()
    const [busca, setBusca] = useState("")
    const [page, setPage] = useState(1)
    const [pageSize, setPageSize] = useState(20)
    const [dialogOpen, setDialogOpen] = useState(false)
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
    const [editando, setEditando] = useState<Fornecedor | null>(null)
    const [form, setForm] = useState(emptyForm)
    const [buscandoCep, setBuscandoCep] = useState(false)

    useEffect(() => { setPage(1) }, [busca])

    const { data: fornecedores = [], isLoading } = useQuery({
        queryKey: ["fornecedores", busca],
        queryFn: () => fornecedorApi.listar(busca || undefined),
    })

    const criarMutation = useMutation({
        mutationFn: fornecedorApi.criar,
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["fornecedores"] }); toast.success("Fornecedor cadastrado!"); fecharDialog() },
        onError: () => toast.error("Erro ao cadastrar fornecedor")
    })

    const atualizarMutation = useMutation({
        mutationFn: ({ id, data }: { id: number; data: Partial<Fornecedor> }) => fornecedorApi.atualizar(id, data),
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["fornecedores"] }); toast.success("Fornecedor atualizado!"); fecharDialog() },
        onError: () => toast.error("Erro ao atualizar fornecedor")
    })

    const deletarMutation = useMutation({
        mutationFn: fornecedorApi.deletar,
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["fornecedores"] }); toast.success("Fornecedor desativado!"); setDeleteDialogOpen(false); setEditando(null) },
        onError: () => toast.error("Erro ao desativar fornecedor")
    })

    const buscarCep = async () => {
        if (form.cep.length < 8) return
        setBuscandoCep(true)
        try {
            const dados = await viacepApi.buscar(form.cep)
            setForm(f => ({ ...f, logradouro: dados.logradouro || "", bairro: dados.bairro || "", cidade: dados.cidade || "", estado: dados.estado || "" }))
            toast.success("CEP encontrado!")
        } catch { toast.error("CEP não encontrado") }
        finally { setBuscandoCep(false) }
    }

    const fecharDialog = () => { setDialogOpen(false); setEditando(null); setForm(emptyForm) }

    const handleSubmit = () => {
        if (!form.nome.trim()) { toast.warning("Nome obrigatório"); return }
        if (editando) atualizarMutation.mutate({ id: editando.id, data: form })
        else criarMutation.mutate(form)
    }

    const paginados = fornecedores.slice((page - 1) * pageSize, page * pageSize)

    const field = (label: string, key: keyof typeof emptyForm, opts?: { required?: boolean; placeholder?: string; grid?: string; type?: string }) => (
        <div className="ibm-field" style={{ gridColumn: opts?.grid }}>
            <label className={`ibm-label${opts?.required ? " ibm-label-required" : ""}`}>{label}</label>
            <input type={opts?.type || "text"} className="ibm-input" value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} placeholder={opts?.placeholder || ""} style={{ width: "100%" }} />
        </div>
    )

    return (
        <div>
            <div className="ibm-page-header">
                <div className="ibm-page-title">Fornecedores</div>
                <div className="ibm-page-desc">Gerencie os fornecedores cadastrados no sistema</div>
            </div>

            <div style={{ padding: "16px" }}>
                <div className="ibm-section">
                    <div className="ibm-toolbar">
                        <div className="ibm-search">
                            <Search size={16} color="var(--ibm-gray-50)" />
                            <input placeholder="Buscar fornecedor..." value={busca} onChange={e => setBusca(e.target.value)} />
                        </div>
                        <button className="ibm-btn-primary" onClick={() => { setEditando(null); setForm(emptyForm); setDialogOpen(true) }} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                            <Plus size={16} />Novo Fornecedor
                        </button>
                    </div>

                    {isLoading ? (
                        <div style={{ padding: "40px", textAlign: "center", color: "var(--ibm-gray-50)" }}>Carregando...</div>
                    ) : fornecedores.length === 0 ? (
                        <div style={{ padding: "40px", textAlign: "center", color: "var(--ibm-gray-50)" }}>Nenhum fornecedor encontrado</div>
                    ) : (
                        <>
                            <table className="ibm-table">
                                <thead>
                                    <tr>
                                        <th>NOME</th>
                                        <th>CNPJ</th>
                                        <th>CONTATO</th>
                                        <th>LOCALIZAÇÃO</th>
                                        <th>STATUS</th>
                                        <th></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {paginados.map(f => (
                                        <tr key={f.id} style={{ opacity: f.ativo ? 1 : 0.5 }}>
                                            <td>
                                                <div style={{ fontWeight: 500 }}>{f.nome}</div>
                                                {f.site && <div style={{ fontSize: "12px", color: "var(--ibm-blue)" }}>{f.site}</div>}
                                            </td>
                                            <td style={{ fontFamily: "monospace", color: "var(--ibm-gray-70)" }}>{f.cnpj || "—"}</td>
                                            <td>
                                                {f.email && <div style={{ fontSize: "13px" }}>{f.email}</div>}
                                                {f.telefone && <div style={{ fontSize: "12px", color: "var(--ibm-gray-50)" }}>{f.telefone}</div>}
                                                {f.celular && <div style={{ fontSize: "12px", color: "var(--ibm-gray-50)" }}>{f.celular}</div>}
                                            </td>
                                            <td>
                                                {f.cidade ? (
                                                    <div style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "13px", color: "var(--ibm-gray-70)" }}>
                                                        <MapPin size={12} />{f.cidade}{f.estado ? `, ${f.estado}` : ""}
                                                    </div>
                                                ) : <span style={{ color: "var(--ibm-gray-50)" }}>—</span>}
                                            </td>
                                            <td>
                                                {f.ativo
                                                    ? <span className="ibm-badge ibm-badge-green"><span className="status-dot dot-green" />Ativo</span>
                                                    : <span className="ibm-badge ibm-badge-gray"><span className="status-dot dot-gray" />Inativo</span>}
                                            </td>
                                            <td>
                                                <div style={{ display: "flex", gap: "4px" }}>
                                                    <button className="ibm-btn-ghost" style={{ padding: "4px 8px", height: "32px" }}
                                                        onClick={() => { setEditando(f); setForm({ nome: f.nome || "", cnpj: f.cnpj || "", email: f.email || "", telefone: f.telefone || "", celular: f.celular || "", site: f.site || "", observacao: f.observacao || "", cep: f.cep || "", logradouro: f.logradouro || "", numero: f.numero || "", complemento: f.complemento || "", bairro: f.bairro || "", cidade: f.cidade || "", estado: f.estado || "" }); setDialogOpen(true) }}>
                                                        <Pencil size={14} />
                                                    </button>
                                                    {isDiretor() && (
                                                        <button className="ibm-btn-ghost" style={{ padding: "4px 8px", height: "32px", color: "var(--ibm-red)" }} onClick={() => { setEditando(f); setDeleteDialogOpen(true) }}>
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
                                total={fornecedores.length}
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
                <DialogContent style={{ borderRadius: 0, maxWidth: "600px", maxHeight: "90vh", overflowY: "auto" }}>
                    <DialogHeader>
                        <DialogTitle style={{ fontFamily: "IBM Plex Sans", fontWeight: 400, fontSize: "18px" }}>
                            {editando ? "Editar Fornecedor" : "Novo Fornecedor"}
                        </DialogTitle>
                    </DialogHeader>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", padding: "8px 0" }}>
                        {field("Nome", "nome", { required: true, grid: "1 / -1", placeholder: "Nome do fornecedor" })}
                        {field("CNPJ", "cnpj", { placeholder: "00.000.000/0000-00" })}
                        {field("E-mail", "email", { type: "email", placeholder: "contato@fornecedor.com" })}
                        {field("Telefone", "telefone", { placeholder: "(11) 3333-3333" })}
                        {field("Celular", "celular", { placeholder: "(11) 99999-9999" })}
                        {field("Site", "site", { grid: "1 / -1", placeholder: "https://www.fornecedor.com.br" })}
                        {field("Observação", "observacao", { grid: "1 / -1", placeholder: "Observações sobre o fornecedor" })}
                        <div style={{ gridColumn: "1 / -1", borderTop: "1px solid var(--ibm-gray-20)", paddingTop: "12px" }}>
                            <div style={{ fontSize: "12px", fontWeight: 600, color: "var(--ibm-gray-70)", letterSpacing: ".32px", marginBottom: "12px" }}>ENDEREÇO</div>
                        </div>
                        <div className="ibm-field">
                            <label className="ibm-label">CEP</label>
                            <div style={{ display: "flex", gap: "0" }}>
                                <input className="ibm-input" value={form.cep} onChange={e => setForm(f => ({ ...f, cep: e.target.value }))} placeholder="00000-000" maxLength={9} style={{ flex: 1 }} />
                                <button className="ibm-btn-secondary" onClick={buscarCep} disabled={buscandoCep} style={{ flexShrink: 0, whiteSpace: "nowrap" }}>
                                    {buscandoCep ? "Buscando..." : "Buscar CEP"}
                                </button>
                            </div>
                        </div>
                        {field("Número", "numero", { placeholder: "123" })}
                        {field("Logradouro", "logradouro", { grid: "1 / -1", placeholder: "Rua, Avenida..." })}
                        {field("Complemento", "complemento", { placeholder: "Apto, Sala..." })}
                        {field("Bairro", "bairro", { placeholder: "Bairro" })}
                        {field("Cidade", "cidade", { placeholder: "Cidade" })}
                        {field("Estado", "estado", { placeholder: "SP" })}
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
                        Deseja desativar o fornecedor <strong>{editando?.nome}</strong>?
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