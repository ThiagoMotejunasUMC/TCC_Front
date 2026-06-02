import { api } from "./client"
import type { Movimentacao } from "@/types"

export const movimentacaoApi = {
    listar: async (params?: { tipo?: string; item_id?: number; skip?: number; limit?: number }): Promise<Movimentacao[]> => {
        const response = await api.get("/movimentacoes/", { params })
        return response.data
    },
    registrar: async (data: {
        item_id: number
        tipo: string
        motivo?: string
        observacao?: string
    }): Promise<Movimentacao> => {
        const response = await api.post("/movimentacoes/", data)
        return response.data
    },
    exportarCsv: async (): Promise<void> => {
        const response = await api.get("/movimentacoes/exportar/csv", { responseType: "blob" })
        const url = window.URL.createObjectURL(new Blob([response.data]))
        const link = document.createElement("a")
        link.href = url
        link.setAttribute("download", "movimentacoes_sge.csv")
        document.body.appendChild(link)
        link.click()
        link.remove()
    },
}