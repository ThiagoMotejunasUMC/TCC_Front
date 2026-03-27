export interface Usuario {
    id: number
    nome: string
    email: string
    cargo: "admin" | "diretor" | "operador"
    ativo: boolean
    criado_em: string
}

export interface Fornecedor {
    id: number
    nome: string
    cnpj?: string
    email?: string
    telefone?: string
    cep?: string
    logradouro?: string
    numero?: string
    bairro?: string
    cidade?: string
    estado?: string
    criado_em: string
}

export interface Produto {
    id: number
    nome: string
    descricao?: string
    categoria?: string
    fornecedor_id?: number
    criado_em: string
    variacoes: Variacao[]
}

export interface Variacao {
    id: number
    produto_id: number
    sku: string
    cor?: string
    atributos?: string
    preco: number
    quantidade_estoque: number
    estoque_minimo: number
    ativo: boolean
    alerta_estoque: boolean
    criado_em: string
}

export interface Movimentacao {
    id: number
    variacao_id: number
    usuario_id: number
    tipo: "entrada" | "saida"
    motivo?: string
    quantidade: number
    observacao?: string
    criado_em: string
}

export interface TokenResponse {
    access_token: string
    refresh_token: string
    token_type: string
}

export interface ViaCepResponse {
    cep: string
    logradouro: string
    bairro: string
    cidade: string
    estado: string
}