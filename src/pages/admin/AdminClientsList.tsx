import { useEffect, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Loader2, ArrowUpRight, Users, Target, X } from "lucide-react"
import { Link } from "react-router-dom"
import { clientsService } from "@/services/clients.service"
import { useLanguage } from "@/contexts/LanguageContext"

type Client = {
  id: string
  full_name: string | null
  phone: string | null
  email?: string
  clients_data: {
    status: string
    plan_type: string | null
    join_date: string | null
    current_weight: number | null
    target_weight: number | null
    start_weight: number | null
    fitness_goal: string | null
    experience_level: string | null
    streak: number
  } | null
}

const GOAL_OPTIONS = [
  { value: "All", label: "All Goals", icon: "🎯" },
  { value: "Lose Weight", label: "Lose Weight", icon: "🔥" },
  { value: "Build Muscle", label: "Build Muscle", icon: "💪" },
  { value: "Recomposition", label: "Recomposition", icon: "🔄" },
  { value: "General Fitness", label: "General Fitness", icon: "🏃" },
]

const goalColors: Record<string, string> = {
  "Lose Weight": "bg-red-500/10 text-red-400 border border-red-500/20",
  "Build Muscle": "bg-blue-500/10 text-blue-400 border border-blue-500/20",
  "Recomposition": "bg-purple-500/10 text-purple-400 border border-purple-500/20",
  "General Fitness": "bg-green-500/10 text-green-400 border border-green-500/20",
}

export default function AdminClientsList() {
  const { t } = useLanguage()
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [goalFilter, setGoalFilter] = useState("All")

  useEffect(() => {
    const fetchClients = async () => {
      setLoading(true)
      const { data, error } = await clientsService.getClients()
      if (data && !error) {
        setClients(data as unknown as Client[])
      }
      setLoading(false)
    }
    fetchClients()
  }, [])

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'Active': return 'bg-green-500/10 text-green-400 border border-green-500/20'
      case 'Pending': return 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20'
      case 'Expired': return 'bg-red-500/10 text-red-400 border border-red-500/20'
      default: return 'bg-white/5 text-gray-300 border border-white/10'
    }
  }

  const filteredClients = clients.filter(client => {
    const matchesSearch = (client.full_name || "").toLowerCase().includes(searchQuery.toLowerCase())
    const matchesGoal = goalFilter === "All" || client.clients_data?.fitness_goal === goalFilter
    return matchesSearch && matchesGoal
  })

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black tracking-tighter text-white mb-2 flex items-center gap-3">
            <Users className="w-8 h-8 text-[#d4a853]" /> {t("admin.clients.title")}
            <span className="text-lg font-medium text-gray-500 tracking-normal ms-1">({clients.length})</span>
          </h1>
          <p className="text-gray-400 text-lg">{t("admin.clients.subtitle")}</p>
        </div>
      </div>

      <div className="flex items-center gap-4 flex-wrap">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-3 h-5 w-5 text-gray-500" />
          <Input 
            placeholder={t("admin.clients.search") || "Search clients..."} 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="ps-10 h-11 bg-white/5 border-white/10 text-white focus-visible:ring-[#d4a853] rounded-xl backdrop-blur-md"
          />
        </div>
        <div className="flex items-center gap-2">
          <Target className="w-4 h-4 text-gray-500" />
          <Select value={goalFilter} onValueChange={setGoalFilter}>
            <SelectTrigger className="w-[200px] h-11 bg-white/5 border-white/10 text-white rounded-xl backdrop-blur-md focus:ring-[#d4a853]">
              <SelectValue placeholder={t("admin.clients.filter_goal") || "Filter by goal"} />
            </SelectTrigger>
            <SelectContent className="bg-[#1c1c1c] border-white/10 text-white">
              {GOAL_OPTIONS.map(opt => (
                <SelectItem key={opt.value} value={opt.value} className="hover:bg-white/5 cursor-pointer">
                  <span className="flex items-center gap-2">
                    <span>{opt.icon}</span> {opt.label}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {goalFilter !== "All" && (
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => setGoalFilter("All")} 
              className="h-9 w-9 rounded-full text-gray-400 hover:text-white hover:bg-white/10"
            >
              <X className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Active filter chip */}
      {goalFilter !== "All" && (
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500">{t("admin.clients.filtered_by") || "Filtered by:"}</span>
          <Badge className={`${goalColors[goalFilter] || "bg-white/5 text-gray-300"} font-bold text-sm px-3 py-1`}>
            {GOAL_OPTIONS.find(o => o.value === goalFilter)?.icon} {goalFilter}
          </Badge>
          <span className="text-sm text-gray-500">— {filteredClients.length}</span>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-[#d4a853] animate-spin" />
        </div>
      ) : filteredClients.length === 0 ? (
        <div className="text-center py-20 glass-card rounded-2xl border border-white/5">
          <Users className="w-12 h-12 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400 text-lg font-medium">{t("admin.clients.no_clients") || "No clients found."}</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredClients.map((client, i) => (
            <Link key={client.id} to={`/admin/clients/${client.id}`} className="block group">
              <Card 
                className="glass-card border-white/5 text-white hover-glow relative overflow-hidden cursor-pointer h-full"
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-[#d4a853]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <CardContent className="p-5 relative z-10">
                  <div className="flex items-start gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#d4a853]/30 to-[#d4a853]/10 border border-[#d4a853]/20 flex items-center justify-center text-xl font-black text-[#d4a853] shrink-0 group-hover:scale-105 transition-transform duration-300">
                      {(client.full_name || "U").charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-lg text-white truncate group-hover:text-[#d4a853] transition-colors">{client.full_name || "No Name"}</p>
                      <p className="text-sm text-gray-500 font-medium mt-0.5">{client.phone || "No phone"}</p>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-[#d4a853] group-hover:text-black text-gray-500 transition-all shrink-0">
                      <ArrowUpRight className="w-4 h-4" />
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 flex-wrap mt-4 pt-4 border-t border-white/5">
                    <Badge className={`${getStatusColor(client.clients_data?.status || 'Pending')} text-xs font-bold`}>
                      {client.clients_data?.status || 'Pending'}
                    </Badge>
                    {client.clients_data?.fitness_goal && (
                      <Badge className={`${goalColors[client.clients_data.fitness_goal] || "bg-white/5 text-gray-300"} text-xs font-bold`}>
                        {client.clients_data.fitness_goal}
                      </Badge>
                    )}
                    <span className="text-xs text-gray-600 ms-">{client.clients_data?.join_date || ""}</span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
