import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Search, Plus, Trash2, Dumbbell, Loader2 } from "lucide-react"
import { exerciseService } from "@/services/exercises.service"
import { useLanguage } from "@/contexts/LanguageContext"
import { EXERCISES_DATA } from "@/data/exercises"

type Exercise = {
  id: number | string
  name: string
  name_ar?: string
  muscle: string
  equipment: string
  target_muscle?: string
  category?: string
  video?: string
}

const muscleGroups = ["All", "Chest", "Back", "Shoulders", "Arms", "Legs", "Core"] as const

const equipmentColors: Record<string, string> = {
  "Barbell": "bg-blue-950 text-blue-400",
  "barbell": "bg-blue-950 text-blue-400",
  "Dumbbells": "bg-purple-950 text-purple-400",
  "Dumbbell": "bg-purple-950 text-purple-400",
  "dumbbell": "bg-purple-950 text-purple-400",
  "Cable": "bg-cyan-950 text-cyan-400",
  "cable": "bg-cyan-950 text-cyan-400",
  "Cables": "bg-cyan-950 text-cyan-400",
  "Machine": "bg-orange-950 text-orange-400",
  "machine": "bg-orange-950 text-orange-400",
  "Bodyweight": "bg-green-950 text-green-400",
  "bodyweight": "bg-green-950 text-green-400",
  "EZ Bar": "bg-pink-950 text-pink-400",
  "Ab Wheel": "bg-yellow-950 text-yellow-400",
}

const muscleIcons: Record<string, string> = {
  "Chest": "🫁",
  "chest": "🫁",
  "Back": "🔙",
  "back": "🔙",
  "Shoulders": "💪",
  "shoulders": "💪",
  "Arms": "🦾",
  "arms": "🦾",
  "Legs": "🦵",
  "legs": "🦵",
  "Core": "🎯",
  "core": "🎯",
}

// Map category names from EXERCISES_DATA to muscleGroups
const categoryToMuscle: Record<string, string> = {
  "chest": "Chest",
  "back": "Back",
  "shoulders": "Shoulders",
  "arms": "Arms",
  "legs": "Legs",
  "core": "Core",
}

