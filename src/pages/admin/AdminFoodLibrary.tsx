import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Search, Apple, UtensilsCrossed } from "lucide-react"
import { useLanguage } from "@/contexts/LanguageContext"
import { FOOD_DATA } from "@/data/food"

const foodCategories = [
  { key: "all", label: "All", icon: "🍽️" },
  { key: "protein", label: "Protein", icon: "🥩" },
  { key: "carbs", label: "Carbs", icon: "🍚" },
  { key: "fats", label: "Fats", icon: "🥑" },
  { key: "dairy", label: "Dairy", icon: "🧀" },
  { key: "fruits", label: "Fruits", icon: "🍎" },
  { key: "vegetables", label: "Vegetables", icon: "🥦" },
  { key: "egyptian_traditional", label: "Egyptian", icon: "🇪🇬" },
]

export default function AdminFoodLibrary() {
  const { t, language } = useLanguage()
  const [searchQuery, setSearchQuery] = useState("")

  const filteredBySearch = (list: typeof FOOD_DATA) =>
    list.filter(f => {
      const q = searchQuery.toLowerCase()
      return f.name_en.toLowerCase().includes(q) || f.name_ar.includes(searchQuery)
    })

  const getFoodForTab = (tab: string) => {
    if (tab === "all") return filteredBySearch(FOOD_DATA)
    return filteredBySearch(FOOD_DATA.filter(f => f.category === tab))
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black tracking-tighter text-white mb-2 flex items-center gap-3">
            <Apple className="w-8 h-8 text-orange-500" /> {t("sidebar.admin.foods") || "Food Library"}
          </h1>
          <p className="text-gray-400 text-lg">
            {FOOD_DATA.length} food items across {foodCategories.length - 1} categories
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-3 h-5 w-5 text-gray-500" />
        <Input
          placeholder={language === 'ar' ? "ابحث عن طعام..." : "Search foods..."}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="ps-10 h-11 bg-white/5 border-white/10 text-white focus-visible:ring-orange-500 rounded-xl backdrop-blur-md"
        />
      </div>

      {/* Tabs by category */}
      <Tabs defaultValue="all" className="w-full">
        <TabsList className="glass-card border-white/10 p-1.5 rounded-2xl mb-6 flex-wrap h-auto gap-1.5">
          {foodCategories.map(cat => (
            <TabsTrigger
              key={cat.key}
              value={cat.key}
              className="data-[state=active]:bg-orange-500/10 data-[state=active]:text-orange-500 data-[state=active]:border data-[state=active]:border-orange-500/20 text-sm rounded-xl transition-all duration-300"
            >
              <span className="me-1.5">{cat.icon}</span>
              {language === 'ar' && cat.key === 'egyptian_traditional' ? 'مصري' : 
               language === 'ar' && cat.key === 'protein' ? 'بروتين' :
               language === 'ar' && cat.key === 'carbs' ? 'كارب' :
               language === 'ar' && cat.key === 'fats' ? 'دهون' :
               language === 'ar' && cat.key === 'dairy' ? 'ألبان' :
               language === 'ar' && cat.key === 'fruits' ? 'فواكه' :
               language === 'ar' && cat.key === 'vegetables' ? 'خضروات' :
               cat.label}
              <span className="ms-1.5 text-xs opacity-60">
                ({getFoodForTab(cat.key).length})
              </span>
            </TabsTrigger>
          ))}
        </TabsList>

        {foodCategories.map(cat => (
          <TabsContent key={cat.key} value={cat.key} className="mt-0">
            {getFoodForTab(cat.key).length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <UtensilsCrossed className="w-12 h-12 text-gray-700 mb-4" />
                <p className="text-gray-400 text-lg font-medium">No food items found</p>
                <p className="text-gray-500 text-sm mt-1">Try a different search query.</p>
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {getFoodForTab(cat.key).map(food => (
                  <Card
                    key={food.id}
                    className="glass-card border-white/5 text-white hover-glow group relative overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-orange-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    <CardContent className="p-4 flex flex-col relative z-10 space-y-3">
                      <div className="flex justify-between items-start">
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-sm truncate group-hover:text-orange-400 transition-colors">
                            {language === 'ar' ? food.name_ar : food.name_en}
                          </p>
                          <div className="flex items-center gap-2 mt-1.5">
                            <Badge className="bg-white/5 text-gray-300 text-xs px-2.5 py-0.5 font-semibold">
                              {food.serving_unit}
                            </Badge>
                            {cat.key === "all" && (
                              <span className="text-xs text-gray-500 font-medium capitalize">{food.category.replace('_', ' ')}</span>
                            )}
                          </div>
                        </div>
                        <div className="text-right shrink-0 bg-orange-500/10 border border-orange-500/20 rounded-lg px-2 py-1">
                          <span className="text-orange-400 font-bold text-sm">{food.calories}</span>
                          <span className="text-[10px] text-orange-400/70 block uppercase tracking-wider">Cal</span>
                        </div>
                      </div>
                      
                      {/* Macros row */}
                      <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/5">
                        <div className="text-center">
                          <p className="text-[9px] text-gray-500 uppercase tracking-wider font-bold">Protein</p>
                          <p className="text-xs font-medium">{food.protein_g}g</p>
                        </div>
                        <div className="text-center border-x border-white/5">
                          <p className="text-[9px] text-gray-500 uppercase tracking-wider font-bold">Carbs</p>
                          <p className="text-xs font-medium">{food.carbs_g}g</p>
                        </div>
                        <div className="text-center">
                          <p className="text-[9px] text-gray-500 uppercase tracking-wider font-bold">Fats</p>
                          <p className="text-xs font-medium">{food.fats_g}g</p>
                        </div>
                      </div>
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
