import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Calendar, Target, Flame, ArrowRight, Loader2, Quote, Activity, Sparkles } from "lucide-react"

import { useAuth } from "@/contexts/AuthContext"
import { clientsService } from "@/services/clients.service"
import { workoutsService } from "@/services/workouts.service"
import { dietsService } from "@/services/diets.service"
import { checkinsService } from "@/services/checkins.service"
import { notificationsService } from "@/services/notifications.service"
import { useNavigate } from "react-router-dom"
import { useLanguage } from "@/contexts/LanguageContext"
import { DAY_KEYS, QUOTE_KEYS } from "@/lib/translations"

type ClientData = {
  status: string
  plan_type: string | null
  current_weight: number | null
  target_weight: number | null
  start_weight: number | null
  streak: number
  notes?: string
}

interface Exercise {
  name: string;
  sets: string | number;
  reps: string | number;
  [key: string]: any;
}

interface DietPlan {
  daily_targets?: string | number;
  macros?: {
    protein: string | number;
    carbs: string | number;
    fats: string | number;
  };
  calories?: string | number;
  [key: string]: any;
}

interface Checkin {
  created_at: string;
  [key: string]: any;
}


export default function ClientOverview() {
  const { user, profile } = useAuth()
  const navigate = useNavigate()
  const { t } = useLanguage()
  
  const [clientData, setClientData] = useState<ClientData | null>(null)
  const [todayExercises, setTodayExercises] = useState<Exercise[]>([])
  const [dietPlan, setDietPlan] = useState<DietPlan | null>(null)
  const [loading, setLoading] = useState(true)
  const [randomQuoteKey] = useState(() => QUOTE_KEYS[Math.floor(Math.random() * QUOTE_KEYS.length)])
  const quote = t(randomQuoteKey)

  // Determine current day of week (e.g., Saturday, Sunday)
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
  const todayName = days[new Date().getDay()]

  useEffect(() => {

    const fetchDashboardData = async () => {
      if (!user) return
      setLoading(true)

      const [clientRes, workoutRes, dietRes, checkinsRes] = await Promise.all([
        clientsService.getClient(user.id),
        workoutsService.getClientActiveWorkout(user.id),
        dietsService.getClientActiveDiet(user.id),
        checkinsService.getClientCheckins(user.id)
      ])

      // Auto-reminder logic for check-in
      if (checkinsRes.data) {
        const checkins = checkinsRes.data as Checkin[]
        const needsCheckin = checkins.length === 0 || 
          (new Date().getTime() - new Date(checkins[0].created_at).getTime() > 7 * 24 * 60 * 60 * 1000)
        
        if (needsCheckin) {
           const hasRecent = await notificationsService.hasRecentReminder(user.id, 'checkin', 24)
           if (!hasRecent) {
              await notificationsService.createNotification(
                user.id,
                t("client.overview.checkin_reminder_title"),
                t("client.overview.checkin_reminder_msg"),
                "checkin",
                "/dashboard/check-in"
              )
           }
        }
      }

      if (clientRes.data?.clients_data) {
        setClientData(clientRes.data.clients_data as unknown as ClientData)
      }

      if (workoutRes.data?.plan) {
        setTodayExercises(workoutRes.data.plan[todayName] || [])
      }

      if (dietRes.data) {
        setDietPlan(dietRes.data.diet)
      }

      setLoading(false)
    }

    fetchDashboardData()
  }, [user, todayName, t])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 text-[#d4a853] animate-spin" />
      </div>
    )
  }

  // Calculate weight loss from starting weight
  const startWeight = clientData?.start_weight || 0
  const currentWeight = clientData?.current_weight || 0
  const weightChange = startWeight > 0 ? (currentWeight - startWeight).toFixed(1) : "0"
  const isLoss = parseFloat(weightChange) < 0

  // Extract auto-calculated calories from notes if available
  let autoCalories = null;
  if (clientData?.notes && clientData.notes.includes("Target Calories:")) {
    const matches = [...clientData.notes.matchAll(/Target Calories:\s*(\d+)/g)];
    if (matches.length > 0) {
      autoCalories = matches[matches.length - 1][1];
    }
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Premium Hero Banner */}
      <div className="relative rounded-3xl overflow-hidden glass-card border border-white/10 p-8 md:p-10">
        <div className="absolute inset-0 bg-gradient-to-br from-[#d4a853]/20 via-black/50 to-blue-900/20 z-0" />
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-[#d4a853] rounded-full mix-blend-screen filter blur-[100px] opacity-30 animate-pulse-gold" />
        <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-[#4facfe] rounded-full mix-blend-screen filter blur-[100px] opacity-20" />
        
        <div className="relative z-10 flex flex-col md:flex-row gap-8 items-center justify-between">
          <div className="space-y-4 max-w-2xl text-center md:text-left">
            <h1 className="text-4xl md:text-5xl font-black tracking-tight text-white flex items-center gap-3 justify-center md:justify-start">
              {t("client.overview.welcome")}{' '}
              <span className="text-gradient-gold">{profile?.full_name?.split(' ')[0] || t("client.overview.athlete")}</span>
              <Sparkles className="w-8 h-8 text-[#d4a853] animate-pulse" />
            </h1>
            <div className="flex items-start gap-3 bg-black/40 backdrop-blur-md p-4 rounded-2xl border border-white/5 inline-block">
              <Quote className="w-5 h-5 text-[#4facfe] shrink-0 mt-1" />
              <p className="text-gray-300 italic text-lg leading-relaxed">
                "{quote}"
              </p>
            </div>
          </div>
          
          <div className="hidden md:flex items-center justify-center w-32 h-32 rounded-full border border-white/10 bg-black/40 backdrop-blur-md shrink-0 shadow-[0_0_50px_rgba(212,168,83,0.15)] relative">
            <svg className="absolute w-full h-full animate-spin-slow" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="48" fill="none" stroke="rgba(212,168,83,0.2)" strokeWidth="1" strokeDasharray="5 5" />
            </svg>
            <div className="text-center">
              <p className="text-xs text-gray-500 uppercase font-bold tracking-widest">{t("client.overview.level")}</p>
              <p className="text-3xl font-black text-white">PRO</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card className="glass-card text-white hover-glow border-white/5 overflow-hidden relative group cursor-pointer">
          <div className="absolute inset-0 bg-gradient-to-br from-[#d4a853]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <CardHeader className="pb-2 relative z-10">
            <CardTitle className="text-sm font-bold uppercase tracking-wider text-gray-400">
              {t("client.overview.next_checkin")}
            </CardTitle>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-white/5 rounded-xl text-[#d4a853] group-hover:scale-110 transition-transform duration-500">
                <Calendar className="h-6 w-6" />
              </div>
              <div>
                <p className="text-2xl font-black">{t("client.overview.progress_photo")}</p>
                <p className="text-sm font-medium text-gray-400">{t("client.overview.upload_weekly")}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card text-white hover-glow-blue border-white/5 overflow-hidden relative group cursor-pointer">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <CardHeader className="pb-2 relative z-10">
            <CardTitle className="text-sm font-medium text-gray-400 uppercase tracking-wider">
              {t("client.overview.current_weight")}
            </CardTitle>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-white/5 rounded-xl text-blue-400 group-hover:scale-110 transition-transform duration-500">
                <Target className="h-6 w-6" />
              </div>
              <div>
                <p className="text-3xl font-black">{currentWeight ? `${currentWeight} ${t("kg")}` : t("na")}</p>
                <p className={`text-sm font-medium ${isLoss ? 'text-green-400' : 'text-gray-400'}`}>
                  {isLoss ? `${weightChange} ${t("client.overview.weight_from_start")}` : `${weightChange} ${t("client.overview.weight_change")}`}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card text-white hover-glow border-white/5 overflow-hidden relative group cursor-pointer">
          <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <CardHeader className="pb-2 relative z-10">
            <CardTitle className="text-sm font-medium text-gray-400 uppercase tracking-wider">
              {t("client.overview.diet_streak")}
            </CardTitle>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-white/5 rounded-xl text-orange-500 group-hover:scale-110 transition-transform duration-500">
                <Flame className="h-6 w-6" />
              </div>
              <div>
                <p className="text-3xl font-black">{clientData?.streak || 0} <span className="text-xl">{t("client.overview.days")}</span></p>
                <p className="text-sm font-medium text-orange-400/80">{t("client.overview.keep_fire")}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="glass-card border-white/5 text-white hover-glow">
          <CardHeader>
            <CardTitle className="text-2xl font-bold flex items-center gap-2">
              <Activity className="w-6 h-6 text-[#d4a853]" /> {t("client.overview.today_workout")}
            </CardTitle>
            <CardDescription className="text-gray-400 text-base">
              {todayExercises.length > 0 ? `${DAY_KEYS[todayName] ? t(DAY_KEYS[todayName]) : todayName} ${t("client.overview.routine")}` : t("client.overview.rest_day")}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 border-t border-white/5 pt-6">
            {todayExercises.length === 0 ? (
              <div className="text-center py-12 bg-white/5 rounded-2xl border border-white/5">
                <p className="text-gray-400 text-base">{t("client.overview.no_exercises")}</p>
                <p className="text-[#d4a853] font-medium mt-1">{t("client.overview.recover_well")}</p>
              </div>
            ) : (
              <div className="space-y-3">
                {todayExercises.slice(0, 4).map((exercise, i) => (
                  <div key={i} className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors">
                    <span className="font-bold text-gray-200">{exercise.name}</span>
                    <span className="text-sm font-medium text-[#d4a853] bg-[#d4a853]/10 px-3 py-1 rounded-full">
                      {exercise.sets}x{exercise.reps}
                    </span>
                  </div>
                ))}
                {todayExercises.length > 4 && (
                  <p className="text-sm text-gray-500 text-center font-medium mt-4">+ {todayExercises.length - 4} {t("client.overview.more_exercises")}</p>
                )}
              </div>
            )}

            <Button 
              onClick={() => navigate('/dashboard/workout')}
              className="w-full mt-6 bg-gradient-to-r from-[#d4a853] to-yellow-600 text-black hover:from-[#e8c87a] hover:to-[#d4a853] font-bold text-base h-12 shadow-[0_0_20px_rgba(212,168,83,0.3)] hover:shadow-[0_0_30px_rgba(212,168,83,0.5)] transition-all"
            >
              {t("client.overview.start_workout")} <ArrowRight className="w-5 h-5 ms-2" />
            </Button>
          </CardContent>
        </Card>

        <Card className="glass-card border-white/5 text-white hover-glow-blue">
          <CardHeader>
            <CardTitle className="text-2xl font-bold flex items-center gap-2">
              <Target className="w-6 h-6 text-blue-400" /> {t("client.overview.nutrition")}
            </CardTitle>
            <CardDescription className="text-gray-400 text-base">
              {t("client.overview.macros")}
            </CardDescription>
          </CardHeader>
          <CardContent className="border-t border-white/5 pt-8">
            {!dietPlan ? (
              <div className="text-center py-12 bg-white/5 rounded-2xl border border-white/5">
                <div className="w-16 h-16 rounded-full bg-orange-500/10 flex items-center justify-center mx-auto mb-4 border border-orange-500/20">
                  <Flame className="w-8 h-8 text-orange-400" />
                </div>
                <p className="text-gray-400 mb-2">{t("client.overview.no_diet")}</p>
                {autoCalories ? (
                  <div className="mt-4 animate-in fade-in slide-in-from-bottom-2">
                    <p className="text-sm text-gray-500 uppercase tracking-widest font-bold mb-1">{t("client.overview.daily_target")}</p>
                    <p className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-br from-white to-gray-400">
                      {autoCalories} <span className="text-lg text-gray-500 font-bold uppercase tracking-widest">{t("kcal")}</span>
                    </p>
                  </div>
                ) : (
                  <Button 
                    variant="outline" 
                    className="mt-4 border-white/10 text-white hover:bg-white/5" 
                    onClick={() => navigate('/dashboard/settings')}
                  >
                    {t("client.overview.calc_calories")}
                  </Button>
                )}
              </div>
            ) : (
              <>
                <div className="flex items-center justify-center h-56 mb-8 relative">
                  {/* Animated Circular Progress visual representation */}
                  <div className="w-48 h-48 rounded-full border-2 border-white/10 flex items-center justify-center relative shadow-[0_0_50px_rgba(79,172,254,0.1)]">
                    <svg className="absolute inset-0 w-full h-full -rotate-90">
                      <circle cx="96" cy="96" r="90" className="stroke-white/5" strokeWidth="8" fill="none" />
                      <circle cx="96" cy="96" r="90" className="stroke-[#4facfe]" strokeWidth="8" fill="none" strokeDasharray="565" strokeDashoffset="0" strokeLinecap="round" style={{ transition: 'stroke-dashoffset 1.5s ease-out' }} />
                    </svg>
                    <div className="text-center z-10 animate-float">
                      <p className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-br from-white to-gray-400 tracking-tighter">
                        {dietPlan.calories}
                      </p>
                      <p className="text-sm font-bold text-[#4facfe] tracking-widest uppercase mt-1">{t("kcal_day")}</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 text-center">
                  <div className="bg-white/5 p-4 rounded-2xl border border-white/5 hover:bg-white/10 transition-colors">
                    <p className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-1">{t("client.overview.protein")}</p>
                    <p className="font-black text-2xl text-blue-400">{dietPlan.protein}g</p>
                  </div>
                  <div className="bg-white/5 p-4 rounded-2xl border border-white/5 hover:bg-white/10 transition-colors">
                    <p className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-1">{t("client.overview.carbs")}</p>
                    <p className="font-black text-2xl text-green-400">{dietPlan.carbs}g</p>
                  </div>
                  <div className="bg-white/5 p-4 rounded-2xl border border-white/5 hover:bg-white/10 transition-colors">
                    <p className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-1">{t("client.overview.fats")}</p>
                    <p className="font-black text-2xl text-[#d4a853]">{dietPlan.fats}g</p>
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
