import { api } from "./client"
import type { Fornecedor } from "@/types"

export const fornecedorApi = {
    listar: async (busca?: string): Promise<Fornecedor[]> => {
        const response = await api.get("/fornecedores/", { params: { busca } })
        return response.data
    },
    obter: async (id: number): Promise<Fornecedor> => {
        const response = await api.get(`/fornecedores/${id}`)
        return response.data
    },
    criar: async (data: Partial<Fornecedor>): Promise<Fornecedor> => {
        const response = await api.post("/fornecedores/", data)
        return response.data
    },
    atualizar: async (id: number, data: Partial<Fornecedor>): Promise<Fornecedor> => {
        const response = await api.put(`/fornecedores/${id}`, data)
        return response.data
    },
    deletar: async (id: number): Promise<void> => {
        await api.delete(`/fornecedores/${id}`)
    },
}