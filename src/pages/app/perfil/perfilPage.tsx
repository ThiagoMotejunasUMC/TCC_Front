import { useState } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { usuarioApi } from "@/lib/api/usuario.api"
import { useAuthContext } from "@/hooks/useAuthContext"
import { toast } from "sonner"
import { CheckCircle, XCircle, User, Lock, Shield } from "lucide-react"

const cargoConfig: Record<string, { label: string; color: string }> = {
    admin: { label: "Administrador", color: "var(--ibm-red)" },
    diretor: { label: "Diretor", color: "var(--ibm-blue)" },
    operador: { label: "Operador", color: "var(--ibm-gray-70)" },
}

export default function PerfilPage() {
    const { usuario } = useAuthContext()
    const queryClient = useQueryClient()

    const [formPerfil, setFormPerfil] = useState({
        nome: usuario?.nome || "",
        email: usuario?.email || "",
    })

    const [formSenha, setFormSenha] = useState({
        senha_atual: "", nova_senha: "", confirmar_senha: "",
    })

    const [erroSenha, setErroSenha] = useState("")

    const atualizarPerfilMutation = useMutation({
        mutationFn: () => usuarioApi.atualizarMe({ nome: formPerfil.nome, email: formPerfil.email }),
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["usuarios"] }); toast.success("Perfil atualizado!") },
        onError: () => toast.error("Erro ao atualizar perfil")
    })

    const atualizarSenhaMutation = useMutation({
        mutationFn: () => usuarioApi.atualizarSenha({ senha_atual: formSenha.senha_atual, nova_senha: formSenha.nova_senha }),
        onSuccess: () => {
            setFormSenha({ senha_atual: "", nova_senha: "", confirmar_senha: "" })
            setErroSenha("")
            toast.success("Senha alterada com sucesso!")
        },
        onError: () => { setErroSenha("Senha atual incorreta ou nova senha inválida"); toast.error("Erro ao alterar senha") }
    })

    const handleSenha = () => {
        setErroSenha("")
        if (formSenha.nova_senha !== formSenha.confirmar_senha) { setErroSenha("As senhas não coincidem"); toast.warning("As senhas não coincidem"); return }
        atualizarSenhaMutation.mutate()
    }

    const validacoes = [
        { label: "Mínimo 8 caracteres", ok: formSenha.nova_senha.length >= 8 },
        { label: "Letra maiúscula", ok: /[A-Z]/.test(formSenha.nova_senha) },
        { label: "Letra minúscula", ok: /[a-z]/.test(formSenha.nova_senha) },
        { label: "Número", ok: /\d/.test(formSenha.nova_senha) },
        { label: "Caractere especial", ok: /[!@#$%^&*(),.?\":{}|<>]/.test(formSenha.nova_senha) },
        { label: "Senhas coincidem", ok: formSenha.nova_senha === formSenha.confirmar_senha && formSenha.nova_senha.length > 0 },
    ]

    const cargo = cargoConfig[usuario?.cargo || ""] || { label: usuario?.cargo || "", color: "var(--ibm-gray-70)" }
    const initials = usuario?.nome?.split(" ").slice(0, 2).map(n => n[0]).join("").toUpperCase() || "U"

    return (
        <div>
            <div className="ibm-page-header">
                <div className="ibm-page-title">Meu Perfil</div>
                <div className="ibm-page-desc">Gerencie suas informações pessoais e credenciais de acesso</div>
            </div>

            <div style={{ padding: "16px", display: "flex", flexDirection: "column", gap: "16px", maxWidth: "720px" }}>
                {/* User card */}
                <div className="ibm-section" style={{ padding: "20px", display: "flex", alignItems: "center", gap: "16px" }}>
                    <div style={{
                        width: "56px", height: "56px", borderRadius: "50%",
                        background: cargo.color,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        color: "#fff", fontSize: "20px", fontWeight: 600, flexShrink: 0
                    }}>
                        {initials}
                    </div>
                    <div style={{ flex: 1 }}>
                        <div style={{ fontSize: "18px", fontWeight: 500 }}>{usuario?.nome}</div>
                        <div style={{ fontSize: "13px", color: "var(--ibm-gray-70)", marginTop: "2px" }}>{usuario?.email}</div>
                        <div style={{ marginTop: "6px", display: "flex", alignItems: "center", gap: "6px" }}>
                            <Shield size={14} color={cargo.color} />
                            <span style={{ fontSize: "13px", color: cargo.color, fontWeight: 500 }}>{cargo.label}</span>
                        </div>
                    </div>
                </div>

                {/* Dados pessoais */}
                <div className="ibm-section">
                    <div className="ibm-section-header">
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                            <User size={16} color="var(--ibm-gray-70)" />
                            <span className="ibm-section-title">Dados Pessoais</span>
                        </div>
                    </div>
                    <div style={{ padding: "20px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                        <div className="ibm-field">
                            <label className="ibm-label">Nome</label>
                            <input className="ibm-input" value={formPerfil.nome} onChange={e => setFormPerfil(f => ({ ...f, nome: e.target.value }))} style={{ width: "100%" }} />
                        </div>
                        <div className="ibm-field">
                            <label className="ibm-label">E-mail</label>
                            <input type="email" className="ibm-input" value={formPerfil.email} onChange={e => setFormPerfil(f => ({ ...f, email: e.target.value }))} style={{ width: "100%" }} />
                        </div>
                        <div style={{ gridColumn: "1 / -1", display: "flex", justifyContent: "flex-end" }}>
                            <button className="ibm-btn-primary" onClick={() => atualizarPerfilMutation.mutate()} disabled={atualizarPerfilMutation.isPending}>
                                {atualizarPerfilMutation.isPending ? "Salvando..." : "Salvar alterações"}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Alterar senha */}
                <div className="ibm-section">
                    <div className="ibm-section-header">
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                            <Lock size={16} color="var(--ibm-gray-70)" />
                            <span className="ibm-section-title">Alterar Senha</span>
                        </div>
                    </div>
                    <div style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "16px" }}>
                        <div className="ibm-field">
                            <label className="ibm-label">Senha atual</label>
                            <input type="password" className="ibm-input" value={formSenha.senha_atual} onChange={e => setFormSenha(f => ({ ...f, senha_atual: e.target.value }))} placeholder="••••••••" style={{ width: "100%" }} />
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                            <div className="ibm-field">
                                <label className="ibm-label">Nova senha</label>
                                <input type="password" className="ibm-input" value={formSenha.nova_senha} onChange={e => setFormSenha(f => ({ ...f, nova_senha: e.target.value }))} placeholder="••••••••" style={{ width: "100%" }} />
                            </div>
                            <div className="ibm-field">
                                <label className="ibm-label">Confirmar nova senha</label>
                                <input type="password" className="ibm-input" value={formSenha.confirmar_senha} onChange={e => setFormSenha(f => ({ ...f, confirmar_senha: e.target.value }))} placeholder="••••••••" style={{ width: "100%" }} />
                            </div>
                        </div>

                        {formSenha.nova_senha.length > 0 && (
                            <div style={{ background: "var(--ibm-gray-10)", padding: "12px 16px", borderLeft: "3px solid var(--ibm-blue)" }}>
                                <div style={{ fontSize: "12px", fontWeight: 600, color: "var(--ibm-gray-70)", marginBottom: "8px", letterSpacing: ".32px" }}>
                                    REQUISITOS ISO 27001
                                </div>
                                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "4px" }}>
                                    {validacoes.map(v => (
                                        <div key={v.label} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                                            {v.ok
                                                ? <CheckCircle size={13} color="var(--ibm-green)" />
                                                : <XCircle size={13} color="var(--ibm-red)" />
                                            }
                                            <span style={{ fontSize: "12px", color: v.ok ? "var(--ibm-green)" : "var(--ibm-gray-50)" }}>{v.label}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {erroSenha && (
                            <div className="ibm-notification-error">{erroSenha}</div>
                        )}

                        <div style={{ display: "flex", justifyContent: "flex-end" }}>
                            <button className="ibm-btn-primary" onClick={handleSenha} disabled={atualizarSenhaMutation.isPending}>
                                {atualizarSenhaMutation.isPending ? "Alterando..." : "Alterar senha"}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}