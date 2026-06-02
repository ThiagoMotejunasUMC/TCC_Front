import { useState, useEffect } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { itemApi } from "@/lib/api/item.api"
import { produtoApi } from "@/lib/api/produto.api"
import { espacoApi } from "@/lib/api/espaco.api"
import type { Item } from "@/types"
import { toast } from "sonner"
import { Plus, Pencil, Trash2, Search } from "lucide-react"
import { useAuthContext } from "@/hooks/useAuthContext"
import { useSearchParams } from "react-router-dom"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import Pagination from "@/components/pagination"
import SearchDialog from "@/components/search-dialog"

const formatarCm3 = (valor: number) =>
    valor.toLocaleString("pt-BR", { maximumFractionDigits: 0 })

const formatarM3 = (valor: number) =>
    valor.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 6 })

const formatarReais = (valor: number) =>
    valor.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })

const emptyForm = {
    produto_id: "" as string | number,
    espaco_id: "" as string | number,
    numero_serie: "",
    cor: "",
    voltagem: "",
    condicao: "novo",
    altura_cm: "" as string | number,
    largura_cm: "" as string | number,
    profundidade_cm: "" as string | number,
    peso_kg: "" as string | number,
    preco_custo: "" as string | number,
    preco_venda: "" as string | number,
    localizacao: "",
    observacao: "",
}

const statusConfig: Record<string, { label: string; badge: string; dot: string }> = {
    disponivel: { label: "Disponível", badge: "ibm-badge-green", dot: "dot-green" },
    vendido: { label: "Vendido", badge: "ibm-badge-gray", dot: "dot-gray" },
    danificado: { label: "Danificado", badge: "ibm-badge-red", dot: "dot-red" },
    em_manutencao: { label: "Em manutenção", badge: "ibm-badge-yellow", dot: "dot-yellow" },
    mostruario: { label: "Mostruário", badge: "ibm-badge-purple", dot: "dot-teal" },
}

const condicaoConfig: Record<string, { label: string; badge: string }> = {
    novo: { label: "Novo", badge: "ibm-badge-blue" },
    seminovo: { label: "Seminovo", badge: "ibm-badge-teal" },
    recondicionado: { label: "Recondicionado", badge: "ibm-badge-yellow" },
    em_manutencao: { label: "Em manutenção", badge: "ibm-badge-yellow" },
    danificado: { label: "Danificado", badge: "ibm-badge-red" },
    mostruario: { label: "Mostruário", badge: "ibm-badge-purple" },
}

