import { api } from "./client"
import type { ViaCepResponse } from "@/types"

export const viacepApi = {
    buscar: async (cep: string): Promise<ViaCepResponse> => {
        const response = await api.get(`/viacep/${cep}`)
        return response.data
    },
}