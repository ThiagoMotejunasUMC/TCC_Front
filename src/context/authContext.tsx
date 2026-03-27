import { createContext, useState, useEffect } from "react"
import type { ReactNode } from "react"
import type { Usuario } from "@/types"
import { usuarioApi } from "@/lib/api/usuario.api"

interface AuthContextType {
    usuario: Usuario | null
    loading: boolean
    login: (access_token: string, refresh_token: string) => Promise<void>
    logout: () => void
    isAdmin: () => boolean
    isDiretor: () => boolean
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType)

function AuthProvider({ children }: { children: ReactNode }) {
    const [usuario, setUsuario] = useState<Usuario | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const token = localStorage.getItem("access_token")
        if (token) {
            usuarioApi.obterMe()
                .then(setUsuario)
                .catch(() => {
                    localStorage.removeItem("access_token")
                    localStorage.removeItem("refresh_token")
                })
                .finally(() => setLoading(false))
        } else {
            setLoading(false)
        }
    }, [])

    const login = async (access_token: string, refresh_token: string) => {
        localStorage.setItem("access_token", access_token)
        localStorage.setItem("refresh_token", refresh_token)
        const user = await usuarioApi.obterMe()
        setUsuario(user)
    }

    const logout = () => {
        localStorage.removeItem("access_token")
        localStorage.removeItem("refresh_token")
        setUsuario(null)
        window.location.href = "/login"
    }

    const isAdmin = () => usuario?.cargo === "admin"
    const isDiretor = () => usuario?.cargo === "admin" || usuario?.cargo === "diretor"

    return (
        <AuthContext.Provider value={{ usuario, loading, login, logout, isAdmin, isDiretor }}>
            {children}
        </AuthContext.Provider>
    )
}

export { AuthContext, AuthProvider }