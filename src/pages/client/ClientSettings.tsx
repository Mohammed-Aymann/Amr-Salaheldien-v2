import { toast } from "sonner";
import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useAuth } from "@/contexts/AuthContext"
import { useLanguage } from "@/contexts/LanguageContext"
import { clientsService } from "@/services/clients.service"
import { authService } from "@/services/auth.service"
import { Loader2, Save, Target, Ruler, Activity, Dumbbell, Phone, User, Flame, Users } from "lucide-react"

export default function ClientSettings() {
  const { user } = useAuth()
  const { t } = useLanguage()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  
  const [formData, setFormData] = useState({
    full_name: "",
    phone: "",
    age: "",
    height: "",
    weight: "",
    gender: "Male",
    activity_level: "1.2",
    experience_level: "Beginner",
    fitness_goal: "General Fitness",
    notes: ""
  })

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return
      
      const [profileRes, dataRes] = await Promise.all([
        authService.getProfile(user.id),
        clientsService.getClient(user.id)
      ])
      
      const profile = profileRes.data
      const clientData: any = dataRes.data?.clients_data || {}
      
      // Extract gender and activity from notes if available
      let extractedGender = "Male"
      let extractedActivity = "1.2"
      let cleanNotes = clientData.notes || ""
      
      if (cleanNotes.includes("--- Auto-Calculated ---")) {
        const parts = cleanNotes.split("--- Auto-Calculated ---")
        cleanNotes = parts[0].trim()
        const autoData = parts[1]
        if (autoData.includes("Gender: Female")) extractedGender = "Female"
        if (autoData.includes("Activity: Lightly Active")) extractedActivity = "1.375"
        else if (autoData.includes("Activity: Moderately Active")) extractedActivity = "1.55"
        else if (autoData.includes("Activity: Very Active")) extractedActivity = "1.725"
      }

      setFormData({
        full_name: profile?.full_name || "",
        phone: profile?.phone || "",
        age: clientData.age?.toString() || "",
        height: clientData.height?.toString() || "",
        weight: clientData.current_weight?.toString() || "",
        gender: extractedGender,
        activity_level: extractedActivity,
        experience_level: clientData.experience_level || "Beginner",
        fitness_goal: clientData.fitness_goal || "General Fitness",
        notes: cleanNotes
      })
      
      setLoading(false)
    }
    
    fetchData()
  }, [user])

  const handleSave = async () => {
    if (!user) return
    setSaving(true)
    
    // Calculate new calories
    let calories = 0
    if (formData.age && formData.height && formData.weight && formData.gender && formData.activity_level) {
      const w = parseFloat(formData.weight)
      const h = parseFloat(formData.height)
      const a = parseInt(formData.age)
      if (w > 0 && h > 0 && a > 0) {
        let bmr = (10 * w) + (6.25 * h) - (5 * a)
        bmr += (formData.gender === 'Male') ? 5 : -161
        const tdee = bmr * parseFloat(formData.activity_level)
        if (formData.fitness_goal === "Lose Weight") calories = Math.round(tdee - 500)
        else if (formData.fitness_goal === "Build Muscle") calories = Math.round(tdee + 300)
        else calories = Math.round(tdee)
      }
    }
    
    let appendedNotes = formData.notes
    if (calories > 0) {
      const extraData = `\n\n--- Auto-Calculated ---\nGender: ${formData.gender}\nActivity: ${
        formData.activity_level === "1.2" ? "Sedentary" : 
        formData.activity_level === "1.375" ? "Lightly Active" :
        formData.activity_level === "1.55" ? "Moderately Active" : "Very Active"
      }\nTarget Calories: ${calories} kcal/day`
      
      if (appendedNotes && appendedNotes.includes("--- Auto-Calculated ---")) {
        // Replace existing auto-calculated section
        appendedNotes = appendedNotes.split("--- Auto-Calculated ---")[0].trim() + extraData
      } else {
        appendedNotes = appendedNotes ? appendedNotes.trim() + extraData : extraData.trim()
      }
    }

    const { error: dataError } = await clientsService.updateClientData(user.id, {
      age: parseInt(formData.age) || null,
      height: parseFloat(formData.height) || null,
      current_weight: parseFloat(formData.weight) || null,
      experience_level: formData.experience_level,
      fitness_goal: formData.fitness_goal,
      notes: appendedNotes
    })

    const { error: profileError } = await authService.updateProfile(user.id, {
      full_name: formData.full_name,
      phone: formData.phone
    })

    if (dataError || profileError) {
      toast.error("Error saving settings. Please try again.")
    } else {
      toast.success("Settings updated successfully!")
    }
    setSaving(false)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 className="w-8 h-8 text-[#d4a853] animate-spin" />
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div>
        <h1 className="text-4xl font-black tracking-tighter text-white mb-2">{t("client.settings.title") || "Settings"}</h1>
        <p className="text-gray-400 text-lg">{t("client.settings.subtitle") || "Manage your account and preferences."}</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Basic Info */}
        <Card className="glass-card border-white/5 text-white">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><User className="w-5 h-5 text-[#d4a853]" /> Basic Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label className="text-gray-300">Full Name</Label>
              <Input 
                value={formData.full_name}
                onChange={(e) => setFormData({...formData, full_name: e.target.value})}
                className="bg-white/5 border-white/10 text-white focus-visible:ring-[#d4a853]"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-gray-300 flex items-center gap-2"><Phone className="w-4 h-4 text-[#d4a853]" /> Phone Number</Label>
              <Input 
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                className="bg-white/5 border-white/10 text-white focus-visible:ring-[#d4a853]"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-gray-300 flex items-center gap-2"><Activity className="w-4 h-4 text-[#d4a853]" /> Age</Label>
                <Input 
                  type="number"
                  value={formData.age}
                  onChange={(e) => setFormData({...formData, age: e.target.value})}
                  className="bg-white/5 border-white/10 text-white focus-visible:ring-[#d4a853]"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-gray-300 flex items-center gap-2"><Users className="w-4 h-4 text-[#d4a853]" /> Gender</Label>
                <Select value={formData.gender} onValueChange={(val) => setFormData({...formData, gender: val})}>
                  <SelectTrigger className="bg-white/5 border-white/10 text-white focus-visible:ring-[#d4a853]">
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent className="bg-[#1c1c1c] border-white/10 text-white">
                    <SelectItem value="Male">Male</SelectItem>
                    <SelectItem value="Female">Female</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Physical Metrics */}
        <Card className="glass-card border-white/5 text-white">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Ruler className="w-5 h-5 text-blue-400" /> Physical Metrics</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-gray-300 flex items-center gap-2">Height (cm)</Label>
                <Input 
                  type="number"
                  value={formData.height}
                  onChange={(e) => setFormData({...formData, height: e.target.value})}
                  className="bg-white/5 border-white/10 text-white focus-visible:ring-blue-400"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-gray-300 flex items-center gap-2"><Target className="w-4 h-4 text-green-400" /> Weight (kg)</Label>
                <Input 
                  type="number"
                  value={formData.weight}
                  onChange={(e) => setFormData({...formData, weight: e.target.value})}
                  className="bg-white/5 border-white/10 text-white focus-visible:ring-green-400"
                />
              </div>
            </div>
            
            <div className="space-y-2 mt-4">
              <Label className="text-gray-300 flex items-center gap-2"><Flame className="w-4 h-4 text-orange-400" /> Activity Level</Label>
              <Select value={formData.activity_level} onValueChange={(val) => setFormData({...formData, activity_level: val})}>
                <SelectTrigger className="bg-white/5 border-white/10 text-white focus-visible:ring-orange-400">
                  <SelectValue placeholder="Select activity" />
                </SelectTrigger>
                <SelectContent className="bg-[#1c1c1c] border-white/10 text-white">
                  <SelectItem value="1.2">Sedentary</SelectItem>
                  <SelectItem value="1.375">Lightly Active</SelectItem>
                  <SelectItem value="1.55">Moderately Active</SelectItem>
                  <SelectItem value="1.725">Very Active</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Goals */}
        <Card className="glass-card border-white/5 text-white">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Dumbbell className="w-5 h-5 text-purple-400" /> Fitness Goals</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label className="text-gray-300">Experience Level</Label>
              <Select value={formData.experience_level} onValueChange={(val) => setFormData({...formData, experience_level: val})}>
                <SelectTrigger className="bg-white/5 border-white/10 text-white focus-visible:ring-purple-400">
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent className="bg-[#1c1c1c] border-white/10 text-white">
                  <SelectItem value="Beginner">Beginner</SelectItem>
                  <SelectItem value="Intermediate">Intermediate</SelectItem>
                  <SelectItem value="Advanced">Advanced</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-gray-300">Primary Goal</Label>
              <Select value={formData.fitness_goal} onValueChange={(val) => setFormData({...formData, fitness_goal: val})}>
                <SelectTrigger className="bg-white/5 border-white/10 text-white focus-visible:ring-purple-400">
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent className="bg-[#1c1c1c] border-white/10 text-white">
                  <SelectItem value="Lose Weight">Lose Weight</SelectItem>
                  <SelectItem value="Build Muscle">Build Muscle</SelectItem>
                  <SelectItem value="Recomposition">Recomposition</SelectItem>
                  <SelectItem value="General Fitness">General Fitness</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Notes */}
        <Card className="glass-card border-white/5 text-white">
          <CardHeader>
            <CardTitle>Medical Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea 
              value={formData.notes}
              onChange={(e) => setFormData({...formData, notes: e.target.value})}
              className="bg-white/5 border-white/10 text-white min-h-[130px] focus-visible:ring-[#d4a853] resize-none"
              placeholder="Any injuries or conditions the coach should know about..."
            />
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-end">
        <Button 
          onClick={handleSave} 
          disabled={saving}
          className="bg-gradient-to-r from-[#d4a853] to-yellow-600 text-black hover:from-[#e8c87a] hover:to-[#d4a853] font-bold px-8 shadow-[0_0_15px_rgba(212,168,83,0.3)]"
        >
          {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
          Save Changes
        </Button>
      </div>
    </div>
  )
}
