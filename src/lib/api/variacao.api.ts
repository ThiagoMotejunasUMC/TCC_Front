import { api } from "./client"
import type { Variacao } from "@/types"

export const variacaoApi = {
    listar: async (produto_id?: number): Promise<Variacao[]> => {
        const response = await api.get("/variacoes/", { params: { produto_id } })
        return response.data
    },
    listarAlertas: async (): Promise<Variacao[]> => {
        const response = await api.get("/variacoes/alertas")
        return response.data
    },
    criar: async (data: { produto_id: number; sku: string; cor?: string; atributos?: string; preco: number; quantidade_estoque?: number; estoque_minimo?: number }): Promise<Variacao> => {
        const response = await api.post("/variacoes/", data)
        return response.data
    },
    atualizar: async (id: number, data: Partial<Variacao>): Promise<Variacao> => {
        const response = await api.put(`/variacoes/${id}`, data)
        return response.data
    },
    deletar: async (id: number): Promise<void> => {
        await api.delete(`/variacoes/${id}`)
    },
}