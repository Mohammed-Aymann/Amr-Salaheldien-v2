import { useState, useEffect, useCallback } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Flame, CheckCircle2, Apple, Beef, Droplets, Loader2, Download, RefreshCw, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/contexts/AuthContext"
import { useLanguage } from "@/contexts/LanguageContext"
import { dietsService } from "@/services/diets.service"

const daysOfWeek = ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]

type DietPlan = {
  name: string
  calories: number
  protein: number
  carbs: number
  fats: number
  weeklyPlan: Record<string, any[]>
}

function DietFoodItem({ item }: { item: string }) {
  const [showAlt, setShowAlt] = useState(false)
  const { language } = useLanguage()

  const match = item.match(/(.*?)\s*\((?:OR|أو):\s*(.*?)\)$/i)
  const mainText = match ? match[1] : item
  const altText = match ? match[2] : null

  return (
    <li className="flex flex-col gap-1 text-gray-300">
      <div className="flex items-start gap-2">
        <CheckCircle2 className="w-4 h-4 text-orange-500 mt-1 shrink-0" />
        <span className="flex-1">{mainText}</span>
      </div>
      {altText && (
        <div className="ms-6 mt-1">
          {!showAlt ? (
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setShowAlt(true)}
              className="h-6 text-[10px] border-orange-500/30 text-orange-400 hover:bg-orange-500/10 hover:text-orange-300 bg-transparent rounded-full px-3"
            >
              <RefreshCw className="w-3 h-3 me-1.5" />
              {language === 'ar' ? 'عرض البديل' : 'Show Alternative'}
            </Button>
          ) : (
            <div className="flex items-start gap-2 text-orange-300/90 bg-orange-500/5 px-3 py-2 rounded-lg border border-orange-500/20 shadow-sm animate-in fade-in slide-in-from-top-1">
              <RefreshCw className="w-3.5 h-3.5 mt-0.5 shrink-0" />
              <span className="text-sm font-medium flex-1">{altText}</span>
              <Button 
                variant="ghost" 
                size="icon"
                onClick={() => setShowAlt(false)}
                className="h-5 w-5 ms-auto text-gray-500 hover:text-red-400 shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </Button>
            </div>
          )}
        </div>
      )}
    </li>
  )
}

