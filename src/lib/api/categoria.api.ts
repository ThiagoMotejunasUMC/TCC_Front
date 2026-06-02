import { api } from "./client"
import type { Categoria } from "@/types"

export const categoriaApi = {
    listar: async (apenas_ativas?: boolean): Promise<Categoria[]> => {
        const response = await api.get("/categorias/", { params: { apenas_ativas } })
        return response.data
    },
    obter: async (id: number): Promise<Categoria> => {
        const response = await api.get(`/categorias/${id}`)
        return response.data
    },
    criar: async (data: { nome: string; descricao?: string }): Promise<Categoria> => {
        const response = await api.post("/categorias/", data)
        return response.data
    },
    atualizar: async (id: number, data: Partial<Categoria>): Promise<Categoria> => {
        const response = await api.put(`/categorias/${id}`, data)
        return response.data
    },
    deletar: async (id: number): Promise<Categoria> => {
        const response = await api.delete(`/categorias/${id}`)
        return response.data
    },
}