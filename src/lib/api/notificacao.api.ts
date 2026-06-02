import { api } from "./client"

export interface Notificacao {
    id: number
    usuario_id: number
    titulo: string
    mensagem: string
    tipo: string
    lida: boolean
    criado_em: string
}

export const notificacaoApi = {
    listar: async (): Promise<Notificacao[]> => {
        const { data } = await api.get("/notificacoes")
        return data
    },
    contarNaoLidas: async (): Promise<number> => {
        const { data } = await api.get("/notificacoes/nao-lidas/count")
        return data.count
    },
    marcarLida: async (id: number): Promise<void> => {
        await api.put(`/notificacoes/${id}/lida`)
    },
    marcarTodasLidas: async (): Promise<void> => {
        await api.put("/notificacoes/todas/lidas")
    },
    limparLidas: async (): Promise<void> => {
        await api.delete("/notificacoes/lidas")
    },
}