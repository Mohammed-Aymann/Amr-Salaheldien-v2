import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts"
import { Loader2, TrendingUp, Dumbbell } from "lucide-react"
import { checkinsService } from "@/services/checkins.service"
import { workoutsService } from "@/services/workouts.service"
import { useLanguage } from "@/contexts/LanguageContext"
import { format, parseISO } from "date-fns"

interface ProgressChartsProps {
  clientId: string
}

export default function ProgressCharts({ clientId }: ProgressChartsProps) {
  const [weightData, setWeightData] = useState<any[]>([])
  const [volumeData, setVolumeData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const { t } = useLanguage()

  useEffect(() => {
    const fetchAnalytics = async () => {
      setLoading(true)
      
      const [checkinsRes, volumeRes] = await Promise.all([
        checkinsService.getClientCheckins(clientId),
        workoutsService.getWorkoutVolumeAnalytics(clientId)
      ])

      if (checkinsRes.data) {
        // Sort chronologically
        const sorted = [...checkinsRes.data].sort((a, b) => 
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        )
        const formatted = sorted.map(c => ({
          date: format(new Date(c.created_at), 'MMM dd'),
          weight: c.weight
        }))
        setWeightData(formatted)
      }

      if (volumeRes.data) {
        const formatted = volumeRes.data.map(v => ({
          date: format(parseISO(v.date), 'MMM dd'),
          volume: v.volume
        }))
        setVolumeData(formatted)
      }

      setLoading(false)
    }

    if (clientId) {
      fetchAnalytics()
    }
  }, [clientId])

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-[#d4a853]" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Weight Progression Chart */}
        <Card className="bg-[#141414] border-white/5 text-white shadow-xl">
          <CardHeader>
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-blue-400" />
              <CardTitle>{t("charts.weight_title")}</CardTitle>
            </div>
            <CardDescription className="text-gray-400">{t("charts.weight_desc")}</CardDescription>
          </CardHeader>
          <CardContent>
            {weightData.length < 2 ? (
              <div className="flex items-center justify-center h-[300px] bg-white/5 rounded-xl border border-white/5 border-dashed text-gray-500">
                {t("charts.weight_empty")}
              </div>
            ) : (
              <div className="h-[300px] w-full mt-4">
                <ChartContainer config={{
                  weight: {
                    label: "Weight (kg)",
                    color: "var(--color-blue-400)",
                  }
                }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={weightData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                      <XAxis dataKey="date" stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis stroke="#666" fontSize={12} tickLine={false} axisLine={false} domain={['auto', 'auto']} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Line 
                        type="monotone" 
                        dataKey="weight" 
                        stroke="#4facfe" 
                        strokeWidth={4}
                        dot={{ fill: '#4facfe', strokeWidth: 2, r: 4 }}
                        activeDot={{ r: 6, fill: "#fff" }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Workout Volume Chart */}
        <Card className="bg-[#141414] border-white/5 text-white shadow-xl">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Dumbbell className="w-5 h-5 text-[#d4a853]" />
              <CardTitle>{t("charts.volume_title")}</CardTitle>
            </div>
            <CardDescription className="text-gray-400">{t("charts.volume_desc")}</CardDescription>
          </CardHeader>
          <CardContent>
            {volumeData.length === 0 ? (
              <div className="flex items-center justify-center h-[300px] bg-white/5 rounded-xl border border-white/5 border-dashed text-gray-500">
                {t("charts.volume_empty")}
              </div>
            ) : (
              <div className="h-[300px] w-full mt-4">
                <ChartContainer config={{
                  volume: {
                    label: "Volume (kg)",
                    color: "var(--color-yellow-500)",
                  }
                }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={volumeData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                      <XAxis dataKey="date" stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
                      <ChartTooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} content={<ChartTooltipContent />} />
                      <Bar 
                        dataKey="volume" 
                        fill="url(#goldGradient)" 
                        radius={[4, 4, 0, 0]}
                      />
                      <defs>
                        <linearGradient id="goldGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#e8c87a" />
                          <stop offset="100%" stopColor="#d4a853" />
                        </linearGradient>
                      </defs>
                    </BarChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </div>
            )}
          </CardContent>
        </Card>
        
      </div>
    </div>
  )
}
