"use client"

import type React from "react"

import { useState, useEffect, useCallback } from "react"
import { User2, ShieldCheck, Headset, Briefcase, Wrench, Smile, ShoppingCart, Megaphone, Crown } from "lucide-react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { supabase } from "@/lib/supabase" // Importar o cliente Supabase

// Definições de tipos globais
interface Activity {
  id: string
  title: string
  description: string
  assigned_to: string[]
  priority: "alta" | "media" | "baixa"
  due_date: string // Corrigido para snake_case
  objectives: string[]
  category: string
  frequency: number
  is_recurring: boolean
  completed: boolean
  created_at: string
  status: "pendente" | "em_andamento" | "concluida" | "cancelada"
  cancellation_reason?: string // Corrigido para snake_case
  created_by: string // ID do usuário que criou a atividade
}

interface UserNote {
  id: string
  content: string
  created_at: string
  user_id: string // ID do usuário proprietário da anotação
}

// Definir o tipo para o usuário, incluindo a senha
interface AppUser {
  id: string
  name: string
  role: string
  is_admin: boolean
  password?: string // ATENÇÃO: Armazenar senhas em texto simples é INSEGURO para produção. Use hashing!
}

// Funções utilitárias
const getPriorityColor = (priority: string) => {
  switch (priority) {
    case "alta":
      return "#f44336"
    case "media":
      return "#ff9800"
    case "baixa":
      return "#4caf50"
    default:
      return "#9e9e9e"
  }
}

const getPriorityText = (priority: string) => {
  switch (priority) {
    case "alta":
      return "Alta"
    case "media":
      return "Média"
    case "baixa":
      return "Baixa"
    default:
      return "Média"
  }
}

const getUserIcon = (role: string) => {
  switch (role) {
    case "Admin":
      return <ShieldCheck className="w-6 h-6 text-white" />
    case "Atendimento":
      return <Headset className="w-6 h-6 text-white" />
    case "Gerente/Técnico":
      return <Briefcase className="w-6 h-6 text-white" />
    case "Técnico":
      return <Wrench className="w-6 h-6 text-white" />
    case "Pós-venda":
      return <Smile className="w-6 h-6 text-white" />
    case "Compras":
      return <ShoppingCart className="w-6 h-6 text-white" />
    case "Org./Marketing":
      return <Megaphone className="w-6 h-6 text-white" />
    case "CEO":
      return <Crown className="w-6 h-6 text-white" />
    default:
      return <User2 className="w-6 h-6 text-white" />
  }
}

// Componente de Login
function LoginScreen({ setCurrentUser, users }: { setCurrentUser: (userId: string) => void; users: AppUser[] }) {
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null)
  const [password, setPassword] = useState("")
  const [loginError, setLoginError] = useState<string | null>(null)

  const handleLogin = useCallback(async () => {
    const selectedUser = users.find((user) => user.id === selectedUserId)
    if (selectedUser) {
      if (selectedUser.password === password) {
        // Define o ID do usuário na sessão do Supabase para RLS
        const { error: rlsError } = await supabase.rpc("set_user_id", { user_id: selectedUser.id })
        if (rlsError) {
          console.error("Erro ao definir user_id para RLS:", rlsError)
          setLoginError("Erro de configuração de segurança. Tente novamente.")
          return
        }
        setCurrentUser(selectedUserId)
        setLoginError(null)
      } else {
        setLoginError("Senha incorreta. Tente novamente.")
      }
    } else {
      setLoginError("Usuário não encontrado.")
    }
  }, [selectedUserId, password, setCurrentUser, users])

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center p-5">
      <div className="bg-white rounded-xl p-8 shadow-xl w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-5 text-white text-2xl font-bold">
            PC
          </div>
          <h1 className="text-3xl font-bold text-blue-600 mb-2">Planet Center</h1>
          <p className="text-gray-600 text-base">Sistema de Gestão de Processos</p>
        </div>

        <div className="flex flex-col gap-3">
          {users.map((user) => (
            <button
              key={user.id}
              onClick={() => {
                setSelectedUserId(user.id)
                setPassword("") // Limpa a senha ao selecionar um usuário
                setLoginError(null)
              }}
              className={`p-4 px-5 border-2 rounded-lg bg-white cursor-pointer text-base font-medium transition-all flex items-center gap-3
                ${selectedUserId === user.id ? "border-blue-500" : "border-gray-200"}
                hover:border-blue-500 hover:bg-gray-50`}
            >
              <Avatar className="w-10 h-10">
                <AvatarFallback className={`${user.is_admin ? "bg-gray-600" : "bg-blue-500"}`}>
                  {getUserIcon(user.role)}
                </AvatarFallback>
              </Avatar>
              <div className="text-left">
                <div className="font-semibold">{user.name}</div>
                <div className="text-xs text-gray-600">{user.role}</div>
                {user.is_admin && (
                  <div className="text-xs text-gray-600 bg-gray-100 py-0.5 px-2 rounded-full inline-block mt-1">
                    Admin
                  </div>
                )}
              </div>
            </button>
          ))}

          {selectedUserId && (
            <div className="mt-5 p-5 border-2 border-blue-200 rounded-lg bg-blue-50 flex flex-col gap-4">
              <h4 className="m-0 text-lg text-blue-600">
                Login como {users.find((u) => u.id === selectedUserId)?.name}
              </h4>
              <div>
                <label className="block mb-2 font-semibold text-gray-700">Senha:</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      handleLogin()
                    }
                  }}
                  className="w-full p-3 border-2 border-gray-200 rounded-lg text-base box-border"
                />
              </div>
              {loginError && <p className="text-red-600 text-sm m-0">{loginError}</p>}
              <button
                onClick={handleLogin}
                className="py-3 px-6 bg-blue-500 text-white border-none rounded-lg cursor-pointer text-base font-medium"
              >
                Entrar
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

const categories = [
  "Atendimento Geral",
  "Manutenção Técnica",
  "Comunicação Interna",
  "Ferramentas e Controles",
  "Métricas e Relatórios",
  "Organização Visual",
  "Treinamento",
  "Compras",
  "Marketing",
  "Outros",
]

