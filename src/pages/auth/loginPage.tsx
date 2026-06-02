import { useState } from "react"
import { useNavigate, Link } from "react-router-dom"
import { useAuthContext } from "@/hooks/useAuthContext"
import { authApi } from "@/lib/api/auth.api"

export default function LoginPage() {
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)
    const { login } = useAuthContext()
    const navigate = useNavigate()

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setError("")
        setLoading(true)
        try {
            const response = await authApi.login(email, password)
            await login(response.access_token, response.refresh_token)
            navigate("/dashboard")
        } catch {
            setError("E-mail ou senha incorretos. Tente novamente.")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div style={{
            minHeight: "100vh",
            display: "flex",
            fontFamily: "'IBM Plex Sans', sans-serif",
            background: "var(--ibm-gray-10)"
        }}>
            {/* Left panel */}
            <div style={{
                width: "400px",
                background: "var(--ibm-gray-100)",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                padding: "40px",
                flexShrink: 0
            }}>
                <div>
                    <div style={{ color: "#fff", fontSize: "24px", fontWeight: 600, marginBottom: "8px" }}>
                        SGE
                    </div>
                    <div style={{ color: "var(--ibm-gray-50)", fontSize: "14px" }}>
                        Sistema de Gerenciamento de Estoque
                    </div>
                </div>
                <div>
                    <div style={{ color: "var(--ibm-gray-30)", fontSize: "28px", fontWeight: 300, lineHeight: 1.3, marginBottom: "16px" }}>
                        Controle completo do seu estoque de eletrônicos
                    </div>
                    <div style={{ color: "var(--ibm-gray-50)", fontSize: "13px", lineHeight: 1.6 }}>
                        Rastreie cada unidade física com número de série, gerencie movimentações e monitore alertas em tempo real.
                    </div>
                </div>
                <div style={{ color: "var(--ibm-gray-70)", fontSize: "12px" }}>
                    © 2026 SGE — Universidade de Mogi das Cruzes
                </div>
            </div>

            {/* Right panel */}
            <div style={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "40px"
            }}>
                <div style={{ width: "100%", maxWidth: "400px" }}>
                    <div style={{ marginBottom: "32px" }}>
                        <h1 style={{ fontSize: "28px", fontWeight: 400, color: "var(--ibm-gray-100)", marginBottom: "8px" }}>
                            Entrar no sistema
                        </h1>
                        <p style={{ fontSize: "14px", color: "var(--ibm-gray-70)" }}>
                            Use suas credenciais para acessar o SGE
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

                        <div className="ibm-field">
                            <label className="ibm-label ibm-label-required" htmlFor="password">Senha</label>
                            <input
                                id="password"
                                type="password"
                                className="ibm-input"
                                placeholder="••••••••"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                required
                                style={{ width: "100%" }}
                            />
                        </div>

                        {error && (
                            <div className="ibm-notification-error">
                                <span>⚠</span>
                                {error}
                            </div>
                        )}

                        <div style={{ display: "flex", justifyContent: "flex-end" }}>
                            <Link
                                to="/esqueci-senha"
                                style={{ fontSize: "13px", color: "var(--ibm-blue)", textDecoration: "none" }}
                            >
                                Esqueci minha senha
                            </Link>
                        </div>

                        <button
                            type="submit"
                            className="ibm-btn-primary"
                            disabled={loading}
                            style={{ width: "100%", justifyContent: "center" }}
                        >
                            {loading ? "Autenticando..." : "Entrar"}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    )
}