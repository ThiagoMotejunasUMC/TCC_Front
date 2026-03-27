import { useState } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { usuarioApi } from "@/lib/api/usuario.api"
import { useAuthContext } from "@/hooks/useAuthContext"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { User, Lock, CheckCircle, XCircle } from "lucide-react"

export default function PerfilPage() {
    const { usuario } = useAuthContext()
    const queryClient = useQueryClient()

    const [formPerfil, setFormPerfil] = useState({
        nome: usuario?.nome || "",
        email: usuario?.email || "",
    })

    const [formSenha, setFormSenha] = useState({
        senha_atual: "",
        nova_senha: "",
        confirmar_senha: "",
    })

    const [sucessoPerfil, setSucessoPerfil] = useState(false)
    const [sucessoSenha, setSucessoSenha] = useState(false)
    const [erroSenha, setErroSenha] = useState("")

    const atualizarPerfilMutation = useMutation({
        mutationFn: () => usuarioApi.atualizarMe({
            nome: formPerfil.nome,
            email: formPerfil.email,
        }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["usuarios"] })
            setSucessoPerfil(true)
            setTimeout(() => setSucessoPerfil(false), 3000)
        }
    })

    const atualizarSenhaMutation = useMutation({
        mutationFn: () => usuarioApi.atualizarSenha({
            senha_atual: formSenha.senha_atual,
            nova_senha: formSenha.nova_senha,
        }),
        onSuccess: () => {
            setFormSenha({ senha_atual: "", nova_senha: "", confirmar_senha: "" })
            setSucessoSenha(true)
            setErroSenha("")
            setTimeout(() => setSucessoSenha(false), 3000)
        },
        onError: () => {
            setErroSenha("Senha atual incorreta ou nova senha inválida")
        }
    })

    const handleSenha = () => {
        setErroSenha("")
        if (formSenha.nova_senha !== formSenha.confirmar_senha) {
            setErroSenha("As senhas não coincidem")
            return
        }
        if (formSenha.nova_senha.length < 8) {
            setErroSenha("A nova senha deve ter no mínimo 8 caracteres")
            return
        }
        atualizarSenhaMutation.mutate()
    }

    const validacoesSenha = [
        { label: "Mínimo 8 caracteres", ok: formSenha.nova_senha.length >= 8 },
        { label: "Letra maiúscula", ok: /[A-Z]/.test(formSenha.nova_senha) },
        { label: "Letra minúscula", ok: /[a-z]/.test(formSenha.nova_senha) },
        { label: "Número", ok: /\d/.test(formSenha.nova_senha) },
        { label: "Caractere especial", ok: /[!@#$%^&*(),.?\":{}|<>]/.test(formSenha.nova_senha) },
        { label: "Senhas coincidem", ok: formSenha.nova_senha === formSenha.confirmar_senha && formSenha.nova_senha.length > 0 },
    ]

    const corCargo = (cargo: string) => {
        if (cargo === "admin") return "destructive"
        if (cargo === "diretor") return "default"
        return "secondary"
    }

    return (
        <div className="p-6 space-y-6 max-w-2xl">
            <div>
                <h1 className="text-2xl font-bold text-gray-800">Meu Perfil</h1>
                <p className="text-sm text-gray-500">Gerencie suas informações pessoais e senha</p>
            </div>

            {/* Info do usuário */}
            <Card>
                <CardHeader className="flex flex-row items-center gap-3 pb-3">
                    <div className="w-10 h-10 rounded-full bg-gray-900 flex items-center justify-center">
                        <User size={18} className="text-white" />
                    </div>
                    <div>
                        <p className="font-medium">{usuario?.nome}</p>
                        <div className="flex items-center gap-2">
                            <p className="text-sm text-gray-400">{usuario?.email}</p>
                            <Badge variant={corCargo(usuario?.cargo || "")}>
                                {usuario?.cargo}
                            </Badge>
                        </div>
                    </div>
                </CardHeader>
            </Card>

            {/* Editar perfil */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                        <User size={16} />
                        Dados Pessoais
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-1">
                        <Label>Nome</Label>
                        <Input
                            value={formPerfil.nome}
                            onChange={e => setFormPerfil(f => ({ ...f, nome: e.target.value }))}
                            placeholder="Seu nome completo"
                        />
                    </div>
                    <div className="space-y-1">
                        <Label>E-mail</Label>
                        <Input
                            type="email"
                            value={formPerfil.email}
                            onChange={e => setFormPerfil(f => ({ ...f, email: e.target.value }))}
                            placeholder="seu@email.com"
                        />
                    </div>
                    <div className="flex items-center gap-3">
                        <Button
                            onClick={() => atualizarPerfilMutation.mutate()}
                            disabled={atualizarPerfilMutation.isPending}
                        >
                            {atualizarPerfilMutation.isPending ? "Salvando..." : "Salvar Alterações"}
                        </Button>
                        {sucessoPerfil && (
                            <span className="text-sm text-green-600 flex items-center gap-1">
                                <CheckCircle size={14} /> Perfil atualizado!
                            </span>
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* Alterar senha */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                        <Lock size={16} />
                        Alterar Senha
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-1">
                        <Label>Senha Atual</Label>
                        <Input
                            type="password"
                            value={formSenha.senha_atual}
                            onChange={e => setFormSenha(f => ({ ...f, senha_atual: e.target.value }))}
                            placeholder="••••••••"
                        />
                    </div>
                    <div className="space-y-1">
                        <Label>Nova Senha</Label>
                        <Input
                            type="password"
                            value={formSenha.nova_senha}
                            onChange={e => setFormSenha(f => ({ ...f, nova_senha: e.target.value }))}
                            placeholder="••••••••"
                        />
                    </div>
                    <div className="space-y-1">
                        <Label>Confirmar Nova Senha</Label>
                        <Input
                            type="password"
                            value={formSenha.confirmar_senha}
                            onChange={e => setFormSenha(f => ({ ...f, confirmar_senha: e.target.value }))}
                            placeholder="••••••••"
                        />
                    </div>

                    {/* Validações em tempo real */}
                    {formSenha.nova_senha.length > 0 && (
                        <div className="grid grid-cols-2 gap-1">
                            {validacoesSenha.map(v => (
                                <div key={v.label} className="flex items-center gap-1.5">
                                    {v.ok
                                        ? <CheckCircle size={13} className="text-green-500" />
                                        : <XCircle size={13} className="text-red-400" />
                                    }
                                    <span className={`text-xs ${v.ok ? "text-green-600" : "text-gray-400"}`}>
                                        {v.label}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}

                    {erroSenha && (
                        <p className="text-sm text-red-500">{erroSenha}</p>
                    )}

                    <div className="flex items-center gap-3">
                        <Button
                            onClick={handleSenha}
                            disabled={atualizarSenhaMutation.isPending}
                        >
                            {atualizarSenhaMutation.isPending ? "Alterando..." : "Alterar Senha"}
                        </Button>
                        {sucessoSenha && (
                            <span className="text-sm text-green-600 flex items-center gap-1">
                                <CheckCircle size={14} /> Senha alterada com sucesso!
                            </span>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}