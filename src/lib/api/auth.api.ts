import { api } from "./client"
import type { TokenResponse } from "@/types"

export const authApi = {
    login: async (email: string, password: string): Promise<TokenResponse> => {
        const response = await api.post("/auth/login", { 
            email: email, 
            password: password 
        })
        return response.data
    },
}