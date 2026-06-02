import { useState, useEffect } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { movimentacaoApi } from "@/lib/api/movimentacao.api"
import { itemApi } from "@/lib/api/item.api"
import { produtoApi } from "@/lib/api/produto.api"
import { toast } from "sonner"
import { Plus, Download, ArrowDownCircle, ArrowUpCircle, ChevronRight } from "lucide-react"
import { useAuthContext } from "@/hooks/useAuthContext"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import Pagination from "@/components/pagination"
import SearchDialog from "@/components/search-dialog"

const emptyForm = {
    item_id: "" as string | number,
    tipo: "",
    motivo: "",
    observacao: "",
}

const motivos = {
    entrada: ["Compra", "Devolução", "Ajuste de inventário"],
    saida: ["Venda", "Descarte", "Manutenção", "Ajuste de inventário"],
}

const statusLabel: Record<string, string> = {
    disponivel: "Disponível",
    vendido: "Vendido",
    danificado: "Danificado",
    em_manutencao: "Em Manutenção",
    mostruario: "Mostruário",
}

export default function MovimentacoesPage() {
    const queryClient = useQueryClient()
    const { isDiretor } = useAuthContext()
    const [dialogOpen, setDialogOpen] = useState(false)
    const [filtroTipo, setFiltroTipo] = useState("")
    const [page, setPage] = useState(1)
    const [pageSize, setPageSize] = useState(20)
    const [form, setForm] = useState(emptyForm)

    // SearchDialog states
    const [itemDialogOpen, setItemDialogOpen] = useState(false)
    const [itemSelecionado, setItemSelecionado] = useState("")

    useEffect(() => { setPage(1) }, [filtroTipo])

    const { data: movimentacoes = [], isLoading } = useQuery({
        queryKey: ["movimentacoes", filtroTipo],
        queryFn: () => movimentacaoApi.listar({ tipo: filtroTipo || undefined, limit: 1000 }),
    })
    const { data: itens = [] } = useQuery({
        queryKey: ["itens"],
        queryFn: () => itemApi.listar()
    })
    const { data: produtos = [] } = useQuery({
        queryKey: ["produtos"],
        queryFn: () => produtoApi.listar()
    })

    const registrarMutation = useMutation({
        mutationFn: () => movimentacaoApi.registrar({
            item_id: Number(form.item_id),
            tipo: form.tipo,
            motivo: form.motivo || undefined,
            observacao: form.observacao || undefined,
        }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["movimentacoes"] })
            queryClient.invalidateQueries({ queryKey: ["itens"] })
            queryClient.invalidateQueries({ queryKey: ["alertas"] })
            queryClient.invalidateQueries({ queryKey: ["produtos"] })
            queryClient.invalidateQueries({ queryKey: ["notificacoes"] })
            toast.success("Movimentação registrada!")
            fecharDialog()
        },
        onError: (e: any) => toast.error(e?.response?.data?.detail || "Erro ao registrar movimentação")
    })

    const fecharDialog = () => {
        setDialogOpen(false)
        setForm(emptyForm)
        setItemSelecionado("")
    }

    const handleSubmit = () => {
        if (!form.item_id || !form.tipo) {
            toast.warning("Preencha os campos obrigatórios")
            return
        }
        registrarMutation.mutate()
    }

    const nomeProduto = (item_id: number) => {
        const item = itens.find(i => i.id === item_id)
        if (!item) return `Item #${item_id}`
        const produto = produtos.find(p => p.id === item.produto_id)
        return `${produto?.nome || "Produto"} — ${item.numero_serie}`
    }

    const paginadas = movimentacoes.slice((page - 1) * pageSize, page * pageSize)

    // Monta os itens para o SearchDialog
    // Filtra por status: se tipo = saida, mostra só disponíveis; se entrada, mostra todos
    const itensFiltradosPorTipo = form.tipo === "saida"
        ? itens.filter(i => i.status === "disponivel" && i.ativo)
        : itens.filter(i => i.ativo)

    const itensParaDialog = itensFiltradosPorTipo.map(i => {
        const produto = produtos.find(p => p.id === i.produto_id)
        return {
            id: i.id,
            nome: produto?.nome || `Produto #${i.produto_id}`,
            descricao: `Nº série: ${i.numero_serie}${i.cor ? ` · ${i.cor}` : ""}`,
            badge: statusLabel[i.status] || i.status,
        }
    })

    const tabs = [
        { value: "", label: "Todas" },
        { value: "entrada", label: "Entradas" },
        { value: "saida", label: "Saídas" },
    ]

    return (
        <div>
            <div className="ibm-page-header">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div>
                        <div className="ibm-page-title">Movimentações</div>
                        <div className="ibm-page-desc">Registre e acompanhe entradas e saídas de itens</div>
                    </div>
                    <div style={{ display: "flex", gap: "0" }}>
                        {isDiretor() && (
                            <button
                                className="ibm-btn-secondary"
                                onClick={() => movimentacaoApi.exportarCsv()}
                                style={{ display: "flex", alignItems: "center", gap: "6px" }}
                            >
                                <Download size={16} />Exportar CSV
                            </button>
                        )}
                        <button
                            className="ibm-btn-primary"
                            onClick={() => setDialogOpen(true)}
                            style={{ display: "flex", alignItems: "center", gap: "6px" }}
                        >
                            <Plus size={16} />Nova Movimentação
                        </button>
                    </div>
                </div>
            </div>

            <div style={{ padding: "16px" }}>
                {/* Tabs */}
                <div style={{ display: "flex", borderBottom: "1px solid var(--ibm-gray-20)", marginBottom: "16px" }}>
                    {tabs.map(tab => (
                        <button
                            key={tab.value}
                            onClick={() => setFiltroTipo(tab.value)}
                            style={{
                                padding: "10px 16px", fontSize: "13px", border: "none",
                                borderBottom: filtroTipo === tab.value ? "2px solid var(--ibm-blue)" : "2px solid transparent",
                                background: "transparent",
                                color: filtroTipo === tab.value ? "var(--ibm-blue)" : "var(--ibm-gray-70)",
                                cursor: "pointer", fontFamily: "IBM Plex Sans",
                                fontWeight: filtroTipo === tab.value ? 500 : 400,
                                marginBottom: "-1px",
                            }}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                <div className="ibm-section">
                    {isLoading ? (
                        <div style={{ padding: "40px", textAlign: "center", color: "var(--ibm-gray-50)" }}>
                            Carregando...
                        </div>
                    ) : movimentacoes.length === 0 ? (
                        <div style={{ padding: "40px", textAlign: "center", color: "var(--ibm-gray-50)" }}>
                            Nenhuma movimentação encontrada
                        </div>
                    ) : (
                        <>
                            <table className="ibm-table">
                                <thead>
                                    <tr>
                                        <th>TIPO</th>
                                        <th>PRODUTO / Nº SÉRIE</th>
                                        <th>MOTIVO</th>
                                        <th>TRANSIÇÃO DE STATUS</th>
                                        <th>OBSERVAÇÃO</th>
                                        <th>DATA / HORA</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {paginadas.map(m => (
                                        <tr key={m.id}>
                                            <td>
                                                {m.tipo === "entrada" ? (
                                                    <span className="ibm-badge ibm-badge-green">
                                                        <ArrowDownCircle size={12} />Entrada
                                                    </span>
                                                ) : (
                                                    <span className="ibm-badge ibm-badge-red">
                                                        <ArrowUpCircle size={12} />Saída
                                                    </span>
                                                )}
                                            </td>
                                            <td>
                                                <div style={{ fontWeight: 500 }}>
                                                    {nomeProduto(m.item_id).split(" — ")[0]}
                                                </div>
                                                <div style={{ fontSize: "12px", color: "var(--ibm-gray-50)", fontFamily: "monospace" }}>
                                                    {nomeProduto(m.item_id).split(" — ")[1] || ""}
                                                </div>
                                            </td>
                                            <td style={{ color: "var(--ibm-gray-70)" }}>{m.motivo || "—"}</td>
                                            <td>
                                                {m.status_anterior && m.status_novo ? (
                                                    <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px" }}>
                                                        <span className="ibm-badge ibm-badge-gray">
                                                            {statusLabel[m.status_anterior] || m.status_anterior}
                                                        </span>
                                                        <ChevronRight size={12} color="var(--ibm-gray-50)" />
                                                        <span className="ibm-badge ibm-badge-blue">
                                                            {statusLabel[m.status_novo] || m.status_novo}
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <span style={{ color: "var(--ibm-gray-50)" }}>—</span>
                                                )}
                                            </td>
                                            <td style={{ color: "var(--ibm-gray-70)", fontSize: "12px" }}>
                                                {m.observacao || "—"}
                                            </td>
                                            <td style={{ color: "var(--ibm-gray-50)", fontSize: "12px", whiteSpace: "nowrap" }}>
                                                {new Date(m.criado_em).toLocaleDateString("pt-BR")}
                                                <br />
                                                {new Date(m.criado_em).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            <Pagination
                                total={movimentacoes.length}
                                page={page}
                                pageSize={pageSize}
                                onPageChange={setPage}
                                onPageSizeChange={setPageSize}
                            />
                        </>
                    )}
                </div>
            </div>

            {/* Dialog Nova Movimentação */}
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent style={{ borderRadius: 0, maxWidth: "520px" }}>
                    <DialogHeader>
                        <DialogTitle style={{ fontFamily: "IBM Plex Sans", fontWeight: 400, fontSize: "18px" }}>
                            Nova Movimentação
                        </DialogTitle>
                    </DialogHeader>
                    <div style={{ display: "flex", flexDirection: "column", gap: "16px", padding: "8px 0" }}>

                        {/* Tipo */}
                        <div className="ibm-field">
                            <label className="ibm-label ibm-label-required">Tipo</label>
                            <Select
                                value={form.tipo}
                                onValueChange={v => {
                                    setForm(f => ({
                                        ...f,
                                        tipo: v,
                                        motivo: "",
                                        item_id: "",
                                    }))
                                    setItemSelecionado("")
                                }}
                            >
                                <SelectTrigger style={{ borderRadius: 0, border: "none", borderBottom: "1px solid var(--ibm-gray-50)", background: "var(--ibm-gray-10)", height: "40px" }}>
                                    <SelectValue placeholder="Selecione o tipo" />
                                </SelectTrigger>
                                <SelectContent position="popper" className="bg-white z-9999">
                                    <SelectItem value="entrada">Entrada</SelectItem>
                                    <SelectItem value="saida">Saída</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Item com SearchDialog */}
                        <div className="ibm-field">
                            <label className="ibm-label ibm-label-required">Item</label>
                            <button
                                type="button"
                                onClick={() => setItemDialogOpen(true)}
                                disabled={!form.tipo}
                                style={{
                                    width: "100%",
                                    height: "40px",
                                    textAlign: "left",
                                    padding: "0 12px",
                                    background: !form.tipo ? "var(--ibm-gray-20)" : "var(--ibm-gray-10)",
                                    border: "none",
                                    borderBottom: "1px solid var(--ibm-gray-50)",
                                    cursor: !form.tipo ? "not-allowed" : "pointer",
                                    fontSize: "14px",
                                    fontFamily: "IBM Plex Sans",
                                    color: itemSelecionado ? "var(--ibm-gray-100)" : "var(--ibm-gray-50)",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                }}
                            >
                                <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                    {itemSelecionado || (form.tipo ? "Selecionar item..." : "Selecione o tipo primeiro")}
                                </span>
                                {form.tipo && (
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--ibm-gray-50)" strokeWidth="2">
                                        <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
                                    </svg>
                                )}
                            </button>
                            {form.tipo === "saida" && (
                                <span style={{ fontSize: "11px", color: "var(--ibm-gray-50)", marginTop: "4px" }}>
                                    Exibindo apenas itens com status Disponível
                                </span>
                            )}
                        </div>

                        {/* Motivo */}
                        <div className="ibm-field">
                            <label className="ibm-label">Motivo</label>
                            <Select
                                value={form.motivo}
                                onValueChange={v => setForm(f => ({ ...f, motivo: v }))}
                                disabled={!form.tipo}
                            >
                                <SelectTrigger style={{ borderRadius: 0, border: "none", borderBottom: "1px solid var(--ibm-gray-50)", background: "var(--ibm-gray-10)", height: "40px" }}>
                                    <SelectValue placeholder="Selecione o motivo" />
                                </SelectTrigger>
                                <SelectContent position="popper" className="bg-white z-9999">
                                    {(motivos[form.tipo as keyof typeof motivos] || []).map(m => (
                                        <SelectItem key={m} value={m}>{m}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Observação */}
                        <div className="ibm-field">
                            <label className="ibm-label">Observação</label>
                            <input
                                className="ibm-input"
                                value={form.observacao}
                                onChange={e => setForm(f => ({ ...f, observacao: e.target.value }))}
                                placeholder="Observação opcional"
                                style={{ width: "100%" }}
                            />
                        </div>
                    </div>
                    <DialogFooter style={{ gap: 0 }}>
                        <button className="ibm-btn-secondary" onClick={fecharDialog}>Cancelar</button>
                        <button
                            className="ibm-btn-primary"
                            onClick={handleSubmit}
                            disabled={registrarMutation.isPending}
                        >
                            {registrarMutation.isPending ? "Registrando..." : "Registrar"}
                        </button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* SearchDialog Item */}
            <SearchDialog
                open={itemDialogOpen}
                onClose={() => setItemDialogOpen(false)}
                onSelect={(id, nome) => {
                    setForm(f => ({ ...f, item_id: id }))
                    setItemSelecionado(nome)
                }}
                titulo="Selecionar Item"
                items={itensParaDialog}
                selectedId={form.item_id}
            />
        </div>
    )
}