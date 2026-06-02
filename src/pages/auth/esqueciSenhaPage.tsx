import { useState } from "react"
import { Link } from "react-router-dom"
import { api } from "@/lib/api/client"
import { toast } from "sonner"
import { ArrowLeft, Mail, CheckCircle } from "lucide-react"

export default function EsqueciSenhaPage() {
    const [email, setEmail] = useState("")
    const [loading, setLoading] = useState(false)
    const [enviado, setEnviado] = useState(false)

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setLoading(true)
        try {
            await api.post("/auth/esqueci-senha", { email })
            setEnviado(true)
        } catch {
            toast.error("Erro ao processar solicitação. Tente novamente.")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div style={{
            minHeight: "100vh", display: "flex",
            fontFamily: "'IBM Plex Sans', sans-serif",
            background: "var(--ibm-gray-10)"
        }}>
            {/* Left panel */}
            <div style={{
                width: "400px", background: "var(--ibm-gray-100)",
                display: "flex", flexDirection: "column",
                justifyContent: "space-between", padding: "40px", flexShrink: 0
            }}>
                <div>
                    <div style={{ color: "#fff", fontSize: "24px", fontWeight: 600, marginBottom: "8px" }}>SGE</div>
                    <div style={{ color: "var(--ibm-gray-50)", fontSize: "14px" }}>Sistema de Gerenciamento de Estoque</div>
                </div>
                <div>
                    <div style={{ color: "var(--ibm-gray-30)", fontSize: "28px", fontWeight: 300, lineHeight: 1.3, marginBottom: "16px" }}>
                        Recuperação de acesso ao sistema
                    </div>
                    <div style={{ color: "var(--ibm-gray-50)", fontSize: "13px", lineHeight: 1.6 }}>
                        Informe seu e-mail cadastrado para receber as instruções de redefinição de senha.
                    </div>
                </div>
                <div style={{ color: "var(--ibm-gray-70)", fontSize: "12px" }}>
                    © 2026 SGE — Universidade de Mogi das Cruzes
                </div>
            </div>

            {/* Right panel */}
            <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "40px" }}>
                <div style={{ width: "100%", maxWidth: "400px" }}>
                    {enviado ? (
                        <div style={{ textAlign: "center", display: "flex", flexDirection: "column", gap: "16px", alignItems: "center" }}>
                            <div style={{
                                width: "64px", height: "64px", borderRadius: "50%",
                                background: "var(--ibm-green-light)",
                                display: "flex", alignItems: "center", justifyContent: "center"
                            }}>
                                <CheckCircle size={32} color="var(--ibm-green)" />
                            </div>
                            <div>
                                <h2 style={{ fontSize: "20px", fontWeight: 400, marginBottom: "8px" }}>E-mail enviado</h2>
                                <p style={{ fontSize: "14px", color: "var(--ibm-gray-70)", lineHeight: 1.6 }}>
                                    Se o e-mail estiver cadastrado no sistema, você receberá as instruções de recuperação em breve. Verifique também sua caixa de spam.
                                </p>
                            </div>
                            <Link to="/login" style={{ textDecoration: "none", width: "100%" }}>
                                <button className="ibm-btn-secondary" style={{ width: "100%", justifyContent: "center", display: "flex", alignItems: "center", gap: "6px" }}>
                                    <ArrowLeft size={16} />Voltar para o login
                                </button>
                            </Link>
                        </div>
                    ) : (
                        <>
                            <div style={{ marginBottom: "32px" }}>
                                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "16px" }}>
                                    <Mail size={24} color="var(--ibm-blue)" />
                                    <h1 style={{ fontSize: "24px", fontWeight: 400, color: "var(--ibm-gray-100)" }}>Recuperar senha</h1>
                                </div>
                                <p style={{ fontSize: "14px", color: "var(--ibm-gray-70)", lineHeight: 1.6 }}>
                                    Informe o e-mail associado à sua conta e enviaremos as instruções para redefinição de senha.
                                </p>
                            </div>

                            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                                <div className="ibm-field">
                                    <label className="ibm-label ibm-label-required" htmlFor="email">E-mail</label>
                                    <input
                                        id="email"
                                        type="email"
                                        className="ibm-input"
                                        placeholder="seu@email.com"
                                        value={email}
                                        onChange={e => setEmail(e.target.value)}
                                        required
                                        style={{ width: "100%" }}
                                    />
                                </div>

                                <button type="submit" className="ibm-btn-primary" disabled={loading} style={{ width: "100%", justifyContent: "center" }}>
                                    {loading ? "Enviando..." : "Enviar instruções"}
                                </button>

                                <Link to="/login" style={{ textDecoration: "none" }}>
                                    <button type="button" className="ibm-btn-ghost" style={{ width: "100%", justifyContent: "center", display: "flex", alignItems: "center", gap: "6px" }}>
                                        <ArrowLeft size={16} />Voltar para o login
                                    </button>
                                </Link>
                            </form>
                        </>
                    )}
                </div>
            </div>
        </div>
    )
}