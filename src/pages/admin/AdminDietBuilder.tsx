import { toast } from "sonner";
import { useState, useEffect, useMemo, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Plus, Trash2, Save, ArrowLeft, Flame, Loader2, Search, X, Calculator, TrendingDown, TrendingUp, Activity } from "lucide-react"
import { Link, useSearchParams, useNavigate } from "react-router-dom"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { clientsService } from "@/services/clients.service"
import { dietsService } from "@/services/diets.service"
import { useLanguage } from "@/contexts/LanguageContext"
import { FOOD_DATA } from "@/data/food"

type FoodItem = {
  id: string
  name: string
  name_ar: string
  quantity: number
  serving_unit: string
  serving_size_g: number
  calories: number
  protein: number
  carbs: number
  fats: number
  alternative?: FoodItem
}

type Meal = {
  id: string
  name: string
  items: string // legacy text field
  foodItems: FoodItem[]
  protein: string
  carbs: string
  fats: string
  calories: string
}

const foodCategories = [
  { key: "all", label: "All" },
  { key: "protein", label: "🥩 Protein" },
  { key: "carbs", label: "🍚 Carbs" },
  { key: "fats", label: "🥑 Fats" },
  { key: "dairy", label: "🧀 Dairy" },
  { key: "fruits", label: "🍎 Fruits" },
  { key: "vegetables", label: "🥦 Vegetables" },
  { key: "egyptian_traditional", label: "🇪🇬 Egyptian" },
]