export default function ClientDiet() {
  const { user, profile } = useAuth()
  const { t } = useLanguage()
  const [dietPlan, setDietPlan] = useState<DietPlan | null>(null)
  
  // Default to today
  const [selectedDay, setSelectedDay] = useState(() => {
    const today = new Date().toLocaleDateString('en-US', { weekday: 'long' })
    return daysOfWeek.includes(today) ? today : "Saturday"
  })

  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchDiet = async () => {
      if (!user) return
      setLoading(true)
      const { data, error } = await dietsService.getClientActiveDiet(user.id)
      if (data && !error) {
        
        const formattedWeeklyPlan: Record<string, any[]> = {
          Saturday: [],
          Sunday: [],
          Monday: [],
          Tuesday: [],
          Wednesday: [],
          Thursday: [],
          Friday: [],
        }

        // Parse meals that are saved with "Day::MealName"
        data.meals.forEach((meal: any) => {
          let day = "Saturday" // Default fallback
          let mealName = meal.name
          if (meal.name && meal.name.includes('::')) {
            const parts = meal.name.split('::')
            day = parts[0]
            mealName = parts[1]
          }
          
          if (formattedWeeklyPlan[day]) {
            formattedWeeklyPlan[day].push({ ...meal, name: mealName })
          }
        })

        setDietPlan({
          name: data.diet.name,
          calories: data.diet.calories,
          protein: data.diet.protein,
          carbs: data.diet.carbs,
          fats: data.diet.fats,
          weeklyPlan: formattedWeeklyPlan
        })
      }
      setLoading(false)
    }
    fetchDiet()
  }, [user])

  const handleExportPDF = useCallback(() => {
    if (!dietPlan) return

    const clientName = profile?.full_name || "Client"
    const today = new Date().toLocaleDateString('en-US', { 
      year: 'numeric', month: 'long', day: 'numeric' 
    })

    let daysHTML = ''
    
    daysOfWeek.forEach((day, dayIndex) => {
      const dayMeals = dietPlan.weeklyPlan[day] || []
      
      const pageBreakStyle = dayIndex > 0 ? 'page-break-before: always;' : ''

      if (dayMeals.length === 0) {
        daysHTML += `
          <div class="day-section" style="${pageBreakStyle}">
            <div class="day-header">${day}</div>
            <div class="meal-card" style="padding: 40px 20px; text-align: center; border-radius: 0 0 12px 12px; border-top: none;">
              <div style="font-size: 40px; margin-bottom: 12px;">🍎</div>
              <h3 style="color: #fff; font-size: 20px; font-weight: 800; text-transform: uppercase; margin-bottom: 8px;">Rest Day / Free Day</h3>
              <p style="color: #a3a3a3; font-size: 14px;">No specific meals assigned for this day.</p>
            </div>
          </div>
        `
      } else {
        let mealsHTML = ''
        dayMeals.forEach((meal, index) => {
          mealsHTML += `
            <div class="meal-card">
              <div class="meal-header">
                <div class="meal-number">Meal ${index + 1}</div>
                <div class="meal-name">${meal.name}</div>
                ${meal.time ? `<div class="meal-time">🕒 ${meal.time}</div>` : ''}
              </div>
              <div class="meal-body">
                <div class="food-items">
                  <div class="food-label">Food Items</div>
                  <ul>
                    ${meal.items.map((item: string) => `<li>✓ ${item}</li>`).join('')}
                  </ul>
                </div>
                <div class="meal-macros">
                  <div class="macro-box">
                    <span class="macro-label">Calories</span>
                    <span class="macro-value cal">${meal.calories}</span>
                  </div>
                  <div class="macro-box">
                    <span class="macro-label">Protein</span>
                    <span class="macro-value">${meal.protein}g</span>
                  </div>
                  <div class="macro-box">
                    <span class="macro-label">Carbs</span>
                    <span class="macro-value">${meal.carbs}g</span>
                  </div>
                  <div class="macro-box">
                    <span class="macro-label">Fats</span>
                    <span class="macro-value">${meal.fats}g</span>
                  </div>
                </div>
              </div>
            </div>
          `
        })

        daysHTML += `
          <div class="day-section" style="${pageBreakStyle}">
            <div class="day-header">${day}</div>
            <div style="margin-top: 16px;">
              ${mealsHTML}
            </div>
          </div>
        `
      }
    })

    const printHTML = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Diet Plan — ${clientName}</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap');

    * { margin: 0; padding: 0; box-sizing: border-box; }

    body {
      font-family: 'Inter', system-ui, sans-serif;
      background-color: #0a0a0a;
      background-image: 
        radial-gradient(circle at 0% 0%, rgba(212, 168, 83, 0.15) 0%, transparent 50%),
        radial-gradient(circle at 100% 100%, rgba(212, 168, 83, 0.15) 0%, transparent 50%);
      background-attachment: fixed;
      color: #ffffff;
      padding: 0;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    .page {
      max-width: 800px;
      margin: 0 auto;
      padding: 40px;
      position: relative;
    }

    /* Subtle Golden Frame */
    .page::after {
      content: "";
      position: absolute;
      top: 20px; left: 20px; right: 20px; bottom: 20px;
      border: 1px solid rgba(212, 168, 83, 0.2);
      border-radius: 16px;
      pointer-events: none;
      z-index: -1;
    }

    /* Header */
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-bottom: 3px solid #d4a853;
      padding-bottom: 20px;
      margin-bottom: 30px;
    }
    .header-left h1 {
      font-size: 28px;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: -0.5px;
      color: #ffffff;
    }
    .header-left h1 span { color: #d4a853; }
    .header-left .subtitle {
      font-size: 13px;
      color: #a3a3a3;
      margin-top: 4px;
      text-transform: uppercase;
      letter-spacing: 2px;
    }
    .header-right {
      text-align: right;
      font-size: 13px;
      color: #a3a3a3;
      line-height: 1.8;
    }
    .header-right strong { color: #ffffff; }

    /* Plan Title */
    .plan-title {
      text-align: center;
      margin-bottom: 30px;
    }
    .plan-title h2 {
      font-size: 22px;
      font-weight: 800;
      color: #ffffff;
      text-transform: uppercase;
      letter-spacing: 1px;
    }
    .plan-title .date {
      font-size: 13px;
      color: #a3a3a3;
      margin-top: 4px;
    }

    /* Macros Summary */
    .macros-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 12px;
      margin-bottom: 35px;
    }
    .macro-card {
      text-align: center;
      padding: 16px 10px;
      border-radius: 12px;
      border: 1px solid #333;
    }
    .macro-card.cal { background: #1a150a; border-color: #d4a853; }
    .macro-card.protein { background: #141414; }
    .macro-card.carbs { background: #141414; }
    .macro-card.fats { background: #141414; }
    .macro-card .mc-label {
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 1.5px;
      color: #a3a3a3;
      margin-bottom: 4px;
    }
    .macro-card .mc-value {
      font-size: 28px;
      font-weight: 900;
      color: #ffffff;
    }
    .macro-card .mc-unit {
      font-size: 13px;
      color: #888;
      font-weight: 500;
    }

    /* Meals */
    .meals-title {
      font-size: 16px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 2px;
      color: #a3a3a3;
      margin-bottom: 16px;
      padding-bottom: 8px;
      border-bottom: 1px solid #333;
    }

    .meal-card {
      border: 1px solid #333;
      border-radius: 12px;
      overflow: hidden;
      margin-bottom: 16px;
      page-break-inside: avoid;
    }
    .meal-header {
      background: #141414;
      padding: 14px 20px;
      border-bottom: 1px solid #333;
    }
    .meal-number {
      font-size: 10px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 1.5px;
      color: #d4a853;
      margin-bottom: 2px;
    }
    .meal-name {
      font-size: 18px;
      font-weight: 700;
      color: #ffffff;
    }
    .meal-time {
      font-size: 12px;
      color: #a3a3a3;
      margin-top: 2px;
    }
    .meal-body {
      background: #0a0a0a;
      padding: 16px 20px;
      display: flex;
      justify-content: space-between;
      gap: 20px;
    }
    .food-items { flex: 1; }
    .food-label {
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 1.5px;
      color: #a3a3a3;
      margin-bottom: 10px;
    }
    .food-items ul {
      list-style: none;
      padding: 0;
    }
    .food-items li {
      padding: 4px 0;
      font-size: 14px;
      color: #d4d4d4;
      line-height: 1.6;
    }
    .meal-macros {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
      align-self: flex-start;
      min-width: 160px;
    }
    .macro-box {
      text-align: center;
      padding: 8px;
      background: #141414;
      border: 1px solid #333;
      border-radius: 8px;
    }
    .macro-box .macro-label {
      display: block;
      font-size: 9px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 1px;
      color: #a3a3a3;
      margin-bottom: 2px;
    }
    .macro-box .macro-value {
      font-size: 15px;
      font-weight: 800;
      color: #ffffff;
    }
    .macro-box .macro-value.cal { color: #d4a853; }

    /* Footer */
    .footer {
      margin-top: 40px;
      padding-top: 16px;
      border-top: 2px solid #2a2a2a;
      display: flex;
      justify-content: space-between;
      font-size: 11px;
      color: #888;
    }
    .footer .brand { font-weight: 700; color: #d4a853; }

    /* Print Styles */
    @media print {
      body { padding: 0; background: #0a0a0a !important; color: #ffffff !important; }
      .page { padding: 20px; }
      .no-print { display: none !important; }
      .meal-card { break-inside: avoid; }
    }
  </style>
</head>
<body>
  <div class="page">
    <div class="header">
      <div class="header-left">
        <h1>Coach <span>Amr</span></h1>
        <div class="subtitle">Personalized Nutrition Plan</div>
      </div>
      <div class="header-right">
        <div>Prepared for: <strong>${clientName}</strong></div>
        <div>Date: <strong>${today}</strong></div>
      </div>
    </div>

    <div class="plan-title">
      <h2>📋 ${dietPlan.name}</h2>
      <div class="date">Follow this plan daily to hit your targets</div>
    </div>

    <div class="macros-grid">
      <div class="macro-card cal">
        <div class="mc-label">Calories</div>
        <div class="mc-value">${dietPlan.calories}</div>
        <div class="mc-unit">kcal / day</div>
      </div>
      <div class="macro-card protein">
        <div class="mc-label">Protein</div>
        <div class="mc-value">${dietPlan.protein}<span class="mc-unit">g</span></div>
      </div>
      <div class="macro-card carbs">
        <div class="mc-label">Carbs</div>
        <div class="mc-value">${dietPlan.carbs}<span class="mc-unit">g</span></div>
      </div>
      <div class="macro-card fats">
        <div class="mc-label">Fats</div>
        <div class="mc-value">${dietPlan.fats}<span class="mc-unit">g</span></div>
      </div>
    </div>

    <div class="meals-title">Weekly Diet Plan</div>
    ${daysHTML}

    <div class="footer">
      <div>© ${new Date().getFullYear()} <span class="brand">Coach Amr Salaheldien</span> — All rights reserved</div>
      <div>Generated on ${today}</div>
    </div>
  </div>

  <script>
    window.onload = function() { window.print(); }
  </script>
</body>
</html>`

    const printWindow = window.open('', '_blank')
    if (printWindow) {
      printWindow.document.write(printHTML)
      printWindow.document.close()
    }
  }, [dietPlan, profile])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 text-[#d4a853] animate-spin" />
      </div>
    )
  }

  if (!dietPlan) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center bg-[#141414] rounded-xl border border-gray-800">
        <div className="w-16 h-16 rounded-full bg-gray-900 flex items-center justify-center mb-4">
          <Flame className="w-8 h-8 text-orange-500" />
        </div>
        <h3 className="text-xl font-bold text-white mb-2">No Diet Plan</h3>
        <p className="text-gray-400 max-w-sm">
          Your coach hasn't assigned a diet plan for you yet. Once assigned, your meals and daily macro targets will appear here.
        </p>
      </div>
    )
  }
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white mb-2">{t("client.diet.title") || "My Diet Plan"}</h1>
          <p className="text-gray-400">{t("client.diet.subtitle") || `Stick to your macros to achieve your ${dietPlan.name}.`}</p>
        </div>
        <Button
          onClick={handleExportPDF}
          className="bg-[#d4a853] hover:bg-[#e8c87a] text-black font-bold gap-2 shrink-0 self-start sm:self-auto"
        >
          <Download className="w-4 h-4" />
          {t("client.diet.print") || "Export / Print"}
        </Button>
      </div>

      {/* Macros Overview */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="bg-[#141414] border-gray-800 text-white relative overflow-hidden md:col-span-4 lg:col-span-1">
          <div className="absolute -right-4 -bottom-4 opacity-10">
            <Flame className="w-32 h-32 text-orange-500" />
          </div>
          <CardContent className="p-6">
            <p className="text-sm text-gray-400 uppercase tracking-wider font-semibold mb-1">Daily Target</p>
            <h2 className="text-4xl font-black text-orange-500 mb-2">{dietPlan.calories}</h2>
            <p className="text-sm text-gray-300">Calories / Day</p>
          </CardContent>
        </Card>

        <Card className="bg-[#141414] border-gray-800 text-white">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-2 text-blue-400">
              <Beef className="w-5 h-5" />
              <p className="text-sm uppercase tracking-wider font-semibold">Protein</p>
            </div>
            <h2 className="text-3xl font-bold text-white mb-2">{dietPlan.protein}g</h2>
            <Progress value={100} className="h-1.5 bg-gray-900 [&>div]:bg-blue-400" />
          </CardContent>
        </Card>

        <Card className="bg-[#141414] border-gray-800 text-white">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-2 text-green-400">
              <Apple className="w-5 h-5" />
              <p className="text-sm uppercase tracking-wider font-semibold">Carbs</p>
            </div>
            <h2 className="text-3xl font-bold text-white mb-2">{dietPlan.carbs}g</h2>
            <Progress value={100} className="h-1.5 bg-gray-900 [&>div]:bg-green-400" />
          </CardContent>
        </Card>

        <Card className="bg-[#141414] border-gray-800 text-white">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-2 text-yellow-400">
              <Droplets className="w-5 h-5" />
              <p className="text-sm uppercase tracking-wider font-semibold">Fats</p>
            </div>
            <h2 className="text-3xl font-bold text-white mb-2">{dietPlan.fats}g</h2>
            <Progress value={100} className="h-1.5 bg-gray-900 [&>div]:bg-yellow-400" />
          </CardContent>
        </Card>
      </div>

      {/* Day Tabs */}
      <div className="flex overflow-x-auto pb-2 gap-2 scrollbar-hide">
        {daysOfWeek.map((day) => (
          <button
            key={day}
            onClick={() => setSelectedDay(day)}
            className={`px-6 py-2.5 rounded-full whitespace-nowrap font-semibold text-sm transition-colors ${
              selectedDay === day 
                ? "bg-[#d4a853] text-black" 
                : "bg-[#141414] text-gray-400 hover:bg-[#1c1c1c] hover:text-white border border-gray-800"
            }`}
          >
            {t(`days.${day.toLowerCase()}`) || day}
          </button>
        ))}
      </div>

      <h2 className="text-xl font-bold text-white mt-4 mb-4">
        {t(`days.${selectedDay.toLowerCase()}`) || selectedDay} Meals
      </h2>
      
      <div className="grid gap-4">
        {(dietPlan.weeklyPlan[selectedDay] || []).length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center bg-[#141414] rounded-xl border border-dashed border-gray-800">
            <Apple className="w-12 h-12 text-gray-700 mb-4" />
            <h3 className="text-lg font-bold text-white mb-2">Rest Day / Free Day</h3>
            <p className="text-gray-400 max-w-sm">No specific meals assigned for this day.</p>
          </div>
        ) : (
          (dietPlan.weeklyPlan[selectedDay] || []).map((meal, index) => (
            <Card key={meal.id} className="bg-[#141414] border-gray-800 hover:border-gray-700 transition-colors text-white">
              <CardContent className="p-0">
                <div className="flex flex-col md:flex-row">
                  {/* Meal Header (Left Side) */}
                  <div className="bg-[#1c1c1c] p-6 md:w-64 flex flex-col justify-center border-b md:border-b-0 md:border-r border-gray-800">
                    <Badge className="bg-orange-950 text-orange-400 w-max mb-3 px-3 py-1">
                      Meal {index + 1}
                    </Badge>
                    <h3 className="text-xl font-bold text-white mb-1">{meal.name}</h3>
                    <p className="text-sm text-gray-400 flex items-center gap-1">
                      🕒 {meal.time}
                    </p>
                  </div>
                  
                  {/* Meal Content (Right Side) */}
                  <div className="p-6 flex-1 flex flex-col md:flex-row justify-between gap-6">
                    <div className="flex-1">
                      <h4 className="text-sm text-gray-500 uppercase tracking-widest font-semibold mb-3">Food Items</h4>
                      <ul className="space-y-3">
                        {meal.items.map((item: string, i: number) => (
                          <DietFoodItem key={i} item={item} />
                        ))}
                      </ul>
                    </div>
                    
                    {/* Meal Macros */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-[#0a0a0a] p-4 rounded-xl border border-gray-800 self-start">
                      <div className="text-center">
                        <p className="text-[10px] text-gray-500 uppercase font-semibold mb-1">Calories</p>
                        <p className="font-bold text-orange-400">{meal.calories}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-[10px] text-gray-500 uppercase font-semibold mb-1">Protein</p>
                        <p className="font-bold text-gray-300">{meal.protein}g</p>
                      </div>
                      <div className="text-center">
                        <p className="text-[10px] text-gray-500 uppercase font-semibold mb-1">Carbs</p>
                        <p className="font-bold text-gray-300">{meal.carbs}g</p>
                      </div>
                      <div className="text-center">
                        <p className="text-[10px] text-gray-500 uppercase font-semibold mb-1">Fats</p>
                        <p className="font-bold text-gray-300">{meal.fats}g</p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
