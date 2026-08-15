import { toast } from "sonner";
import { useState, useEffect } from "react"
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom"
import { Users, Dumbbell, Settings, LogOut, LayoutDashboard, Flame, Camera, Loader2, Bell, Check, LineChart, Apple, Menu } from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import { useLanguage } from "@/contexts/LanguageContext"

import LanguageSwitcher from "@/components/shared/LanguageSwitcher"
import { clientsService } from "@/services/clients.service"
import { notificationsService } from "@/services/notifications.service"
import { supabase } from "@/lib/supabase"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Button } from "@/components/ui/button"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  SidebarInset,
} from "@/components/ui/sidebar"

export default function DashboardLayout() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, profile, signOut, isSuperAdmin } = useAuth()
  const { t, dir } = useLanguage()
  
  // Determine if we are in admin or client routes
  const isAdmin = location.pathname.startsWith('/admin')
  
  const [checkingOnboard, setCheckingOnboard] = useState(!isAdmin)
  const [notifications, setNotifications] = useState<any[]>([])
  const [unreadCount, setUnreadCount] = useState(0)

  useEffect(() => {
    if (!isAdmin && user) {
      clientsService.checkHasOnboarded(user.id).then(async ({ hasOnboarded }) => {
        if (!hasOnboarded) {
          navigate('/onboarding')
        } else {
          // Check status and subscription expiration
          const { data } = await supabase.from('clients_data').select('status, subscription_end_date').eq('id', user.id).single()
          
          let currentStatus = data?.status;
          
          // Auto-expire logic
          if (currentStatus === 'Active' && data?.subscription_end_date) {
            const endDate = new Date(data.subscription_end_date);
            const now = new Date();
            // Reset times for accurate day comparison
            endDate.setHours(0,0,0,0);
            now.setHours(0,0,0,0);
            
            if (endDate < now) {
              currentStatus = 'Inactive';
              await supabase.from('clients_data').update({ status: 'Inactive' }).eq('id', user.id);
            }
          }

          if (currentStatus === 'Pending') {
            navigate('/pending-approval')
          } else if (currentStatus === 'Inactive' || currentStatus === 'Expired') {
            navigate('/account-inactive')
          } else {
            setCheckingOnboard(false)
          }
        }
      })
    } else {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCheckingOnboard(false)
    }

    // Fetch initial Notifications
    if (user) {
      notificationsService.getUserNotifications(user.id).then(({ data, error }) => {
        if (error) {
          console.error("Notifications Fetch Error:", error);
          if (error.message.includes('relation "public.notifications" does not exist')) {
            toast.error("⚠️ الخطأ: جدول الإشعارات غير موجود في قاعدة البيانات! تأكد من تشغيل كود SQL.")
          }
        }
        if (data) {
          setNotifications(data)
          setUnreadCount(data.filter((n: any) => !n.is_read).length)
        }
      })

      // Subscribe to new notifications
      const channel = supabase
        .channel('realtime_notifications')
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'notifications',
            filter: `user_id=eq.${user.id}`,
          },
          (payload) => {
            const newNotif = payload.new
            setNotifications((prev) => [newNotif, ...prev])
            setUnreadCount((prev) => prev + 1)
            toast.info(newNotif.title, {
              description: newNotif.message,
              icon: <Bell className="w-4 h-4" />
            })
          }
        )
        .subscribe()

      return () => {
        supabase.removeChannel(channel)
      }
    }
  }, [isAdmin, user, navigate])
  
  const handleMarkAsRead = async (id: string) => {
    await notificationsService.markAsRead(id)
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n))
    setUnreadCount(prev => Math.max(0, prev - 1))
  }

  const handleMarkAllAsRead = async () => {
    if (!user) return
    await notificationsService.markAllAsRead(user.id)
    setNotifications(prev => prev.map(n => ({ ...n, is_read: true })))
    setUnreadCount(0)
  }
  
  // Define menu items based on role
  const adminItems = [
    { title: t("sidebar.admin.overview") || "Overview", url: "/admin", icon: LayoutDashboard },
    { title: t("sidebar.admin.clients") || "Clients", url: "/admin/clients", icon: Users },
    { title: t("sidebar.admin.programs") || "Programs", url: "/admin/programs", icon: Dumbbell },
    { title: t("sidebar.admin.diet") || "Diet Builder", url: "/admin/diet-builder", icon: Flame },
    { title: t("sidebar.admin.exercises") || "Exercises", url: "/admin/exercises", icon: Check },
    { title: t("sidebar.admin.foods") || "Food Library", url: "/admin/foods", icon: Apple },
    ...(isSuperAdmin ? [{ title: t("sidebar.admin.settings") || "Settings", url: "/admin/settings", icon: Settings }] : []),
  ]
  
  const clientItems = [
    { title: t("sidebar.client.overview") || "Overview", url: "/dashboard", icon: LayoutDashboard },
    { title: t("sidebar.client.workout") || "Workout", url: "/dashboard/workout", icon: Dumbbell },
    { title: t("sidebar.client.diet") || "Diet Plan", url: "/dashboard/diet", icon: Flame },
    { title: t("sidebar.client.checkin"), url: "/dashboard/check-in", icon: Camera },
    { title: t("sidebar.client.analytics"), url: "/dashboard/progress", icon: LineChart },
    { title: t("sidebar.client.settings"), url: "/dashboard/settings", icon: Settings },
  ]
  
  const menuItems = isAdmin ? adminItems : clientItems

  if (checkingOnboard && !isAdmin) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[#d4a853]/10 rounded-full blur-[100px] pointer-events-none" />
        <Loader2 className="w-10 h-10 text-[#d4a853] animate-spin relative z-10" />
      </div>
    )
  }

  return (
    <SidebarProvider>
      <div className="min-h-screen bg-[#0a0a0a] text-white flex w-full" dir={dir}>
        
        {/* SIDEBAR */}
        <Sidebar side={dir === "rtl" ? "right" : "left"} className="border-gray-800 bg-[#141414]" dir={dir}>
          <SidebarHeader className="p-6">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-[#d4a853] to-orange-500 rounded-lg flex items-center justify-center font-bold text-black">
                CA
              </div>
              <span className="font-bold text-xl tracking-tight">Coach Amr</span>
            </Link>
          </SidebarHeader>

          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel className="px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                {isAdmin ? (t("sidebar.admin_menu") || "Admin Menu") : (t("sidebar.client_menu") || "Client Menu")}
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu className="px-3 space-y-1">
                  {menuItems.map((item) => {
                    const isActive = location.pathname === item.url || 
                                     (location.pathname.startsWith(item.url) && item.url !== '/admin' && item.url !== '/dashboard');
                    return (
                      <SidebarMenuItem key={item.url}>
                        <SidebarMenuButton
                          asChild
                          isActive={isActive}
                          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 ${
                            isActive 
                              ? "bg-gradient-to-r from-[#d4a853]/20 to-transparent text-[#d4a853] font-medium" 
                              : "text-gray-400 hover:text-white hover:bg-white/5"
                          }`}
                        >
                          <Link to={item.url}>
                            <item.icon className={`w-5 h-5 ${isActive ? "text-[#d4a853]" : ""}`} />
                            <span>{item.title}</span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    )
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>

          <SidebarFooter className="p-4 border-t border-gray-800">
            <div className="flex items-center justify-between mb-4 px-2">
              <LanguageSwitcher />
            </div>
            
            <div className="flex items-center gap-3 px-2 mb-4">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#d4a853] to-orange-600 p-0.5">
                <div className="w-full h-full bg-[#141414] rounded-full flex items-center justify-center font-bold text-[#d4a853]">
                  {profile?.full_name?.charAt(0) || user?.email?.charAt(0) || 'U'}
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">{profile?.full_name || 'User'}</p>
                <p className="text-xs text-gray-500 truncate">{isAdmin ? 'Administrator' : 'Client'}</p>
              </div>
            </div>
            <Button 
              variant="ghost" 
              className="w-full justify-start text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors rounded-lg"
              onClick={() => signOut()}
            >
              <LogOut className="w-5 h-5 me-3" />
              {t("sidebar.logout") || "Log Out"}
            </Button>
          </SidebarFooter>
        </Sidebar>

        {/* MAIN CONTENT AREA */}
        <SidebarInset className="flex-1 bg-transparent flex flex-col min-h-screen">
          <header className="sticky top-0 z-40 bg-[#0a0a0a]/80 backdrop-blur-md border-b border-gray-800 flex items-center justify-between px-4 sm:px-6 h-16">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="md:hidden">
                <Menu className="w-6 h-6 text-gray-400" />
              </SidebarTrigger>
              <h1 className="text-lg font-semibold capitalize hidden sm:block text-white">
                {location.pathname.split('/').pop()?.replace('-', ' ') || 'Overview'}
              </h1>
            </div>
            
            <div className="flex items-center gap-4">
              {/* Notifications Dropdown */}
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="ghost" size="icon" className="relative text-gray-400 hover:text-white rounded-full">
                    <Bell className="w-5 h-5" />
                    {unreadCount > 0 && (
                      <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-[#0a0a0a]" />
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent align="end" className="w-80 bg-[#141414] border-gray-800 p-0 rounded-xl overflow-hidden shadow-2xl">
                  <div className="p-4 border-b border-gray-800 flex items-center justify-between bg-gradient-to-r from-white/5 to-transparent">
                    <h3 className="font-semibold text-white">Notifications</h3>
                    {unreadCount > 0 && (
                      <Button variant="ghost" size="sm" onClick={handleMarkAllAsRead} className="text-xs text-[#d4a853] hover:text-[#e8c87a] h-auto py-1 px-2">
                        Mark all as read
                      </Button>
                    )}
                  </div>
                  <div className="max-h-[300px] overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-gray-500">
                        <Bell className="w-8 h-8 mx-auto mb-2 opacity-20" />
                        <p className="text-sm">No notifications yet</p>
                      </div>
                    ) : (
                      notifications.map((notif) => (
                        <div 
                          key={notif.id} 
                          className={`p-4 border-b border-gray-800/50 hover:bg-white/5 transition-colors ${!notif.is_read ? 'bg-[#d4a853]/5' : ''}`}
                          onClick={() => !notif.is_read && handleMarkAsRead(notif.id)}
                        >
                          <div className="flex gap-3">
                            <div className={`w-2 h-2 mt-1.5 rounded-full shrink-0 ${!notif.is_read ? 'bg-[#d4a853]' : 'bg-transparent'}`} />
                            <div>
                              <h4 className={`text-sm font-medium ${!notif.is_read ? 'text-white' : 'text-gray-300'}`}>{notif.title}</h4>
                              <p className="text-xs text-gray-500 mt-1">{notif.message}</p>
                              {notif.link && (
                                <Link 
                                  to={notif.link} 
                                  className="text-xs text-[#d4a853] hover:underline mt-2 inline-block font-medium"
                                  onClick={() => handleMarkAsRead(notif.id)}
                                >
                                  View details →
                                </Link>
                              )}
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          </header>

          <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-x-hidden">
            <div className="max-w-7xl mx-auto w-full">
              <Outlet />
            </div>
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  )
}
