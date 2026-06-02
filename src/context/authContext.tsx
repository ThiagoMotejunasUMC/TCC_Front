import { createContext, useState, useEffect, type ReactNode } from "react"
import { usuarioApi } from "@/lib/api/usuario.api"
import type { Usuario } from "@/types"

interface AuthContextType {
    usuario: Usuario | null
    loading: boolean
    login: (accessToken: string, refreshToken: string) => Promise<void>
    logout: () => void
    isAdmin: () => boolean
    isDiretor: () => boolean
}

export const AuthContext = createContext<AuthContextType>({} as AuthContextType)

export function AuthProvider({ children }: { children: ReactNode }) {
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

    const login = async (accessToken: string, refreshToken: string) => {
        localStorage.setItem("access_token", accessToken)
        localStorage.setItem("refresh_token", refreshToken)
        const user = await usuarioApi.obterMe()
        setUsuario(user)
    }

    const logout = () => {
        localStorage.removeItem("access_token")
        localStorage.removeItem("refresh_token")
        setUsuario(null)
    }

    const isAdmin = () => usuario?.cargo === "admin"
    const isDiretor = () => usuario?.cargo === "admin" || usuario?.cargo === "diretor"

    return (
        <AuthContext.Provider value={{ usuario, loading, login, logout, isAdmin, isDiretor }}>
            {children}
        </AuthContext.Provider>
    )
}