export default function AdminExerciseLibrary() {
  const { t, language } = useLanguage()
  const [exercises, setExercises] = useState<Exercise[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [newExercise, setNewExercise] = useState({ name: "", muscle: "", equipment: "" })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  // Load exercises: static data as primary + merge any custom DB exercises
  useEffect(() => {
    const fetchExercises = async () => {
      setLoading(true)

      // Build static exercises (deduplicated by name_en)
      const seen = new Set<string>()
      const staticExercises: Exercise[] = EXERCISES_DATA.filter(ex => {
        if (seen.has(ex.name_en)) return false
        seen.add(ex.name_en)
        return true
      }).map(ex => ({
        id: ex.id,
        name: ex.name_en,
        name_ar: ex.name_ar,
        muscle: categoryToMuscle[ex.category] || ex.category,
        equipment: ex.equipment.charAt(0).toUpperCase() + ex.equipment.slice(1),
        target_muscle: ex.target_muscle,
        category: ex.category,
        video: ex.video,
      }))

      // Fetch any custom exercises added via Supabase
      const { data, error } = await exerciseService.getExercises()
      if (data && !error && data.length > 0) {
        const staticNames = new Set(staticExercises.map(e => e.name.toLowerCase()))
        const customExercises: Exercise[] = data
          .filter(e => !staticNames.has(e.name.toLowerCase()))
          .map(e => ({ ...e, equipment: e.equipment || "Bodyweight" }))
        setExercises([...staticExercises, ...customExercises])
      } else {
        setExercises(staticExercises)
      }

      setLoading(false)
    }
    fetchExercises()
  }, [])

  const handleAddExercise = async () => {
    if (!newExercise.name || !newExercise.muscle || !newExercise.equipment) return
    setSaving(true)
    const { data, error } = await exerciseService.addExercise(newExercise.name, newExercise.muscle, newExercise.equipment)
    if (data && !error) {
      setExercises([...exercises, { ...data[0], equipment: data[0].equipment || "Bodyweight" }])
    }
    setNewExercise({ name: "", muscle: "", equipment: "" })
    setDialogOpen(false)
    setSaving(false)
  }

  const handleDeleteExercise = async (id: number | string) => {
    if (typeof id === 'number') {
      const { error } = await exerciseService.deleteExercise(id)
      if (!error) {
        setExercises(exercises.filter(e => e.id !== id))
      }
    } else {
      // Static data exercise — just remove from local state
      setExercises(exercises.filter(e => e.id !== id))
    }
  }

  const getDisplayName = (exercise: Exercise) => {
    if (language === 'ar' && exercise.name_ar) return exercise.name_ar
    return exercise.name
  }

  const filteredBySearch = (list: Exercise[]) =>
    list.filter(e => {
      const q = searchQuery.toLowerCase()
      return e.name.toLowerCase().includes(q) || 
             (e.name_ar && e.name_ar.includes(searchQuery)) ||
             (e.target_muscle && e.target_muscle.toLowerCase().includes(q))
    })

  const getExercisesForTab = (tab: string) => {
    if (tab === "All") return filteredBySearch(exercises)
    return filteredBySearch(exercises.filter(e => e.muscle === tab))
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 text-[#d4a853] animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black tracking-tighter text-white mb-2 flex items-center gap-3">
            <Dumbbell className="w-8 h-8 text-[#d4a853]" /> {t("admin.exercises.title") || "Exercise Library"}
          </h1>
          <p className="text-gray-400 text-lg">
            {exercises.length} exercises across {muscleGroups.length - 1} muscle groups
          </p>
        </div>

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-[#d4a853] to-yellow-600 text-black hover:from-[#e8c87a] hover:to-[#d4a853] font-bold shadow-[0_0_20px_rgba(212,168,83,0.2)] hover:shadow-[0_0_30px_rgba(212,168,83,0.4)] transition-all">
              <Plus className="w-4 h-4 me-2" /> {t("admin.exercises.add") || "Add Exercise"}
            </Button>
          </DialogTrigger>
          <DialogContent className="glass-card border-white/10 text-white">
            <DialogHeader>
              <DialogTitle>Add New Exercise</DialogTitle>
              <DialogDescription className="text-gray-400">
                Add a new exercise to your library.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label className="text-gray-300">Exercise Name</Label>
                <Input
                  placeholder="e.g. Incline Dumbbell Curl"
                  value={newExercise.name}
                  onChange={(e) => setNewExercise({ ...newExercise, name: e.target.value })}
                  className="bg-[#0a0a0a] border-gray-800 text-white focus-visible:ring-[#d4a853]"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-gray-300">Muscle Group</Label>
                <Select
                  value={newExercise.muscle}
                  onValueChange={(val) => setNewExercise({ ...newExercise, muscle: val })}
                >
                  <SelectTrigger className="bg-[#0a0a0a] border-gray-800 text-white">
                    <SelectValue placeholder="Select muscle group" />
                  </SelectTrigger>
                  <SelectContent className="bg-[#1c1c1c] border-gray-800 text-white">
                    {muscleGroups.filter(m => m !== "All").map(m => (
                      <SelectItem key={m} value={m} className="hover:bg-gray-800 cursor-pointer">
                        {muscleIcons[m]} {m}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-gray-300">Equipment</Label>
                <Select
                  value={newExercise.equipment}
                  onValueChange={(val) => setNewExercise({ ...newExercise, equipment: val })}
                >
                  <SelectTrigger className="bg-[#0a0a0a] border-gray-800 text-white">
                    <SelectValue placeholder="Select equipment" />
                  </SelectTrigger>
                  <SelectContent className="bg-[#1c1c1c] border-gray-800 text-white">
                    {["Barbell", "Dumbbell", "Cable", "Machine", "Bodyweight"].map(eq => (
                      <SelectItem key={eq} value={eq} className="hover:bg-gray-800 cursor-pointer">
                        {eq}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleAddExercise} disabled={saving} className="w-full bg-gradient-to-r from-[#d4a853] to-yellow-600 text-black hover:from-[#e8c87a] hover:to-[#d4a853] font-bold mt-2 shadow-[0_0_15px_rgba(212,168,83,0.2)]">
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : "Add Exercise"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-3 h-5 w-5 text-gray-500" />
        <Input
          placeholder={language === 'ar' ? "ابحث عن تمارين..." : "Search exercises..."}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="ps-10 h-11 bg-white/5 border-white/10 text-white focus-visible:ring-[#d4a853] rounded-xl backdrop-blur-md"
        />
      </div>

      {/* Tabs by muscle group */}
      <Tabs defaultValue="All" className="w-full">
        <TabsList className="glass-card border-white/10 p-1.5 rounded-2xl mb-6 flex-wrap h-auto gap-1.5">
          {muscleGroups.map(group => (
            <TabsTrigger
              key={group}
              value={group}
              className="data-[state=active]:bg-[#d4a853]/10 data-[state=active]:text-[#d4a853] data-[state=active]:border data-[state=active]:border-[#d4a853]/20 text-sm rounded-xl transition-all duration-300"
            >
              {group !== "All" && <span className="me-.5">{muscleIcons[group]}</span>}
              {group}
              <span className="ms-.5 text-xs opacity-60">
                ({getExercisesForTab(group).length})
              </span>
            </TabsTrigger>
          ))}
        </TabsList>

        {muscleGroups.map(group => (
          <TabsContent key={group} value={group} className="mt-0">
            {getExercisesForTab(group).length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <Dumbbell className="w-12 h-12 text-gray-700 mb-4" />
                <p className="text-gray-400 text-lg font-medium">No exercises found</p>
                <p className="text-gray-500 text-sm mt-1">Try a different search or add a new exercise.</p>
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {getExercisesForTab(group).map(exercise => (
                  <Card
                    key={exercise.id}
                    className="glass-card border-white/5 text-white hover-glow group relative overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-[#d4a853]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    <CardContent className="p-4 flex items-center gap-4 relative z-10">
                      {exercise.video ? (
                        <div className="w-16 h-16 rounded-xl bg-white/5 border border-white/10 shrink-0 group-hover:scale-110 transition-transform duration-300 overflow-hidden flex items-center justify-center">
                          <img src={exercise.video} alt={exercise.name} className="w-full h-full object-cover mix-blend-screen" loading="lazy" />
                        </div>
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-lg shrink-0 group-hover:scale-110 transition-transform duration-300">
                          {muscleIcons[exercise.muscle] || muscleIcons[exercise.category || ""] || "💪"}
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-sm truncate group-hover:text-[#d4a853] transition-colors">{getDisplayName(exercise)}</p>
                        {exercise.target_muscle && (
                          <p className="text-xs text-gray-500 mt-0.5 truncate">{exercise.target_muscle}</p>
                        )}
                        <div className="flex items-center gap-2 mt-1.5">
                          <Badge className={`${equipmentColors[exercise.equipment] || "bg-white/5 text-gray-300"} text-xs px-2.5 py-0.5 font-semibold`}>
                            {exercise.equipment}
                          </Badge>
                          {group === "All" && (
                            <span className="text-xs text-gray-500 font-medium">{exercise.muscle}</span>
                          )}
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteExercise(exercise.id)}
                        className="text-gray-600 hover:text-red-400 hover:bg-red-500/10 h-8 w-8 opacity-0 group-hover:opacity-100 transition-all shrink-0 rounded-full"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  )
}
