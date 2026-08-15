import { Link } from "react-router-dom"
import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Users, Activity, CreditCard, Loader2, ArrowUpRight, Bell, Check, X, AlertTriangle, Gift } from "lucide-react"
import { adminService } from "@/services/admin.service"
import { clientsService } from "@/services/clients.service"
import { notificationsService } from "@/services/notifications.service"
import { useLanguage } from "@/contexts/LanguageContext"
import type { TranslationKey } from "@/lib/translations"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"

export default function AdminOverview() {
  const { t } = useLanguage()
  const [loading, setLoading] = useState(true)
  
  const [statsData, setStatsData] = useState({
    totalClients: 0,
    activePrograms: 0,
    needsAttention: [] as any[],
    revenue: 0,
    freeTrials: 0
  })

  const [pendingClients, setPendingClients] = useState<any[]>([])
  const [expiringClients, setExpiringClients] = useState<any[]>([])
  
  // Approval Dialog State
  const [approvalModalOpen, setApprovalModalOpen] = useState(false)
  const [selectedClient, setSelectedClient] = useState<any>(null)
  const [planType, setPlanType] = useState<'Free' | 'Silver' | 'Gold' | 'Premium'>('Gold')
  const [approving, setApproving] = useState(false)

  const fetchData = async () => {
    setLoading(true)
    
    // 1. Fetch normal dashboard stats
    const stats = await adminService.getDashboardStats()
    
    // 2. Fetch pending clients
    const pending = await clientsService.getPendingClients()
    setPendingClients(pending.data || [])

    // 3. Fetch all active clients to calculate revenue, free trials, and expirations
    const allClients = await clientsService.getClients()
    const activeClients = (allClients.data || []).filter((c: any) => c.clients_data?.status === 'Active')
    
    let mrr = 0
    let freeTrialsCount = 0
    const expiring: any[] = []
    const now = new Date()
    const sevenDaysFromNow = new Date()
    sevenDaysFromNow.setDate(now.getDate() + 7)

    for (const client of activeClients) {
      const data = Array.isArray(client.clients_data) ? client.clients_data[0] as any : client.clients_data as any
      if (!data) continue

      // Auto-expire logic (frontend check)
      if (data.subscription_end_date && new Date(data.subscription_end_date) < now) {
        // Silently deactivate
        await clientsService.deactivateClient(client.id)
        continue // skip from active stats
      }

      if (data.is_free_trial) {
        if (data.trial_end_date && new Date(data.trial_end_date) < now) {
          // Trial ended, but not subscription. Remove trial flag.
          // For simplicity we just skip calculating revenue for them if they are still free trial
        } else {
          freeTrialsCount++
        }
      } else {
        // Calculate Revenue (MRR)
        if (data.plan_type === 'Silver') mrr += 375
        if (data.plan_type === 'Gold') mrr += 500
        if (data.plan_type === 'Premium') mrr += 700
      }

      // Check expiring soon
      if (data.subscription_end_date) {
        const endDate = new Date(data.subscription_end_date)
        if (endDate > now && endDate <= sevenDaysFromNow) {
          expiring.push(client)
        }
      }
    }

    setExpiringClients(expiring)
    setStatsData({
      ...stats,
      revenue: mrr,
      freeTrials: freeTrialsCount
    })
    
    setLoading(false)
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleApproveClick = (client: any) => {
    setSelectedClient(client)
    setPlanType('Gold')
    setApprovalModalOpen(true)
  }

  const confirmApprove = async () => {
    if (!selectedClient) return
    setApproving(true)
    
    // If Free is selected, isFreeTrial is true
    const isFree = planType === 'Free'
    
    const { error } = await clientsService.approveClient(selectedClient.id, planType, isFree)
    if (error) {
      toast.error("Failed to approve client: " + error.message)
    } else {
      toast.success("Client approved successfully!")
      
      // Send notification
      await notificationsService.createNotification(
        selectedClient.id,
        "🎉 Account Activated!",
        `Your account has been activated on the ${planType} plan. Welcome aboard!`,
        'system',
        "/dashboard"
      )
      
      setApprovalModalOpen(false)
      fetchData() // Refresh dashboard
    }
    setApproving(false)
  }

  const handleReject = async (clientId: string) => {
    if (!window.confirm("Are you sure you want to reject and delete this application?")) return
    const { error } = await clientsService.rejectClient(clientId)
    if (error) {
      toast.error("Failed to reject client.")
    } else {
      toast.success("Client rejected.")
      fetchData()
    }
  }

  const stats: {
    titleKey: TranslationKey
    value: string
    icon: typeof Users
    trendKey: TranslationKey
    trendColor: string
    glowColor: string
  }[] = [
    {
      titleKey: "admin.overview.total_clients",
      value: statsData.totalClients.toString(),
      icon: Users,
      trendKey: "admin.overview.trend_clients",
      trendColor: "text-green-400",
      glowColor: "group-hover:text-blue-400"
    },
    {
      titleKey: "admin.overview.active_programs",
      value: statsData.activePrograms.toString(),
      icon: Activity,
      trendKey: "admin.overview.trend_programs",
      trendColor: "text-green-400",
      glowColor: "group-hover:text-[#d4a853]"
    },
    {
      titleKey: "admin.overview.revenue",
      value: `${statsData.revenue} EGP`,
      icon: CreditCard,
      trendKey: "admin.overview.trend_revenue",
      trendColor: "text-green-400",
      glowColor: "group-hover:text-purple-400"
    },
    {
      titleKey: "admin.overview.avg_progress",
      value: statsData.freeTrials.toString(),
      icon: Gift,
      trendKey: "admin.overview.trend_progress" as any, // Using as any to bypass strict type for now, it's just text
      trendColor: "text-orange-400",
      glowColor: "group-hover:text-orange-400"
    }
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 text-[#d4a853] animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-10">
      <div className="relative">
        <h1 className="text-4xl font-black tracking-tighter text-white mb-2 flex items-center gap-3">
          {t("admin.overview.title")} <div className="h-2 w-2 rounded-full bg-[#d4a853] animate-pulse-gold" />
        </h1>
        <p className="text-gray-400 text-lg">{t("admin.overview.subtitle")}</p>
      </div>

      {/* PENDING APPROVALS SECTION */}
      {pendingClients.length > 0 && (
        <Card className="glass-card border-[#d4a853]/30 bg-[#d4a853]/5 overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-[#d4a853]" />
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-white">
              <Bell className="w-5 h-5 text-[#d4a853] animate-pulse" /> Pending Applications ({pendingClients.length})
            </CardTitle>
            <CardDescription className="text-gray-400">
              These clients have signed up and are waiting for your approval.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {pendingClients.map((client) => (
              <div key={client.id} className="bg-black/40 border border-white/10 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-bold text-white text-lg">{client.full_name}</h3>
                  <div className="text-sm text-gray-400 mt-1 flex flex-wrap gap-x-4 gap-y-1">
                    <span>📱 {client.phone || 'No phone'}</span>
                    <span>⚖️ {client.clients_data?.start_weight} kg</span>
                    <span>📏 {client.clients_data?.height} cm</span>
                    <span className="capitalize">🎯 {client.clients_data?.fitness_goal?.replace('-', ' ')}</span>
                  </div>
                  {client.clients_data?.notes && (
                    <p className="text-xs text-gray-500 mt-2 italic bg-white/5 p-2 rounded line-clamp-2">"{client.clients_data.notes}"</p>
                  )}
                </div>
                <div className="flex gap-2 shrink-0">
                  <Button 
                    onClick={() => handleApproveClick(client)}
                    className="bg-[#d4a853] hover:bg-[#e8c87a] text-black font-bold"
                  >
                    <Check className="w-4 h-4 me-1" /> Approve
                  </Button>
                  <Button 
                    variant="destructive"
                    onClick={() => handleReject(client.id)}
                    className="bg-red-950 hover:bg-red-900 text-red-400 border border-red-900"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* STATS */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, i) => (
          <Card key={i} className="glass-card text-white hover-glow group border-white/5 relative overflow-hidden">
            <div className="absolute top-0 end-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity duration-500">
              <stat.icon className="w-24 h-24" />
            </div>
            <CardHeader className="flex flex-row items-center justify-between pb-2 relative z-10">
              <CardTitle className="text-sm font-semibold text-gray-400 uppercase tracking-wider">
                {i === 3 ? "Active Free Trials" : t(stat.titleKey)}
              </CardTitle>
              <div className={`p-2 rounded-lg bg-white/5 ${stat.glowColor} transition-colors duration-300 text-gray-500`}>
                <stat.icon className="h-5 w-5" />
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-4xl font-black tracking-tight">{stat.value}</div>
              <p className={`text-xs mt-2 font-medium ${stat.trendColor} flex items-center gap-1`}>
                <ArrowUpRight className="w-3 h-3" /> {i === 2 ? "Est. Monthly Revenue" : i === 3 ? "Currently Active Trials" : t(stat.trendKey)}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
        
        {/* EXPIRING SOON */}
        <Card className="lg:col-span-4 glass-card border-white/5 text-white hover-glow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-orange-400" /> Subscriptions Expiring Soon
            </CardTitle>
            <CardDescription className="text-gray-400">
              Clients whose subscriptions will end in the next 7 days.
            </CardDescription>
          </CardHeader>
          <CardContent className="border-t border-white/5 mt-4 pt-4">
            <div className="space-y-4">
              {expiringClients.length === 0 ? (
                <div className="text-center py-10">
                  <p className="text-sm text-gray-500">No subscriptions expiring soon.</p>
                </div>
              ) : (
                expiringClients.map((client) => (
                  <div key={client.id} className="flex items-center justify-between p-3 rounded-xl bg-orange-500/5 border border-orange-500/20">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-orange-500/10 flex items-center justify-center text-orange-400 font-bold">
                        {client.full_name?.charAt(0) || 'U'}
                      </div>
                      <div>
                        <p className="font-bold text-white">{client.full_name}</p>
                        <p className="text-xs text-gray-400">{client.clients_data?.plan_type} Plan</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge variant="outline" className="text-orange-400 border-orange-400/50">
                        {new Date(client.clients_data.subscription_end_date).toLocaleDateString()}
                      </Badge>
                      <Link to={`/admin/clients/${client.id}`} className="block text-xs text-[#d4a853] hover:underline mt-1 font-medium">
                        View Profile
                      </Link>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* ALL CLIENTS LIST */}
        <Card className="lg:col-span-3 glass-card border-white/5 text-white hover-glow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-400" /> Active Clients
            </CardTitle>
          </CardHeader>
          <CardContent className="border-t border-white/5 mt-4 pt-4">
            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
              {statsData.needsAttention.length === 0 ? (
                <div className="text-center py-10">
                  <p className="text-sm text-gray-500">{t("admin.overview.no_clients")}</p>
                </div>
              ) : (
                statsData.needsAttention.map((user: any, i: number) => (
                  <div key={user.id || i} className="flex items-center gap-4 p-3 rounded-xl hover:bg-white/5 transition-colors group cursor-pointer border border-transparent hover:border-white/5">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 group-hover:border-[#d4a853] flex items-center justify-center font-bold text-lg text-white shadow-lg transition-colors">
                      {user.full_name ? user.full_name.charAt(0).toUpperCase() : 'U'}
                    </div>
                    <div className="flex-1">
                      <p className="font-bold text-gray-200 group-hover:text-white transition-colors">{user.full_name || t("admin.overview.unknown_user")}</p>
                      <p className="text-xs text-gray-500 font-medium tracking-wide uppercase mt-0.5">
                        {user.clients_data?.plan_type || 'Basic'} Plan
                      </p>
                    </div>
                    <Link to={`/admin/clients/${user.id}`} className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-[#d4a853] group-hover:text-black text-gray-400 transition-all">
                      <ArrowUpRight className="w-4 h-4" />
                    </Link>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* APPROVAL DIALOG */}
      <Dialog open={approvalModalOpen} onOpenChange={setApprovalModalOpen}>
        <DialogContent className="bg-[#141414] border-gray-800 text-white sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl text-[#d4a853]">Approve Application</DialogTitle>
            <DialogDescription className="text-gray-400">
              Select the subscription plan for <strong className="text-white">{selectedClient?.full_name}</strong>.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6 py-4">
            <div className="space-y-3">
              <Label className="text-gray-300">Subscription Plan</Label>
              <Select value={planType} onValueChange={(v: any) => setPlanType(v)}>
                <SelectTrigger className="bg-[#0a0a0a] border-gray-800 text-white h-12">
                  <SelectValue placeholder="Select plan" />
                </SelectTrigger>
                <SelectContent className="bg-[#1c1c1c] border-gray-800 text-white">
                  <SelectItem value="Free" className="py-3">
                    <span className="font-bold text-purple-400">🎁 Free Trial</span> — 1 Month Free
                  </SelectItem>
                  <SelectItem value="Silver" className="py-3">
                    <span className="font-bold text-gray-300">🥈 Silver</span> — 750 EGP / 2 Months
                  </SelectItem>
                  <SelectItem value="Gold" className="py-3">
                    <span className="font-bold text-yellow-400">🥇 Gold</span> — 1,250 EGP / 2 Months
                  </SelectItem>
                  <SelectItem value="Premium" className="py-3">
                    <span className="font-bold text-blue-400">💎 Premium</span> — 1,750 EGP / 2 Months
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="ghost" onClick={() => setApprovalModalOpen(false)} className="text-gray-400 hover:text-white">
              Cancel
            </Button>
            <Button onClick={confirmApprove} disabled={approving} className="bg-[#d4a853] text-black hover:bg-[#e8c87a] font-bold">
              {approving ? <Loader2 className="w-4 h-4 animate-spin me-2" /> : <Check className="w-4 h-4 me-2" />}
              Activate Account
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
