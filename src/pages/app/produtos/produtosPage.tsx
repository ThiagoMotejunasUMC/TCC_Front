import { useState, useEffect } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { produtoApi } from "@/lib/api/produto.api"
import { fornecedorApi } from "@/lib/api/fornecedor.api"
import { categoriaApi } from "@/lib/api/categoria.api"
import type { Produto } from "@/types"
import { toast } from "sonner"
import { Plus, Pencil, Trash2, Search, Layers } from "lucide-react"
import { useAuthContext } from "@/hooks/useAuthContext"
import { useNavigate } from "react-router-dom"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import Pagination from "@/components/pagination"
import SearchDialog from "@/components/search-dialog"

const emptyForm = {
    nome: "", descricao: "", modelo: "", marca: "",
    categoria_id: "" as string | number,
    fornecedor_id: "" as string | number,
    estoque_minimo: "5" as string | number,
    garantia_meses: "" as string | number,
}

export default function ProdutosPage() {
    const queryClient = useQueryClient()
    const { isDiretor } = useAuthContext()
    const navigate = useNavigate()
    const [busca, setBusca] = useState("")
    const [page, setPage] = useState(1)
    const [pageSize, setPageSize] = useState(20)
    const [dialogOpen, setDialogOpen] = useState(false)
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
    const [editando, setEditando] = useState<Produto | null>(null)
    const [form, setForm] = useState(emptyForm)
    const [categoriaDialogOpen, setCategoriaDialogOpen] = useState(false)
    const [fornecedorDialogOpen, setFornecedorDialogOpen] = useState(false)
    const [categoriaSelecionada, setCategoriaSelecionada] = useState("")
    const [fornecedorSelecionado, setFornecedorSelecionado] = useState("")

    useEffect(() => { setPage(1) }, [busca])

    const { data: produtos = [], isLoading } = useQuery({
        queryKey: ["produtos", busca],
        queryFn: () => produtoApi.listar({ busca: busca || undefined }),
    })
    const { data: fornecedores = [] } = useQuery({
        queryKey: ["fornecedores"],
        queryFn: () => fornecedorApi.listar()
    })
    const { data: categorias = [] } = useQuery({
        queryKey: ["categorias"],
        queryFn: () => categoriaApi.listar(true)
    })

    const criarMutation = useMutation({
        mutationFn: (data: typeof emptyForm) => produtoApi.criar({
            nome: data.nome,
            descricao: data.descricao || undefined,
            modelo: data.modelo || undefined,
            marca: data.marca || undefined,
            categoria_id: data.categoria_id ? Number(data.categoria_id) : undefined,
            fornecedor_id: data.fornecedor_id ? Number(data.fornecedor_id) : undefined,
            estoque_minimo: Number(data.estoque_minimo) || 5,
            garantia_meses: data.garantia_meses ? Number(data.garantia_meses) : undefined,
        }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["produtos"] })
            toast.success("Produto cadastrado!")
            fecharDialog()
        },
        onError: () => toast.error("Erro ao cadastrar produto")
    })

    const atualizarMutation = useMutation({
        mutationFn: ({ id, data }: { id: number; data: typeof emptyForm }) => produtoApi.atualizar(id, {
            nome: data.nome,
            descricao: data.descricao || undefined,
            modelo: data.modelo || undefined,
            marca: data.marca || undefined,
            categoria_id: data.categoria_id ? Number(data.categoria_id) : undefined,
            fornecedor_id: data.fornecedor_id ? Number(data.fornecedor_id) : undefined,
            estoque_minimo: Number(data.estoque_minimo) || 5,
            garantia_meses: data.garantia_meses ? Number(data.garantia_meses) : undefined,
        }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["produtos"] })
            toast.success("Produto atualizado!")
            fecharDialog()
        },
        onError: () => toast.error("Erro ao atualizar produto")
    })

    const deletarMutation = useMutation({
        mutationFn: produtoApi.deletar,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["produtos"] })
            toast.success("Produto desativado!")
            setDeleteDialogOpen(false)
            setEditando(null)
        },
        onError: () => toast.error("Erro ao desativar produto")
    })

    const fecharDialog = () => {
        setDialogOpen(false)
        setEditando(null)
        setForm(emptyForm)
        setCategoriaSelecionada("")
        setFornecedorSelecionado("")
    }

    const handleSubmit = () => {
        if (!form.nome.trim()) { toast.warning("Nome obrigatório"); return }
        if (editando) atualizarMutation.mutate({ id: editando.id, data: form })
        else criarMutation.mutate(form)
    }

    const nomeCategoria = (id?: number) => categorias.find(c => c.id === id)?.nome
    const nomeFornecedor = (id?: number) => fornecedores.find(f => f.id === id)?.nome

    const paginados = produtos.slice((page - 1) * pageSize, page * pageSize)

    return (
        <div>
            <div className="ibm-page-header">
                <div className="ibm-page-title">Produtos</div>
                <div className="ibm-page-desc">Gerencie o catálogo de produtos eletrônicos</div>
            </div>

            <div style={{ padding: "16px" }}>
                <div className="ibm-section">
                    <div className="ibm-toolbar">
                        <div className="ibm-search">
                            <Search size={16} color="var(--ibm-gray-50)" />
                            <input
                                placeholder="Buscar produto..."
                                value={busca}
                                onChange={e => setBusca(e.target.value)}
                            />
                        </div>
                        <button
                            className="ibm-btn-primary"
                            onClick={() => {
                                setEditando(null)
                                setForm(emptyForm)
                                setCategoriaSelecionada("")
                                setFornecedorSelecionado("")
                                setDialogOpen(true)
                            }}
                            style={{ display: "flex", alignItems: "center", gap: "6px" }}
                        >
                            <Plus size={16} />Novo Produto
                        </button>
                    </div>

                    {isLoading ? (
                        <div style={{ padding: "40px", textAlign: "center", color: "var(--ibm-gray-50)" }}>Carregando...</div>
                    ) : produtos.length === 0 ? (
                        <div style={{ padding: "40px", textAlign: "center", color: "var(--ibm-gray-50)" }}>Nenhum produto encontrado</div>
                    ) : (
                        <>
                            <table className="ibm-table">
                                <thead>
                                    <tr>
                                        <th>PRODUTO</th>
                                        <th>MARCA / MODELO</th>
                                        <th>CATEGORIA</th>
                                        <th>FORNECEDOR</th>
                                        <th>EST. MÍN.</th>
                                        <th>GARANTIA</th>
                                        <th>ITENS</th>
                                        <th>STATUS</th>
                                        <th></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {paginados.map(p => (
                                        <tr key={p.id} style={{ opacity: p.ativo ? 1 : 0.5 }}>
                                            <td>
                                                <div style={{ fontWeight: 500 }}>{p.nome}</div>
                                                {p.descricao && (
                                                    <div style={{ fontSize: "12px", color: "var(--ibm-gray-50)" }}>
                                                        {p.descricao}
                                                    </div>
                                                )}
                                            </td>
                                            <td>
                                                <div style={{ fontWeight: 500 }}>{p.marca || "—"}</div>
                                                {p.modelo && (
                                                    <div style={{ fontSize: "12px", color: "var(--ibm-gray-50)" }}>
                                                        {p.modelo}
                                                    </div>
                                                )}
                                            </td>
                                            <td>
                                                {nomeCategoria(p.categoria_id)
                                                    ? <span className="ibm-badge ibm-badge-blue">{nomeCategoria(p.categoria_id)}</span>
                                                    : <span style={{ color: "var(--ibm-gray-50)" }}>—</span>}
                                            </td>
                                            <td style={{ color: "var(--ibm-gray-70)" }}>
                                                {nomeFornecedor(p.fornecedor_id) || "—"}
                                            </td>
                                            <td style={{ textAlign: "center" }}>{p.estoque_minimo}</td>
                                            <td style={{ color: "var(--ibm-gray-70)" }}>
                                                {p.garantia_meses ? `${p.garantia_meses} meses` : "—"}
                                            </td>
                                            <td>
                                                <button
                                                    className="ibm-btn-ghost"
                                                    style={{ padding: "2px 8px", height: "28px", fontSize: "12px", display: "flex", alignItems: "center", gap: "4px" }}
                                                    onClick={() => navigate(`/itens?produto_id=${p.id}`)}
                                                >
                                                    <Layers size={13} />{p.itens?.length || 0}
                                                </button>
                                            </td>
                                            <td>
                                                {p.ativo
                                                    ? <span className="ibm-badge ibm-badge-green"><span className="status-dot dot-green" />Ativo</span>
                                                    : <span className="ibm-badge ibm-badge-gray"><span className="status-dot dot-gray" />Inativo</span>}
                                            </td>
                                            <td>
                                                <div style={{ display: "flex", gap: "4px" }}>
                                                    <button
                                                        className="ibm-btn-ghost"
                                                        style={{ padding: "4px 8px", height: "32px" }}
                                                        onClick={() => {
                                                            setEditando(p)
                                                            setForm({
                                                                nome: p.nome,
                                                                descricao: p.descricao || "",
                                                                modelo: p.modelo || "",
                                                                marca: p.marca || "",
                                                                categoria_id: p.categoria_id || "",
                                                                fornecedor_id: p.fornecedor_id || "",
                                                                estoque_minimo: p.estoque_minimo,
                                                                garantia_meses: p.garantia_meses || "",
                                                            })
                                                            setCategoriaSelecionada(nomeCategoria(p.categoria_id) || "")
                                                            setFornecedorSelecionado(nomeFornecedor(p.fornecedor_id) || "")
                                                            setDialogOpen(true)
                                                        }}
                                                    >
                                                        <Pencil size={14} />
                                                    </button>
                                                    {isDiretor() && (
                                                        <button
                                                            className="ibm-btn-ghost"
                                                            style={{ padding: "4px 8px", height: "32px", color: "var(--ibm-red)" }}
                                                            onClick={() => { setEditando(p); setDeleteDialogOpen(true) }}
                                                        >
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
                                total={produtos.length}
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
                <DialogContent style={{ borderRadius: 0, maxWidth: "560px" }}>
                    <DialogHeader>
                        <DialogTitle style={{ fontFamily: "IBM Plex Sans", fontWeight: 400, fontSize: "18px" }}>
                            {editando ? "Editar Produto" : "Novo Produto"}
                        </DialogTitle>
                    </DialogHeader>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", padding: "8px 0" }}>
                        <div className="ibm-field" style={{ gridColumn: "1 / -1" }}>
                            <label className="ibm-label ibm-label-required">Nome</label>
                            <input
                                className="ibm-input"
                                value={form.nome}
                                onChange={e => setForm(f => ({ ...f, nome: e.target.value }))}
                                placeholder="Ex: iPhone 15 Pro Max"
                                style={{ width: "100%" }}
                            />
                        </div>
                        <div className="ibm-field">
                            <label className="ibm-label">Marca</label>
                            <input
                                className="ibm-input"
                                value={form.marca}
                                onChange={e => setForm(f => ({ ...f, marca: e.target.value }))}
                                placeholder="Ex: Apple"
                                style={{ width: "100%" }}
                            />
                        </div>
                        <div className="ibm-field">
                            <label className="ibm-label">Modelo</label>
                            <input
                                className="ibm-input"
                                value={form.modelo}
                                onChange={e => setForm(f => ({ ...f, modelo: e.target.value }))}
                                placeholder="Ex: A3293"
                                style={{ width: "100%" }}
                            />
                        </div>
                        <div className="ibm-field" style={{ gridColumn: "1 / -1" }}>
                            <label className="ibm-label">Descrição</label>
                            <input
                                className="ibm-input"
                                value={form.descricao}
                                onChange={e => setForm(f => ({ ...f, descricao: e.target.value }))}
                                placeholder="Descrição do produto"
                                style={{ width: "100%" }}
                            />
                        </div>

                        {/* Categoria com SearchDialog */}
                        <div className="ibm-field">
                            <label className="ibm-label">Categoria</label>
                            <button
                                type="button"
                                onClick={() => setCategoriaDialogOpen(true)}
                                style={{
                                    width: "100%",
                                    height: "40px",
                                    textAlign: "left",
                                    padding: "0 12px",
                                    background: "var(--ibm-gray-10)",
                                    border: "none",
                                    borderBottom: "1px solid var(--ibm-gray-50)",
                                    cursor: "pointer",
                                    fontSize: "14px",
                                    fontFamily: "IBM Plex Sans",
                                    color: categoriaSelecionada ? "var(--ibm-gray-100)" : "var(--ibm-gray-50)",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                }}
                            >
                                <span>{categoriaSelecionada || "Selecionar categoria..."}</span>
                                <Search size={14} color="var(--ibm-gray-50)" />
                            </button>
                        </div>

                        {/* Fornecedor com SearchDialog */}
                        <div className="ibm-field">
                            <label className="ibm-label">Fornecedor</label>
                            <button
                                type="button"
                                onClick={() => setFornecedorDialogOpen(true)}
                                style={{
                                    width: "100%",
                                    height: "40px",
                                    textAlign: "left",
                                    padding: "0 12px",
                                    background: "var(--ibm-gray-10)",
                                    border: "none",
                                    borderBottom: "1px solid var(--ibm-gray-50)",
                                    cursor: "pointer",
                                    fontSize: "14px",
                                    fontFamily: "IBM Plex Sans",
                                    color: fornecedorSelecionado ? "var(--ibm-gray-100)" : "var(--ibm-gray-50)",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                }}
                            >
                                <span>{fornecedorSelecionado || "Selecionar fornecedor..."}</span>
                                <Search size={14} color="var(--ibm-gray-50)" />
                            </button>
                        </div>

                        <div className="ibm-field">
                            <label className="ibm-label">Estoque mínimo</label>
                            <input
                                type="number"
                                className="ibm-input"
                                value={form.estoque_minimo}
                                onChange={e => setForm(f => ({ ...f, estoque_minimo: e.target.value }))}
                                min={0}
                                style={{ width: "100%" }}
                            />
                        </div>
                        <div className="ibm-field">
                            <label className="ibm-label">Garantia (meses)</label>
                            <input
                                type="number"
                                className="ibm-input"
                                value={form.garantia_meses}
                                onChange={e => setForm(f => ({ ...f, garantia_meses: e.target.value }))}
                                min={0}
                                placeholder="Ex: 12"
                                style={{ width: "100%" }}
                            />
                        </div>
                    </div>
                    <DialogFooter style={{ gap: 0 }}>
                        <button className="ibm-btn-secondary" onClick={fecharDialog}>Cancelar</button>
                        <button
                            className="ibm-btn-primary"
                            onClick={handleSubmit}
                            disabled={criarMutation.isPending || atualizarMutation.isPending}
                        >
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
                        Deseja desativar o produto <strong>{editando?.nome}</strong>?
                    </p>
                    <DialogFooter style={{ gap: 0 }}>
                        <button className="ibm-btn-secondary" onClick={() => setDeleteDialogOpen(false)}>Cancelar</button>
                        <button
                            className="ibm-btn-danger"
                            onClick={() => editando && deletarMutation.mutate(editando.id)}
                            disabled={deletarMutation.isPending}
                        >
                            {deletarMutation.isPending ? "Desativando..." : "Desativar"}
                        </button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* SearchDialogs fora do Dialog principal */}
            <SearchDialog
                open={categoriaDialogOpen}
                onClose={() => setCategoriaDialogOpen(false)}
                onSelect={(id, nome) => {
                    setForm(f => ({ ...f, categoria_id: id }))
                    setCategoriaSelecionada(nome)
                }}
                titulo="Selecionar Categoria"
                items={categorias.map(c => ({
                    id: c.id,
                    nome: c.nome,
                    descricao: c.descricao,
                }))}
                selectedId={form.categoria_id}
            />

            <SearchDialog
                open={fornecedorDialogOpen}
                onClose={() => setFornecedorDialogOpen(false)}
                onSelect={(id, nome) => {
                    setForm(f => ({ ...f, fornecedor_id: id }))
                    setFornecedorSelecionado(nome)
                }}
                titulo="Selecionar Fornecedor"
                items={fornecedores.map(f => ({
                    id: f.id,
                    nome: f.nome,
                    descricao: f.cidade ? `${f.cidade}/${f.estado}` : undefined,
                }))}
                selectedId={form.fornecedor_id}
            />
        </div>
    )
}