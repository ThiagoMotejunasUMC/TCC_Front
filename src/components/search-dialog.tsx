import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Search, Check } from "lucide-react"

interface SearchDialogProps {
    open: boolean
    onClose: () => void
    onSelect: (id: number, nome: string) => void
    titulo: string
    items: { id: number; nome: string; descricao?: string; badge?: string }[]
    selectedId?: number | string
}

const PAGE_SIZE = 10

export default function SearchDialog({ open, onClose, onSelect, titulo, items, selectedId }: SearchDialogProps) {
    const [busca, setBusca] = useState("")
    const [page, setPage] = useState(1)

    useEffect(() => {
        if (open) { setBusca(""); setPage(1) }
    }, [open])

    const filtrados = items.filter(i =>
        i.nome.toLowerCase().includes(busca.toLowerCase()) ||
        (i.descricao?.toLowerCase().includes(busca.toLowerCase()))
    )
    const totalPages = Math.ceil(filtrados.length / PAGE_SIZE)
    const paginados = filtrados.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent style={{ borderRadius: 0, maxWidth: "480px" }}>
                <DialogHeader>
                    <DialogTitle style={{ fontFamily: "IBM Plex Sans", fontWeight: 400, fontSize: "18px" }}>
                        {titulo}
                    </DialogTitle>
                </DialogHeader>

                {/* Search */}
                <div className="ibm-search" style={{ margin: "4px 0 8px" }}>
                    <Search size={16} color="var(--ibm-gray-50)" />
                    <input
                        placeholder={`Buscar ${titulo.toLowerCase()}...`}
                        value={busca}
                        onChange={e => { setBusca(e.target.value); setPage(1) }}
                        autoFocus
                    />
                </div>

                {/* Lista */}
                <div style={{ maxHeight: "320px", overflowY: "auto", border: "1px solid var(--ibm-gray-20)" }}>
                    {paginados.length === 0 ? (
                        <div style={{ padding: "24px", textAlign: "center", color: "var(--ibm-gray-50)", fontSize: "13px" }}>
                            Nenhum resultado encontrado
                        </div>
                    ) : (
                        paginados.map(item => {
                            const selecionado = String(selectedId) === String(item.id)
                            return (
                                <div
                                    key={item.id}
                                    onClick={() => { onSelect(item.id, item.nome); onClose() }}
                                    style={{
                                        padding: "10px 16px",
                                        borderBottom: "1px solid var(--ibm-gray-10)",
                                        cursor: "pointer",
                                        background: selecionado ? "var(--ibm-blue-light)" : "#fff",
                                        display: "flex", alignItems: "center", justifyContent: "space-between",
                                    }}
                                    onMouseEnter={e => { if (!selecionado) e.currentTarget.style.background = "var(--ibm-gray-10)" }}
                                    onMouseLeave={e => { if (!selecionado) e.currentTarget.style.background = "#fff" }}
                                >
                                    <div>
                                        <div style={{ fontSize: "13px", fontWeight: selecionado ? 500 : 400, color: "var(--ibm-gray-100)" }}>
                                            {item.nome}
                                        </div>
                                        {item.descricao && (
                                            <div style={{ fontSize: "12px", color: "var(--ibm-gray-50)", marginTop: "2px" }}>
                                                {item.descricao}
                                            </div>
                                        )}
                                        {item.badge && (
                                            <span className="ibm-badge ibm-badge-blue" style={{ marginTop: "4px" }}>
                                                {item.badge}
                                            </span>
                                        )}
                                    </div>
                                    {selecionado && <Check size={16} color="var(--ibm-blue)" />}
                                </div>
                            )
                        })
                    )}
                </div>

                {/* Paginação */}
                {totalPages > 1 && (
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 0", fontSize: "12px", color: "var(--ibm-gray-70)" }}>
                        <span>{filtrados.length} resultados</span>
                        <div style={{ display: "flex", gap: "0" }}>
                            <button
                                style={{ padding: "4px 10px", border: "1px solid var(--ibm-gray-20)", background: page === 1 ? "var(--ibm-gray-10)" : "#fff", cursor: page === 1 ? "not-allowed" : "pointer", color: page === 1 ? "var(--ibm-gray-30)" : "var(--ibm-gray-70)", fontFamily: "IBM Plex Sans", borderRadius: 0, fontSize: "12px" }}
                                disabled={page === 1}
                                onClick={() => setPage(p => p - 1)}
                            >
                                ‹ Anterior
                            </button>
                            <button
                                style={{ padding: "4px 10px", border: "1px solid var(--ibm-gray-20)", background: page === totalPages ? "var(--ibm-gray-10)" : "#fff", cursor: page === totalPages ? "not-allowed" : "pointer", color: page === totalPages ? "var(--ibm-gray-30)" : "var(--ibm-gray-70)", fontFamily: "IBM Plex Sans", borderRadius: 0, fontSize: "12px" }}
                                disabled={page === totalPages}
                                onClick={() => setPage(p => p + 1)}
                            >
                                Próximo ›
                            </button>
                        </div>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    )
}