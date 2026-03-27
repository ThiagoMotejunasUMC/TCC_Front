import { api } from "./client"
import type { Usuario } from "@/types"

export const usuarioApi = {
    listar: async (): Promise<Usuario[]> => {
        const response = await api.get("/usuarios/")
        return response.data
    },
    obterMe: async (): Promise<Usuario> => {
        const response = await api.get("/usuarios/me")
        return response.data
    },
    criar: async (data: { nome: string; email: string; senha: string; cargo: string }): Promise<Usuario> => {
        const response = await api.post("/usuarios/", data)
        return response.data
    },
    atualizar: async (id: number, data: Partial<Usuario>): Promise<Usuario> => {
        const response = await api.put(`/usuarios/${id}`, data)
        return response.data
    },
    atualizarMe: async (data: { nome?: string; email?: string }): Promise<Usuario> => {
        const response = await api.put("/usuarios/me", data)
        return response.data
    },
    atualizarSenha: async (data: { senha_atual: string; nova_senha: string }): Promise<void> => {
        await api.put("/usuarios/me/senha", data)
    },
    deletar: async (id: number): Promise<void> => {
        await api.delete(`/usuarios/${id}`)
    },
}