export default function AdminDietBuilder() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { t, language } = useLanguage()
  const clientId = searchParams.get("client")

  const [clientName, setClientName] = useState("")
  const [dietName, setDietName] = useState("Custom Client Diet")
  const [macros, setMacros] = useState({ protein: "200", carbs: "150", fats: "65", calories: "2000" })
  const [selectedDay, setSelectedDay] = useState("Saturday")
  const [weeklyMeals, setWeeklyMeals] = useState<Record<string, Meal[]>>({
    Saturday: [],
    Sunday: [],
    Monday: [],
    Tuesday: [],
    Wednesday: [],
    Thursday: [],
    Friday: [],
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  // Food search state
  const [activeMealId, setActiveMealId] = useState<string | null>(null)
  const [activeAlternativeForFoodId, setActiveAlternativeForFoodId] = useState<string | null>(null)
  const [foodSearch, setFoodSearch] = useState("")
  const [foodCategoryFilter, setFoodCategoryFilter] = useState("all")
  const searchRef = useRef<HTMLDivElement>(null)

  // Calculator state
  const [calcOpen, setCalcOpen] = useState(false)
  const [maintenanceCals, setMaintenanceCals] = useState("2500")
  const [adjType, setAdjType] = useState<"deficit" | "surplus" | "maintenance">("deficit")
  const [adjAmount, setAdjAmount] = useState("500")
  
  // Custom Macro percentages state
  const [pPercent, setPPercent] = useState(30)
  const [cPercent, setCPercent] = useState(40)
  const [fPercent, setFPercent] = useState(30)

  useEffect(() => {
    const fetchClientInfo = async () => {
      if (!clientId) {
        setLoading(false)
        return
      }
      setLoading(true)
      const { data } = await clientsService.getClient(clientId)
      if (data) {
        setClientName(data.full_name || "")
        setDietName(`Diet Plan for ${data.full_name || "Client"}`)
        
        // Auto-calculate macros based on client data
        if (data.clients_data) {
          const cData = Array.isArray(data.clients_data) ? data.clients_data[0] : data.clients_data
          let defaultCals = 2000
          
          if (cData.notes && cData.notes.includes("Target Calories:")) {
            const matches = [...cData.notes.matchAll(/Target Calories:\s*(\d+)/g)]
            if (matches.length > 0) {
              defaultCals = parseInt(matches[matches.length - 1][1])
            }
          }
          
          const weight = cData.current_weight || 75
          const protein = Math.round(weight * 2.2)
          const fats = Math.round((defaultCals * 0.25) / 9)
          const carbs = Math.round((defaultCals - (protein * 4) - (fats * 9)) / 4)
          
          setMacros({
            calories: defaultCals.toString(),
            protein: protein.toString(),
            carbs: carbs.toString(),
            fats: fats.toString()
          })

          // Estimate maintenance as current target if no notes, or typical 2500
          setMaintenanceCals((defaultCals + 500).toString()) // just a rough baseline for the UI
        }
      }
      setLoading(false)
    }
    fetchClientInfo()
  }, [clientId])

  // Close food search when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setActiveMealId(null)
        setActiveAlternativeForFoodId(null)
        setFoodSearch("")
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  // Filtered food results
  const filteredFood = useMemo(() => {
    let list = FOOD_DATA
    if (foodCategoryFilter !== "all") {
      list = list.filter(f => f.category === foodCategoryFilter)
    }
    if (foodSearch.trim()) {
      const q = foodSearch.toLowerCase()
      list = list.filter(f =>
        f.name_en.toLowerCase().includes(q) ||
        f.name_ar.includes(foodSearch)
      )
    }
    return list.slice(0, 25)
  }, [foodSearch, foodCategoryFilter])

  const handleAddMeal = () => {
    const currentMeals = weeklyMeals[selectedDay] || []
    const newMeal: Meal = {
      id: Math.random().toString(36).substring(7),
      name: `Meal ${currentMeals.length + 1}`,
      items: "",
      foodItems: [],
      protein: "0",
      carbs: "0",
      fats: "0",
      calories: "0"
    }
    setWeeklyMeals(prev => ({
      ...prev,
      [selectedDay]: [...(prev[selectedDay] || []), newMeal]
    }))
  }

  const handleRemoveMeal = (id: string) => {
    setWeeklyMeals(prev => ({
      ...prev,
      [selectedDay]: (prev[selectedDay] || []).filter(m => m.id !== id)
    }))
  }

  const handleMealChange = (id: string, field: keyof Meal, value: string) => {
    setWeeklyMeals(prev => ({
      ...prev,
      [selectedDay]: (prev[selectedDay] || []).map(m => m.id === id ? { ...m, [field]: value } : m)
    }))
  }

  const recalcMealMacros = (foodItems: FoodItem[]) => {
    const totals = foodItems.reduce((acc, item) => {
      const multiplier = item.quantity / item.serving_size_g
      return {
        calories: acc.calories + Math.round(item.calories * multiplier),
        protein: acc.protein + Math.round(item.protein * multiplier * 10) / 10,
        carbs: acc.carbs + Math.round(item.carbs * multiplier * 10) / 10,
        fats: acc.fats + Math.round(item.fats * multiplier * 10) / 10,
      }
    }, { calories: 0, protein: 0, carbs: 0, fats: 0 })
    return totals
  }

  const handleAddFoodToMeal = (mealId: string, foodData: typeof FOOD_DATA[0]) => {
    setWeeklyMeals(prev => {
      const updatedDayMeals = (prev[selectedDay] || []).map(m => {
        if (m.id !== mealId) return m
        
        const newFoodItem: FoodItem = {
          id: foodData.id + "_" + Math.random().toString(36).substr(2, 5),
          name: foodData.name_en,
          name_ar: foodData.name_ar,
          quantity: foodData.serving_size_g,
          serving_unit: foodData.serving_unit,
          serving_size_g: foodData.serving_size_g,
          calories: foodData.calories,
          protein: foodData.protein_g,
          carbs: foodData.carbs_g,
          fats: foodData.fats_g,
        }

        let updatedItems: FoodItem[]
        
        if (activeAlternativeForFoodId) {
          // Adding as an alternative to an existing food item
          updatedItems = m.foodItems.map(fi => 
            fi.id === activeAlternativeForFoodId ? { ...fi, alternative: newFoodItem } : fi
          )
        } else {
          // Adding as a new primary food item
          updatedItems = [...m.foodItems, newFoodItem]
        }

        const totals = recalcMealMacros(updatedItems)
        const itemsText = updatedItems.map(fi => {
          let text = `${fi.quantity}${fi.serving_unit.includes('g') ? 'g' : ''} ${language === 'ar' ? fi.name_ar : fi.name}`
          if (fi.alternative) {
            text += ` (${language === 'ar' ? 'أو' : 'OR'}: ${fi.alternative.quantity}${fi.alternative.serving_unit.includes('g') ? 'g' : ''} ${language === 'ar' ? fi.alternative.name_ar : fi.alternative.name})`
          }
          return text
        }).join("\n")

        return {
          ...m,
          foodItems: updatedItems,
          items: itemsText,
          protein: totals.protein.toString(),
          carbs: totals.carbs.toString(),
          fats: totals.fats.toString(),
          calories: totals.calories.toString(),
        }
      })
      
      return { ...prev, [selectedDay]: updatedDayMeals }
    })
    setActiveMealId(null)
    setActiveAlternativeForFoodId(null)
    setFoodSearch("")
  }

  const handleRemoveFoodFromMeal = (mealId: string, foodItemId: string) => {
    setWeeklyMeals(prev => {
      const updatedDayMeals = (prev[selectedDay] || []).map(m => {
        if (m.id !== mealId) return m
        const updatedItems = m.foodItems.filter(fi => fi.id !== foodItemId)
        const totals = recalcMealMacros(updatedItems)
        const itemsText = updatedItems.map(fi => {
          let text = `${fi.quantity}${fi.serving_unit.includes('g') ? 'g' : ''} ${language === 'ar' ? fi.name_ar : fi.name}`
          if (fi.alternative) {
            text += ` (${language === 'ar' ? 'أو' : 'OR'}: ${fi.alternative.quantity}${fi.alternative.serving_unit.includes('g') ? 'g' : ''} ${language === 'ar' ? fi.alternative.name_ar : fi.alternative.name})`
          }
          return text
        }).join("\n")
        return {
          ...m,
          foodItems: updatedItems,
          items: itemsText,
          protein: totals.protein.toString(),
          carbs: totals.carbs.toString(),
          fats: totals.fats.toString(),
          calories: totals.calories.toString(),
        }
      })
      return { ...prev, [selectedDay]: updatedDayMeals }
    })
  }

  const handleRemoveAlternative = (mealId: string, foodItemId: string) => {
    setWeeklyMeals(prev => {
      const updatedDayMeals = (prev[selectedDay] || []).map(m => {
        if (m.id !== mealId) return m
        const updatedItems = m.foodItems.map(fi => {
          if (fi.id === foodItemId) {
            const newFi = { ...fi }
            delete newFi.alternative
            return newFi
          }
          return fi
        })
        const totals = recalcMealMacros(updatedItems)
        const itemsText = updatedItems.map(fi => {
          let text = `${fi.quantity}${fi.serving_unit.includes('g') ? 'g' : ''} ${language === 'ar' ? fi.name_ar : fi.name}`
          if (fi.alternative) {
            text += ` (${language === 'ar' ? 'أو' : 'OR'}: ${fi.alternative.quantity}${fi.alternative.serving_unit.includes('g') ? 'g' : ''} ${language === 'ar' ? fi.alternative.name_ar : fi.alternative.name})`
          }
          return text
        }).join("\n")
        return {
          ...m,
          foodItems: updatedItems,
          items: itemsText,
          protein: totals.protein.toString(),
          carbs: totals.carbs.toString(),
          fats: totals.fats.toString(),
          calories: totals.calories.toString(),
        }
      })
      return { ...prev, [selectedDay]: updatedDayMeals }
    })
  }

  const handleFoodQuantityChange = (mealId: string, foodItemId: string, newQty: number, isAlternative = false) => {
    if (newQty <= 0) return
    setWeeklyMeals(prev => {
      const updatedDayMeals = (prev[selectedDay] || []).map(m => {
        if (m.id !== mealId) return m
        
        const updatedItems = m.foodItems.map(fi => {
          if (fi.id === foodItemId && !isAlternative) {
            return { ...fi, quantity: newQty }
          }
          if (fi.id === foodItemId && isAlternative && fi.alternative) {
            return { ...fi, alternative: { ...fi.alternative, quantity: newQty } }
          }
          return fi
        })
        
        const totals = recalcMealMacros(updatedItems)
        const itemsText = updatedItems.map(fi => {
          let text = `${fi.quantity}${fi.serving_unit.includes('g') ? 'g' : ''} ${language === 'ar' ? fi.name_ar : fi.name}`
          if (fi.alternative) {
            text += ` (${language === 'ar' ? 'أو' : 'OR'}: ${fi.alternative.quantity}${fi.alternative.serving_unit.includes('g') ? 'g' : ''} ${language === 'ar' ? fi.alternative.name_ar : fi.alternative.name})`
          }
          return text
        }).join("\n")
        
        return {
          ...m,
          foodItems: updatedItems,
          items: itemsText,
          protein: totals.protein.toString(),
          carbs: totals.carbs.toString(),
          fats: totals.fats.toString(),
          calories: totals.calories.toString(),
        }
      })
      return { ...prev, [selectedDay]: updatedDayMeals }
    })
  }

  // Total macros consumed for the selected day
  const totalConsumed = useMemo(() => {
    const currentMeals = weeklyMeals[selectedDay] || []
    return currentMeals.reduce((acc, m) => ({
      calories: acc.calories + (parseInt(m.calories) || 0),
      protein: acc.protein + (parseFloat(m.protein) || 0),
      carbs: acc.carbs + (parseFloat(m.carbs) || 0),
      fats: acc.fats + (parseFloat(m.fats) || 0),
    }), { calories: 0, protein: 0, carbs: 0, fats: 0 })
  }, [weeklyMeals, selectedDay])

  const handleApplyCalculator = () => {
    let targetCals = parseInt(maintenanceCals) || 2000
    const amount = parseInt(adjAmount) || 0

    if (adjType === "deficit") targetCals -= amount
    else if (adjType === "surplus") targetCals += amount

    // Prevent negative calories
    if (targetCals < 500) targetCals = 500

    const pGrams = Math.round((targetCals * (pPercent / 100)) / 4)
    const cGrams = Math.round((targetCals * (cPercent / 100)) / 4)
    const fGrams = Math.round((targetCals * (fPercent / 100)) / 9)

    setMacros({
      calories: targetCals.toString(),
      protein: pGrams.toString(),
      carbs: cGrams.toString(),
      fats: fGrams.toString()
    })
    setCalcOpen(false)
    toast.success(language === 'ar' ? "تم تحديث السعرات والماكروز بنجاح!" : "Targets updated successfully!")
  }

  const handleSaveDiet = async () => {
    if (!clientId) {
      toast.info("This diet plan needs to be assigned to a client.")
      return
    }

    setSaving(true)
    
    // Flatten weeklyMeals into a single array for Supabase
    const flattenedMeals: Meal[] = []
    Object.entries(weeklyMeals).forEach(([day, dayMeals]) => {
      dayMeals.forEach(meal => {
        flattenedMeals.push({
          ...meal,
          name: `${day}::${meal.name}`
        })
      })
    })

    const { error } = await dietsService.saveClientDiet(clientId, dietName, macros, flattenedMeals)
    setSaving(false)

    if (error) {
      toast.error(`Error saving diet plan: ${error.message}`)
    } else {
      toast.success("Diet plan assigned and saved successfully!")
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
            <h1 className="text-3xl font-bold tracking-tight text-white mb-2">{t("admin.diet_builder.title") || "Diet Builder"}</h1>
            <p className="text-gray-400">
            {clientName ? `${t("admin.diet_builder.subtitle_client") || "Creating custom diet plan for"} ${clientName}` : (t("admin.diet_builder.subtitle_default") || "Design a custom diet template.")}
            </p>
          </div>
        </div>
        <Button onClick={handleSaveDiet} disabled={saving} className="bg-orange-500 text-black hover:bg-orange-400 font-semibold">
          {saving ? <Loader2 className="w-4 h-4 animate-spin me-2" /> : <Save className="w-4 h-4 me-2" />}
          {t("admin.diet_builder.save") || "Save Diet Plan"}
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Left Column: Settings & Macros */}
        <div className="md:col-span-1 space-y-6">
          <Card className="bg-[#141414] border-gray-800 text-white">
            <CardHeader>
              <CardTitle>Plan Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="dietName" className="text-gray-300">Plan Name</Label>
                <Input 
                  id="dietName"
                  value={dietName}
                  onChange={(e) => setDietName(e.target.value)}
                  className="bg-[#0a0a0a] border-gray-800 text-white focus-visible:ring-orange-500"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#141414] border-gray-800 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-5">
              <Flame className="w-24 h-24" />
            </div>
            <CardHeader>
              <CardTitle>Daily Targets</CardTitle>
              <CardDescription className="text-gray-400">Total macros for this plan</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              
              {/* Target Calculator Dialog */}
              <Dialog open={calcOpen} onOpenChange={setCalcOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="w-full border-orange-500/30 text-orange-400 hover:bg-orange-500/10 hover:text-orange-300">
                    <Calculator className="w-4 h-4 me-2" />
                    {language === 'ar' ? "حاسبة السعرات (عجز / فائض)" : "Target Calculator"}
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-[#141414] border-gray-800 text-white sm:max-w-[425px]">
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-orange-400">
                      <Calculator className="w-5 h-5" /> 
                      {language === 'ar' ? "حساب سعرات الهدف" : "Calculate Target Calories"}
                    </DialogTitle>
                    <DialogDescription className="text-gray-400">
                      {language === 'ar' ? "أدخل سعرات الثبات وحدد العجز أو الفائض لتحديث الماكروز تلقائياً." : "Enter maintenance calories and set your deficit/surplus to auto-calculate targets."}
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-6 pt-4">
                    <div className="space-y-2">
                      <Label className="text-gray-300 flex items-center gap-2">
                        <Activity className="w-4 h-4 text-blue-400" />
                        {language === 'ar' ? "سعرات الثبات (Maintenance)" : "Maintenance Calories"}
                      </Label>
                      <Input
                        type="number"
                        value={maintenanceCals}
                        onChange={(e) => setMaintenanceCals(e.target.value)}
                        className="bg-[#0a0a0a] border-gray-800 text-white focus-visible:ring-orange-500 text-lg"
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <button
                        onClick={() => setAdjType("deficit")}
                        className={`flex flex-col items-center justify-center p-3 rounded-lg border transition-all ${
                          adjType === "deficit" ? "bg-red-500/10 border-red-500 text-red-400" : "bg-[#0a0a0a] border-gray-800 text-gray-500 hover:bg-white/5"
                        }`}
                      >
                        <TrendingDown className="w-5 h-5 mb-1" />
                        <span className="text-xs font-bold">{language === 'ar' ? "عجز" : "Deficit"}</span>
                      </button>
                      <button
                        onClick={() => setAdjType("maintenance")}
                        className={`flex flex-col items-center justify-center p-3 rounded-lg border transition-all ${
                          adjType === "maintenance" ? "bg-blue-500/10 border-blue-500 text-blue-400" : "bg-[#0a0a0a] border-gray-800 text-gray-500 hover:bg-white/5"
                        }`}
                      >
                        <Activity className="w-5 h-5 mb-1" />
                        <span className="text-xs font-bold">{language === 'ar' ? "ثبات" : "Maintain"}</span>
                      </button>
                      <button
                        onClick={() => setAdjType("surplus")}
                        className={`flex flex-col items-center justify-center p-3 rounded-lg border transition-all ${
                          adjType === "surplus" ? "bg-green-500/10 border-green-500 text-green-400" : "bg-[#0a0a0a] border-gray-800 text-gray-500 hover:bg-white/5"
                        }`}
                      >
                        <TrendingUp className="w-5 h-5 mb-1" />
                        <span className="text-xs font-bold">{language === 'ar' ? "فائض" : "Surplus"}</span>
                      </button>
                    </div>

                    {adjType !== "maintenance" && (
                      <div className="space-y-2 animate-in fade-in zoom-in-95 duration-200">
                        <Label className="text-gray-300">
                          {language === 'ar' ? "المقدار (سعرة)" : "Amount (kcal)"}
                        </Label>
                        <Input
                          type="number"
                          value={adjAmount}
                          onChange={(e) => setAdjAmount(e.target.value)}
                          className="bg-[#0a0a0a] border-gray-800 text-white focus-visible:ring-orange-500"
                        />
                        <p className="text-xs text-gray-500">
                          {language === 'ar' ? `الهدف النهائي: ${adjType === 'deficit' ? parseInt(maintenanceCals) - parseInt(adjAmount) || 0 : parseInt(maintenanceCals) + parseInt(adjAmount) || 0} سعرة` : `Final Target: ${adjType === 'deficit' ? parseInt(maintenanceCals) - parseInt(adjAmount) || 0 : parseInt(maintenanceCals) + parseInt(adjAmount) || 0} kcal`}
                        </p>
                      </div>
                    )}

                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Label className="text-gray-300">{language === 'ar' ? "توزيع الماكروز (%)" : "Macro Split (%)"}</Label>
                        <span className={`text-xs font-bold ${pPercent + cPercent + fPercent === 100 ? "text-green-400" : "text-red-400"}`}>
                          {language === 'ar' ? "المجموع:" : "Total:"} {pPercent + cPercent + fPercent}%
                        </span>
                      </div>
                      
                      {/* Presets */}
                      <div className="grid grid-cols-3 gap-2">
                        <button
                          onClick={() => { setPPercent(30); setCPercent(40); setFPercent(30); }}
                          className={`p-2 rounded-lg border text-xs text-center transition-all ${
                            pPercent === 30 && cPercent === 40 && fPercent === 30 ? "bg-orange-500/10 border-orange-500 text-orange-400" : "bg-[#0a0a0a] border-gray-800 text-gray-400 hover:bg-white/5"
                          }`}
                        >
                          <span className="font-semibold block">{language === 'ar' ? "متوازن" : "Balanced"}</span>
                          <span className="text-[10px] opacity-70">30/40/30</span>
                        </button>
                        <button
                          onClick={() => { setPPercent(40); setCPercent(30); setFPercent(30); }}
                          className={`p-2 rounded-lg border text-xs text-center transition-all ${
                            pPercent === 40 && cPercent === 30 && fPercent === 30 ? "bg-orange-500/10 border-orange-500 text-orange-400" : "bg-[#0a0a0a] border-gray-800 text-gray-400 hover:bg-white/5"
                          }`}
                        >
                          <span className="font-semibold block">{language === 'ar' ? "عالي البروتين" : "High Protein"}</span>
                          <span className="text-[10px] opacity-70">40/30/30</span>
                        </button>
                        <button
                          onClick={() => { setPPercent(40); setCPercent(20); setFPercent(40); }}
                          className={`p-2 rounded-lg border text-xs text-center transition-all ${
                            pPercent === 40 && cPercent === 20 && fPercent === 40 ? "bg-orange-500/10 border-orange-500 text-orange-400" : "bg-[#0a0a0a] border-gray-800 text-gray-400 hover:bg-white/5"
                          }`}
                        >
                          <span className="font-semibold block">{language === 'ar' ? "منخفض الكارب" : "Low Carb"}</span>
                          <span className="text-[10px] opacity-70">40/20/40</span>
                        </button>
                      </div>

                      {/* Custom Inputs */}
                      <div className="grid grid-cols-3 gap-3 pt-2">
                        <div className="space-y-1.5">
                          <Label className="text-gray-400 text-xs">Protein %</Label>
                          <Input
                            type="number"
                            value={pPercent}
                            onChange={(e) => setPPercent(parseInt(e.target.value) || 0)}
                            className="bg-[#0a0a0a] border-gray-800 text-white h-8 text-sm focus-visible:ring-orange-500 text-center"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-gray-400 text-xs">Carbs %</Label>
                          <Input
                            type="number"
                            value={cPercent}
                            onChange={(e) => setCPercent(parseInt(e.target.value) || 0)}
                            className="bg-[#0a0a0a] border-gray-800 text-white h-8 text-sm focus-visible:ring-orange-500 text-center"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-gray-400 text-xs">Fats %</Label>
                          <Input
                            type="number"
                            value={fPercent}
                            onChange={(e) => setFPercent(parseInt(e.target.value) || 0)}
                            className="bg-[#0a0a0a] border-gray-800 text-white h-8 text-sm focus-visible:ring-orange-500 text-center"
                          />
                        </div>
                      </div>
                    </div>

                    <Button onClick={handleApplyCalculator} className="w-full bg-orange-500 text-black hover:bg-orange-400 font-bold">
                      {language === 'ar' ? "تطبيق وتحديث الماكروز" : "Apply & Update Targets"}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>

              <div className="space-y-2 pt-2 border-t border-gray-800/50">
                <Label className="text-gray-300">Daily Calories (kcal)</Label>
                <Input 
                  value={macros.calories}
                  onChange={(e) => setMacros({ ...macros, calories: e.target.value })}
                  className="bg-[#0a0a0a] border-gray-800 text-white font-bold text-lg focus-visible:ring-orange-500"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-2">
                  <Label className="text-gray-400 text-xs uppercase tracking-wider">Protein</Label>
                  <Input 
                    value={macros.protein}
                    onChange={(e) => setMacros({ ...macros, protein: e.target.value })}
                    className="bg-[#0a0a0a] border-gray-800 text-white focus-visible:ring-orange-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-400 text-xs uppercase tracking-wider">Carbs</Label>
                  <Input 
                    value={macros.carbs}
                    onChange={(e) => setMacros({ ...macros, carbs: e.target.value })}
                    className="bg-[#0a0a0a] border-gray-800 text-white focus-visible:ring-orange-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-400 text-xs uppercase tracking-wider">Fats</Label>
                  <Input 
                    value={macros.fats}
                    onChange={(e) => setMacros({ ...macros, fats: e.target.value })}
                    className="bg-[#0a0a0a] border-gray-800 text-white focus-visible:ring-orange-500"
                  />
                </div>
              </div>

              {/* Progress bars */}
              <div className="pt-3 border-t border-gray-800 space-y-2">
                <div className="flex justify-between text-xs text-gray-400">
                  <span>Meal Totals</span>
                  <span>{totalConsumed.calories} / {macros.calories} kcal</span>
                </div>
                <div className="h-2 bg-gray-900 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-orange-500 to-yellow-500 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, (totalConsumed.calories / (parseInt(macros.calories) || 1)) * 100)}%` }}
                  />
                </div>
                <div className="grid grid-cols-3 gap-2 text-[10px] text-gray-500">
                  <div>P: {totalConsumed.protein}g / {macros.protein}g</div>
                  <div>C: {totalConsumed.carbs}g / {macros.carbs}g</div>
                  <div>F: {totalConsumed.fats}g / {macros.fats}g</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Meals */}
        <div className="md:col-span-2 space-y-4">
          
          {/* Day Tabs */}
          <div className="flex overflow-x-auto pb-2 gap-2 scrollbar-hide">
            {["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].map((day) => (
              <button
                key={day}
                onClick={() => setSelectedDay(day)}
                className={`px-4 py-2 rounded-full whitespace-nowrap font-medium text-sm transition-colors ${
                  selectedDay === day 
                    ? "bg-orange-500 text-black" 
                    : "bg-[#1c1c1c] text-gray-400 hover:bg-[#2a2a2a] hover:text-white border border-gray-800"
                }`}
              >
                {t(`days.${day.toLowerCase()}`) || day}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between bg-[#1c1c1c] p-4 rounded-lg border border-gray-800 mt-2">
            <h2 className="text-xl font-semibold text-white flex items-center gap-2">
              {t(`days.${selectedDay.toLowerCase()}`) || selectedDay} Meals
            </h2>
            <Button onClick={handleAddMeal} variant="outline" className="border-orange-500 text-orange-500 hover:bg-orange-500/10 hover:text-orange-400">
              <Plus className="w-4 h-4 me-2" /> Add Meal
            </Button>
          </div>

          {(weeklyMeals[selectedDay] || []).length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center bg-[#141414] rounded-lg border border-dashed border-gray-800">
              <Flame className="w-12 h-12 text-gray-700 mb-4" />
              <p className="text-gray-400 font-medium">No meals added</p>
              <p className="text-gray-500 text-sm mt-1">Click "Add Meal" to start building the diet plan.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {(weeklyMeals[selectedDay] || []).map((meal) => (
                <Card key={meal.id} className="bg-[#141414] border-gray-800 text-white">
                  <CardHeader className="pb-3 border-b border-gray-800/50 flex flex-row items-center justify-between">
                    <Input 
                      value={meal.name}
                      onChange={(e) => handleMealChange(meal.id, "name", e.target.value)}
                      className="bg-transparent border-none text-lg font-semibold w-[200px] focus-visible:ring-1 focus-visible:ring-orange-500 px-0 h-auto py-1"
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveMeal(meal.id)}
                      className="text-gray-600 hover:text-red-400 hover:bg-red-950/30"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </CardHeader>
                  <CardContent className="pt-4 space-y-4">
                    {/* Food items list */}
                    {meal.foodItems.length > 0 && (
                      <div className="space-y-2">
                        {meal.foodItems.map(fi => {
                          const multiplier = fi.quantity / fi.serving_size_g
                          return (
                            <div key={fi.id} className="flex flex-col bg-[#0a0a0a] rounded-lg border border-gray-800/50 group overflow-hidden">
                              <div className="flex items-center gap-3 p-3">
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-medium text-white truncate">
                                    {language === 'ar' ? fi.name_ar : fi.name}
                                  </p>
                                  <p className="text-[10px] text-gray-500 mt-0.5">
                                    {Math.round(fi.calories * multiplier)} cal • {Math.round(fi.protein * multiplier)}p • {Math.round(fi.carbs * multiplier)}c • {Math.round(fi.fats * multiplier)}f
                                  </p>
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <Input
                                    type="number"
                                    value={fi.quantity}
                                    onChange={(e) => handleFoodQuantityChange(meal.id, fi.id, parseInt(e.target.value) || 0)}
                                    className="bg-transparent border-gray-800 text-white w-16 h-7 text-xs text-center focus-visible:ring-orange-500"
                                  />
                                  <span className="text-[10px] text-gray-500 w-6">
                                    {fi.serving_unit.includes('g') ? 'g' : fi.serving_unit.split(' ')[0]}
                                  </span>
                                </div>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleRemoveFoodFromMeal(meal.id, fi.id)}
                                  className="text-gray-700 hover:text-red-400 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                                >
                                  <X className="w-3 h-3" />
                                </Button>
                              </div>

                              {/* Alternative Food Section */}
                              {fi.alternative ? (
                                <div className="flex items-center gap-3 p-3 border-t border-gray-800/30 bg-orange-500/5 relative">
                                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-orange-500/30"></div>
                                  <div className="flex-1 min-w-0 ps-2">
                                    <p className="text-[11px] font-semibold text-orange-400/80 uppercase tracking-wider mb-0.5">
                                      {language === 'ar' ? 'بديل:' : 'Alternative:'}
                                    </p>
                                    <p className="text-sm font-medium text-white truncate">
                                      {language === 'ar' ? fi.alternative.name_ar : fi.alternative.name}
                                    </p>
                                  </div>
                                  <div className="flex items-center gap-1.5">
                                    <Input
                                      type="number"
                                      value={fi.alternative.quantity}
                                      onChange={(e) => handleFoodQuantityChange(meal.id, fi.id, parseInt(e.target.value) || 0, true)}
                                      className="bg-transparent border-gray-800 text-white w-16 h-7 text-xs text-center focus-visible:ring-orange-500"
                                    />
                                    <span className="text-[10px] text-gray-500 w-6">
                                      {fi.alternative.serving_unit.includes('g') ? 'g' : fi.alternative.serving_unit.split(' ')[0]}
                                    </span>
                                  </div>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => handleRemoveAlternative(meal.id, fi.id)}
                                    className="text-gray-500 hover:text-red-400 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                                  >
                                    <X className="w-3 h-3" />
                                  </Button>
                                </div>
                              ) : (
                                <div className="px-3 pb-3 pt-0">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => {
                                      setActiveMealId(meal.id)
                                      setActiveAlternativeForFoodId(fi.id)
                                      setFoodSearch("")
                                      setFoodCategoryFilter("all")
                                    }}
                                    className="h-6 px-2 text-[10px] text-orange-500/70 hover:text-orange-400 hover:bg-orange-500/10 opacity-0 group-hover:opacity-100 transition-opacity"
                                  >
                                    <Plus className="w-3 h-3 me-1" />
                                    {language === 'ar' ? 'إضافة بديل' : 'Add Alternative'}
                                  </Button>
                                </div>
                              )}
                            </div>
                          )
                        })}
                      </div>
                    )}

                    {/* Add food button / search */}
                    <div className="relative" ref={activeMealId === meal.id ? searchRef : undefined}>
                      {activeMealId === meal.id ? (
                        <div className="space-y-2">
                          <div className="relative">
                            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-500" />
                            <Input
                              autoFocus
                              placeholder={language === 'ar' ? "ابحث عن طعام..." : "Search food..."}
                              value={foodSearch}
                              onChange={(e) => setFoodSearch(e.target.value)}
                              className="ps-9 bg-[#0a0a0a] border-gray-800 text-white h-9 text-sm focus-visible:ring-orange-500"
                            />
                          </div>
                          {/* Category pills */}
                          <div className="flex flex-wrap gap-1">
                            {foodCategories.map(cat => (
                              <button
                                key={cat.key}
                                onClick={() => setFoodCategoryFilter(cat.key)}
                                className={`px-2.5 py-0.5 text-[10px] rounded-full font-semibold transition-all ${
                                  foodCategoryFilter === cat.key 
                                    ? "bg-orange-500 text-black" 
                                    : "bg-white/5 text-gray-400 hover:bg-white/10"
                                }`}
                              >
                                {cat.label}
                              </button>
                            ))}
                          </div>
                          {/* Results */}
                          <div className="max-h-[200px] overflow-y-auto space-y-0.5 border border-gray-800 rounded-lg p-1.5 bg-[#0a0a0a]">
                            {filteredFood.length === 0 ? (
                              <p className="text-gray-500 text-xs text-center py-4">No food found</p>
                            ) : (
                              filteredFood.map(food => (
                                <button
                                  key={food.id}
                                  onClick={() => handleAddFoodToMeal(meal.id, food)}
                                  className="w-full text-start px-3 py-2 rounded-lg hover:bg-white/5 transition-colors group/food"
                                >
                                  <div className="flex items-center justify-between">
                                    <p className="font-medium text-xs text-white group-hover/food:text-orange-400 transition-colors truncate">
                                      {language === 'ar' ? food.name_ar : food.name_en}
                                    </p>
                                    <span className="text-[10px] text-orange-400/70 font-bold shrink-0 ms-2">
                                      {food.calories} cal
                                    </span>
                                  </div>
                                  <p className="text-[10px] text-gray-600 mt-0.5">
                                    {food.serving_unit} • P:{food.protein_g}g C:{food.carbs_g}g F:{food.fats_g}g
                                  </p>
                                </button>
                              ))
                            )}
                          </div>
                        </div>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setActiveMealId(meal.id)
                            setActiveAlternativeForFoodId(null)
                            setFoodSearch("")
                            setFoodCategoryFilter("all")
                          }}
                          className="w-full border-dashed border-gray-700 text-gray-400 hover:text-orange-400 hover:border-orange-500/30 hover:bg-orange-500/5 h-9"
                        >
                          <Plus className="w-3 h-3 me-1.5" />
                          {language === 'ar' ? "أضف طعام" : "Add Food Item"}
                        </Button>
                      )}
                    </div>

                    {/* Macros summary */}
                    <div className="grid grid-cols-4 gap-4 pt-2 border-t border-gray-800/50">
                      <div className="text-center p-2 rounded-lg bg-[#0a0a0a]">
                        <p className="text-gray-500 text-[9px] uppercase font-bold tracking-wider">Protein</p>
                        <p className="text-white font-bold text-sm">{meal.protein}<span className="text-gray-500 text-xs">g</span></p>
                      </div>
                      <div className="text-center p-2 rounded-lg bg-[#0a0a0a]">
                        <p className="text-gray-500 text-[9px] uppercase font-bold tracking-wider">Carbs</p>
                        <p className="text-white font-bold text-sm">{meal.carbs}<span className="text-gray-500 text-xs">g</span></p>
                      </div>
                      <div className="text-center p-2 rounded-lg bg-[#0a0a0a]">
                        <p className="text-gray-500 text-[9px] uppercase font-bold tracking-wider">Fats</p>
                        <p className="text-white font-bold text-sm">{meal.fats}<span className="text-gray-500 text-xs">g</span></p>
                      </div>
                      <div className="text-center p-2 rounded-lg bg-orange-500/10 border border-orange-500/20">
                        <p className="text-orange-400/70 text-[9px] uppercase font-bold tracking-wider">Calories</p>
                        <p className="text-orange-400 font-bold text-sm">{meal.calories}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
