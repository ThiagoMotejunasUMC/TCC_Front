import { api } from "./client"
import type { Produto } from "@/types"

export const produtoApi = {
    listar: async (params?: { busca?: string; categoria?: string; skip?: number; limit?: number }): Promise<Produto[]> => {
        const response = await api.get("/produtos/", { params })
        return response.data
    },
    obter: async (id: number): Promise<Produto> => {
        const response = await api.get(`/produtos/${id}`)
        return response.data
    },
    criar: async (data: { nome: string; descricao?: string; categoria?: string; fornecedor_id?: number }): Promise<Produto> => {
        const response = await api.post("/produtos/", data)
        return response.data
    },
    atualizar: async (id: number, data: Partial<Produto>): Promise<Produto> => {
        const response = await api.put(`/produtos/${id}`, data)
        return response.data
    },
    deletar: async (id: number): Promise<void> => {
        await api.delete(`/produtos/${id}`)
    },
}