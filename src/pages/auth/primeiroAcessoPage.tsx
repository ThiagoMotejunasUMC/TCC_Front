import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { api } from "@/lib/api/client"
import { useAuthContext } from "@/hooks/useAuthContext"
import { toast } from "sonner"
import { CheckCircle, XCircle, Lock, ShieldCheck } from "lucide-react"

export default function PrimeiroAcessoPage() {
    const navigate = useNavigate()
    const { logout } = useAuthContext()
    const [novaSenha, setNovaSenha] = useState("")
    const [confirmarSenha, setConfirmarSenha] = useState("")
    const [loading, setLoading] = useState(false)

    const validacoes = [
        { label: "Mínimo 8 caracteres", ok: novaSenha.length >= 8 },
        { label: "Letra maiúscula", ok: /[A-Z]/.test(novaSenha) },
        { label: "Letra minúscula", ok: /[a-z]/.test(novaSenha) },
        { label: "Número", ok: /\d/.test(novaSenha) },
        { label: "Caractere especial", ok: /[!@#$%^&*(),.?\":{}|<>]/.test(novaSenha) },
        { label: "Senhas coincidem", ok: novaSenha === confirmarSenha && novaSenha.length > 0 },
    ]

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        if (novaSenha !== confirmarSenha) { toast.warning("As senhas não coincidem"); return }
        if (!validacoes.every(v => v.ok)) { toast.warning("A senha não atende aos requisitos"); return }
        setLoading(true)
        try {
            await api.post("/auth/primeiro-acesso", { nova_senha: novaSenha })
            toast.success("Senha definida com sucesso! Faça login novamente.")
            logout()
            navigate("/login")
        } catch (e: any) {
            toast.error(e?.response?.data?.detail || "Erro ao definir senha")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div style={{ minHeight: "100vh", display: "flex", fontFamily: "'IBM Plex Sans', sans-serif", background: "var(--ibm-gray-10)" }}>
            <div style={{ width: "400px", background: "var(--ibm-gray-100)", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "40px", flexShrink: 0 }}>
                <div>
                    <div style={{ color: "#fff", fontSize: "24px", fontWeight: 600, marginBottom: "8px" }}>SGE</div>
                    <div style={{ color: "var(--ibm-gray-50)", fontSize: "14px" }}>Sistema de Gerenciamento de Estoque</div>
                </div>
                <div>
                    <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "16px" }}>
                        <ShieldCheck size={32} color="var(--ibm-blue)" />
                        <div style={{ color: "var(--ibm-gray-30)", fontSize: "24px", fontWeight: 300, lineHeight: 1.3 }}>
                            Primeiro acesso ao sistema
                        </div>
                    </div>
                    <div style={{ color: "var(--ibm-gray-50)", fontSize: "13px", lineHeight: 1.6 }}>
                        Por segurança, é necessário definir uma nova senha antes de continuar. A senha deve atender aos requisitos da norma ISO/IEC 27001.
                    </div>
                </div>
                <div style={{ color: "var(--ibm-gray-70)", fontSize: "12px" }}>© 2026 SGE — Universidade de Mogi das Cruzes</div>
            </div>

            <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "40px" }}>
                <div style={{ width: "100%", maxWidth: "440px" }}>
                    <div style={{ marginBottom: "32px", display: "flex", alignItems: "center", gap: "10px" }}>
                        <Lock size={24} color="var(--ibm-blue)" />
                        <h1 style={{ fontSize: "24px", fontWeight: 400 }}>Definir nova senha</h1>
                    </div>

                    <div style={{ background: "var(--ibm-blue-light)", borderLeft: "3px solid var(--ibm-blue)", padding: "12px 16px", marginBottom: "24px", fontSize: "13px", color: "var(--ibm-gray-100)" }}>
                        Este é seu primeiro acesso. Defina uma senha pessoal para continuar usando o sistema.
                    </div>

                    <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                        <div className="ibm-field">
                            <label className="ibm-label ibm-label-required">Nova senha</label>
                            <input type="password" className="ibm-input" value={novaSenha} onChange={e => setNovaSenha(e.target.value)} placeholder="••••••••" required style={{ width: "100%" }} />
                        </div>
                        <div className="ibm-field">
                            <label className="ibm-label ibm-label-required">Confirmar nova senha</label>
                            <input type="password" className="ibm-input" value={confirmarSenha} onChange={e => setConfirmarSenha(e.target.value)} placeholder="••••••••" required style={{ width: "100%" }} />
                        </div>

                        {novaSenha.length > 0 && (
                            <div style={{ background: "var(--ibm-gray-10)", padding: "12px 16px", borderLeft: "3px solid var(--ibm-blue)" }}>
                                <div style={{ fontSize: "12px", fontWeight: 600, color: "var(--ibm-gray-70)", marginBottom: "8px", letterSpacing: ".32px" }}>REQUISITOS ISO 27001</div>
                                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "4px" }}>
                                    {validacoes.map(v => (
                                        <div key={v.label} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                                            {v.ok ? <CheckCircle size={13} color="var(--ibm-green)" /> : <XCircle size={13} color="var(--ibm-red)" />}
                                            <span style={{ fontSize: "12px", color: v.ok ? "var(--ibm-green)" : "var(--ibm-gray-50)" }}>{v.label}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        <button type="submit" className="ibm-btn-primary" disabled={loading} style={{ width: "100%", justifyContent: "center" }}>
                            {loading ? "Definindo senha..." : "Definir senha e continuar"}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    )
}