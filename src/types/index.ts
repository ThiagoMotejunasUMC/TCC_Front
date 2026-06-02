export interface Usuario {
    id: number
    nome: string
    email: string
    cargo: "operador" | "diretor" | "admin"
    ativo: boolean
    primeiro_acesso: boolean
    criado_em: string
}

export interface Categoria {
    id: number
    nome: string
    descricao?: string
    ativo: boolean
    criado_em: string
}

export interface Fornecedor {
    id: number
    nome: string
    cnpj?: string
    email?: string
    telefone?: string
    celular?: string
    site?: string
    observacao?: string
    cep?: string
    logradouro?: string
    numero?: string
    complemento?: string
    bairro?: string
    cidade?: string
    estado?: string
    ativo: boolean
    criado_em: string
}

export interface Produto {
    id: number
    nome: string
    descricao?: string
    modelo?: string
    marca?: string
    categoria_id?: number
    fornecedor_id?: number
    estoque_minimo: number
    garantia_meses?: number
    ativo: boolean
    criado_em: string
    itens?: Item[]
}

export interface Item {
    id: number
    produto_id: number
    espaco_id?: number
    numero_serie: string
    cor?: string
    voltagem?: string
    condicao: string
    altura_cm?: number
    largura_cm?: number
    profundidade_cm?: number
    peso_kg?: number
    volume_m3?: number
    preco_custo: number
    preco_venda: number
    status: string
    localizacao?: string
    observacao?: string
    ativo: boolean
    criado_em: string
    atualizado_em: string
}

export interface Movimentacao {
    id: number
    item_id: number
    usuario_id: number
    tipo: string
    motivo?: string
    status_anterior?: string
    status_novo?: string
    observacao?: string
    criado_em: string
}

export interface AlertaEstoque {
    produto_id: number
    produto_nome: string
    quantidade_disponivel: number
    estoque_minimo: number
}

export interface TokenResponse {
    access_token: string
    refresh_token: string
    token_type: string
    primeiro_acesso: boolean
}

export interface ViaCepResponse {
    cep: string
    logradouro: string
    bairro: string
    cidade: string
    estado: string
}