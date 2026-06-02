import { useState, useEffect } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { espacoApi, type Espaco } from "@/lib/api/espaco.api"
import { toast } from "sonner"
import { Plus, Pencil, Trash2, Search, AlertTriangle, Box } from "lucide-react"
import { useAuthContext } from "@/hooks/useAuthContext"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import Pagination from "@/components/pagination"

const emptyForm = {
    nome: "", descricao: "",
    largura_cm: "" as string | number,
    altura_cm: "" as string | number,
    profundidade_cm: "" as string | number,
    peso_max_kg: "" as string | number,
}

// Formata cm³ → "1.000.000 cm³"
const formatarCm3 = (valor: number) =>
    valor.toLocaleString("pt-BR", { maximumFractionDigits: 0 })

// Formata m³ → "1,00 m³"
const formatarM3 = (valor: number) =>
    valor.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 6 })

const ProgressBar = ({ percentual, alerta, critico }: { percentual: number; alerta: boolean; critico: boolean }) => {
    const cor = critico ? "var(--ibm-red)" : alerta ? "var(--ibm-yellow)" : "var(--ibm-green)"
    return (
        <div style={{ width: "100%", height: "6px", background: "var(--ibm-gray-20)", position: "relative" }}>
            <div style={{ position: "absolute", left: 0, top: 0, height: "100%", width: `${Math.min(percentual, 100)}%`, background: cor, transition: "width .3s" }} />
        </div>
    )
}

