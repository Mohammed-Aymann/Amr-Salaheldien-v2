import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useAuth } from "@/contexts/AuthContext"
import { clientsService } from "@/services/clients.service"
import { authService } from "@/services/auth.service"
import { Loader2, ArrowRight, ArrowLeft, Target, Ruler, Activity, CheckCircle2, Dumbbell, Phone, Flame, Users } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { useLanguage } from "@/contexts/LanguageContext"
import { supabase } from "@/lib/supabase"

export default function ClientOnboarding() {
  const { user, profile } = useAuth()
  const navigate = useNavigate()
  const { t } = useLanguage()
  
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [checking, setChecking] = useState(true)
  
  const [formData, setFormData] = useState({
    phone: "",
    age: "",
    height: "",
    weight: "",
    gender: "Male",
    activity_level: "1.2",
    experience_level: "",
    fitness_goal: "",
    notes: ""
  })

  // Calculate BMI dynamically
  const heightMeters = parseFloat(formData.height) / 100
  const weightKg = parseFloat(formData.weight)
  const bmi = (heightMeters > 0 && weightKg > 0) ? (weightKg / (heightMeters * heightMeters)).toFixed(1) : null

  let bmiCategory = ""
  let bmiColor = ""
  if (bmi) {
    const bmiNum = parseFloat(bmi)
    if (bmiNum < 18.5) { bmiCategory = "Underweight"; bmiColor = "text-blue-400" }
    else if (bmiNum < 25) { bmiCategory = "Normal weight"; bmiColor = "text-green-400" }
    else if (bmiNum < 30) { bmiCategory = "Overweight"; bmiColor = "text-yellow-400" }
    else { bmiCategory = "Obese"; bmiColor = "text-red-400" }
  }

  // Calculate Target Calories (Mifflin-St Jeor Equation)
  let calories = 0
  if (formData.age && formData.height && formData.weight && formData.gender && formData.activity_level) {
    const w = parseFloat(formData.weight)
    const h = parseFloat(formData.height)
    const a = parseInt(formData.age)
    if (w > 0 && h > 0 && a > 0) {
      let bmr = (10 * w) + (6.25 * h) - (5 * a)
      bmr += (formData.gender === 'Male') ? 5 : -161
      
      const tdee = bmr * parseFloat(formData.activity_level)
      
      if (formData.fitness_goal === "Lose Weight") {
        calories = Math.round(tdee - 500)
      } else if (formData.fitness_goal === "Build Muscle") {
        calories = Math.round(tdee + 300)
      } else {
        calories = Math.round(tdee)
      }
    }
  }

  useEffect(() => {
    // Check if already onboarded
    const checkStatus = async () => {
      if (user) {
        const { hasOnboarded } = await clientsService.checkHasOnboarded(user.id)
        if (hasOnboarded) {
          // Check if they are pending, inactive or active
          const { data } = await supabase.from('clients_data').select('status').eq('id', user.id).single()
          if (data?.status === 'Pending') {
            navigate("/pending-approval")
          } else if (data?.status === 'Inactive') {
            navigate("/account-inactive")
          } else {
            navigate("/dashboard")
          }
        } else {
          setChecking(false)
        }
      }
    }
    checkStatus()
  }, [user, navigate])

  const handleNext = () => setStep(s => Math.min(s + 1, 3))
  const handlePrev = () => setStep(s => Math.max(s - 1, 1))

  const handleSubmit = async () => {
    if (!user) return
    setLoading(true)
    
    // Ensure profile exists first to prevent foreign key errors
    let profileError = null;
    if (!profile) {
      // Profile doesn't exist (maybe trigger failed), create it manually
      const { error } = await supabase.from('profiles').insert({
        id: user.id,
        full_name: user.user_metadata?.full_name || 'Client',
        role: 'client',
        phone: formData.phone
      });
      profileError = error;
    } else {
      // Profile exists, just update phone
      const { error } = await authService.updateProfile(user.id, {
        phone: formData.phone
      });
      profileError = error;
    }

    if (profileError) {
      console.error("Error updating profile", profileError)
      toast.error("Error saving your profile (Profile). Please try again. " + profileError.message)
      setLoading(false)
      return
    }

    // Append calculated data to notes
    let appendedNotes = formData.notes
    if (calories > 0) {
      const extraData = `\n\n--- Auto-Calculated ---\nGender: ${formData.gender}\nActivity: ${
        formData.activity_level === "1.2" ? "Sedentary" : 
        formData.activity_level === "1.375" ? "Lightly Active" :
        formData.activity_level === "1.55" ? "Moderately Active" : "Very Active"
      }\nTarget Calories: ${calories} kcal/day`
      appendedNotes = appendedNotes ? appendedNotes + extraData : extraData.trim()
    }

    // Save onboarding data to clients_data
    const { error: dataError } = await clientsService.updateClientData(user.id, {
      age: parseInt(formData.age) || null,
      height: parseFloat(formData.height) || null,
      start_weight: parseFloat(formData.weight) || null,
      current_weight: parseFloat(formData.weight) || null,
      experience_level: formData.experience_level,
      fitness_goal: formData.fitness_goal,
      notes: appendedNotes,
      status: 'Pending'
    })

    if (!dataError) {
      navigate("/pending-approval")
    } else {
      console.error("Error saving onboarding data", dataError)
      toast.error("Error saving your profile (Data). Please try again. " + dataError.message)
      setLoading(false)
    }
  }

  if (checking) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#d4a853] animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#d4a853]/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-[120px]" />
      </div>

      <Card className="w-full max-w-xl bg-[#141414]/80 backdrop-blur-xl border-gray-800 text-white shadow-2xl relative z-10">
        <CardHeader className="text-center pb-8">
          <div className="w-16 h-16 bg-[#d4a853]/10 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-[#d4a853]/20">
            <Target className="w-8 h-8 text-[#d4a853]" />
          </div>
          <CardTitle className="text-3xl font-bold">{t("onboarding.title") || "Welcome!"} {profile?.full_name?.split(' ')[0]} 👋</CardTitle>
          <CardDescription className="text-gray-400 mt-2 text-base">
            {t("onboarding.subtitle") || "Let's set up your profile so we can personalize your journey."}
          </CardDescription>
        </CardHeader>

        <CardContent>
          {/* Progress Bar */}
          <div className="flex gap-2 mb-8">
            {[1, 2, 3].map((i) => (
              <div 
                key={i} 
                className={`h-2 flex-1 rounded-full transition-all duration-500 ${
                  step >= i ? "bg-[#d4a853]" : "bg-gray-800"
                }`} 
              />
            ))}
          </div>

          <div className="min-h-[280px]">
            {/* STEP 1: Basic Info */}
            {step === 1 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="text-center mb-6">
                  <h3 className="text-xl font-semibold text-white">Basic Information</h3>
                  <p className="text-sm text-gray-500">Help us contact you and calculate requirements.</p>
                </div>
                
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-gray-300 flex items-center gap-2">
                      <Phone className="w-4 h-4 text-[#d4a853]" /> WhatsApp / Phone Number
                    </Label>
                    <Input 
                      type="tel"
                      placeholder="e.g. +201000000000"
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      className="bg-[#0a0a0a] border-gray-800 text-white h-12 text-lg focus-visible:ring-[#d4a853]"
                    />
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="space-y-2">
                      <Label className="text-gray-300 flex items-center gap-2">
                        <Activity className="w-4 h-4 text-[#d4a853]" /> Age
                      </Label>
                      <Input 
                        type="number"
                        placeholder="e.g. 25"
                        value={formData.age}
                        onChange={(e) => setFormData({...formData, age: e.target.value})}
                        className="bg-[#0a0a0a] border-gray-800 text-white h-12 text-lg focus-visible:ring-[#d4a853]"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-gray-300 flex items-center gap-2">
                        <Ruler className="w-4 h-4 text-[#d4a853]" /> Height (cm)
                      </Label>
                      <Input 
                        type="number"
                        placeholder="e.g. 175"
                        value={formData.height}
                        onChange={(e) => setFormData({...formData, height: e.target.value})}
                        className="bg-[#0a0a0a] border-gray-800 text-white h-12 text-lg focus-visible:ring-[#d4a853]"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-gray-300 flex items-center gap-2">
                        <Target className="w-4 h-4 text-[#d4a853]" /> Weight (kg)
                      </Label>
                      <Input 
                        type="number"
                        placeholder="e.g. 75"
                        value={formData.weight}
                        onChange={(e) => setFormData({...formData, weight: e.target.value})}
                        className="bg-[#0a0a0a] border-gray-800 text-white h-12 text-lg focus-visible:ring-[#d4a853]"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-gray-300 flex items-center gap-2">
                        <Users className="w-4 h-4 text-[#d4a853]" /> Gender
                      </Label>
                      <Select value={formData.gender} onValueChange={(val) => setFormData({...formData, gender: val})}>
                        <SelectTrigger className="bg-[#0a0a0a] border-gray-800 text-white h-12 text-lg focus-visible:ring-[#d4a853]">
                          <SelectValue placeholder="Select" />
                        </SelectTrigger>
                        <SelectContent className="bg-[#1c1c1c] border-gray-800 text-white">
                          <SelectItem value="Male" className="hover:bg-gray-800 cursor-pointer">Male</SelectItem>
                          <SelectItem value="Female" className="hover:bg-gray-800 cursor-pointer">Female</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {bmi && (
                    <div className="mt-4 p-4 rounded-xl border border-[#d4a853]/20 bg-[#d4a853]/5 flex items-center justify-between animate-in fade-in slide-in-from-bottom-2">
                      <div>
                        <p className="text-sm text-gray-400">Your Body Mass Index (BMI)</p>
                        <p className="text-2xl font-bold text-white mt-1">{bmi}</p>
                      </div>
                      <div className="text-right">
                        <Badge className={`${bmiColor} bg-black/50 border-gray-800 font-bold px-3 py-1 text-sm`}>
                          {bmiCategory}
                        </Badge>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* STEP 2: Fitness Level & Goals */}
            {step === 2 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="text-center mb-6">
                  <h3 className="text-xl font-semibold text-white">Fitness Goals</h3>
                  <p className="text-sm text-gray-500">Tell us about your experience and what you want to achieve.</p>
                </div>
                
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-gray-300 flex items-center gap-2">
                      <Dumbbell className="w-4 h-4 text-blue-400" /> Experience Level
                    </Label>
                    <Select value={formData.experience_level} onValueChange={(val) => setFormData({...formData, experience_level: val})}>
                      <SelectTrigger className="bg-[#0a0a0a] border-gray-800 text-white h-12 focus-visible:ring-blue-400">
                        <SelectValue placeholder="Select your experience" />
                      </SelectTrigger>
                      <SelectContent className="bg-[#1c1c1c] border-gray-800 text-white">
                        <SelectItem value="Beginner" className="hover:bg-gray-800 cursor-pointer">Beginner (New to the gym)</SelectItem>
                        <SelectItem value="Intermediate" className="hover:bg-gray-800 cursor-pointer">Intermediate (1-3 years)</SelectItem>
                        <SelectItem value="Advanced" className="hover:bg-gray-800 cursor-pointer">Advanced (3+ years)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-300 flex items-center gap-2">
                      <Flame className="w-4 h-4 text-orange-400" /> Daily Activity Level
                    </Label>
                    <Select value={formData.activity_level} onValueChange={(val) => setFormData({...formData, activity_level: val})}>
                      <SelectTrigger className="bg-[#0a0a0a] border-gray-800 text-white h-12 focus-visible:ring-orange-400">
                        <SelectValue placeholder="Select activity" />
                      </SelectTrigger>
                      <SelectContent className="bg-[#1c1c1c] border-gray-800 text-white">
                        <SelectItem value="1.2" className="hover:bg-gray-800 cursor-pointer">Sedentary (Office job, little exercise)</SelectItem>
                        <SelectItem value="1.375" className="hover:bg-gray-800 cursor-pointer">Lightly Active (Exercise 1-3 days/week)</SelectItem>
                        <SelectItem value="1.55" className="hover:bg-gray-800 cursor-pointer">Moderately Active (Exercise 3-5 days/week)</SelectItem>
                        <SelectItem value="1.725" className="hover:bg-gray-800 cursor-pointer">Very Active (Exercise 6-7 days/week)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-300 flex items-center gap-2">
                      <Target className="w-4 h-4 text-green-400" /> Primary Goal
                    </Label>
                    <Select value={formData.fitness_goal} onValueChange={(val) => setFormData({...formData, fitness_goal: val})}>
                      <SelectTrigger className="bg-[#0a0a0a] border-gray-800 text-white h-12 focus-visible:ring-green-400">
                        <SelectValue placeholder="Select your goal" />
                      </SelectTrigger>
                      <SelectContent className="bg-[#1c1c1c] border-gray-800 text-white">
                        <SelectItem value="Lose Weight" className="hover:bg-gray-800 cursor-pointer">Lose Weight / Fat Loss</SelectItem>
                        <SelectItem value="Build Muscle" className="hover:bg-gray-800 cursor-pointer">Build Muscle Mass</SelectItem>
                        <SelectItem value="Recomposition" className="hover:bg-gray-800 cursor-pointer">Body Recomposition</SelectItem>
                        <SelectItem value="General Fitness" className="hover:bg-gray-800 cursor-pointer">General Fitness / Health</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {calories > 0 && formData.fitness_goal && (
                    <div className="mt-4 p-4 rounded-xl border border-orange-500/20 bg-orange-500/5 flex items-center justify-between animate-in fade-in slide-in-from-bottom-2">
                      <div>
                        <p className="text-sm text-gray-400">Estimated Target Calories</p>
                        <p className="text-2xl font-bold text-white mt-1">{calories} <span className="text-sm font-normal text-gray-400">kcal/day</span></p>
                      </div>
                      <div className="text-right">
                        <Badge className={`bg-orange-500/10 text-orange-400 border-orange-500/20 font-bold px-3 py-1 text-sm`}>
                          {formData.fitness_goal}
                        </Badge>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* STEP 3: Notes */}
            {step === 3 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="text-center mb-6">
                  <h3 className="text-xl font-semibold text-white">Any Medical Notes?</h3>
                  <p className="text-sm text-gray-500">Tell us about any injuries or things the coach should know.</p>
                </div>
                
                <div className="space-y-2">
                  <Label className="text-gray-300">Injuries or specific conditions?</Label>
                  <Textarea 
                    placeholder="E.g. I have a slight knee pain when squatting, or I am allergic to peanuts..."
                    value={formData.notes}
                    onChange={(e) => setFormData({...formData, notes: e.target.value})}
                    className="bg-[#0a0a0a] border-gray-800 text-white min-h-[120px] focus-visible:ring-[#d4a853] resize-none"
                  />
                </div>
              </div>
            )}
          </div>
        </CardContent>

        <CardFooter className="flex justify-between pt-6 border-t border-gray-800">
          <Button 
            variant="ghost" 
            onClick={handlePrev}
            disabled={step === 1 || loading}
            className="text-gray-400 hover:text-white hover:bg-gray-800"
          >
            <ArrowLeft className="w-4 h-4 me-" /> Back
          </Button>

          {step < 3 ? (
            <Button 
              onClick={handleNext}
              className="bg-[#d4a853] text-black hover:bg-[#e8c87a] font-semibold"
            >
              Next Step <ArrowRight className="w-4 h-4 ms-" />
            </Button>
          ) : (
            <Button 
              onClick={handleSubmit}
              disabled={loading}
              className="bg-[#d4a853] text-black hover:bg-[#e8c87a] font-semibold px-8"
            >
              {loading ? <Loader2 className="w-4 h-4 me- animate-spin" /> : <CheckCircle2 className="w-4 h-4 me-" />}
              Complete Setup
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  )
}

