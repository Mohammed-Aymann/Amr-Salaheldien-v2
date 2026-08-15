import { useNavigate } from "react-router-dom"
import { useAuth } from "@/contexts/AuthContext"
import { useLanguage } from "@/contexts/LanguageContext"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Hourglass, LogOut, MessageCircle } from "lucide-react"

export default function PendingApproval() {
  const { signOut } = useAuth()
  const { t } = useLanguage()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await signOut()
    navigate("/login")
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4 relative">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#d4a853]/10 rounded-full blur-[120px]" />
      </div>

      <Card className="w-full max-w-md bg-[#141414]/80 backdrop-blur-xl border-gray-800 text-white shadow-2xl relative z-10 animate-in fade-in zoom-in duration-500">
        <CardContent className="pt-10 pb-8 px-8 text-center space-y-6">
          <div className="mx-auto w-20 h-20 bg-[#d4a853]/10 rounded-full flex items-center justify-center border border-[#d4a853]/20 mb-6 relative">
            <Hourglass className="w-10 h-10 text-[#d4a853] animate-pulse" />
            <span className="absolute -bottom-1 -right-1 flex h-4 w-4">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#d4a853] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-4 w-4 bg-[#d4a853]"></span>
            </span>
          </div>
          
          <div className="space-y-4">
            <h1 className="text-3xl font-bold text-white">{t('pending.title')}</h1>
            <p className="text-gray-400 text-lg">
              {t('pending.subtitle')}
            </p>
            <p className="text-gray-500 text-sm bg-[#1c1c1c] p-4 rounded-xl border border-gray-800">
              {t('pending.desc')}
            </p>
          </div>

          <div className="pt-4 space-y-3">
            <Button 
              className="w-full bg-[#25D366] hover:bg-[#128C7E] text-white h-12 rounded-xl text-md font-semibold"
              onClick={() => window.open('https://wa.me/201001230782', '_blank')}
            >
              <MessageCircle className="w-5 h-5 me-2" />
              {t('pending.contact')}
            </Button>
            
            <Button 
              variant="outline" 
              className="w-full h-12 rounded-xl border-gray-800 text-gray-300 hover:text-white hover:bg-gray-800"
              onClick={handleLogout}
            >
              <LogOut className="w-4 h-4 me-2" />
              {t('sidebar.logout')}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