export default function ItensPage() {
    const queryClient = useQueryClient()
    const { isDiretor } = useAuthContext()
    const [searchParams] = useSearchParams()
    const produtoIdFiltro = searchParams.get("produto_id")

    const [busca, setBusca] = useState("")
    const [filtroStatus, setFiltroStatus] = useState("")
    const [page, setPage] = useState(1)
    const [pageSize, setPageSize] = useState(20)
    const [dialogOpen, setDialogOpen] = useState(false)
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
    const [editando, setEditando] = useState<Item | null>(null)
    const [form, setForm] = useState(emptyForm)

    const [produtoDialogOpen, setProdutoDialogOpen] = useState(false)
    const [espacoDialogOpen, setEspacoDialogOpen] = useState(false)
    const [produtoSelecionado, setProdutoSelecionado] = useState("")
    const [espacoSelecionado, setEspacoSelecionado] = useState("")

    useEffect(() => { setPage(1) }, [busca, filtroStatus, produtoIdFiltro])

    const { data: itens = [], isLoading } = useQuery({
        queryKey: ["itens", produtoIdFiltro, filtroStatus],
        queryFn: () => itemApi.listar({
            produto_id: produtoIdFiltro ? Number(produtoIdFiltro) : undefined,
            status: filtroStatus || undefined,
        }),
    })
    const { data: produtos = [] } = useQuery({
        queryKey: ["produtos"],
        queryFn: () => produtoApi.listar()
    })
    const { data: espacos = [] } = useQuery({
        queryKey: ["espacos"],
        queryFn: () => espacoApi.listar()
    })

    const criarMutation = useMutation({
        mutationFn: (data: typeof emptyForm) => itemApi.criar({
            produto_id: Number(data.produto_id),
            espaco_id: data.espaco_id ? Number(data.espaco_id) : undefined,
            numero_serie: data.numero_serie,
            cor: data.cor || undefined,
            voltagem: data.voltagem || undefined,
            condicao: data.condicao || "novo",
            altura_cm: data.altura_cm ? Number(data.altura_cm) : undefined,
            largura_cm: data.largura_cm ? Number(data.largura_cm) : undefined,
            profundidade_cm: data.profundidade_cm ? Number(data.profundidade_cm) : undefined,
            peso_kg: data.peso_kg ? Number(data.peso_kg) : undefined,
            preco_custo: Number(data.preco_custo),
            preco_venda: Number(data.preco_venda),
            localizacao: data.localizacao || undefined,
            observacao: data.observacao || undefined,
        }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["itens"] })
            queryClient.invalidateQueries({ queryKey: ["produtos"] })
            queryClient.invalidateQueries({ queryKey: ["alertas"] })
            queryClient.invalidateQueries({ queryKey: ["espacos"] })
            toast.success("Item cadastrado!")
            fecharDialog()
        },
        onError: (e: any) => toast.error(e?.response?.data?.detail || "Erro ao cadastrar item")
    })

    const atualizarMutation = useMutation({
        mutationFn: ({ id, data }: { id: number; data: typeof emptyForm }) => itemApi.atualizar(id, {
            espaco_id: data.espaco_id ? Number(data.espaco_id) : undefined,
            cor: data.cor || undefined,
            voltagem: data.voltagem || undefined,
            condicao: data.condicao || undefined,
            altura_cm: data.altura_cm ? Number(data.altura_cm) : undefined,
            largura_cm: data.largura_cm ? Number(data.largura_cm) : undefined,
            profundidade_cm: data.profundidade_cm ? Number(data.profundidade_cm) : undefined,
            peso_kg: data.peso_kg ? Number(data.peso_kg) : undefined,
            preco_custo: Number(data.preco_custo),
            preco_venda: Number(data.preco_venda),
            localizacao: data.localizacao || undefined,
            observacao: data.observacao || undefined,
        }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["itens"] })
            queryClient.invalidateQueries({ queryKey: ["espacos"] })
            toast.success("Item atualizado!")
            fecharDialog()
        },
        onError: () => toast.error("Erro ao atualizar item")
    })

    const deletarMutation = useMutation({
        mutationFn: itemApi.deletar,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["itens"] })
            queryClient.invalidateQueries({ queryKey: ["alertas"] })
            queryClient.invalidateQueries({ queryKey: ["espacos"] })
            toast.success("Item desativado!")
            setDeleteDialogOpen(false)
            setEditando(null)
        },
        onError: () => toast.error("Erro ao desativar item")
    })

    const fecharDialog = () => {
        setDialogOpen(false)
        setEditando(null)
        setForm(emptyForm)
        setProdutoSelecionado("")
        setEspacoSelecionado("")
    }

    const handleSubmit = () => {
        if (!form.numero_serie.trim() || !form.produto_id || !form.preco_custo || !form.preco_venda) {
            toast.warning("Preencha os campos obrigatórios"); return
        }
        if (editando) atualizarMutation.mutate({ id: editando.id, data: form })
        else criarMutation.mutate(form)
    }

    const nomeProduto = (id: number) => produtos.find(p => p.id === id)?.nome || `#${id}`
    const nomeEspaco = (id?: number) => id ? espacos.find(e => e.id === id)?.nome : undefined

    const filtrados = itens.filter(i =>
        i.numero_serie.toLowerCase().includes(busca.toLowerCase()) ||
        nomeProduto(i.produto_id).toLowerCase().includes(busca.toLowerCase())
    )
    const paginados = filtrados.slice((page - 1) * pageSize, page * pageSize)

    const statusTabs = [
        { value: "", label: "Todos" },
        { value: "disponivel", label: "Disponível" },
        { value: "vendido", label: "Vendido" },
        { value: "danificado", label: "Danificado" },
        { value: "em_manutencao", label: "Em manutenção" },
        { value: "mostruario", label: "Mostruário" },
    ]

    const volumePreview = form.altura_cm && form.largura_cm && form.profundidade_cm
        ? Number(form.altura_cm) * Number(form.largura_cm) * Number(form.profundidade_cm)
        : null

    return (
        <div>
            <div className="ibm-page-header">
                <div className="ibm-page-title">Itens</div>
                <div className="ibm-page-desc">
                    {produtoIdFiltro
                        ? `Itens de: ${nomeProduto(Number(produtoIdFiltro))}`
                        : "Gerencie as unidades físicas do estoque"}
                </div>
            </div>

            <div style={{ padding: "16px" }}>
                {/* Tabs */}
                <div style={{ display: "flex", borderBottom: "1px solid var(--ibm-gray-20)", marginBottom: "16px", overflowX: "auto" }}>
                    {statusTabs.map(tab => (
                        <button key={tab.value} onClick={() => setFiltroStatus(tab.value)} style={{
                            padding: "10px 16px", fontSize: "13px", border: "none",
                            borderBottom: filtroStatus === tab.value ? "2px solid var(--ibm-blue)" : "2px solid transparent",
                            background: "transparent",
                            color: filtroStatus === tab.value ? "var(--ibm-blue)" : "var(--ibm-gray-70)",
                            cursor: "pointer", fontFamily: "IBM Plex Sans",
                            fontWeight: filtroStatus === tab.value ? 500 : 400,
                            marginBottom: "-1px", whiteSpace: "nowrap",
                        }}>
                            {tab.label}
                        </button>
                    ))}
                </div>

                <div className="ibm-section">
                    <div className="ibm-toolbar">
                        <div className="ibm-search">
                            <Search size={16} color="var(--ibm-gray-50)" />
                            <input
                                placeholder="Buscar por produto ou nº série..."
                                value={busca}
                                onChange={e => setBusca(e.target.value)}
                            />
                        </div>
                        <button
                            className="ibm-btn-primary"
                            onClick={() => {
                                setEditando(null)
                                setForm({ ...emptyForm, produto_id: produtoIdFiltro || "" })
                                setProdutoSelecionado(produtoIdFiltro ? nomeProduto(Number(produtoIdFiltro)) : "")
                                setEspacoSelecionado("")
                                setDialogOpen(true)
                            }}
                            style={{ display: "flex", alignItems: "center", gap: "6px" }}
                        >
                            <Plus size={16} />Novo Item
                        </button>
                    </div>

                    {isLoading ? (
                        <div style={{ padding: "40px", textAlign: "center", color: "var(--ibm-gray-50)" }}>Carregando...</div>
                    ) : filtrados.length === 0 ? (
                        <div style={{ padding: "40px", textAlign: "center", color: "var(--ibm-gray-50)" }}>Nenhum item encontrado</div>
                    ) : (
                        <>
                            <table className="ibm-table">
                                <thead>
                                    <tr>
                                        <th>PRODUTO</th>
                                        <th>Nº SÉRIE</th>
                                        <th>COR</th>
                                        <th>CONDIÇÃO</th>
                                        <th>DIMENSÕES (cm)</th>
                                        <th>PESO</th>
                                        <th>ESPAÇO</th>
                                        <th>PREÇO CUSTO</th>
                                        <th>PREÇO VENDA</th>
                                        <th>STATUS</th>
                                        <th></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {paginados.map(i => {
                                        const sc = statusConfig[i.status] || { label: i.status, badge: "ibm-badge-gray", dot: "dot-gray" }
                                        const cc = condicaoConfig[i.condicao] || { label: i.condicao, badge: "ibm-badge-gray" }
                                        return (
                                            <tr key={i.id} style={{ opacity: i.ativo ? 1 : 0.5 }}>
                                                <td style={{ fontWeight: 500 }}>{nomeProduto(i.produto_id)}</td>
                                                <td style={{ fontFamily: "monospace", fontSize: "12px", color: "var(--ibm-gray-70)" }}>
                                                    {i.numero_serie}
                                                </td>
                                                <td style={{ color: "var(--ibm-gray-70)" }}>{i.cor || "—"}</td>
                                                <td>
                                                    <span className={`ibm-badge ${cc.badge}`}>{cc.label}</span>
                                                </td>
                                                <td style={{ fontSize: "12px", color: "var(--ibm-gray-70)" }}>
                                                    {i.largura_cm && i.altura_cm && i.profundidade_cm ? (
                                                        <div>
                                                            <div>{i.largura_cm} × {i.altura_cm} × {i.profundidade_cm}</div>
                                                            <div style={{ color: "var(--ibm-gray-50)", fontSize: "11px" }}>
                                                                {formatarCm3(i.largura_cm * i.altura_cm * i.profundidade_cm)} cm³
                                                            </div>
                                                        </div>
                                                    ) : "—"}
                                                </td>
                                                <td style={{ color: "var(--ibm-gray-70)" }}>
                                                    {i.peso_kg
                                                        ? `${i.peso_kg.toLocaleString("pt-BR", { minimumFractionDigits: 0, maximumFractionDigits: 3 })} kg`
                                                        : "—"}
                                                </td>
                                                <td style={{ fontSize: "12px", color: "var(--ibm-gray-70)" }}>
                                                    {nomeEspaco(i.espaco_id) || "—"}
                                                </td>
                                                <td style={{ color: "var(--ibm-gray-70)" }}>
                                                    R$ {formatarReais(i.preco_custo)}
                                                </td>
                                                <td style={{ color: "var(--ibm-green)", fontWeight: 500 }}>
                                                    R$ {formatarReais(i.preco_venda)}
                                                </td>
                                                <td>
                                                    <span className={`ibm-badge ${sc.badge}`}>
                                                        <span className={`status-dot ${sc.dot}`} />
                                                        {sc.label}
                                                    </span>
                                                </td>
                                                <td>
                                                    <div style={{ display: "flex", gap: "4px" }}>
                                                        <button
                                                            className="ibm-btn-ghost"
                                                            style={{ padding: "4px 8px", height: "32px" }}
                                                            onClick={() => {
                                                                setEditando(i)
                                                                setForm({
                                                                    produto_id: i.produto_id,
                                                                    espaco_id: i.espaco_id || "",
                                                                    numero_serie: i.numero_serie,
                                                                    cor: i.cor || "",
                                                                    voltagem: i.voltagem || "",
                                                                    condicao: i.condicao,
                                                                    altura_cm: i.altura_cm || "",
                                                                    largura_cm: i.largura_cm || "",
                                                                    profundidade_cm: i.profundidade_cm || "",
                                                                    peso_kg: i.peso_kg || "",
                                                                    preco_custo: i.preco_custo,
                                                                    preco_venda: i.preco_venda,
                                                                    localizacao: i.localizacao || "",
                                                                    observacao: i.observacao || "",
                                                                })
                                                                setProdutoSelecionado(nomeProduto(i.produto_id))
                                                                setEspacoSelecionado(nomeEspaco(i.espaco_id) || "")
                                                                setDialogOpen(true)
                                                            }}
                                                        >
                                                            <Pencil size={14} />
                                                        </button>
                                                        {isDiretor() && (
                                                            <button
                                                                className="ibm-btn-ghost"
                                                                style={{ padding: "4px 8px", height: "32px", color: "var(--ibm-red)" }}
                                                                onClick={() => { setEditando(i); setDeleteDialogOpen(true) }}
                                                            >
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
                            <Pagination
                                total={filtrados.length}
                                page={page}
                                pageSize={pageSize}
                                onPageChange={setPage}
                                onPageSizeChange={setPageSize}
                            />
                        </>
                    )}
                </div>
            </div>

            {/* Dialog Criar/Editar */}
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent style={{ borderRadius: 0, maxWidth: "600px", maxHeight: "90vh", overflowY: "auto" }}>
                    <DialogHeader>
                        <DialogTitle style={{ fontFamily: "IBM Plex Sans", fontWeight: 400, fontSize: "18px" }}>
                            {editando ? "Editar Item" : "Novo Item"}
                        </DialogTitle>
                    </DialogHeader>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", padding: "8px 0" }}>

                        {/* Produto com SearchDialog */}
                        <div className="ibm-field" style={{ gridColumn: "1 / -1" }}>
                            <label className="ibm-label ibm-label-required">Produto</label>
                            <button
                                type="button"
                                onClick={() => !editando && setProdutoDialogOpen(true)}
                                disabled={!!editando}
                                style={{
                                    width: "100%", height: "40px", textAlign: "left",
                                    padding: "0 12px", background: editando ? "var(--ibm-gray-20)" : "var(--ibm-gray-10)",
                                    border: "none", borderBottom: "1px solid var(--ibm-gray-50)",
                                    cursor: editando ? "not-allowed" : "pointer",
                                    fontSize: "14px", fontFamily: "IBM Plex Sans",
                                    color: produtoSelecionado ? "var(--ibm-gray-100)" : "var(--ibm-gray-50)",
                                    display: "flex", alignItems: "center", justifyContent: "space-between",
                                }}
                            >
                                <span>{produtoSelecionado || "Selecionar produto..."}</span>
                                {!editando && <Search size={14} color="var(--ibm-gray-50)" />}
                            </button>
                        </div>

                        {/* Número de série */}
                        <div className="ibm-field" style={{ gridColumn: "1 / -1" }}>
                            <label className="ibm-label ibm-label-required">Número de série</label>
                            <input
                                className="ibm-input"
                                value={form.numero_serie}
                                onChange={e => setForm(f => ({ ...f, numero_serie: e.target.value }))}
                                placeholder="Ex: F2LXQ1AABC01"
                                disabled={!!editando}
                                style={{ width: "100%", fontFamily: "monospace", opacity: editando ? 0.6 : 1 }}
                            />
                        </div>

                        {/* Cor */}
                        <div className="ibm-field">
                            <label className="ibm-label">Cor</label>
                            <input className="ibm-input" value={form.cor} onChange={e => setForm(f => ({ ...f, cor: e.target.value }))} placeholder="Ex: Preto Espacial" style={{ width: "100%" }} />
                        </div>

                        {/* Voltagem */}
                        <div className="ibm-field">
                            <label className="ibm-label">Voltagem</label>
                            <Select value={form.voltagem} onValueChange={v => setForm(f => ({ ...f, voltagem: v }))}>
                                <SelectTrigger style={{ borderRadius: 0, border: "none", borderBottom: "1px solid var(--ibm-gray-50)", background: "var(--ibm-gray-10)", height: "40px" }}>
                                    <SelectValue placeholder="Selecione" />
                                </SelectTrigger>
                                <SelectContent position="popper" className="bg-white z-9999">
                                    <SelectItem value="110v">110v</SelectItem>
                                    <SelectItem value="220v">220v</SelectItem>
                                    <SelectItem value="Bivolt">Bivolt</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Condição */}
                        <div className="ibm-field">
                            <label className="ibm-label">Condição</label>
                            <Select value={form.condicao} onValueChange={v => setForm(f => ({ ...f, condicao: v }))}>
                                <SelectTrigger style={{ borderRadius: 0, border: "none", borderBottom: "1px solid var(--ibm-gray-50)", background: "var(--ibm-gray-10)", height: "40px" }}>
                                    <SelectValue placeholder="Selecione" />
                                </SelectTrigger>
                                <SelectContent position="popper" className="bg-white z-9999">
                                    <SelectItem value="novo">Novo</SelectItem>
                                    <SelectItem value="seminovo">Seminovo</SelectItem>
                                    <SelectItem value="recondicionado">Recondicionado</SelectItem>
                                    <SelectItem value="em_manutencao">Em manutenção</SelectItem>
                                    <SelectItem value="danificado">Danificado</SelectItem>
                                    <SelectItem value="mostruario">Mostruário</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Espaço com SearchDialog */}
                        <div className="ibm-field">
                            <label className="ibm-label">Espaço</label>
                            <button
                                type="button"
                                onClick={() => setEspacoDialogOpen(true)}
                                style={{
                                    width: "100%", height: "40px", textAlign: "left",
                                    padding: "0 12px", background: "var(--ibm-gray-10)",
                                    border: "none", borderBottom: "1px solid var(--ibm-gray-50)",
                                    cursor: "pointer", fontSize: "14px", fontFamily: "IBM Plex Sans",
                                    color: espacoSelecionado ? "var(--ibm-gray-100)" : "var(--ibm-gray-50)",
                                    display: "flex", alignItems: "center", justifyContent: "space-between",
                                }}
                            >
                                <span>{espacoSelecionado || "Selecionar espaço..."}</span>
                                <Search size={14} color="var(--ibm-gray-50)" />
                            </button>
                        </div>

                        {/* Medidas físicas */}
                        <div style={{ gridColumn: "1 / -1", borderTop: "1px solid var(--ibm-gray-20)", paddingTop: "12px" }}>
                            <div style={{ fontSize: "12px", fontWeight: 600, color: "var(--ibm-gray-70)", letterSpacing: ".32px", marginBottom: "4px" }}>
                                MEDIDAS FÍSICAS
                            </div>
                            <div style={{ fontSize: "12px", color: "var(--ibm-gray-50)" }}>
                                Utilizado para calcular a ocupação do espaço
                            </div>
                        </div>

                        <div className="ibm-field">
                            <label className="ibm-label">Largura (cm)</label>
                            <input type="number" className="ibm-input" value={form.largura_cm} onChange={e => setForm(f => ({ ...f, largura_cm: e.target.value }))} placeholder="Ex: 15.5" min={0} step={0.1} style={{ width: "100%" }} />
                        </div>
                        <div className="ibm-field">
                            <label className="ibm-label">Altura (cm)</label>
                            <input type="number" className="ibm-input" value={form.altura_cm} onChange={e => setForm(f => ({ ...f, altura_cm: e.target.value }))} placeholder="Ex: 7.5" min={0} step={0.1} style={{ width: "100%" }} />
                        </div>
                        <div className="ibm-field">
                            <label className="ibm-label">Profundidade (cm)</label>
                            <input type="number" className="ibm-input" value={form.profundidade_cm} onChange={e => setForm(f => ({ ...f, profundidade_cm: e.target.value }))} placeholder="Ex: 0.8" min={0} step={0.1} style={{ width: "100%" }} />
                        </div>
                        <div className="ibm-field">
                            <label className="ibm-label">Peso (kg)</label>
                            <input type="number" className="ibm-input" value={form.peso_kg} onChange={e => setForm(f => ({ ...f, peso_kg: e.target.value }))} placeholder="Ex: 0.174" min={0} step={0.001} style={{ width: "100%" }} />
                        </div>
                        {volumePreview !== null && (
                            <div style={{ gridColumn: "1 / -1", background: "var(--ibm-gray-10)", padding: "12px 16px", borderLeft: "3px solid var(--ibm-blue)" }}>
                                <div style={{ fontSize: "12px", color: "var(--ibm-gray-70)" }}>
                                    Volume calculado: <strong>{formatarCm3(volumePreview)} cm³</strong>
                                    {" = "}
                                    <strong>{formatarM3(volumePreview / 1_000_000)} m³</strong>
                                </div>
                            </div>
                        )}

                        {/* Preços */}
                        <div style={{ gridColumn: "1 / -1", borderTop: "1px solid var(--ibm-gray-20)", paddingTop: "12px" }}>
                            <div style={{ fontSize: "12px", fontWeight: 600, color: "var(--ibm-gray-70)", letterSpacing: ".32px" }}>PREÇOS</div>
                        </div>

                        <div className="ibm-field">
                            <label className="ibm-label ibm-label-required">Preço de custo</label>
                            <input type="number" className="ibm-input" value={form.preco_custo} onChange={e => setForm(f => ({ ...f, preco_custo: e.target.value }))} placeholder="0.00" min={0} step={0.01} style={{ width: "100%" }} />
                        </div>
                        <div className="ibm-field">
                            <label className="ibm-label ibm-label-required">Preço de venda</label>
                            <input type="number" className="ibm-input" value={form.preco_venda} onChange={e => setForm(f => ({ ...f, preco_venda: e.target.value }))} placeholder="0.00" min={0} step={0.01} style={{ width: "100%" }} />
                        </div>

                        {/* Localização e observação */}
                        <div className="ibm-field">
                            <label className="ibm-label">Localização</label>
                            <input className="ibm-input" value={form.localizacao} onChange={e => setForm(f => ({ ...f, localizacao: e.target.value }))} placeholder="Ex: Prateleira A1" style={{ width: "100%" }} />
                        </div>
                        <div className="ibm-field">
                            <label className="ibm-label">Observação</label>
                            <input className="ibm-input" value={form.observacao} onChange={e => setForm(f => ({ ...f, observacao: e.target.value }))} placeholder="Observação opcional" style={{ width: "100%" }} />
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

            {/* Dialog Deletar */}
            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <DialogContent style={{ borderRadius: 0, maxWidth: "480px" }}>
                    <DialogHeader>
                        <DialogTitle style={{ fontFamily: "IBM Plex Sans", fontWeight: 400, fontSize: "18px" }}>
                            Confirmar desativação
                        </DialogTitle>
                    </DialogHeader>
                    <p style={{ fontSize: "14px", color: "var(--ibm-gray-70)", padding: "8px 0" }}>
                        Deseja desativar o item <strong style={{ fontFamily: "monospace" }}>{editando?.numero_serie}</strong>?
                    </p>
                    <DialogFooter style={{ gap: 0 }}>
                        <button className="ibm-btn-secondary" onClick={() => setDeleteDialogOpen(false)}>Cancelar</button>
                        <button className="ibm-btn-danger" onClick={() => editando && deletarMutation.mutate(editando.id)} disabled={deletarMutation.isPending}>
                            {deletarMutation.isPending ? "Desativando..." : "Desativar"}
                        </button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* SearchDialog Produto */}
            <SearchDialog
                open={produtoDialogOpen}
                onClose={() => setProdutoDialogOpen(false)}
                onSelect={(id, nome) => {
                    setForm(f => ({ ...f, produto_id: id }))
                    setProdutoSelecionado(nome)
                }}
                titulo="Selecionar Produto"
                items={produtos.map(p => ({
                    id: p.id,
                    nome: p.nome,
                    descricao: [p.marca, p.modelo].filter(Boolean).join(" — ") || undefined,
                    badge: p.marca || undefined,
                }))}
                selectedId={form.produto_id}
            />

            {/* SearchDialog Espaço */}
            <SearchDialog
                open={espacoDialogOpen}
                onClose={() => setEspacoDialogOpen(false)}
                onSelect={(id, nome) => {
                    setForm(f => ({ ...f, espaco_id: id }))
                    setEspacoSelecionado(nome)
                }}
                titulo="Selecionar Espaço"
                items={espacos.map(e => ({
                    id: e.id,
                    nome: e.nome,
                    descricao: `${e.percentual_volume.toLocaleString("pt-BR", { maximumFractionDigits: 0 })}% ocupado — ${formatarCm3(e.volume_total_m3 * 1_000_000)} cm³ total`,
                    badge: e.percentual_volume >= 100 ? "Crítico" : e.percentual_volume >= 80 ? "Alerta" : "Normal",
                }))}
                selectedId={form.espaco_id}
            />
        </div>
    )
}