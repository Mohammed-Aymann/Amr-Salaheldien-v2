import { toast } from "sonner";
import { useState, useEffect, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Plus, Trash2, Dumbbell, Save, ArrowLeft, Loader2, Search, Upload } from "lucide-react"
import { Link, useSearchParams, useNavigate } from "react-router-dom"
import { clientsService } from "@/services/clients.service"
import { workoutsService } from "@/services/workouts.service"
import { exerciseService } from "@/services/exercises.service"
import { useLanguage } from "@/contexts/LanguageContext"
import { EXERCISES_DATA } from "@/data/exercises"
import { supabase } from "@/lib/supabase"

const daysOfWeek = ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]

const categoryToMuscle: Record<string, string> = {
  "chest": "Chest",
  "back": "Back",
  "shoulders": "Shoulders",
  "arms": "Arms",
  "legs": "Legs",
  "core": "Core",
}

type AssignedExercise = {
  id: string
  exerciseId: string
  name: string
  sets: string
  reps: string
  rest: string
  notes?: string
  video_url?: string
}

type ExerciseOption = {
  id: string
  name: string
  name_ar: string
  muscle: string
  equipment: string
  target_muscle: string
  video?: string
}

export default function AdminProgramBuilder() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { t, language } = useLanguage()
  const clientId = searchParams.get("client")

  const [clientName, setClientName] = useState("")
  const [programName, setProgramName] = useState("Hypertrophy - Week 1")
  const [weeklyPlan, setWeeklyPlan] = useState<Record<string, AssignedExercise[]>>({
    Saturday: [],
    Sunday: [],
    Monday: [],
    Tuesday: [],
    Wednesday: [],
    Thursday: [],
    Friday: [],
  })

  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedDay, setSelectedDay] = useState<string>("Saturday")
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [exerciseSearch, setExerciseSearch] = useState("")
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState("All")
  const [newExercise, setNewExercise] = useState({
    exerciseId: "",
    exerciseName: "",
    sets: "3",
    reps: "10-12",
    rest: "60s",
    notes: "",
    video_url: ""
  })
  const [uploadingVideo, setUploadingVideo] = useState(false)

  const [exerciseOptions, setExerciseOptions] = useState<ExerciseOption[]>([])

  // Filtered exercises for the search dropdown
  const filteredExercises = useMemo(() => {
    let list = exerciseOptions
    if (selectedCategoryFilter !== "All") {
      list = list.filter(ex => ex.muscle === selectedCategoryFilter)
    }
    if (exerciseSearch.trim()) {
      const q = exerciseSearch.toLowerCase()
      list = list.filter(ex =>
        ex.name.toLowerCase().includes(q) ||
        ex.name_ar.includes(exerciseSearch) ||
        (ex.target_muscle && ex.target_muscle.toLowerCase().includes(q))
      )
    }
    return list
  }, [exerciseOptions, exerciseSearch, selectedCategoryFilter])

  // Load client details and exercises on mount
  useEffect(() => {
    const initializeData = async () => {
      setLoading(true)

      // Build static exercises
      const seen = new Set<string>()
      const staticOptions = EXERCISES_DATA.filter(ex => {
        if (seen.has(ex.name_en)) return false
        seen.add(ex.name_en)
        return true
      }).map(ex => ({
        id: ex.id,
        name: ex.name_en,
        name_ar: ex.name_ar,
        muscle: categoryToMuscle[ex.category] || ex.category,
        equipment: ex.equipment,
        target_muscle: ex.target_muscle,
        video: ex.video,
      }))

      // Fetch custom exercises
      const { data: dbExercises } = await exerciseService.getExercises()
      let finalOptions = [...staticOptions]
      
      if (dbExercises && dbExercises.length > 0) {
        const staticNames = new Set(staticOptions.map(e => e.name.toLowerCase()))
        const customOptions = dbExercises
          .filter(e => !staticNames.has(e.name.toLowerCase()))
          .map(e => ({
            id: e.id.toString(),
            name: e.name,
            name_ar: e.name, // Fallback if no Arabic name provided for custom
            muscle: e.muscle,
            equipment: e.equipment || "Bodyweight",
            target_muscle: e.muscle,
            video: e.video_url || ""
          }))
        finalOptions = [...finalOptions, ...customOptions]
      }
      
      setExerciseOptions(finalOptions)

      // Fetch client info if client ID is provided
      if (clientId) {
        const { data: clientProfile } = await clientsService.getClient(clientId)
        if (clientProfile) {
          setClientName(clientProfile.full_name || "")
          setProgramName(`Custom Program for ${clientProfile.full_name || "Client"}`)
        }
      }
      setLoading(false)
    }
    initializeData()
  }, [clientId])

  const handleSelectExercise = (ex: ExerciseOption) => {
    setNewExercise({
      ...newExercise,
      exerciseId: ex.id,
      exerciseName: language === 'ar' ? ex.name_ar : ex.name,
      video_url: ex.video || ""
    })
    setExerciseSearch("")
  }

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 20 * 1024 * 1024) { // 20MB limit
      toast.error(language === 'ar' ? 'حجم الملف كبير جداً (الحد الأقصى 20 ميجا)' : 'File size too large (max 20MB)')
      return
    }

    setUploadingVideo(true)
    const fileExt = file.name.split('.').pop()
    const fileName = `${Math.random().toString(36).substring(2, 15)}_${Date.now()}.${fileExt}`
    const filePath = `${fileName}`

    try {
      const { error: uploadError } = await supabase.storage
        .from('exercises')
        .upload(filePath, file, { cacheControl: '3600', upsert: false })

      if (uploadError) throw uploadError

      const { data: { publicUrl } } = supabase.storage
        .from('exercises')
        .getPublicUrl(filePath)

      setNewExercise(prev => ({ ...prev, video_url: publicUrl }))
      toast.success(language === 'ar' ? 'تم رفع الفيديو بنجاح!' : 'Video uploaded successfully!')
    } catch (error: any) {
      toast.error(error.message || 'Error uploading video')
    } finally {
      setUploadingVideo(false)
    }
  }

  const handleAddExerciseToDay = () => {
    if (!newExercise.exerciseId || !newExercise.exerciseName) return

    const exerciseToAdd: AssignedExercise = {
      id: Math.random().toString(36).substr(2, 9),
      exerciseId: newExercise.exerciseId,
      name: newExercise.exerciseName,
      sets: newExercise.sets,
      reps: newExercise.reps,
      rest: newExercise.rest,
      notes: newExercise.notes,
      video_url: newExercise.video_url
    }

    setWeeklyPlan(prev => ({
      ...prev,
      [selectedDay]: [...prev[selectedDay], exerciseToAdd]
    }))

    setNewExercise({ exerciseId: "", exerciseName: "", sets: "3", reps: "10-12", rest: "60s", notes: "", video_url: "" })
    setDialogOpen(false)
  }

  const handleRemoveExercise = (day: string, id: string) => {
    setWeeklyPlan(prev => ({
      ...prev,
      [day]: prev[day].filter(e => e.id !== id)
    }))
  }

  const handleSaveProgram = async () => {
    if (!clientId) {
      toast.info("This program needs to be assigned to a client. Use the Client Profile page to build a workout.")
      return
    }

    setSaving(true)

    // Ensure all exercises exist in Supabase before saving
    let finalWeeklyPlan = { ...weeklyPlan }
    
    try {
      const { data: currentDbEx } = await exerciseService.getExercises()
      const dbMap = new Map()
      if (currentDbEx) {
        currentDbEx.forEach(ex => dbMap.set(ex.name.toLowerCase(), ex.id))
      }

      for (const day of daysOfWeek) {
        const updatedDayExercises = []
        for (const ex of finalWeeklyPlan[day]) {
          let currentExId = ex.exerciseId
          
          // If the ID is not numeric (e.g., "ex001")
          if (typeof currentExId === 'string' && isNaN(Number(currentExId))) {
            const staticEx = EXERCISES_DATA.find(e => e.id === currentExId)
            if (staticEx) {
              const exName = staticEx.name_en.toLowerCase()
              if (dbMap.has(exName)) {
                currentExId = dbMap.get(exName).toString()
              } else {
                // Insert into Supabase
                const { data: newEx } = await exerciseService.addExercise(
                  staticEx.name_en,
                  categoryToMuscle[staticEx.category] || staticEx.category,
                  staticEx.equipment.charAt(0).toUpperCase() + staticEx.equipment.slice(1)
                )
                if (newEx && newEx[0]) {
                  currentExId = newEx[0].id.toString()
                  dbMap.set(exName, newEx[0].id)
                }
              }
            }
          }
          updatedDayExercises.push({ ...ex, exerciseId: currentExId })
        }
        finalWeeklyPlan[day] = updatedDayExercises
      }
    } catch (e) {
      console.error("Error migrating static exercises", e)
    }

    const { error } = await workoutsService.saveClientWorkout(clientId, programName, finalWeeklyPlan)
    setSaving(false)

    if (error) {
      toast.error(`Error saving program: ${error.message}`)
    } else {
      toast.success("Program assigned and saved successfully!")
      navigate(`/admin/clients/${clientId}`)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 text-[#d4a853] animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild className="text-gray-400 hover:text-white">
            <Link to={clientId ? `/admin/clients/${clientId}` : "/admin/programs"}>
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-white mb-2">{t("admin.builder.title") || "Program Builder"}</h1>
            <p className="text-gray-400">
              {clientName ? `${t("admin.builder.subtitle_client") || "Designing custom program for"} ${clientName}` : (t("admin.builder.subtitle_default") || "Design a custom weekly workout routine.")}
            </p>
          </div>
        </div>
        <Button onClick={handleSaveProgram} disabled={saving} className="bg-[#d4a853] text-black hover:bg-[#e8c87a] font-semibold">
          {saving ? <Loader2 className="w-4 h-4 animate-spin me-2" /> : <Save className="w-4 h-4 me-2" />}
          {t("admin.builder.save") || "Save Program"}
        </Button>
      </div>

      <Card className="bg-[#141414] border-gray-800 text-white">
        <CardHeader>
          <CardTitle>Program Details</CardTitle>
          <CardDescription className="text-gray-400">Give this program a name to identify it easily.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 max-w-md">
            <Label htmlFor="programName" className="text-gray-300">Program Name</Label>
            <Input 
              id="programName"
              value={programName}
              onChange={(e) => setProgramName(e.target.value)}
              className="bg-[#0a0a0a] border-gray-800 text-white focus-visible:ring-[#d4a853]"
            />
          </div>
        </CardContent>
      </Card>

      {/* Weekly Builder */}
      <Tabs defaultValue="Saturday" className="w-full" onValueChange={setSelectedDay}>
        <TabsList className="bg-[#141414] border border-gray-800 p-1 rounded-lg mb-6 flex-wrap h-auto gap-1">
          {daysOfWeek.map(day => (
            <TabsTrigger
              key={day}
              value={day}
              className="data-[state=active]:bg-[#1c1c1c] data-[state=active]:text-[#d4a853] text-sm"
            >
              {day}
              {weeklyPlan[day].length > 0 && (
                <span className="ms-1.5 text-xs bg-[#d4a853]/20 text-[#d4a853] px-1.5 py-0.5 rounded-full font-bold">
                  {weeklyPlan[day].length}
                </span>
              )}
            </TabsTrigger>
          ))}
        </TabsList>

        {daysOfWeek.map(day => (
          <TabsContent key={day} value={day} className="mt-0 space-y-4">
            
            <div className="flex justify-between items-center bg-[#1c1c1c] p-4 rounded-lg border border-gray-800">
              <h2 className="text-xl font-semibold text-white">{day}'s Workout</h2>
              <Dialog open={dialogOpen} onOpenChange={(open) => {
                setDialogOpen(open)
                if (!open) {
                  setExerciseSearch("")
                  setSelectedCategoryFilter("All")
                }
              }}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="border-[#d4a853] text-[#d4a853] hover:bg-[#d4a853]/10">
                    <Plus className="w-4 h-4 me-2" /> Add Exercise
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-[#141414] border-gray-800 text-white max-w-lg">
                  <DialogHeader>
                    <DialogTitle>Add Exercise to {day}</DialogTitle>
                    <DialogDescription className="text-gray-400">
                      Search and select an exercise from the library.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 pt-4">
                    {/* Selected exercise display */}
                    {newExercise.exerciseId && (
                      <div className="flex items-center justify-between bg-[#d4a853]/10 border border-[#d4a853]/30 rounded-lg px-4 py-3">
                        <div>
                          <p className="font-bold text-[#d4a853]">{newExercise.exerciseName}</p>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => setNewExercise({ ...newExercise, exerciseId: "", exerciseName: "" })}
                          className="text-gray-400 hover:text-red-400 h-7"
                        >
                          Change
                        </Button>
                      </div>
                    )}

                    {/* Exercise search */}
                    {!newExercise.exerciseId && (
                      <div className="space-y-3">
                        <div className="relative">
                          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-500" />
                          <Input
                            placeholder={language === 'ar' ? "ابحث عن تمرين..." : "Search exercises..."}
                            value={exerciseSearch}
                            onChange={(e) => setExerciseSearch(e.target.value)}
                            className="ps-9 bg-[#0a0a0a] border-gray-800 text-white focus-visible:ring-[#d4a853]"
                          />
                        </div>

                        {/* Category filter pills */}
                        <div className="flex flex-wrap gap-1.5">
                          {["All", "Chest", "Back", "Shoulders", "Arms", "Legs", "Core"].map(cat => (
                            <button
                              key={cat}
                              onClick={() => setSelectedCategoryFilter(cat)}
                              className={`px-3 py-1 text-xs rounded-full font-semibold transition-all ${
                                selectedCategoryFilter === cat 
                                  ? "bg-[#d4a853] text-black" 
                                  : "bg-white/5 text-gray-400 hover:bg-white/10"
                              }`}
                            >
                              {cat}
                            </button>
                          ))}
                        </div>

                        {/* Results list */}
                        <div className="max-h-[250px] overflow-y-auto space-y-1 border border-gray-800 rounded-lg p-2 bg-[#0a0a0a]">
                          {filteredExercises.length === 0 ? (
                            <p className="text-gray-500 text-sm text-center py-4">No exercises found</p>
                          ) : (
                            filteredExercises.slice(0, 30).map(ex => (
                              <button
                                key={ex.id}
                                onClick={() => handleSelectExercise(ex)}
                                className="w-full text-start px-3 py-2.5 rounded-lg hover:bg-white/5 transition-colors group"
                              >
                                <p className="font-medium text-sm text-white group-hover:text-[#d4a853] transition-colors">
                                  {language === 'ar' ? ex.name_ar : ex.name}
                                </p>
                                <div className="flex items-center gap-2 mt-0.5">
                                  <span className="text-xs text-gray-500">{ex.muscle}</span>
                                  <span className="text-gray-700">•</span>
                                  <span className="text-xs text-gray-600">{ex.target_muscle}</span>
                                  <span className="text-gray-700">•</span>
                                  <span className="text-xs text-gray-600 capitalize">{ex.equipment}</span>
                                </div>
                              </button>
                            ))
                          )}
                        </div>
                      </div>
                    )}

                    {/* Sets/Reps/Rest */}
                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label className="text-gray-300">Sets</Label>
                        <Input
                          value={newExercise.sets}
                          onChange={(e) => setNewExercise({ ...newExercise, sets: e.target.value })}
                          className="bg-[#0a0a0a] border-gray-800 text-white focus-visible:ring-[#d4a853]"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-gray-300">Reps</Label>
                        <Input
                          value={newExercise.reps}
                          onChange={(e) => setNewExercise({ ...newExercise, reps: e.target.value })}
                          className="bg-[#0a0a0a] border-gray-800 text-white focus-visible:ring-[#d4a853]"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-gray-300">Rest</Label>
                        <Input
                          value={newExercise.rest}
                          onChange={(e) => setNewExercise({ ...newExercise, rest: e.target.value })}
                          className="bg-[#0a0a0a] border-gray-800 text-white focus-visible:ring-[#d4a853]"
                        />
                      </div>
                    </div>
                    <div className="space-y-2 pt-2">
                      <Label className="text-gray-300">{language === 'ar' ? 'رابط فيديو يوتيوب / MP4 (اختياري)' : 'Video URL (Optional)'}</Label>
                      <div className="flex gap-2">
                        <Input
                          placeholder={language === 'ar' ? "رابط يوتيوب أو مسار فيديو" : "https://youtube.com/..."}
                          value={newExercise.video_url || ""}
                          onChange={(e) => setNewExercise({ ...newExercise, video_url: e.target.value })}
                          className="bg-[#0a0a0a] border-gray-800 text-white focus-visible:ring-[#d4a853] flex-1"
                        />
                        <div className="relative">
                          <input 
                            type="file" 
                            accept="video/*,image/gif" 
                            onChange={handleVideoUpload}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                            disabled={uploadingVideo}
                          />
                          <Button 
                            type="button" 
                            variant="outline" 
                            className="border-gray-800 bg-[#1c1c1c] text-gray-300 hover:text-white"
                            disabled={uploadingVideo}
                          >
                            {uploadingVideo ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                          </Button>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-2 pt-2">
                      <Label className="text-gray-300">{language === 'ar' ? 'ملاحظات (اختياري)' : 'Notes (Optional)'}</Label>
                      <Input
                        placeholder={language === 'ar' ? "مثال: ركز على النزول البطيء" : "e.g., Focus on slow eccentric"}
                        value={newExercise.notes}
                        onChange={(e) => setNewExercise({ ...newExercise, notes: e.target.value })}
                        className="bg-[#0a0a0a] border-gray-800 text-white focus-visible:ring-[#d4a853]"
                      />
                    </div>
                    <Button 
                      onClick={handleAddExerciseToDay} 
                      disabled={!newExercise.exerciseId || uploadingVideo}
                      className="w-full bg-[#d4a853] text-black hover:bg-[#e8c87a] font-semibold mt-2 disabled:opacity-40"
                    >
                      {uploadingVideo ? (language === 'ar' ? 'جاري الرفع...' : 'Uploading...') : `Add to ${day}`}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {weeklyPlan[day].length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center bg-[#141414] rounded-lg border border-dashed border-gray-800">
                <Dumbbell className="w-12 h-12 text-gray-700 mb-4" />
                <p className="text-gray-400 font-medium">Rest Day</p>
                <p className="text-gray-500 text-sm mt-1">No exercises scheduled for this day yet.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {weeklyPlan[day].map((exercise, index) => (
                  <Card key={exercise.id} className="bg-[#141414] border-gray-800 text-white">
                    <CardContent className="p-4 flex items-center gap-4">
                      <div className="w-8 h-8 rounded-full bg-gray-900 flex items-center justify-center text-sm font-bold text-gray-400 shrink-0">
                        {index + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium">{exercise.name}</p>
                        <div className="flex items-center gap-4 mt-1 text-sm text-gray-400">
                          <span><strong className="text-gray-300">Sets:</strong> {exercise.sets}</span>
                          <span><strong className="text-gray-300">Reps:</strong> {exercise.reps}</span>
                          <span><strong className="text-gray-300">Rest:</strong> {exercise.rest}</span>
                        </div>
                        {exercise.notes && (
                          <p className="text-xs text-[#d4a853] mt-2 bg-[#d4a853]/10 px-2 py-1 rounded w-fit">
                            📝 {exercise.notes}
                          </p>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleRemoveExercise(day, exercise.id)}
                        className="text-gray-600 hover:text-red-400 hover:bg-red-950/30 shrink-0"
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
