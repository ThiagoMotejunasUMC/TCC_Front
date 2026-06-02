import { api } from "./client"
import type { Item, AlertaEstoque } from "@/types"

export const itemApi = {
    listar: async (params?: { produto_id?: number; status?: string; skip?: number; limit?: number }): Promise<Item[]> => {
        const response = await api.get("/itens/", { params })
        return response.data
    },
    listarAlertas: async (): Promise<AlertaEstoque[]> => {
        const response = await api.get("/itens/alertas")
        return response.data
    },
    obter: async (id: number): Promise<Item> => {
        const response = await api.get(`/itens/${id}`)
        return response.data
    },
    criar: async (data: {
        produto_id: number
        espaco_id?: number
        numero_serie: string
        cor?: string
        voltagem?: string
        condicao?: string
        altura_cm?: number
        largura_cm?: number
        profundidade_cm?: number
        peso_kg?: number
        preco_custo: number
        preco_venda: number
        localizacao?: string
        observacao?: string
    }): Promise<Item> => {
        const response = await api.post("/itens/", data)
        return response.data
    },
    atualizar: async (id: number, data: Partial<Item>): Promise<Item> => {
        const response = await api.put(`/itens/${id}`, data)
        return response.data
    },
    deletar: async (id: number): Promise<Item> => {
        const response = await api.delete(`/itens/${id}`)
        return response.data
    },
}