import { useParams, Link, useNavigate } from "react-router-dom"
import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, Edit, Target, Flame, Calendar, Activity, Dumbbell, Phone, Loader2, Weight, Ruler, Trash2, Save, X, User, FileText } from "lucide-react"
import { toast } from "sonner"

import ProgressCharts from "@/components/shared/ProgressCharts"
import { useLanguage } from "@/contexts/LanguageContext"
import { clientsService } from "@/services/clients.service"
import { checkinsService } from "@/services/checkins.service"
import { workoutsService } from "@/services/workouts.service"

type ClientDetail = {
  id: string
  full_name: string | null
  phone: string | null
  avatar_url: string | null
  created_at: string
  clients_data: {
    status: string
    plan_type: string | null
    join_date: string | null
    age: number | null
    height: number | null
    start_weight: number | null
    current_weight: number | null
    experience_level: string | null
    fitness_goal: string | null
    streak: number
    notes: string | null
    is_free_trial?: boolean
    trial_end_date?: string | null
    subscription_end_date?: string | null
  } | null
}

type CheckIn = {
  id: string
  weight: number
  front_photo_url: string | null
  side_photo_url: string | null
  back_photo_url: string | null
  inbody_photo_url: string | null
  notes: string | null
  created_at: string
}

export default function AdminClientProfile() {
  const { clientId } = useParams()
  const navigate = useNavigate()
  const { t } = useLanguage()
  const [client, setClient] = useState<ClientDetail | null>(null)
  const [checkins, setCheckins] = useState<CheckIn[]>([])
  const [workoutLogs, setWorkoutLogs] = useState<any[]>([])
  const [workoutPlan, setWorkoutPlan] = useState<Record<string, any[]> | null>(null)
  const [loading, setLoading] = useState(true)
  
  // Edit modal state
  const [editOpen, setEditOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [editForm, setEditForm] = useState({
    full_name: "",
    phone: "",
    age: "",
    height: "",
    current_weight: "",
    experience_level: "",
    fitness_goal: "",
    status: "",
    notes: "",
    subscription_end_date: ""
  })

  // Delete confirmation
  const [deleteConfirm, setDeleteConfirm] = useState(false)
  const [deleting, setDeleting] = useState(false)

  // Renew Dialog
  const [renewOpen, setRenewOpen] = useState(false)
  const [renewPlan, setRenewPlan] = useState<'Silver' | 'Gold' | 'Premium'>('Gold')
  const [renewMonths, setRenewMonths] = useState(2)
  const [renewing, setRenewing] = useState(false)

  useEffect(() => {
    const fetchClientData = async () => {
      if (!clientId) return
      setLoading(true)
      
      const [profileRes, checkinsRes, workoutRes, logsRes] = await Promise.all([
        clientsService.getClient(clientId),
        checkinsService.getClientCheckins(clientId),
        workoutsService.getClientActiveWorkout(clientId),
        workoutsService.getClientAllLogs(clientId)
      ])

      if (profileRes.data) {
        setClient(profileRes.data as unknown as ClientDetail)
      }
      if (checkinsRes.data) {
        setCheckins(checkinsRes.data as unknown as CheckIn[])
      }
      if (workoutRes.data) {
        setWorkoutPlan(workoutRes.data.plan)
      }
      if (logsRes.data) {
        setWorkoutLogs(logsRes.data)
      }
      
      setLoading(false)
    }
    fetchClientData()
  }, [clientId])

  const openEditModal = () => {
    if (!client) return
    setEditForm({
      full_name: client.full_name || "",
      phone: client.phone || "",
      age: client.clients_data?.age?.toString() || "",
      height: client.clients_data?.height?.toString() || "",
      current_weight: client.clients_data?.current_weight?.toString() || "",
      experience_level: client.clients_data?.experience_level || "Beginner",
      fitness_goal: client.clients_data?.fitness_goal || "General Fitness",
      status: client.clients_data?.status || "Active",
      notes: client.clients_data?.notes || "",
      subscription_end_date: client.clients_data?.subscription_end_date ? new Date(client.clients_data.subscription_end_date).toISOString().split('T')[0] : ""
    })
    setEditOpen(true)
  }

  const handleSaveEdit = async () => {
    if (!clientId) return
    setSaving(true)

    const { profileError, dataError } = await clientsService.adminUpdateClient(
      clientId,
      { full_name: editForm.full_name, phone: editForm.phone },
      {
        age: parseInt(editForm.age) || null,
        height: parseFloat(editForm.height) || null,
        current_weight: parseFloat(editForm.current_weight) || null,
        experience_level: editForm.experience_level,
        fitness_goal: editForm.fitness_goal,
        status: editForm.status,
        notes: editForm.notes,
        ...(editForm.subscription_end_date ? { subscription_end_date: new Date(editForm.subscription_end_date).toISOString() } : {})
      }
    )

    if (profileError || dataError) {
      toast.error("Error saving: " + (profileError?.message || dataError?.message))
    } else {
      toast.success("Profile updated successfully")
      // Refresh data
      const { data } = await clientsService.getClient(clientId)
      if (data) setClient(data as unknown as ClientDetail)
      setEditOpen(false)
    }
    setSaving(false)
  }

  const handleDeleteClient = async () => {
    if (!clientId) return
    setDeleting(true)
    const { error } = await clientsService.deleteClient(clientId)
    if (error) {
      toast.error("Error deleting client: " + error.message)
      setDeleting(false)
    } else {
      toast.success("Client deleted successfully")
      navigate("/admin/clients")
    }
  }

  const handleDeactivate = async () => {
    if (!clientId) return
    const { error } = await clientsService.deactivateClient(clientId)
    if (!error && client) {
      toast.success("Account deactivated")
      setClient({ ...client, clients_data: { ...client.clients_data!, status: 'Inactive' } })
    }
  }

  const handleReactivate = async () => {
    if (!clientId) return
    const { error } = await clientsService.reactivateClient(clientId)
    if (!error && client) {
      toast.success("Account reactivated")
      setClient({ ...client, clients_data: { ...client.clients_data!, status: 'Active' } })
    }
  }

  const handleRenew = async () => {
    if (!clientId) return
    setRenewing(true)
    const { error } = await clientsService.renewSubscription(clientId, renewPlan, renewMonths)
    if (error) {
      toast.error("Failed to renew subscription")
    } else {
      toast.success("Subscription renewed successfully")
      const { data } = await clientsService.getClient(clientId)
      if (data) setClient(data as unknown as ClientDetail)
      setRenewOpen(false)
    }
    setRenewing(false)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 text-[#d4a853] animate-spin" />
      </div>
    )
  }

  if (!client) {
    return (
      <div className="text-center py-20 text-gray-500">
        Client not found.
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Edit Modal Overlay */}
      {editOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-[#141414] border border-white/10 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between p-6 border-b border-white/5">
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <Edit className="w-5 h-5 text-[#d4a853]" /> Edit Client Profile
              </h2>
              <Button variant="ghost" size="icon" onClick={() => setEditOpen(false)} className="text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </Button>
            </div>
            <div className="p-6 space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-gray-300">Full Name</Label>
                  <Input value={editForm.full_name} onChange={(e) => setEditForm({...editForm, full_name: e.target.value})} className="bg-white/5 border-white/10 text-white focus-visible:ring-[#d4a853]" />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-300">Phone</Label>
                  <Input value={editForm.phone} onChange={(e) => setEditForm({...editForm, phone: e.target.value})} className="bg-white/5 border-white/10 text-white focus-visible:ring-[#d4a853]" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label className="text-gray-300">Age</Label>
                  <Input type="number" value={editForm.age} onChange={(e) => setEditForm({...editForm, age: e.target.value})} className="bg-white/5 border-white/10 text-white focus-visible:ring-[#d4a853]" />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-300">Height (cm)</Label>
                  <Input type="number" value={editForm.height} onChange={(e) => setEditForm({...editForm, height: e.target.value})} className="bg-white/5 border-white/10 text-white focus-visible:ring-[#d4a853]" />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-300">Current Weight (kg)</Label>
                  <Input type="number" value={editForm.current_weight} onChange={(e) => setEditForm({...editForm, current_weight: e.target.value})} className="bg-white/5 border-white/10 text-white focus-visible:ring-[#d4a853]" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label className="text-gray-300">Experience</Label>
                  <Select value={editForm.experience_level} onValueChange={(val) => setEditForm({...editForm, experience_level: val})}>
                    <SelectTrigger className="bg-white/5 border-white/10 text-white focus-visible:ring-[#d4a853]"><SelectValue /></SelectTrigger>
                    <SelectContent className="bg-[#1c1c1c] border-white/10 text-white">
                      <SelectItem value="Beginner">Beginner</SelectItem>
                      <SelectItem value="Intermediate">Intermediate</SelectItem>
                      <SelectItem value="Advanced">Advanced</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-300">Goal</Label>
                  <Select value={editForm.fitness_goal} onValueChange={(val) => setEditForm({...editForm, fitness_goal: val})}>
                    <SelectTrigger className="bg-white/5 border-white/10 text-white focus-visible:ring-[#d4a853]"><SelectValue /></SelectTrigger>
                    <SelectContent className="bg-[#1c1c1c] border-white/10 text-white">
                      <SelectItem value="Lose Weight">Lose Weight</SelectItem>
                      <SelectItem value="Build Muscle">Build Muscle</SelectItem>
                      <SelectItem value="Recomposition">Recomposition</SelectItem>
                      <SelectItem value="General Fitness">General Fitness</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-300">Status</Label>
                  <Select value={editForm.status} onValueChange={(val) => setEditForm({...editForm, status: val})}>
                    <SelectTrigger className="bg-white/5 border-white/10 text-white focus-visible:ring-[#d4a853]"><SelectValue /></SelectTrigger>
                    <SelectContent className="bg-[#1c1c1c] border-white/10 text-white">
                      <SelectItem value="Active">Active</SelectItem>
                      <SelectItem value="Pending">Pending</SelectItem>
                      <SelectItem value="Expired">Expired</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-300">Sub End Date</Label>
                  <Input type="date" value={editForm.subscription_end_date} onChange={(e) => setEditForm({...editForm, subscription_end_date: e.target.value})} className="bg-white/5 border-white/10 text-white focus-visible:ring-[#d4a853] [color-scheme:dark]" />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-gray-300">Notes</Label>
                <Textarea value={editForm.notes} onChange={(e) => setEditForm({...editForm, notes: e.target.value})} className="bg-white/5 border-white/10 text-white min-h-[100px] focus-visible:ring-[#d4a853] resize-none" />
              </div>
            </div>
            <div className="flex items-center justify-between p-6 border-t border-white/5">
              <Button variant="ghost" onClick={() => setEditOpen(false)} className="text-gray-400 hover:text-white">Cancel</Button>
              <Button onClick={handleSaveEdit} disabled={saving} className="bg-gradient-to-r from-[#d4a853] to-yellow-600 text-black hover:from-[#e8c87a] hover:to-[#d4a853] font-bold px-6 shadow-[0_0_15px_rgba(212,168,83,0.3)]">
                {saving ? <Loader2 className="w-4 h-4 me- animate-spin" /> : <Save className="w-4 h-4 me-" />}
                Save Changes
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-[#141414] border border-red-500/20 rounded-2xl w-full max-w-md shadow-2xl p-8 text-center space-y-6">
            <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mx-auto border border-red-500/20">
              <Trash2 className="w-8 h-8 text-red-400" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">Delete {client.full_name}?</h3>
              <p className="text-gray-400 mt-2 text-sm">This will permanently remove this client's profile and all their data. This action cannot be undone.</p>
            </div>
            <div className="flex gap-3 justify-center">
              <Button variant="ghost" onClick={() => setDeleteConfirm(false)} className="text-gray-400 hover:text-white px-6">Cancel</Button>
              <Button onClick={handleDeleteClient} disabled={deleting} className="bg-red-600 hover:bg-red-500 text-white font-bold px-6">
                {deleting ? <Loader2 className="w-4 h-4 me- animate-spin" /> : <Trash2 className="w-4 h-4 me-" />}
                Delete Client
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Renew Subscription Modal */}
      {renewOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-[#141414] border border-white/10 rounded-2xl w-full max-w-md shadow-2xl p-6 space-y-6">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#d4a853]" /> Renew Subscription
            </h3>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-gray-300">Select Plan</Label>
                <Select value={renewPlan} onValueChange={(v: any) => setRenewPlan(v)}>
                  <SelectTrigger className="bg-[#0a0a0a] border-gray-800 text-white h-12">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#1c1c1c] border-gray-800 text-white">
                    <SelectItem value="Silver">Silver</SelectItem>
                    <SelectItem value="Gold">Gold</SelectItem>
                    <SelectItem value="Premium">Premium</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-gray-300">Duration (Months)</Label>
                <Input 
                  type="number" 
                  value={renewMonths} 
                  onChange={(e) => setRenewMonths(parseInt(e.target.value) || 1)}
                  className="bg-[#0a0a0a] border-gray-800 text-white h-12" 
                />
              </div>
            </div>

            <div className="flex gap-3 justify-end pt-4 border-t border-white/5">
              <Button variant="ghost" onClick={() => setRenewOpen(false)} className="text-gray-400 hover:text-white">Cancel</Button>
              <Button onClick={handleRenew} disabled={renewing} className="bg-[#d4a853] hover:bg-[#e8c87a] text-black font-bold">
                {renewing ? <Loader2 className="w-4 h-4 me- animate-spin" /> : <Save className="w-4 h-4 me-" />}
                Confirm Renewal
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Header & Navigation */}
      <div className="flex items-center gap-4">
        <Link to="/admin/clients" className="flex items-center gap-2 text-gray-400 hover:text-[#d4a853] transition-colors mb-6 w-fit">
          <ArrowLeft className="w-5 h-5 rtl:rotate-180" /> {t("admin.profile.back") || "Back to Clients"}
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight text-white">{client.full_name || "No Name"}</h1>
            <Badge className={`px-3 py-1 ${
              client.clients_data?.status === 'Active' ? 'bg-green-950 text-green-400 hover:bg-green-950' : 
              client.clients_data?.status === 'Pending' ? 'bg-yellow-950 text-yellow-400 hover:bg-yellow-950' : 
              'bg-red-950 text-red-400 hover:bg-red-950'
            }`}>
              {client.clients_data?.status || "Pending"}
            </Badge>
            {client.clients_data?.is_free_trial && (
              <Badge className="bg-purple-950 text-purple-400 hover:bg-purple-950 px-3 py-1">
                🎁 Free Trial
              </Badge>
            )}
          </div>
          <p className="text-gray-400 text-sm mt-1">Client ID: #{client.id.slice(0, 8)} • Joined {client.clients_data?.join_date ? new Date(client.clients_data.join_date).toLocaleDateString() : "N/A"}</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {client.clients_data?.status === 'Active' ? (
            <Button onClick={handleDeactivate} className="bg-red-950 text-red-400 hover:bg-red-900 border border-red-900">
              <X className="w-4 h-4 mr-2" /> Deactivate
            </Button>
          ) : (
            <Button onClick={handleReactivate} className="bg-green-950 text-green-400 hover:bg-green-900 border border-green-900">
              <Activity className="w-4 h-4 mr-2" /> Reactivate
            </Button>
          )}
          <Button onClick={() => setRenewOpen(true)} className="bg-blue-950 text-blue-400 hover:bg-blue-900 border border-blue-900">
            <Calendar className="w-4 h-4 mr-2" /> Renew
          </Button>
          <Button onClick={openEditModal} className="bg-[#1c1c1c] text-white border border-gray-700 hover:bg-gray-800">
            <Edit className="w-4 h-4 mr-2" /> {t("btn.edit") || "Edit Profile"}
          </Button>
          <Button onClick={() => setDeleteConfirm(true)} variant="ghost" className="text-red-400 hover:text-red-300 hover:bg-red-500/10">
            <Trash2 className="w-4 h-4 mr-2" /> Delete
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Left Column: Basic Info */}
        <Card className="md:col-span-1 bg-[#141414] border-gray-800 text-white flex flex-col">
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2"><User className="w-5 h-5 text-[#d4a853]"/> {t("admin.profile.personal_info") || "Personal Information"}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 flex-1">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-[#d4a853] to-yellow-700 flex items-center justify-center text-xl font-bold text-black shadow-lg">
                {(client.full_name || "U").slice(0, 2).toUpperCase()}
              </div>
              <div>
                <p className="font-medium text-lg">{client.full_name || "No Name"}</p>
                <p className="text-sm text-[#d4a853]">{client.clients_data?.plan_type || "No active plan"}</p>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-gray-800 text-sm">
              <div className="flex items-center gap-3 text-gray-300">
                <Phone className="w-4 h-4 text-gray-500" />
                {client.phone || "No phone number added"}
              </div>
              <div className="flex items-center justify-between text-gray-300">
                <div className="flex items-center gap-3">
                  <Calendar className="w-4 h-4 text-gray-500" />
                  Age
                </div>
                <span className="font-semibold text-white">{client.clients_data?.age ? `${client.clients_data.age} yrs` : "N/A"}</span>
              </div>
              <div className="flex items-center justify-between text-gray-300">
                <div className="flex items-center gap-3">
                  <Ruler className="w-4 h-4 text-gray-500" />
                  Height
                </div>
                <span className="font-semibold text-white">{client.clients_data?.height ? `${client.clients_data.height} cm` : "N/A"}</span>
              </div>
              <div className="flex items-center justify-between text-gray-300">
                <div className="flex items-center gap-3">
                  <Weight className="w-4 h-4 text-gray-500" />
                  Weight
                </div>
                <span className="font-semibold text-white">{client.clients_data?.current_weight ? `${client.clients_data.current_weight} kg` : "N/A"}</span>
              </div>
              <div className="flex items-center justify-between text-gray-300">
                <div className="flex items-center gap-3">
                  <Calendar className="w-4 h-4 text-gray-500" />
                  Subscription Ends
                </div>
                <span className="font-semibold text-orange-400">
                  {client.clients_data?.subscription_end_date ? new Date(client.clients_data.subscription_end_date).toLocaleDateString() : "N/A"}
                </span>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-800">
              <p className="text-sm font-medium text-gray-400 mb-2">Medical & Injuries Notes</p>
              <p className="text-sm bg-[#1c1c1c] p-3 rounded-md border border-gray-800 text-gray-300 whitespace-pre-wrap">
                {client.clients_data?.notes || "No notes provided."}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Right Column: Progress & Details */}
        <div className="md:col-span-2 space-y-6">
          {/* Quick Stats Grid */}
          <div className="grid grid-cols-3 gap-4">
            <Card className="bg-[#141414] border-gray-800 text-white">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="p-3 bg-gray-900 rounded-lg">
                  <Dumbbell className="w-6 h-6 text-blue-400" />
                </div>
                <div>
                  <p className="text-sm text-gray-400">Experience</p>
                  <p className="text-xl font-bold truncate">{client.clients_data?.experience_level || "N/A"}</p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-[#141414] border-gray-800 text-white">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="p-3 bg-gray-900 rounded-lg">
                  <Target className="w-6 h-6 text-green-400" />
                </div>
                <div>
                  <p className="text-sm text-gray-400">Primary Goal</p>
                  <p className="text-lg font-bold truncate">{client.clients_data?.fitness_goal || "N/A"}</p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-[#141414] border-gray-800 text-white">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="p-3 bg-gray-900 rounded-lg">
                  <Flame className="w-6 h-6 text-orange-500" />
                </div>
                <div>
                  <p className="text-sm text-gray-400">Diet Streak</p>
                  <p className="text-xl font-bold">{client.clients_data?.streak || 0} Days</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Detailed Tabs */}
          <Tabs defaultValue="stats" className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-[#111] p-1 border border-white/5 rounded-xl h-12">
            <TabsTrigger value="stats" className="rounded-lg data-[state=active]:bg-[#d4a853] data-[state=active]:text-black">{t("admin.profile.stats") || "Stats & Progress"}</TabsTrigger>
            <TabsTrigger value="program" className="rounded-lg data-[state=active]:bg-[#d4a853] data-[state=active]:text-black">{t("admin.profile.program") || "Assigned Program"}</TabsTrigger>
            <TabsTrigger value="checkins" className="rounded-lg data-[state=active]:bg-[#d4a853] data-[state=active]:text-black">{t("client.checkin.title") || "Check-ins"}</TabsTrigger>
          </TabsList>
            
            <TabsContent value="checkins" className="mt-0">
              {checkins.length === 0 ? (
                <Card className="bg-[#141414] border-gray-800 text-white min-h-[300px]">
                  <CardContent className="p-6 flex flex-col items-center justify-center h-full text-center space-y-4">
                    <div className="w-16 h-16 rounded-full bg-gray-900 flex items-center justify-center">
                      <Calendar className="w-8 h-8 text-gray-500" />
                    </div>
                    <div>
                      <h3 className="font-medium text-lg">No recent check-ins</h3>
                      <p className="text-sm text-gray-400 mt-1">Client hasn't submitted their weekly update yet.</p>
                    </div>
                    <Button variant="outline" className="border-[#d4a853] text-[#d4a853] hover:bg-[#d4a853]/10">
                      Send Reminder
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-6">
                  {checkins.map((checkin) => (
                    <Card key={checkin.id} className="bg-[#141414] border-gray-800 text-white overflow-hidden">
                      <CardHeader className="border-b border-gray-800/50 bg-[#1c1c1c]/40 flex flex-row items-center justify-between py-4">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-[#d4a853]" />
                          <span className="font-bold text-sm">
                            {new Date(checkin.created_at).toLocaleDateString('en-US', {
                              weekday: 'long',
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric'
                            })}
                          </span>
                        </div>
                        <Badge className="bg-orange-950 text-orange-400 font-mono hover:bg-orange-950 flex items-center gap-1.5 px-3 py-1">
                          <Weight className="w-3.5 h-3.5" />
                          {checkin.weight} kg
                        </Badge>
                      </CardHeader>
                      <CardContent className="p-6 space-y-6">
                        {/* Progress Photos Grid */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          {/* Front */}
                          <div className="space-y-1.5">
                            <span className="text-[10px] text-gray-500 uppercase font-semibold">Front View</span>
                            <div className="border border-gray-800 bg-[#0a0a0a] rounded-lg overflow-hidden h-40 md:h-56 relative flex items-center justify-center">
                              {checkin.front_photo_url ? (
                                <img src={checkin.front_photo_url} alt="Front View" className="w-full h-full object-cover" />
                              ) : (
                                <span className="text-xs text-gray-600">No photo</span>
                              )}
                            </div>
                          </div>
                          
                          {/* Side */}
                          <div className="space-y-1.5">
                            <span className="text-[10px] text-gray-500 uppercase font-semibold">Side View</span>
                            <div className="border border-gray-800 bg-[#0a0a0a] rounded-lg overflow-hidden h-40 md:h-56 relative flex items-center justify-center">
                              {checkin.side_photo_url ? (
                                <img src={checkin.side_photo_url} alt="Side View" className="w-full h-full object-cover" />
                              ) : (
                                <span className="text-xs text-gray-600">No photo</span>
                              )}
                            </div>
                          </div>
                          
                          {/* Back */}
                          <div className="space-y-1.5">
                            <span className="text-[10px] text-gray-500 uppercase font-semibold">Back View</span>
                            <div className="border border-gray-800 bg-[#0a0a0a] rounded-lg overflow-hidden h-40 md:h-56 relative flex items-center justify-center">
                              {checkin.back_photo_url ? (
                                <img src={checkin.back_photo_url} alt="Back View" className="w-full h-full object-cover" />
                              ) : (
                                <span className="text-xs text-gray-600">No photo</span>
                              )}
                            </div>
                          </div>

                          {/* InBody */}
                          <div className="space-y-1.5">
                            <span className="text-[10px] text-gray-500 uppercase font-semibold">InBody</span>
                            <div className="border border-gray-800 bg-[#0a0a0a] rounded-lg overflow-hidden h-40 md:h-56 relative flex items-center justify-center group">
                              {checkin.inbody_photo_url ? (
                                checkin.inbody_photo_url.toLowerCase().endsWith('.pdf') ? (
                                  <a href={checkin.inbody_photo_url} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center justify-center w-full h-full hover:bg-white/5 transition-colors">
                                    <FileText className="w-10 h-10 text-[#d4a853] mb-2" />
                                    <span className="text-xs font-bold text-[#d4a853]">View PDF</span>
                                  </a>
                                ) : (
                                  <>
                                    <img src={checkin.inbody_photo_url} alt="InBody View" className="w-full h-full object-cover" />
                                    <a href={checkin.inbody_photo_url} target="_blank" rel="noopener noreferrer" className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center transition-opacity text-white">
                                      <FileText className="w-8 h-8 mb-1" />
                                      <span className="text-xs font-bold">Open</span>
                                    </a>
                                  </>
                                )
                              ) : (
                                <span className="text-xs text-gray-600">No InBody</span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Feedback notes */}
                        {checkin.notes && (
                          <div className="bg-[#0a0a0a] p-4 rounded-xl border border-gray-800 space-y-1">
                            <h4 className="text-xs text-gray-500 font-bold uppercase tracking-wider">Client Notes:</h4>
                            <p className="text-sm text-gray-300 leading-relaxed">{checkin.notes}</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="analytics" className="mt-0">
              {clientId && <ProgressCharts clientId={clientId} />}
            </TabsContent>

            <TabsContent value="logs" className="mt-0">
              {workoutLogs.length === 0 ? (
                <Card className="bg-[#141414] border-gray-800 text-white min-h-[300px]">
                  <CardContent className="p-6 flex flex-col items-center justify-center h-full text-center space-y-4">
                    <div className="w-16 h-16 rounded-full bg-gray-900 flex items-center justify-center">
                      <Activity className="w-8 h-8 text-gray-500" />
                    </div>
                    <div>
                      <h3 className="font-medium text-lg">No workout logs yet</h3>
                      <p className="text-sm text-gray-400 mt-1">The client hasn't logged any live workout sessions.</p>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-6">
                  {/* Group logs by date */}
                  {Object.entries(
                    workoutLogs.reduce((acc, log) => {
                      if (!acc[log.date]) acc[log.date] = {};
                      const exName = log.workout_exercises?.exercises?.name || 'Unknown Exercise';
                      if (!acc[log.date][exName]) acc[log.date][exName] = [];
                      acc[log.date][exName].push(log);
                      return acc;
                    }, {} as Record<string, Record<string, any[]>>)
                  ).map(([date, exercises]: [string, any]) => (
                    <Card key={date} className="bg-[#141414] border-gray-800 text-white overflow-hidden">
                      <CardHeader className="border-b border-gray-800/50 bg-[#1c1c1c]/40 py-3">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-[#d4a853]" />
                          <span className="font-bold text-sm">
                            {new Date(date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                          </span>
                        </div>
                      </CardHeader>
                      <CardContent className="p-4 space-y-4">
                        {Object.entries(exercises).map(([exName, logs]: [string, any]) => (
                          <div key={exName} className="bg-[#0a0a0a] rounded-lg border border-gray-800 p-4">
                            <h4 className="font-bold text-[#d4a853] mb-3">{exName}</h4>
                            <div className="grid grid-cols-3 gap-2 text-xs font-bold uppercase tracking-wider text-gray-500 mb-2 px-2">
                              <div>Set</div>
                              <div>Reps</div>
                              <div>Weight</div>
                            </div>
                            <div className="space-y-2">
                              {logs.sort((a: any, b: any) => a.set_number - b.set_number).map((log: any) => (
                                <div key={log.id} className="grid grid-cols-3 gap-2 text-sm bg-[#1c1c1c] p-2 rounded-md items-center px-2">
                                  <div className="font-semibold text-gray-400">{log.set_number}</div>
                                  <div className="text-white">{log.reps_completed}</div>
                                  <div className="text-white">{log.weight_used || 0} kg</div>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="program" className="mt-0">
              {workoutPlan ? (
                <div className="space-y-6">
                  {Object.entries(workoutPlan).map(([day, exercises]) => (
                    exercises.length > 0 && (
                      <Card key={day} className="bg-[#141414] border-gray-800 text-white">
                        <CardHeader className="py-4 border-b border-gray-800">
                          <CardTitle className="text-lg text-[#d4a853]">{day}</CardTitle>
                        </CardHeader>
                        <CardContent className="p-4">
                          <div className="space-y-3">
                            {exercises.map((ex: any, idx: number) => (
                              <div key={ex.id} className="flex items-center justify-between bg-[#1c1c1c] p-3 rounded-lg border border-gray-800">
                                <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 rounded-full bg-gray-900 flex items-center justify-center text-gray-400 font-bold text-sm">
                                    {idx + 1}
                                  </div>
                                  <div>
                                    <p className="font-bold text-sm">{ex.name}</p>
                                    <p className="text-xs text-gray-500">{ex.muscle}</p>
                                  </div>
                                </div>
                                <div className="text-right text-sm text-gray-400">
                                  <span className="font-bold text-white">{ex.sets}</span> sets × <span className="font-bold text-white">{ex.reps}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    )
                  ))}
                  <div className="flex justify-end">
                    <Button asChild className="bg-[#1c1c1c] border border-gray-700 text-white hover:bg-gray-800">
                      <Link to={`/admin/programs/builder?client=${client.id}`}>
                        <Edit className="w-4 h-4 me-" /> Edit Program
                      </Link>
                    </Button>
                  </div>
                </div>
              ) : (
                <Card className="bg-[#141414] border-gray-800 text-white min-h-[300px]">
                  <CardContent className="p-6 flex flex-col items-center justify-center h-full text-center space-y-4">
                    <div className="w-16 h-16 rounded-full bg-gray-900 flex items-center justify-center">
                      <Target className="w-8 h-8 text-[#d4a853]" />
                    </div>
                    <div>
                      <h3 className="font-medium text-lg">No program assigned</h3>
                      <p className="text-sm text-gray-400 mt-1">This client currently doesn't have an active workout program.</p>
                    </div>
                    <div className="flex gap-4 mt-2">
                      <Button asChild className="bg-[#d4a853] text-black hover:bg-[#e8c87a] font-semibold">
                        <Link to={`/admin/programs/builder?client=${client.id}`}>
                          Create Custom Workout
                        </Link>
                      </Button>
                      <Button variant="outline" className="border-gray-700 text-gray-300 hover:bg-gray-800">
                        Assign Template
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="diet" className="mt-0">
              <Card className="bg-[#141414] border-gray-800 text-white min-h-[300px]">
                <CardContent className="p-6 flex flex-col items-center justify-center h-full text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-gray-900 flex items-center justify-center">
                    <Flame className="w-8 h-8 text-orange-500" />
                  </div>
                  <div>
                    <h3 className="font-medium text-lg">No diet plan assigned</h3>
                    <p className="text-sm text-gray-400 mt-1">This client currently doesn't have an active diet plan.</p>
                  </div>
                  <div className="flex gap-4 mt-2">
                    <Button asChild className="bg-orange-500 text-black hover:bg-orange-400 font-semibold">
                      <Link to={`/admin/diet-builder?client=${client.id}`}>
                        Create Custom Diet
                      </Link>
                    </Button>
                    <Button variant="outline" className="border-gray-700 text-gray-300 hover:bg-gray-800">
                      Assign Template
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

        </div>
      </div>
    </div>
  )
}
