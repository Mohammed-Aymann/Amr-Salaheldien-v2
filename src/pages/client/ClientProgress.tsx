import { useAuth } from "@/contexts/AuthContext"
import { useLanguage } from "@/contexts/LanguageContext"
import ProgressCharts from "@/components/shared/ProgressCharts"

export default function ClientProgress() {
  const { user } = useAuth()
  const { t } = useLanguage()

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight">
          {t("client.progress.title") || "Your Progress"} <span className="text-2xl">📈</span>
        </h1>
        <p className="text-gray-400">
          {t("client.progress.subtitle") || "See how far you've come."}
        </p>
      </div>

      {user?.id && <ProgressCharts clientId={user.id} />}
    </div>
  )
}