// Componente do Painel Administrativo
function AdminDashboard({
  currentUserData,
  setCurrentUser,
  activities,
  setActivities,
  users,
  setUsers,
}: {
  currentUserData: AppUser
  setCurrentUser: (userId: string | null) => void
  activities: Activity[]
  setActivities: React.Dispatch<React.SetStateAction<Activity[]>>
  users: AppUser[]
  setUsers: React.Dispatch<React.SetStateAction<AppUser[]>>
}) {
  const [showForm, setShowForm] = useState(false)
  const [showUserManagement, setShowUserManagement] = useState(false)
  const [editingUserId, setEditingUserId] = useState<string | null>(null)
  const [newPassword, setNewPassword] = useState("")
  const [passwordUpdateError, setPasswordUpdateError] = useState<string | null>(null)

  // Estados para o formulário de criação de novo usuário
  const [showCreateUserForm, setShowCreateUserForm] = useState(false)
  const [newUserName, setNewUserName] = useState("")
  const [newUserRole, setNewUserRole] = useState("Atendimento") // Default role
  const [newUserIsAdmin, setNewUserIsAdmin] = useState(false)
  const [newUserPassword, setNewUserPassword] = useState("")
  const [createUserError, setCreateUserError] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    assigned_to: [] as string[],
    priority: "media" as "alta" | "media" | "baixa",
    due_date: "", // Corrigido para snake_case
    objectives: [""],
    category: categories[0],
    frequency: 1,
    is_recurring: false,
  })

  const createActivity = useCallback(async () => {
    if (!formData.title || formData.assigned_to.length === 0) {
      alert("Título e usuários atribuídos são obrigatórios!")
      return
    }

    try {
      // Garante que o user_id está definido na sessão antes de criar a atividade
      console.log("Definindo user_id para RLS:", currentUserData.id)
      const { error: rlsError } = await supabase.rpc("set_user_id", { user_id: currentUserData.id })
      if (rlsError) {
        console.error("Erro ao definir user_id para RLS:", rlsError)
        alert("Erro de configuração de segurança. Tente fazer login novamente.")
        return
      }

      // Gera ID único mais robusto
      const uniqueId = `activity_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      console.log("ID gerado:", uniqueId)

      const newActivity: Activity = {
        id: uniqueId,
        title: formData.title,
        description: formData.description,
        assigned_to: formData.assigned_to,
        priority: formData.priority,
        due_date: formData.due_date,
        objectives: formData.objectives.filter((obj) => obj.trim() !== ""),
        category: formData.category,
        frequency: formData.frequency,
        is_recurring: formData.is_recurring,
        completed: false,
        created_at: new Date().toISOString(),
        status: "pendente",
        cancellation_reason: undefined,
        created_by: currentUserData.id,
      }

      console.log("Tentando criar atividade:", newActivity)
      console.log("Usuário atual:", currentUserData)

      const { data, error } = await supabase.from("activities").insert([newActivity]).select()

      if (error) {
        console.error("Erro ao criar atividade:", error)
        console.error("Código do erro:", error.code)
        console.error("Detalhes:", error.details)
        console.error("Hint:", error.hint)
        console.error("Message:", error.message)
        alert(`Erro ao criar atividade: ${error.message}\nCódigo: ${error.code}`)
      } else if (data) {
        console.log("Atividade criada com sucesso:", data)
        setFormData({
          title: "",
          description: "",
          assigned_to: [],
          priority: "media",
          due_date: "",
          objectives: [""],
          category: categories[0],
          frequency: 1,
          is_recurring: false,
        })
        setShowForm(false)
        alert("Atividade criada com sucesso!")
      }
    } catch (error) {
      console.error("Erro geral:", error)
      alert("Erro inesperado ao criar atividade. Verifique o console.")
    }
  }, [formData, currentUserData.id, currentUserData])

  const deleteActivity = useCallback(async (id: string) => {
    const { error } = await supabase.from("activities").delete().eq("id", id)
    if (error) {
      console.error("Erro ao deletar atividade:", error)
      alert("Erro ao deletar atividade. Verifique o console.")
    }
    // Não precisa atualizar o estado local - o realtime fará isso
  }, [])

  const addObjective = useCallback(() => {
    setFormData((prev) => ({
      ...prev,
      objectives: [...prev.objectives, ""],
    }))
  }, [])

  const updateObjective = useCallback((index: number, value: string) => {
    setFormData((prev) => ({
      ...prev,
      objectives: prev.objectives.map((obj, i) => (i === index ? value : obj)),
    }))
  }, [])

  const removeObjective = useCallback((index: number) => {
    setFormData((prev) => ({
      ...prev,
      objectives: prev.objectives.filter((_, i) => i !== index),
    }))
  }, [])

  const handleAssignedToChange = useCallback((userId: string, isChecked: boolean) => {
    setFormData((prev) => {
      const newAssignedTo = isChecked ? [...prev.assigned_to, userId] : prev.assigned_to.filter((id) => id !== userId)
      return { ...prev, assigned_to: newAssignedTo }
    })
  }, [])

  const handleUpdatePassword = useCallback(async () => {
    if (!editingUserId) return

    if (newPassword.length < 4) {
      setPasswordUpdateError("A senha deve ter pelo menos 4 caracteres.")
      return
    }

    const { error } = await supabase.from("users").update({ password: newPassword }).eq("id", editingUserId).select()

    if (error) {
      console.error("Erro ao atualizar senha:", error)
      setPasswordUpdateError("Erro ao atualizar senha. Verifique o console.")
    } else {
      // Não precisa atualizar o estado local - o realtime fará isso
      setEditingUserId(null)
      setNewPassword("")
      setPasswordUpdateError(null)
    }
  }, [editingUserId, newPassword])

  const handleCreateUser = useCallback(async () => {
    if (!newUserName.trim() || !newUserRole.trim() || !newUserPassword.trim()) {
      setCreateUserError("Todos os campos (Nome, Função, Senha) são obrigatórios.")
      return
    }
    if (newUserPassword.length < 4) {
      setCreateUserError("A senha deve ter pelo menos 4 caracteres.")
      return
    }

    const newUser: AppUser = {
      id: `user_${Date.now()}`, // Gerar um ID único
      name: newUserName.trim(),
      role: newUserRole.trim(),
      is_admin: newUserIsAdmin,
      password: newUserPassword,
    }

    const { data, error } = await supabase.from("users").insert([newUser]).select()

    if (error) {
      console.error("Erro ao criar usuário:", error)
      setCreateUserError("Erro ao criar usuário. Verifique o console.")
    } else if (data) {
      // Não precisa atualizar o estado local - o realtime fará isso
      setNewUserName("")
      setNewUserRole("Atendimento")
      setNewUserIsAdmin(false)
      setNewUserPassword("")
      setCreateUserError(null)
      setShowCreateUserForm(false) // Esconde o formulário após a criação
    }
  }, [newUserName, newUserRole, newUserIsAdmin, newUserPassword])

  const handleUpdateUser = useCallback(async () => {
    if (!editingUserId) return

    if (!newUserName.trim() || !newUserRole.trim()) {
      setPasswordUpdateError("Nome e função são obrigatórios.")
      return
    }

    const updateData: any = {
      name: newUserName.trim(),
      role: newUserRole.trim(),
      is_admin: newUserIsAdmin,
    }

    // Só atualiza a senha se foi fornecida uma nova
    if (newPassword.trim()) {
      if (newPassword.length < 4) {
        setPasswordUpdateError("A senha deve ter pelo menos 4 caracteres.")
        return
      }
      updateData.password = newPassword
    }

    const { error } = await supabase.from("users").update(updateData).eq("id", editingUserId).select()

    if (error) {
      console.error("Erro ao atualizar usuário:", error)
      setPasswordUpdateError("Erro ao atualizar usuário. Verifique o console.")
    } else {
      // Não precisa atualizar o estado local - o realtime fará isso
      setEditingUserId(null)
      setNewUserName("")
      setNewUserRole("")
      setNewUserIsAdmin(false)
      setNewPassword("")
      setPasswordUpdateError(null)
    }
  }, [editingUserId, newUserName, newUserRole, newUserIsAdmin, newPassword])

  const handleDeleteUser = useCallback(
    async (userId: string) => {
      if (userId === currentUserData.id) {
        alert("Você não pode excluir sua própria conta!")
        return
      }

      if (confirm("Tem certeza que deseja excluir este usuário? Esta ação não pode ser desfeita.")) {
        try {
          // Primeiro, busca todas as atividades que contêm este usuário
          const { data: activitiesWithUser, error: fetchError } = await supabase
            .from("activities")
            .select("id, assigned_to")
            .contains("assigned_to", [userId])

          if (fetchError) {
            console.error("Erro ao buscar atividades do usuário:", fetchError)
          } else if (activitiesWithUser && activitiesWithUser.length > 0) {
            // Remove o usuário de cada atividade
            for (const activity of activitiesWithUser) {
              const newAssignedTo = activity.assigned_to.filter((id: string) => id !== userId)

              const { error: updateError } = await supabase
                .from("activities")
                .update({ assigned_to: newAssignedTo })
                .eq("id", activity.id)

              if (updateError) {
                console.error("Erro ao atualizar atividade:", updateError)
              }
            }
          }

          // Depois, exclui as anotações do usuário
          const { error: notesError } = await supabase.from("user_notes").delete().eq("user_id", userId)

          if (notesError) {
            console.error("Erro ao excluir anotações do usuário:", notesError)
          }

          // Por fim, exclui o usuário
          const { error: userError } = await supabase.from("users").delete().eq("id", userId)

          if (userError) {
            console.error("Erro ao excluir usuário:", userError)
            alert(`Erro ao excluir usuário: ${userError.message}`)
          } else {
            console.log("Usuário excluído com sucesso")
          }
        } catch (error) {
          console.error("Erro geral ao excluir usuário:", error)
          alert("Erro inesperado ao excluir usuário. Verifique o console.")
        }
      }
    },
    [currentUserData.id],
  )

  const handleLogout = useCallback(async () => {
    // Limpa o user_id da sessão do Supabase ao sair
    await supabase.rpc("set_user_id", { user_id: null })
    setCurrentUser(null)
  }, [setCurrentUser])

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 p-5">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold m-0 mb-1">Painel Administrativo</h1>
            <p className="text-gray-600 m-0">Planet Center - Gestão de Processos</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded">
              🔄 Atualização em tempo real ativa
            </div>
            <span className="font-medium">{currentUserData?.name}</span>
            <button
              onClick={handleLogout}
              className="py-2 px-4 border border-gray-300 rounded-md bg-gray-700 text-white cursor-pointer"
            >
              Sair
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto p-6 md:p-8">
        {/* Tabs for Admin Dashboard */}
        <div className="flex mb-6 border-b-2 border-gray-200">
          <button
            onClick={() => {
              setShowForm(false)
              setShowUserManagement(false)
            }}
            className={`flex-1 py-4 bg-none border-none text-base cursor-pointer transition-all
              ${!showForm && !showUserManagement ? "border-b-3 border-blue-500 text-blue-600 font-bold" : "text-gray-600"}`}
          >
            Visão Geral
          </button>
          <button
            onClick={() => {
              setShowForm(true)
              setShowUserManagement(false)
            }}
            className={`flex-1 py-4 bg-none border-none text-base cursor-pointer transition-all
              ${showForm ? "border-b-3 border-blue-500 text-blue-600 font-bold" : "text-gray-600"}`}
          >
            Gerenciar Atividades
          </button>
          <button
            onClick={() => {
              setShowForm(false)
              setShowUserManagement(true)
            }}
            className={`flex-1 py-4 bg-none border-none text-base cursor-pointer transition-all
              ${showUserManagement ? "border-b-3 border-blue-500 text-blue-600 font-bold" : "text-gray-600"}`}
          >
            Gerenciar Usuários
          </button>
        </div>

        {/* Content based on tab */}
        {!showForm && !showUserManagement && (
          <>
            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <div className="bg-blue-500 text-white p-6 rounded-xl text-center">
                <div className="text-4xl font-bold">{activities.length}</div>
                <div className="opacity-90">Total de Atividades</div>
              </div>
              <div className="bg-green-500 text-white p-6 rounded-xl text-center">
                <div className="text-4xl font-bold">{activities.filter((a) => a.completed).length}</div>
                <div className="opacity-90">Concluídas</div>
              </div>
              <div className="bg-orange-500 text-white p-6 rounded-xl text-center">
                <div className="text-4xl font-bold">{activities.filter((a) => a.status !== "concluida").length}</div>
                <div className="opacity-90">Pendentes</div>
              </div>
              <div className="bg-purple-600 text-white p-6 rounded-xl text-center">
                <div className="text-4xl font-bold">{activities.filter((a) => a.is_recurring).length}</div>
                <div className="opacity-90">Recorrentes</div>
              </div>
            </div>

            {/* Enhanced Activities List (Overview) */}
            <div className="flex flex-col gap-4">
              <h2 className="text-xl font-bold m-0">Atividades Recentes</h2>
              {activities.length === 0 ? (
                <div className="bg-white p-10 rounded-xl text-center">
                  <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-5 text-3xl">
                    📋
                  </div>
                  <h3 className="m-0 mb-2 text-lg">Nenhuma atividade criada</h3>
                  <p className="text-gray-600 mb-5">Comece criando a primeira atividade para sua equipe.</p>
                  <button
                    onClick={() => {
                      setShowForm(true)
                      setShowUserManagement(false)
                    }}
                    className="py-3 px-6 bg-blue-500 text-white border-none rounded-lg cursor-pointer text-base"
                  >
                    Criar Primeira Atividade
                  </button>
                </div>
              ) : (
                activities.map((activity) => {
                  return (
                    <div
                      key={activity.id}
                      className={`bg-white p-6 rounded-xl shadow-md border-l-4
                        ${activity.completed ? "border-green-500" : "border-gray-200"}`}
                    >
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
                        <div className="flex-1">
                          <div className="flex flex-wrap items-center gap-3 mb-4">
                            <h3 className="m-0 text-xl font-semibold">{activity.title}</h3>

                            {/* Priority Badge */}
                            <div
                              className="text-white py-1 px-3 rounded-full text-xs font-semibold"
                              style={{ backgroundColor: getPriorityColor(activity.priority) }}
                            >
                              {getPriorityText(activity.priority)}
                            </div>

                            {/* Category Badge */}
                            <div className="bg-blue-100 text-blue-600 py-1 px-3 rounded-full text-xs font-medium">
                              {activity.category}
                            </div>

                            {/* Recurring Badge */}
                            {activity.is_recurring && (
                              <div className="bg-purple-100 text-purple-700 py-1 px-3 rounded-full text-xs font-medium">
                                🔄 Recorrente
                              </div>
                            )}

                            {/* Status Display */}
                            <span
                              className={`py-1 px-3 rounded-full text-xs font-semibold
                                ${activity.status === "concluida" ? "bg-green-50 text-green-800" : ""}
                                ${activity.status === "cancelada" ? "bg-red-50 text-red-700" : ""}
                                ${activity.status === "em_andamento" ? "bg-blue-100 text-blue-700" : ""}
                                ${activity.status === "pendente" ? "bg-gray-100 text-gray-600" : ""}`}
                            >
                              {activity.status === "concluida"
                                ? "✓ Concluída"
                                : activity.status === "cancelada"
                                  ? "✕ Cancelada"
                                  : activity.status === "em_andamento"
                                    ? "▶ Em Andamento"
                                    : "● Pendente"}
                            </span>
                          </div>

                          {/* Description */}
                          {activity.description && (
                            <p className="m-0 mb-4 text-gray-600 text-base">{activity.description}</p>
                          )}

                          {/* Objectives */}
                          {activity.objectives.length > 0 && (
                            <div className="mb-4">
                              <h4 className="m-0 mb-2 text-sm font-semibold text-gray-700">Objetivos:</h4>
                              <ul className="m-0 pl-5 text-gray-600 text-sm">
                                {activity.objectives.map((objective, index) => (
                                  <li key={index} className="mb-1">
                                    {objective}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {/* Assigned Users */}
                          {activity.assigned_to.length > 0 && (
                            <div className="mb-4">
                              <h4 className="m-0 mb-2 text-sm font-semibold text-gray-700">Atribuído a:</h4>
                              <div className="flex flex-wrap gap-2">
                                {activity.assigned_to.map((userId) => {
                                  const assignedUser = users.find((u) => u.id === userId)
                                  return assignedUser ? (
                                    <div
                                      key={userId}
                                      className="flex items-center gap-2 bg-gray-100 rounded-full py-1.5 px-3 text-sm text-gray-700"
                                    >
                                      <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                                        {assignedUser.name.substring(0, 1)}
                                      </div>
                                      <span>{assignedUser.name}</span>
                                    </div>
                                  ) : null
                                })}
                              </div>
                            </div>
                          )}

                          {/* Details */}
                          <div className="flex flex-wrap items-center gap-4 text-gray-600 text-sm">
                            {activity.due_date && ( // Corrigido para snake_case
                              <div className="flex items-center gap-1">
                                <span>📅</span>
                                <span>
                                  {new Date(activity.due_date).toLocaleDateString("pt-BR")} às{" "}
                                  {new Date(activity.due_date).toLocaleTimeString("pt-BR", {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })}
                                </span>
                              </div>
                            )}

                            <div className="flex items-center gap-1">
                              <span>🔢</span>
                              <span>{activity.frequency}x</span>
                            </div>
                          </div>
                          {activity.cancellation_reason && activity.status === "cancelada" && (
                            <p className="mt-2 m-0 text-red-700 text-sm italic">
                              Motivo do Cancelamento: {activity.cancellation_reason}
                            </p>
                          )}
                        </div>

                        <button
                          onClick={() => deleteActivity(activity.id)}
                          className="py-2.5 px-4 bg-red-50 text-red-700 border-2 border-red-100 rounded-lg cursor-pointer text-sm font-medium mt-4 sm:mt-0"
                        >
                          🗑️ Excluir
                        </button>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </>
        )}

        {/* Create Activity Section */}
        {showForm && (
          <>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold m-0">Gerenciar Atividades</h2>
              <button
                onClick={() => setShowForm(!showForm)}
                className="py-3 px-6 bg-blue-500 text-white border-none rounded-lg cursor-pointer text-base font-medium"
              >
                + Nova Atividade
              </button>
            </div>
            <div className="bg-white p-6 rounded-xl mb-6 border-2 border-blue-100 shadow-md">
              <h3 className="mt-0 mb-6 text-xl text-blue-600">Nova Atividade</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
                {/* Título */}
                <div>
                  <label className="block mb-2 font-semibold text-gray-700">Título da Atividade *</label>
                  <input
                    type="text"
                    placeholder="Ex: Atualizar sistema de controle"
                    value={formData.title}
                    onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
                    className="w-full p-3 border-2 border-gray-200 rounded-lg text-base box-border"
                  />
                </div>

                {/* Categoria */}
                <div>
                  <label className="block mb-2 font-semibold text-gray-700">Categoria</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData((prev) => ({ ...prev, category: e.target.value }))}
                    className="w-full p-3 border-2 border-gray-200 rounded-lg text-base box-border"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Descrição */}
              <div className="mb-5">
                <label className="block mb-2 font-semibold text-gray-700">Descrição</label>
                <textarea
                  placeholder="Descreva detalhadamente a atividade..."
                  value={formData.description}
                  onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                  rows={3}
                  className="w-full p-3 border-2 border-gray-200 rounded-lg text-base box-border resize-y"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
                {/* Atribuir para (Multi-select) */}
                <div>
                  <label className="block mb-2 font-semibold text-gray-700">Atribuir para *</label>
                  <div className="border-2 border-gray-200 rounded-lg p-2.5 max-h-[150px] overflow-y-auto bg-white">
                    {users
                      .filter((u) => !u.is_admin)
                      .map((user) => (
                        <div key={user.id} className="flex items-center mb-2">
                          <input
                            type="checkbox"
                            id={`user-${user.id}`}
                            checked={formData.assigned_to.includes(user.id)}
                            onChange={(e) => handleAssignedToChange(user.id, e.target.checked)}
                            className="mr-2 w-4 h-4"
                          />
                          <label htmlFor={`user-${user.id}`} className="text-sm text-gray-700">
                            {user.name} - {user.role}
                          </label>
                        </div>
                      ))}
                  </div>
                </div>

                {/* Prioridade */}
                <div>
                  <label className="block mb-2 font-semibold text-gray-700">Nível de Prioridade</label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData((prev) => ({ ...prev, priority: e.target.value as any }))}
                    className="w-full p-3 border-2 border-gray-200 rounded-lg text-base box-border"
                  >
                    <option value="baixa">🟢 Baixa</option>
                    <option value="media">🟡 Média</option>
                    <option value="alta">🔴 Alta</option>
                  </select>
                </div>

                {/* Data */}
                <div>
                  <label className="block mb-2 font-semibold text-gray-700">Data de Vencimento</label>
                  <input
                    type="datetime-local"
                    value={formData.due_date} // Corrigido para snake_case
                    onChange={(e) => setFormData((prev) => ({ ...prev, due_date: e.target.value }))} // Corrigido para snake_case
                    className="w-full p-3 border-2 border-gray-200 rounded-lg text-base box-border"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
                {/* Frequência */}
                <div>
                  <label className="block mb-2 font-semibold text-gray-700">Quantas Vezes</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.frequency}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, frequency: Number.parseInt(e.target.value) || 1 }))
                    }
                    className="w-full p-3 border-2 border-gray-200 rounded-lg text-base box-border"
                  />
                </div>

                {/* Recorrência */}
                <div>
                  <label className="block mb-2 font-semibold text-gray-700">Recorrência</label>
                  <div className="flex items-center gap-2 mt-3">
                    <input
                      type="checkbox"
                      id="recurring"
                      checked={formData.is_recurring}
                      onChange={(e) => setFormData((prev) => ({ ...prev, is_recurring: e.target.checked }))}
                      className="w-5 h-5"
                    />
                    <label htmlFor="recurring" className="text-base text-gray-700">
                      Esta atividade é recorrente
                    </label>
                  </div>
                </div>
              </div>

              {/* Objetivos */}
              <div className="mb-6">
                <label className="block mb-2 font-semibold text-gray-700">Objetivos da Atividade</label>
                {formData.objectives.map((objective, index) => (
                  <div key={index} className="flex gap-2 mb-2">
                    <input
                      type="text"
                      placeholder={`Objetivo ${index + 1}`}
                      value={objective}
                      onChange={(e) => updateObjective(index, e.target.value)}
                      className="flex-1 p-3 border-2 border-gray-200 rounded-lg text-base"
                    />
                    {formData.objectives.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeObjective(index)}
                        className="p-3 px-4 bg-red-50 text-red-700 border-2 border-red-100 rounded-lg cursor-pointer"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addObjective}
                  className="py-2.5 px-5 bg-blue-50 text-blue-600 border-2 border-blue-200 rounded-lg cursor-pointer text-sm"
                >
                  + Adicionar Objetivo
                </button>
              </div>

              <div className="flex gap-4">
                <button
                  onClick={createActivity}
                  className="py-4 px-8 bg-green-500 text-white border-none rounded-lg cursor-pointer text-base font-semibold"
                >
                  ✓ Criar Atividade
                </button>
                <button
                  onClick={() => setShowForm(false)}
                  className="py-4 px-8 bg-gray-50 text-gray-600 border-2 border-gray-300 rounded-lg cursor-pointer text-base"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </>
        )}

        {/* User Management Section */}
        {showUserManagement && (
          <div className="bg-white p-6 rounded-xl mb-6 border-2 border-blue-100 shadow-md">
            <h3 className="mt-0 mb-6 text-xl text-blue-600">Gerenciar Usuários</h3>

            {/* Botão para criar novo usuário */}
            <button
              onClick={() => setShowCreateUserForm(!showCreateUserForm)}
              className="py-2.5 px-5 bg-blue-500 text-white border-none rounded-lg cursor-pointer text-base font-semibold mb-6"
            >
              {showCreateUserForm ? "Cancelar Criação" : "+ Criar Novo Usuário"}
            </button>

            {/* Formulário de Criação de Novo Usuário */}
            {showCreateUserForm && (
              <div className="bg-blue-50 p-5 rounded-lg border border-blue-200 mb-6">
                <h4 className="mt-0 mb-4 text-lg text-blue-700">Novo Usuário</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block mb-1 font-semibold text-gray-700">Nome:</label>
                    <input
                      type="text"
                      value={newUserName}
                      onChange={(e) => setNewUserName(e.target.value)}
                      placeholder="Nome completo do usuário"
                      className="w-full p-2 border border-gray-300 rounded-md text-sm"
                    />
                  </div>
                  <div>
                    <label className="block mb-1 font-semibold text-gray-700">Função:</label>
                    <input
                      type="text"
                      value={newUserRole}
                      onChange={(e) => setNewUserRole(e.target.value)}
                      placeholder="Ex: Atendimento, Técnico, CEO..."
                      className="w-full p-2 border border-gray-300 rounded-md text-sm"
                    />
                    <div className="mt-1 text-xs text-gray-500">
                      Sugestões: Atendimento, Gerente/Técnico, Técnico, Pós-venda, Compras, Org./Marketing, CEO, Admin
                    </div>
                  </div>
                </div>
                <div className="mb-4">
                  <label className="block mb-1 font-semibold text-gray-700">Senha:</label>
                  <input
                    type="password"
                    value={newUserPassword}
                    onChange={(e) => setNewUserPassword(e.target.value)}
                    placeholder="Senha (mínimo 4 caracteres)"
                    className="w-full p-2 border border-gray-300 rounded-md text-sm"
                  />
                </div>
                <div className="flex items-center mb-4">
                  <input
                    type="checkbox"
                    id="newUserIsAdmin"
                    checked={newUserIsAdmin}
                    onChange={(e) => setNewUserIsAdmin(e.target.checked)}
                    className="mr-2 w-4 h-4"
                  />
                  <label htmlFor="newUserIsAdmin" className="font-semibold text-gray-700">
                    É Administrador
                  </label>
                </div>
                {createUserError && <p className="text-red-600 text-sm m-0 mb-4">{createUserError}</p>}
                <div className="flex gap-2">
                  <button
                    onClick={handleCreateUser}
                    className="py-2.5 px-5 bg-green-500 text-white rounded-lg text-base font-semibold"
                  >
                    Criar Usuário
                  </button>
                  <button
                    onClick={() => {
                      setShowCreateUserForm(false)
                      setNewUserName("")
                      setNewUserRole("Atendimento")
                      setNewUserIsAdmin(false)
                      setNewUserPassword("")
                      setCreateUserError(null)
                    }}
                    className="py-2.5 px-5 bg-gray-200 text-gray-700 rounded-lg text-base"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-col gap-4">
              {users.map((user) => (
                <div key={user.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Avatar className="w-10 h-10">
                      <AvatarFallback className={`${user.is_admin ? "bg-gray-600" : "bg-blue-500"}`}>
                        {getUserIcon(user.role)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      {editingUserId === user.id ? (
                        <div className="flex flex-col gap-2">
                          <input
                            type="text"
                            value={newUserName}
                            onChange={(e) => setNewUserName(e.target.value)}
                            placeholder="Nome do usuário"
                            className="w-full p-2 border border-gray-300 rounded-md text-sm font-semibold"
                          />
                          <input
                            type="text"
                            value={newUserRole}
                            onChange={(e) => setNewUserRole(e.target.value)}
                            placeholder="Função do usuário"
                            className="w-full p-2 border border-gray-300 rounded-md text-sm"
                          />
                          <div className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              id={`editAdmin-${user.id}`}
                              checked={newUserIsAdmin}
                              onChange={(e) => setNewUserIsAdmin(e.target.checked)}
                              className="w-4 h-4"
                            />
                            <label htmlFor={`editAdmin-${user.id}`} className="text-sm text-gray-700">
                              É Administrador
                            </label>
                          </div>
                        </div>
                      ) : (
                        <div>
                          <div className="font-semibold">{user.name}</div>
                          <div className="text-sm text-gray-600">{user.role}</div>
                          {user.is_admin && (
                            <div className="text-xs text-gray-600 bg-gray-100 py-0.5 px-2 rounded-full inline-block mt-1">
                              Admin
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {editingUserId === user.id ? (
                      <div className="flex flex-col gap-2">
                        <input
                          type="password"
                          placeholder="Nova Senha (opcional)"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          className="w-full p-2 border border-gray-300 rounded-md text-sm"
                        />
                        {passwordUpdateError && <p className="text-red-600 text-xs m-0">{passwordUpdateError}</p>}
                        <div className="flex gap-2">
                          <button
                            onClick={handleUpdateUser}
                            className="py-2 px-4 bg-green-500 text-white rounded-md text-sm"
                          >
                            Salvar
                          </button>
                          <button
                            onClick={() => {
                              setEditingUserId(null)
                              setNewUserName("")
                              setNewUserRole("")
                              setNewUserIsAdmin(false)
                              setNewPassword("")
                              setPasswordUpdateError(null)
                            }}
                            className="py-2 px-4 bg-gray-200 text-gray-700 rounded-md text-sm"
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <button
                          onClick={() => {
                            setEditingUserId(user.id)
                            setNewUserName(user.name)
                            setNewUserRole(user.role)
                            setNewUserIsAdmin(user.is_admin)
                            setNewPassword("")
                            setPasswordUpdateError(null)
                          }}
                          className="py-2 px-4 bg-blue-500 text-white rounded-md text-sm"
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => handleDeleteUser(user.id)}
                          className="py-2 px-4 bg-red-500 text-white rounded-md text-sm"
                          disabled={user.id === currentUserData.id}
                        >
                          {user.id === currentUserData.id ? "Você" : "Excluir"}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// Componente do Painel do Usuário
function UserDashboard({
  currentUserData,
  setCurrentUser,
  activities,
  setActivities,
  userNotes,
  setUserNotes,
  users,
}: {
  currentUserData: AppUser
  setCurrentUser: (userId: string | null) => void
  activities: Activity[]
  setActivities: React.Dispatch<React.SetStateAction<Activity[]>>
  userNotes: UserNote[]
  setUserNotes: React.Dispatch<React.SetStateAction<UserNote[]>>
  users: AppUser[]
}) {
  const [currentTab, setCurrentTab] = useState("activities")
  const [newNoteContent, setNewNoteContent] = useState("")

  // Estados para o formulário de atualização de status
  const [editingActivityId, setEditingActivityId] = useState<string | null>(null)
  const [tempStatus, setTempStatus] = useState<Activity["status"]>("pendente")
  const [tempCancellationReason, setTempCancellationReason] = useState<string>("")

  const userActivities = activities.filter((activity) => activity.assigned_to.includes(currentUserData.id))
  const completedCount = userActivities.filter((a) => a.status === "concluida").length
  const totalCount = userActivities.length
  const progressPercentage = totalCount > 0 ? (completedCount / totalCount) * 100 : 0

  const handleStatusUpdate = useCallback(
    async (activityId: string) => {
      const { error } = await supabase
        .from("activities")
        .update({
          status: tempStatus,
          completed: tempStatus === "concluida",
          cancellation_reason: tempStatus === "cancelada" ? tempCancellationReason : null, // Corrigido para snake_case
        })
        .eq("id", activityId)
        .select()

      if (error) {
        console.error("Erro ao atualizar status da atividade:", error)
        alert("Erro ao atualizar status. Verifique o console.")
      } else {
        // Não precisa atualizar o estado local - o realtime fará isso
        setEditingActivityId(null)
        setTempStatus("pendente")
        setTempCancellationReason("")
      }
    },
    [tempStatus, tempCancellationReason],
  )

  const addUserNote = useCallback(async () => {
    if (newNoteContent.trim() === "") return
    const newNote: UserNote = {
      id: Date.now().toString(),
      content: newNoteContent,
      created_at: new Date().toLocaleString("pt-BR"),
      user_id: currentUserData.id, // Anotação criada pelo usuário logado
    }

    const { data, error } = await supabase.from("user_notes").insert([newNote]).select()

    if (error) {
      console.error("Erro ao adicionar anotação:", error)
      alert("Erro ao adicionar anotação. Verifique o console.")
    } else if (data) {
      // Não precisa atualizar o estado local - o realtime fará isso
      setNewNoteContent("")
    }
  }, [newNoteContent, currentUserData.id])

  const deleteUserNote = useCallback(async (id: string) => {
    const { error } = await supabase.from("user_notes").delete().eq("id", id)
    if (error) {
      console.error("Erro ao deletar anotação:", error)
      alert("Erro ao deletar anotação. Verifique o console.")
    }
    // Não precisa atualizar o estado local - o realtime fará isso
  }, [])

  const handleLogout = useCallback(async () => {
    // Limpa o user_id da sessão do Supabase ao sair
    await supabase.rpc("set_user_id", { user_id: null })
    setCurrentUser(null)
  }, [setCurrentUser])

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 to-purple-100">
      {/* Header */}
      <div className="bg-blue-500 text-white p-6 md:p-8">
        <div className="max-w-3xl mx-auto">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-5">
              <Avatar className="w-16 h-16">
                <AvatarFallback className="bg-blue-600">{getUserIcon(currentUserData.role)}</AvatarFallback>
              </Avatar>
              <div>
                <h1 className="m-0 mb-1 text-3xl font-bold">Olá, {currentUserData?.name}!</h1>
                <p className="m-0 opacity-90 text-base">{currentUserData?.role} - Planet Center</p>
                <div className="text-xs text-blue-200 mt-1">🔄 Atualizações em tempo real ativas</div>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="py-2.5 px-5 bg-red-500 text-white border border-red-600 rounded-md cursor-pointer"
            >
              Sair
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto p-6 md:p-8">
        {/* Tabs for User Dashboard */}
        <div className="flex mb-6 border-b-2 border-gray-200">
          <button
            onClick={() => setCurrentTab("activities")}
            className={`flex-1 py-4 bg-none border-none text-base cursor-pointer transition-all
              ${currentTab === "activities" ? "border-b-3 border-blue-500 text-blue-600 font-bold" : "text-gray-600"}`}
          >
            Minhas Atividades
          </button>
          <button
            onClick={() => setCurrentTab("notes")}
            className={`flex-1 py-4 bg-none border-none text-base cursor-pointer transition-all
              ${currentTab === "notes" ? "border-b-3 border-blue-500 text-blue-600 font-bold" : "text-gray-600"}`}
          >
            Anotações
          </button>
          <button
            onClick={() => setCurrentTab("metrics")}
            className={`flex-1 py-4 bg-none border-none text-base cursor-pointer transition-all
              ${currentTab === "metrics" ? "border-b-3 border-blue-500 text-blue-600 font-bold" : "text-gray-600"}`}
          >
            Métricas
          </button>
        </div>

        {/* Content based on tab */}
        {currentTab === "activities" && (
          <>
            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
              <div className="bg-blue-500 text-white p-6 rounded-xl text-center">
                <div className="text-4xl font-bold">{totalCount}</div>
                <div className="opacity-90">Total</div>
              </div>
              <div className="bg-green-500 text-white p-6 rounded-xl text-center">
                <div className="text-4xl font-bold">{completedCount}</div>
                <div className="opacity-90">Concluídas</div>
              </div>
              <div className="bg-orange-500 text-white p-6 rounded-xl text-center">
                <div className="text-4xl font-bold">{totalCount - completedCount}</div>
                <div className="opacity-90">Pendentes</div>
              </div>
            </div>

            {/* Progress */}
            <div className="bg-white p-6 rounded-xl mb-6 shadow-md">
              <h3 className="m-0 mb-4">Seu Progresso</h3>
              <div className="flex items-center gap-4">
                <div
                  className="flex-1 h-3 bg-gray-200 rounded-md overflow-hidden"
                  aria-valuenow={progressPercentage}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  role="progressbar"
                >
                  <div
                    className="h-full bg-blue-500 transition-all duration-300 ease-in-out"
                    style={{ width: `${progressPercentage}%` }}
                  />
                </div>
                <span className="text-3xl font-bold text-blue-600">{Math.round(progressPercentage)}%</span>
              </div>
              <p className="mt-2 m-0 text-gray-600">
                Você concluiu {completedCount} de {totalCount} atividades
              </p>
            </div>

            {/* Activities */}
            <div className="bg-white rounded-xl overflow-hidden shadow-md">
              <div className="p-6 pb-0">
                <h3 className="m-0 mb-5">Suas Atividades</h3>
              </div>

              {userActivities.length === 0 ? (
                <div className="p-10 text-center">
                  <div className="text-5xl mb-4">📝</div>
                  <h4 className="m-0 mb-2">Nenhuma atividade atribuída</h4>
                  <p className="text-gray-600 m-0">Aguarde novas atividades serem atribuídas pelo administrador.</p>
                </div>
              ) : (
                <div className="p-6 pt-0">
                  {userActivities.map((activity) => (
                    <div
                      key={activity.id}
                      className={`p-5 border-2 rounded-xl mb-4
                        ${activity.status === "concluida" ? "bg-green-50 border-green-200" : ""}
                        ${activity.status === "cancelada" ? "bg-red-50 border-red-100" : ""}
                        ${activity.status !== "concluida" && activity.status !== "cancelada" ? "bg-white border-gray-200" : ""}`}
                    >
                      <div className="flex flex-col sm:flex-row items-start gap-4">
                        <div className="flex-1">
                          <div className="flex flex-wrap items-center gap-2 mb-2">
                            <h4
                              className={`m-0 text-lg font-semibold
                                ${activity.status === "concluida" ? "line-through text-gray-600" : "text-gray-800"}`}
                            >
                              {activity.title}
                            </h4>

                            {/* Priority indicator */}
                            <div
                              className="w-3 h-3 rounded-full"
                              style={{ backgroundColor: getPriorityColor(activity.priority) }}
                            />

                            {/* Category */}
                            <span className="bg-blue-100 text-blue-600 py-0.5 px-2 rounded-full text-xs font-medium">
                              {activity.category}
                            </span>

                            {/* Recurring indicator */}
                            {activity.is_recurring && <span className="text-sm">🔄</span>}

                            {/* Status Display */}
                            <span
                              className={`py-1 px-3 rounded-full text-xs font-semibold
                                ${activity.status === "concluida" ? "bg-green-50 text-green-800" : ""}
                                ${activity.status === "cancelada" ? "bg-red-50 text-red-700" : ""}
                                ${activity.status === "em_andamento" ? "bg-blue-100 text-blue-700" : ""}
                                ${activity.status === "pendente" ? "bg-gray-100 text-gray-600" : ""}`}
                            >
                              {activity.status === "concluida"
                                ? "✓ Concluída"
                                : activity.status === "cancelada"
                                  ? "✕ Cancelada"
                                  : activity.status === "em_andamento"
                                    ? "▶ Em Andamento"
                                    : "● Pendente"}
                            </span>
                          </div>

                          {activity.description && (
                            <p className="m-0 mb-2 text-gray-600 text-sm">{activity.description}</p>
                          )}

                          {activity.objectives.length > 0 && (
                            <div className="mb-2">
                              <strong className="text-xs text-gray-600">Objetivos:</strong>
                              <ul className="m-0 pl-4 text-xs text-gray-600 mt-1">
                                {activity.objectives.map((obj, index) => (
                                  <li key={index}>{obj}</li>
                                ))}
                              </ul>
                            </div>
                          )}

                          <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500">
                            {activity.due_date && ( // Corrigido para snake_case
                              <span>📅 {new Date(activity.due_date).toLocaleDateString("pt-BR")}</span>
                            )}
                            <span>🔢 {activity.frequency}x</span>
                          </div>
                          {activity.cancellation_reason && activity.status === "cancelada" && (
                            <p className="mt-2 m-0 text-red-700 text-sm italic">
                              Motivo do Cancelamento: {activity.cancellation_reason}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Status Update Form */}
                      {editingActivityId === activity.id ? (
                        <div className="mt-4 p-2.5 bg-blue-50 rounded-lg border border-blue-200">
                          <h5 className="m-0 mb-2.5 text-sm font-semibold">Atualizar Status:</h5>
                          <select
                            value={tempStatus}
                            onChange={(e) => {
                              setTempStatus(e.target.value as Activity["status"])
                              if (e.target.value !== "cancelada") {
                                setTempCancellationReason("") // Limpa o motivo se não for cancelado
                              }
                            }}
                            className="w-full p-2 border border-gray-300 rounded-md mb-2.5"
                          >
                            <option value="pendente">Pendente</option>
                            <option value="em_andamento">Em Andamento</option>
                            <option value="concluida">Concluída</option>
                            <option value="cancelada">Cancelada</option>
                          </select>

                          {tempStatus === "cancelada" && (
                            <textarea
                              placeholder="Motivo do cancelamento..."
                              value={tempCancellationReason}
                              onChange={(e) => setTempCancellationReason(e.target.value)}
                              rows={3}
                              className="w-full p-2 border border-gray-300 rounded-md mb-2.5 resize-y"
                            />
                          )}

                          <div className="flex gap-2.5">
                            <button
                              onClick={() => handleStatusUpdate(activity.id)}
                              className="py-2 px-4 bg-blue-500 text-white border-none rounded-md cursor-pointer text-sm"
                            >
                              Salvar
                            </button>
                            <button
                              onClick={() => {
                                setEditingActivityId(null)
                                setTempStatus(activity.status) // Reseta para o status original
                                setTempCancellationReason(activity.cancellation_reason || "") // Reseta para o motivo original
                              }}
                              className="py-2 px-4 bg-gray-50 text-gray-600 border border-gray-300 rounded-md cursor-pointer text-sm"
                            >
                              Cancelar
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            setEditingActivityId(activity.id)
                            setTempStatus(activity.status) // Inicializa com o status atual
                            setTempCancellationReason(activity.cancellation_reason || "") // Inicializa com o motivo atual
                          }}
                          className="py-2 px-4 bg-blue-50 text-blue-800 border border-blue-200 rounded-md cursor-pointer text-sm font-medium mt-4"
                        >
                          Atualizar Status
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {currentTab === "notes" && (
          <div className="bg-white p-6 rounded-xl shadow-md">
            <h3 className="m-0 mb-5 text-xl text-blue-600">Suas Anotações</h3>
            <div className="mb-5">
              <textarea
                placeholder="Escreva sua anotação aqui..."
                value={newNoteContent}
                onChange={(e) => setNewNoteContent(e.target.value)}
                rows={4}
                className="w-full p-3 border-2 border-gray-200 rounded-lg text-base box-border resize-y mb-2.5"
              />
              <button
                onClick={addUserNote}
                className="py-2.5 px-5 bg-green-500 text-white border-none rounded-lg cursor-pointer text-base font-semibold"
              >
                Adicionar Anotação
              </button>
            </div>

            <div className="flex flex-col gap-4">
              {userNotes.length === 0 ? (
                <div className="text-center p-8 text-gray-600">Nenhuma anotação ainda. Comece a adicionar!</div>
              ) : (
                userNotes.map((note) => (
                  <div
                    key={note.id}
                    className="bg-gray-50 border border-gray-200 rounded-lg p-4 flex justify-between items-start"
                  >
                    <div className="flex-1">
                      <p className="m-0 mb-2 text-sm text-gray-700">{note.content}</p>
                      <span className="text-xs text-gray-500">Criado em: {note.created_at}</span>
                    </div>
                    <button
                      onClick={() => deleteUserNote(note.id)}
                      className="bg-none border-none text-red-700 cursor-pointer text-lg p-1"
                    >
                      ✕
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {currentTab === "metrics" && (
          <div className="bg-white p-6 rounded-xl shadow-md">
            <h3 className="m-0 mb-5 text-xl text-blue-600">Suas Métricas</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-blue-100 p-5 rounded-lg text-center border border-blue-200">
                <div className="text-4xl font-bold text-blue-600">{totalCount}</div>
                <div className="text-base text-gray-700">Atividades Totais</div>
              </div>
              <div className="bg-green-100 p-5 rounded-lg text-center border border-green-200">
                <div className="text-4xl font-bold text-green-600">{completedCount}</div>
                <div className="text-base text-gray-700">Atividades Concluídas</div>
              </div>
              <div className="bg-orange-100 p-5 rounded-lg text-center border border-orange-200">
                <div className="text-4xl font-bold text-orange-600">{totalCount - completedCount}</div>
                <div className="text-base text-gray-700">Atividades Pendentes</div>
              </div>
              <div className="bg-purple-100 p-5 rounded-lg text-center border border-purple-200">
                <div className="text-4xl font-bold text-purple-700">{Math.round(progressPercentage)}%</div>
                <div className="text-base text-gray-700">Progresso Geral</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// Componente Principal
export default function ProcessTracker() {
  const [currentUser, setCurrentUser] = useState<string | null>(null)
  const [activities, setActivities] = useState<Activity[]>([])
  const [userNotes, setUserNotes] = useState<UserNote[]>([])
  const [users, setUsers] = useState<AppUser[]>([])
  const [loading, setLoading] = useState(true)

  // Função para carregar todos os dados do Supabase
  const fetchData = useCallback(async () => {
    setLoading(true)
    const { data: usersData, error: usersError } = await supabase.from("users").select("*")
    const { data: activitiesData, error: activitiesError } = await supabase.from("activities").select("*")
    const { data: notesData, error: notesError } = await supabase.from("user_notes").select("*")

    if (usersError) {
      console.error("Erro ao carregar usuários:", usersError)
      alert("Erro ao carregar usuários. Verifique o console.")
    } else {
      setUsers(usersData || [])
    }

    if (activitiesError) {
      console.error("Erro ao carregar atividades:", activitiesError)
      alert("Erro ao carregar atividades. Verifique o console.")
    } else {
      setActivities(activitiesData || [])
    }

    if (notesError) {
      console.error("Erro ao carregar anotações:", notesError)
      alert("Erro ao carregar anotações. Verifique o console.")
    } else {
      setUserNotes(notesData || [])
    }
    setLoading(false)
  }, [])

  // Setup Realtime Subscriptions
  useEffect(() => {
    let usersSubscription: any
    let activitiesSubscription: any
    let notesSubscription: any

    const setupRealtimeSubscriptions = () => {
      // Subscription para usuários
      usersSubscription = supabase
        .channel("users-changes")
        .on("postgres_changes", { event: "*", schema: "public", table: "users" }, (payload) => {
          console.log("Mudança em usuários:", payload)

          if (payload.eventType === "INSERT") {
            setUsers((prev) => [...prev, payload.new as AppUser])
          } else if (payload.eventType === "UPDATE") {
            setUsers((prev) => prev.map((user) => (user.id === payload.new.id ? { ...user, ...payload.new } : user)))
          } else if (payload.eventType === "DELETE") {
            setUsers((prev) => prev.filter((user) => user.id !== payload.old.id))
          }
        })
        .subscribe()

      // Subscription para atividades
      activitiesSubscription = supabase
        .channel("activities-changes")
        .on("postgres_changes", { event: "*", schema: "public", table: "activities" }, (payload) => {
          console.log("Mudança em atividades:", payload)

          if (payload.eventType === "INSERT") {
            setActivities((prev) => [...prev, payload.new as Activity])
          } else if (payload.eventType === "UPDATE") {
            setActivities((prev) =>
              prev.map((activity) => (activity.id === payload.new.id ? { ...activity, ...payload.new } : activity)),
            )
          } else if (payload.eventType === "DELETE") {
            setActivities((prev) => prev.filter((activity) => activity.id !== payload.old.id))
          }
        })
        .subscribe()

      // Subscription para anotações
      notesSubscription = supabase
        .channel("notes-changes")
        .on("postgres_changes", { event: "*", schema: "public", table: "user_notes" }, (payload) => {
          console.log("Mudança em anotações:", payload)

          if (payload.eventType === "INSERT") {
            setUserNotes((prev) => [...prev, payload.new as UserNote])
          } else if (payload.eventType === "UPDATE") {
            setUserNotes((prev) =>
              prev.map((note) => (note.id === payload.new.id ? { ...note, ...payload.new } : note)),
            )
          } else if (payload.eventType === "DELETE") {
            setUserNotes((prev) => prev.filter((note) => note.id !== payload.old.id))
          }
        })
        .subscribe()
    }

    // Carrega dados iniciais e configura subscriptions
    fetchData().then(() => {
      setupRealtimeSubscriptions()
    })

    // Cleanup function
    return () => {
      if (usersSubscription) {
        supabase.removeChannel(usersSubscription)
      }
      if (activitiesSubscription) {
        supabase.removeChannel(activitiesSubscription)
      }
      if (notesSubscription) {
        supabase.removeChannel(notesSubscription)
      }
    }
  }, [fetchData])

  // Tenta carregar o usuário atual do localStorage (se houver) e define o user_id para RLS
  useEffect(() => {
    const savedUser = localStorage.getItem("currentUser")
    if (savedUser) {
      setCurrentUser(savedUser)
      // Define o user_id na sessão do Supabase para RLS
      supabase.rpc("set_user_id", { user_id: savedUser }).then(({ error }) => {
        if (error) console.error("Erro ao definir user_id para RLS na inicialização:", error)
      })
    }
  }, [])

  // Salva o usuário atual no localStorage
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem("currentUser", currentUser)
    } else {
      localStorage.removeItem("currentUser")
    }
  }, [currentUser])

  const currentUserData = currentUser ? users.find((u) => u.id === currentUser) : null
  const isAdmin = currentUserData?.is_admin || false

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-100 to-blue-200">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-blue-600 text-xl font-semibold">Carregando dados...</p>
          <p className="text-blue-500 text-sm mt-2">Configurando atualizações em tempo real</p>
        </div>
      </div>
    )
  }

  if (!currentUser) {
    return <LoginScreen setCurrentUser={setCurrentUser} users={users} />
  }

  if (isAdmin) {
    return (
      <AdminDashboard
        currentUserData={currentUserData!}
        setCurrentUser={setCurrentUser}
        activities={activities}
        setActivities={setActivities}
        users={users}
        setUsers={setUsers}
      />
    )
  }

  return (
    <UserDashboard
      currentUserData={currentUserData!}
      setCurrentUser={setCurrentUser}
      activities={activities}
      setActivities={setActivities}
      userNotes={userNotes}
      setUserNotes={setUserNotes}
      users={users}
    />
  )
}
