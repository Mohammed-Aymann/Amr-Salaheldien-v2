import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Search, Plus, Dumbbell, Users, Clock, MoreVertical, Copy, Pencil, Trash2, Loader2 } from "lucide-react"
import { Link } from "react-router-dom"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { adminService } from "@/services/admin.service"
import { useLanguage } from "@/contexts/LanguageContext"

export default function AdminPrograms() {
  const { t } = useLanguage()
  const [loading, setLoading] = useState(true)
  const [workoutPlans, setWorkoutPlans] = useState<any[]>([])
  const [dietPlans, setDietPlans] = useState<any[]>([])
  const [searchQuery, setSearchQuery] = useState("")

  useEffect(() => {
    const fetchPrograms = async () => {
      setLoading(true)
      const data = await adminService.getGroupedPrograms()
      setWorkoutPlans(data.workoutPlans)
      setDietPlans(data.dietPlans)
      setLoading(false)
    }
    fetchPrograms()
  }, [])

  const getLevelColor = (level: string) => {
    switch (level) {
      case "Beginner": return "bg-green-950 text-green-400 hover:bg-green-950"
      case "Intermediate": return "bg-yellow-950 text-yellow-400 hover:bg-yellow-950"
      case "Advanced": return "bg-red-950 text-red-400 hover:bg-red-950"
      default: return "bg-gray-800 text-gray-300"
    }
  }

  const filteredWorkouts = workoutPlans.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()))
  const filteredDiets = dietPlans.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()))

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black tracking-tighter text-white mb-2 flex items-center gap-3">
            <Dumbbell className="w-8 h-8 text-[#d4a853]" /> {t("admin.programs.title") || "Programs"}
          </h1>
          <p className="text-gray-400 text-lg">{t("admin.programs.subtitle") || "Manage workout & diet plans for your clients."}</p>
        </div>
        <Button asChild className="bg-gradient-to-r from-[#d4a853] to-yellow-600 text-black hover:from-[#e8c87a] hover:to-[#d4a853] font-bold shadow-[0_0_20px_rgba(212,168,83,0.2)] hover:shadow-[0_0_30px_rgba(212,168,83,0.4)] transition-all">
          <Link to="/admin/programs/builder">
            <Plus className="w-4 h-4 me-2" /> {t("admin.programs.new_plan") || "Assign New Plan"}
          </Link>
        </Button>
      </div>

      <Tabs defaultValue="workout" className="w-full">
        <TabsList className="glass-card border-white/10 p-1.5 rounded-2xl mb-6">
          <TabsTrigger value="workout" className="data-[state=active]:bg-[#d4a853]/10 data-[state=active]:text-[#d4a853] data-[state=active]:border data-[state=active]:border-[#d4a853]/20 rounded-xl transition-all duration-300">
            <Dumbbell className="w-4 h-4 me-2" /> {t("admin.programs.workouts") || "Workout Plans"}
          </TabsTrigger>
          <TabsTrigger value="diet" className="data-[state=active]:bg-orange-500/10 data-[state=active]:text-orange-400 data-[state=active]:border data-[state=active]:border-orange-500/20 rounded-xl transition-all duration-300">
            🍽️ {t("admin.programs.diets") || "Diet Plans"}
          </TabsTrigger>
        </TabsList>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-[#d4a853] animate-spin" />
          </div>
        ) : (
          <>
            {/* Workout Plans Tab */}
            <TabsContent value="workout" className="mt-0 space-y-4">
              <div className="relative max-w-md">
                <Search className="absolute left-3 top-3 h-5 w-5 text-gray-500" />
                <Input
                  placeholder="Search workout plans..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="ps- h-11 bg-white/5 border-white/10 text-white focus-visible:ring-[#d4a853] rounded-xl backdrop-blur-md"
                />
              </div>

              {filteredWorkouts.length === 0 ? (
                <div className="text-center py-16 glass-card rounded-2xl border border-white/5">
                  <Dumbbell className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                  <p className="text-gray-400 text-lg font-medium">No workout programs found.</p>
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {filteredWorkouts.map((plan) => (
                    <Card key={plan.id} className="glass-card border-white/5 text-white hover-glow group relative overflow-hidden">
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div className="space-y-1 flex-1">
                            <CardTitle className="text-lg flex items-center gap-2">
                              {plan.name}
                            </CardTitle>
                            <CardDescription className="text-gray-400 text-sm">
                              {plan.description}
                            </CardDescription>
                          </div>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="text-gray-500 hover:text-white h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
                                <MoreVertical className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="bg-[#1c1c1c] border-gray-800 text-white">
                              <DropdownMenuItem asChild className="hover:bg-gray-800 cursor-pointer">
                                <Link to="/admin/programs/builder">
                                  <Pencil className="w-4 h-4 me-" /> Edit Plan
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem className="hover:bg-gray-800 cursor-pointer">
                                <Copy className="w-4 h-4 me-" /> Duplicate
                              </DropdownMenuItem>
                              <DropdownMenuItem className="hover:bg-gray-800 cursor-pointer text-red-400">
                                <Trash2 className="w-4 h-4 me-" /> Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center gap-3 flex-wrap">
                          <Badge className={getLevelColor(plan.level)}>{plan.level}</Badge>
                          <div className="flex items-center gap-1 text-xs text-gray-400">
                            <Clock className="w-3 h-3" /> {plan.duration}
                          </div>
                          <div className="flex items-center gap-1 text-xs text-gray-400">
                            <Dumbbell className="w-3 h-3" /> {plan.exercises} exercises
                          </div>
                          <div className="flex items-center gap-1 text-xs text-gray-400">
                            <Users className="w-3 h-3" /> {plan.assignedTo} clients
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            {/* Diet Plans Tab */}
            <TabsContent value="diet" className="mt-0 space-y-4">
              <div className="relative max-w-md">
                <Search className="absolute left-3 top-3 h-5 w-5 text-gray-500" />
                <Input
                  placeholder="Search diet plans..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="ps- h-11 bg-white/5 border-white/10 text-white focus-visible:ring-[#d4a853] rounded-xl backdrop-blur-md"
                />
              </div>

              {filteredDiets.length === 0 ? (
                <div className="text-center py-16 glass-card rounded-2xl border border-white/5">
                  <span className="text-4xl mb-4 block">🍽️</span>
                  <p className="text-gray-400 text-lg font-medium">No diet plans found.</p>
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {filteredDiets.map((plan) => (
                    <Card key={plan.id} className="glass-card border-white/5 text-white hover-glow group relative overflow-hidden">
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <CardTitle className="text-lg">{plan.name}</CardTitle>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="text-gray-500 hover:text-white h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
                                <MoreVertical className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="bg-[#1c1c1c] border-gray-800 text-white">
                              <DropdownMenuItem className="hover:bg-gray-800 cursor-pointer">
                                <Pencil className="w-4 h-4 me-" /> Edit Plan
                              </DropdownMenuItem>
                              <DropdownMenuItem className="hover:bg-gray-800 cursor-pointer">
                                <Copy className="w-4 h-4 me-" /> Duplicate
                              </DropdownMenuItem>
                              <DropdownMenuItem className="hover:bg-gray-800 cursor-pointer text-red-400">
                                <Trash2 className="w-4 h-4 me-" /> Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                        <CardDescription className="text-gray-400 text-sm">
                          {plan.description}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="text-sm font-mono bg-[#0a0a0a] p-3 rounded-md border border-gray-800 text-[#d4a853]">
                          {plan.macros}
                        </div>
                        <div className="flex items-center justify-between text-xs text-gray-400">
                          <span>{plan.meals} meals/day</span>
                          <span className="flex items-center gap-1">
                            <Users className="w-3 h-3" /> {plan.assignedTo} clients
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          </>
        )}
      </Tabs>
    </div>
  )
}
