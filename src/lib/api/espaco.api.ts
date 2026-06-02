import { api } from "./client"

export interface Espaco {
    id: number
    nome: string
    descricao?: string
    largura_cm: number
    altura_cm: number
    profundidade_cm: number
    peso_max_kg: number
    volume_total_m3: number
    volume_ocupado_m3: number
    peso_ocupado_kg: number
    percentual_volume: number
    percentual_peso: number
    ativo: boolean
    criado_em: string
}

export interface EspacoOcupacao {
    espaco_id: number
    espaco_nome: string
    volume_total_m3: number
    volume_ocupado_m3: number
    peso_max_kg: number
    peso_ocupado_kg: number
    percentual_volume: number
    percentual_peso: number
    alerta_volume: boolean
    alerta_peso: boolean
    critico_volume: boolean
    critico_peso: boolean
}

export const espacoApi = {
    listar: async (): Promise<Espaco[]> => {
        const { data } = await api.get("/espacos")
        return data
    },
    obter: async (id: number): Promise<Espaco> => {
        const { data } = await api.get(`/espacos/${id}`)
        return data
    },
    ocupacao: async (id: number): Promise<EspacoOcupacao> => {
        const { data } = await api.get(`/espacos/${id}/ocupacao`)
        return data
    },
    criar: async (payload: Partial<Espaco>): Promise<Espaco> => {
        const { data } = await api.post("/espacos", payload)
        return data
    },
    atualizar: async (id: number, payload: Partial<Espaco>): Promise<Espaco> => {
        const { data } = await api.put(`/espacos/${id}`, payload)
        return data
    },
    deletar: async (id: number): Promise<Espaco> => {
        const { data } = await api.delete(`/espacos/${id}`)
        return data
    },
}