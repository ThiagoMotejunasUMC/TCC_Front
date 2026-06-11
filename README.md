# SGE — Frontend

Interface web do Sistema de Gerenciamento de Estoque para lojas varejistas de eletrônicos, construída com React e TypeScript.

## Objetivo

O SGE oferece uma interface completa para o controle granular de estoque, com rastreabilidade individual por número de série, dashboard com indicadores e gráficos, controle de espaços físicos, notificações automáticas de estoque mínimo e controle de acesso por cargo.

---

## Tecnologias

| Tecnologia | Versão | Finalidade |
|---|---|---|
| React | 18+ | Biblioteca de interface |
| TypeScript | 5+ | Tipagem estática |
| Vite | 5+ | Bundler e servidor de desenvolvimento |
| TanStack Query | 5+ | Gerenciamento de estado assíncrono e cache |
| Axios | 1+ | Cliente HTTP com interceptors JWT |
| React Router DOM | 6+ | Roteamento e rotas protegidas |
| shadcn/ui | — | Componentes de UI (Dialog, Select, etc.) |
| Recharts | 2+ | Gráficos de barras e rosca |
| Sonner | — | Notificações toast |
| date-fns | 3+ | Formatação de datas em pt-BR |
| Lucide React | — | Ícones |
| IBM Carbon Design System | — | Referência visual (CSS customizado) |

---

## Pré-requisitos

- Node.js 20 ou superior
- npm 10 ou superior
- Backend do SGE rodando em http://localhost:8000

---

## Configuração

### 1. Clone o repositório

```bash
git clone https://github.com/ThiagoMotejunasUMC/TCC_Front.git
cd TCC_Front
```

### 2. Instale as dependências

```bash
npm install --legacy-peer-deps
```

> A flag `--legacy-peer-deps` é necessária devido à compatibilidade de versões entre algumas dependências do shadcn/ui.


## Inicialização

```bash
npm run dev
```

- **Frontend:** http://localhost:5173

> O backend precisa estar rodando em http://localhost:8000 antes de iniciar o frontend.

---

## Estrutura de diretórios

```
frontend/src/
├── lib/
│   └── api/                  # Funções de comunicação com o backend
│       ├── client.ts         # Instância do Axios com interceptors JWT
│       ├── produto.api.ts
│       ├── item.api.ts
│       └── ...               # Um arquivo por entidade
│
├── types/
│   └── index.ts              # Interfaces TypeScript de todas as entidades
│
├── context/
│   └── authContext.tsx       # Estado global de autenticação
│
├── hooks/
│   └── useAuthContext.ts     # Hook para consumir o contexto de auth
│
├── components/               # Componentes reutilizáveis
│   ├── pagination.tsx        # Paginação client-side
│   └── search-dialog.tsx     # Dialog de busca com paginação
│
├── routes/
│   └── appRouter.tsx         # Definição de rotas públicas e protegidas
│
└── pages/
    ├── auth/                 # Páginas públicas
    │   ├── loginPage.tsx
    │   ├── primeiroAcessoPage.tsx
    │   └── recuperacaoSenhaPage.tsx
    └── app/                  # Páginas protegidas
        ├── dashboard/
        ├── categorias/
        ├── produtos/
        ├── itens/
        ├── fornecedores/
        ├── espacos/
        ├── movimentacoes/
        ├── usuarios/
        └── perfil/
```

---

## Módulos disponíveis

| Módulo | Rota | Cargo mínimo |
|---|---|---|
| Dashboard | `/dashboard` | Operador |
| Categorias | `/categorias` | Operador |
| Produtos | `/produtos` | Operador |
| Itens | `/itens` | Operador |
| Fornecedores | `/fornecedores` | Operador |
| Espaços Físicos | `/espacos` | Operador |
| Movimentações | `/movimentacoes` | Operador |
| Usuários | `/usuarios` | Administrador |
| Perfil | `/perfil` | Todos |

---

## Autenticação

O frontend utiliza JWT com dois tokens armazenados no `localStorage`:

- **access_token** — enviado automaticamente em todas as requisições via interceptor do Axios
- **refresh_token** — utilizado para renovar o access_token expirado de forma transparente

O interceptor de resposta detecta o status HTTP 401, renova o token automaticamente e reexecuta a requisição original sem interromper a experiência do usuário.

---

## Controle de acesso

A visibilidade de menus, botões e rotas é controlada dinamicamente pelas funções `isAdmin()` e `isDiretor()` do `AuthContext`, com base no cargo armazenado no token JWT. A autorização definitiva é sempre verificada pelo backend em cada requisição.

| Cargo | Visibilidade adicional |
|---|---|
| **Operador** | Acesso às operações do dia a dia |
| **Diretor** | Botões de exclusão + exportação CSV |
| **Administrador** | Módulo de usuários + todas as permissões |

---

## Credenciais padrão (ambiente de desenvolvimento)

| Campo | Valor |
|---|---|
| E-mail | admin@sge.com |
| Senha | Admin@123 |

---

## Licença

Projeto acadêmico — Universidade de Mogi das Cruzes (UMC), 2026.