export default function EspacosPage() {
    const queryClient = useQueryClient()
    const { isDiretor } = useAuthContext()
    const [busca, setBusca] = useState("")
    const [page, setPage] = useState(1)
    const [pageSize, setPageSize] = useState(20)
    const [dialogOpen, setDialogOpen] = useState(false)
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
    const [editando, setEditando] = useState<Espaco | null>(null)
    const [form, setForm] = useState(emptyForm)

    useEffect(() => { setPage(1) }, [busca])

    const { data: espacos = [], isLoading } = useQuery({
        queryKey: ["espacos"],
        queryFn: espacoApi.listar,
    })

    const criarMutation = useMutation({
        mutationFn: (data: typeof emptyForm) => espacoApi.criar({
            nome: data.nome, descricao: data.descricao || undefined,
            largura_cm: Number(data.largura_cm), altura_cm: Number(data.altura_cm),
            profundidade_cm: Number(data.profundidade_cm), peso_max_kg: Number(data.peso_max_kg),
        }),
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["espacos"] }); toast.success("Espaço cadastrado!"); fecharDialog() },
        onError: (e: any) => toast.error(e?.response?.data?.detail || "Erro ao cadastrar espaço")
    })

    const atualizarMutation = useMutation({
        mutationFn: ({ id, data }: { id: number; data: typeof emptyForm }) => espacoApi.atualizar(id, {
            nome: data.nome, descricao: data.descricao || undefined,
            largura_cm: Number(data.largura_cm), altura_cm: Number(data.altura_cm),
            profundidade_cm: Number(data.profundidade_cm), peso_max_kg: Number(data.peso_max_kg),
        }),
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["espacos"] }); toast.success("Espaço atualizado!"); fecharDialog() },
        onError: () => toast.error("Erro ao atualizar espaço")
    })

    const deletarMutation = useMutation({
        mutationFn: espacoApi.deletar,
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["espacos"] }); toast.success("Espaço desativado!"); setDeleteDialogOpen(false); setEditando(null) },
        onError: () => toast.error("Erro ao desativar espaço")
    })

    const fecharDialog = () => { setDialogOpen(false); setEditando(null); setForm(emptyForm) }

    const handleSubmit = () => {
        if (!form.nome.trim() || !form.largura_cm || !form.altura_cm || !form.profundidade_cm || !form.peso_max_kg) {
            toast.warning("Preencha todos os campos obrigatórios"); return
        }
        if (editando) atualizarMutation.mutate({ id: editando.id, data: form })
        else criarMutation.mutate(form)
    }

    const filtrados = espacos.filter(e => e.nome.toLowerCase().includes(busca.toLowerCase()))
    const paginados = filtrados.slice((page - 1) * pageSize, page * pageSize)

    // Preview do volume no formulário
    const volumePreview = form.largura_cm && form.altura_cm && form.profundidade_cm
        ? Number(form.largura_cm) * Number(form.altura_cm) * Number(form.profundidade_cm)
        : null

    return (
        <div>
            <div className="ibm-page-header">
                <div className="ibm-page-title">Espaços</div>
                <div className="ibm-page-desc">Gerencie os espaços físicos do estoque e sua ocupação</div>
            </div>

            <div style={{ padding: "16px" }}>
                <div className="ibm-section">
                    <div className="ibm-toolbar">
                        <div className="ibm-search">
                            <Search size={16} color="var(--ibm-gray-50)" />
                            <input placeholder="Buscar espaço..." value={busca} onChange={e => setBusca(e.target.value)} />
                        </div>
                        <button className="ibm-btn-primary" onClick={() => { setEditando(null); setForm(emptyForm); setDialogOpen(true) }} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                            <Plus size={16} />Novo Espaço
                        </button>
                    </div>

                    {isLoading ? (
                        <div style={{ padding: "40px", textAlign: "center", color: "var(--ibm-gray-50)" }}>Carregando...</div>
                    ) : filtrados.length === 0 ? (
                        <div style={{ padding: "40px", textAlign: "center", color: "var(--ibm-gray-50)" }}>Nenhum espaço cadastrado</div>
                    ) : (
                        <>
                            <table className="ibm-table">
                                <thead>
                                    <tr>
                                        <th>ESPAÇO</th>
                                        <th>DIMENSÕES (cm)</th>
                                        <th>VOLUME TOTAL</th>
                                        <th>OCUPAÇÃO VOLUME</th>
                                        <th>PESO MÁX.</th>
                                        <th>OCUPAÇÃO PESO</th>
                                        <th>STATUS</th>
                                        <th></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {paginados.map(e => {
                                        const alertaVol = e.percentual_volume >= 80
                                        const criticoVol = e.percentual_volume >= 100
                                        const alertaPeso = e.percentual_peso >= 80
                                        const criticoPeso = e.percentual_peso >= 100
                                        const temAlerta = alertaVol || alertaPeso
                                        // Cálculos de volume da tabela
                                        const volumeTotalCm3 = e.volume_total_m3 * 1_000_000
                                        const volumeOcupadoCm3 = e.volume_ocupado_m3 * 1_000_000
                                        return (
                                            <tr key={e.id} style={{ opacity: e.ativo ? 1 : 0.5 }}>
                                                <td>
                                                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                                        <Box size={16} color="var(--ibm-gray-50)" />
                                                        <div>
                                                            <div style={{ fontWeight: 500 }}>{e.nome}</div>
                                                            {e.descricao && <div style={{ fontSize: "12px", color: "var(--ibm-gray-50)" }}>{e.descricao}</div>}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td style={{ color: "var(--ibm-gray-70)", fontSize: "12px" }}>
                                                    {e.largura_cm} × {e.altura_cm} × {e.profundidade_cm}
                                                </td>
                                                <td style={{ color: "var(--ibm-gray-70)" }}>
                                                    {formatarCm3(volumeTotalCm3)} cm³
                                                    <div style={{ fontSize: "11px", color: "var(--ibm-gray-50)" }}>
                                                        {formatarM3(e.volume_total_m3)} m³
                                                    </div>
                                                </td>
                                                <td style={{ minWidth: "140px" }}>
                                                    <div style={{ marginBottom: "4px" }}>
                                                        <ProgressBar percentual={e.percentual_volume} alerta={alertaVol} critico={criticoVol} />
                                                    </div>
                                                    <div style={{ fontSize: "11px", color: criticoVol ? "var(--ibm-red)" : alertaVol ? "#8e6a00" : "var(--ibm-gray-70)" }}>
                                                        {e.percentual_volume.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}% — {formatarCm3(volumeOcupadoCm3)} cm³ ocupado
                                                    </div>
                                                </td>
                                                <td style={{ color: "var(--ibm-gray-70)" }}>
                                                    {e.peso_max_kg.toLocaleString("pt-BR")} kg
                                                </td>
                                                <td style={{ minWidth: "140px" }}>
                                                    <div style={{ marginBottom: "4px" }}>
                                                        <ProgressBar percentual={e.percentual_peso} alerta={alertaPeso} critico={criticoPeso} />
                                                    </div>
                                                    <div style={{ fontSize: "11px", color: criticoPeso ? "var(--ibm-red)" : alertaPeso ? "#8e6a00" : "var(--ibm-gray-70)" }}>
                                                        {e.percentual_peso.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}% — {e.peso_ocupado_kg.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} kg ocupado
                                                    </div>
                                                </td>
                                                <td>
                                                    {!e.ativo ? (
                                                        <span className="ibm-badge ibm-badge-gray"><span className="status-dot dot-gray" />Inativo</span>
                                                    ) : temAlerta ? (
                                                        <span className="ibm-badge ibm-badge-yellow">
                                                            <AlertTriangle size={11} />
                                                            {criticoVol || criticoPeso ? "Crítico" : "Alerta"}
                                                        </span>
                                                    ) : (
                                                        <span className="ibm-badge ibm-badge-green"><span className="status-dot dot-green" />Normal</span>
                                                    )}
                                                </td>
                                                <td>
                                                    <div style={{ display: "flex", gap: "4px" }}>
                                                        <button className="ibm-btn-ghost" style={{ padding: "4px 8px", height: "32px" }}
                                                            onClick={() => {
                                                                setEditando(e)
                                                                setForm({ nome: e.nome, descricao: e.descricao || "", largura_cm: e.largura_cm, altura_cm: e.altura_cm, profundidade_cm: e.profundidade_cm, peso_max_kg: e.peso_max_kg })
                                                                setDialogOpen(true)
                                                            }}>
                                                            <Pencil size={14} />
                                                        </button>
                                                        {isDiretor() && (
                                                            <button className="ibm-btn-ghost" style={{ padding: "4px 8px", height: "32px", color: "var(--ibm-red)" }} onClick={() => { setEditando(e); setDeleteDialogOpen(true) }}>
                                                                <Trash2 size={14} />
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        )
                                    })}
                                </tbody>
                            </table>
                            <Pagination total={filtrados.length} page={page} pageSize={pageSize} onPageChange={setPage} onPageSizeChange={setPageSize} />
                        </>
                    )}
                </div>
            </div>

            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent style={{ borderRadius: 0, maxWidth: "520px" }}>
                    <DialogHeader>
                        <DialogTitle style={{ fontFamily: "IBM Plex Sans", fontWeight: 400, fontSize: "18px" }}>
                            {editando ? "Editar Espaço" : "Novo Espaço"}
                        </DialogTitle>
                    </DialogHeader>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", padding: "8px 0" }}>
                        <div className="ibm-field" style={{ gridColumn: "1 / -1" }}>
                            <label className="ibm-label ibm-label-required">Nome</label>
                            <input className="ibm-input" value={form.nome} onChange={e => setForm(f => ({ ...f, nome: e.target.value }))} placeholder="Ex: Prateleira A1, Depósito Principal" style={{ width: "100%" }} />
                        </div>
                        <div className="ibm-field" style={{ gridColumn: "1 / -1" }}>
                            <label className="ibm-label">Descrição</label>
                            <input className="ibm-input" value={form.descricao} onChange={e => setForm(f => ({ ...f, descricao: e.target.value }))} placeholder="Descrição do espaço" style={{ width: "100%" }} />
                        </div>

                        <div style={{ gridColumn: "1 / -1", borderTop: "1px solid var(--ibm-gray-20)", paddingTop: "12px" }}>
                            <div style={{ fontSize: "12px", fontWeight: 600, color: "var(--ibm-gray-70)", letterSpacing: ".32px", marginBottom: "4px" }}>DIMENSÕES</div>
                            <div style={{ fontSize: "12px", color: "var(--ibm-gray-50)" }}>Volume total = Largura × Altura × Profundidade</div>
                        </div>

                        <div className="ibm-field">
                            <label className="ibm-label ibm-label-required">Largura (cm)</label>
                            <input type="number" className="ibm-input" value={form.largura_cm} onChange={e => setForm(f => ({ ...f, largura_cm: e.target.value }))} placeholder="Ex: 200" min={0} step={0.1} style={{ width: "100%" }} />
                        </div>
                        <div className="ibm-field">
                            <label className="ibm-label ibm-label-required">Altura (cm)</label>
                            <input type="number" className="ibm-input" value={form.altura_cm} onChange={e => setForm(f => ({ ...f, altura_cm: e.target.value }))} placeholder="Ex: 180" min={0} step={0.1} style={{ width: "100%" }} />
                        </div>
                        <div className="ibm-field">
                            <label className="ibm-label ibm-label-required">Profundidade (cm)</label>
                            <input type="number" className="ibm-input" value={form.profundidade_cm} onChange={e => setForm(f => ({ ...f, profundidade_cm: e.target.value }))} placeholder="Ex: 60" min={0} step={0.1} style={{ width: "100%" }} />
                        </div>
                        <div className="ibm-field">
                            <label className="ibm-label ibm-label-required">Peso máximo (kg)</label>
                            <input type="number" className="ibm-input" value={form.peso_max_kg} onChange={e => setForm(f => ({ ...f, peso_max_kg: e.target.value }))} placeholder="Ex: 500" min={0} step={0.1} style={{ width: "100%" }} />
                        </div>

                        {volumePreview !== null && (
                            <div style={{ gridColumn: "1 / -1", background: "var(--ibm-gray-10)", padding: "12px 16px", borderLeft: "3px solid var(--ibm-blue)" }}>
                                <div style={{ fontSize: "12px", color: "var(--ibm-gray-70)" }}>
                                    Volume total: <strong>{formatarCm3(volumePreview)} cm³</strong>
                                    {" = "}
                                    <strong>{formatarM3(volumePreview / 1_000_000)} m³</strong>
                                </div>
                            </div>
                        )}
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
                        Deseja desativar o espaço <strong>{editando?.nome}</strong>? Os itens vinculados não serão afetados.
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