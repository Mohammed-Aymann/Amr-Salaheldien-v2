import { toast } from "sonner";
import { useState, useRef, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Camera, Send, Loader2, Calendar, History, Plus, FileText, Image as ImageIcon } from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import { useLanguage } from "@/contexts/LanguageContext"
import { checkinsService } from "@/services/checkins.service"

export default function ClientCheckIn() {
  const { user } = useAuth()
  const { t } = useLanguage()
  
  const [activeTab, setActiveTab] = useState("new")
  
  // History state
  const [history, setHistory] = useState<any[]>([])
  const [loadingHistory, setLoadingHistory] = useState(true)

  // Form state
  const [weight, setWeight] = useState("")
  const [notes, setNotes] = useState("")
  const [submitting, setSubmitting] = useState(false)
  
  // Refs for hidden inputs
  const frontInputRef = useRef<HTMLInputElement>(null)
  const sideInputRef = useRef<HTMLInputElement>(null)
  const backInputRef = useRef<HTMLInputElement>(null)
  const inbodyInputRef = useRef<HTMLInputElement>(null)

  // Upload states
  const [uploading, setUploading] = useState({
    front: false,
    side: false,
    back: false,
    inbody: false,
  })

  // Stored URLs
  const [photos, setPhotos] = useState({
    front: null as string | null,
    side: null as string | null,
    back: null as string | null,
    inbody: null as string | null,
  })

  useEffect(() => {
    if (user && activeTab === "history") {
      fetchHistory()
    }
  }, [user, activeTab])

  const fetchHistory = async () => {
    if (!user) return
    setLoadingHistory(true)
    const { data, error } = await checkinsService.getClientCheckins(user.id)
    if (data && !error) {
      setHistory(data)
    }
    setLoadingHistory(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return

    setSubmitting(true)
    const { error } = await checkinsService.submitCheckIn(
      user.id,
      parseFloat(weight),
      photos,
      notes
    )
    setSubmitting(false)

    if (error) {
      toast.error(`Error submitting check-in: ${error.message}`)
    } else {
      toast.success("Check-in submitted successfully! Your coach will review it soon.")
      // Reset form and go to history
      setWeight("")
      setNotes("")
      setPhotos({ front: null, side: null, back: null, inbody: null })
      setActiveTab("history")
    }
  }

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>, view: 'front' | 'side' | 'back' | 'inbody') => {
    const file = e.target.files?.[0]
    if (!file || !user) return

    setUploading(prev => ({ ...prev, [view]: true }))

    const { url, error } = await checkinsService.uploadProgressPhoto(user.id, file, view)
    
    setUploading(prev => ({ ...prev, [view]: false }))

    if (error) {
      toast.error(`Upload error: ${error.message}`)
    } else if (url) {
      setPhotos(prev => ({ ...prev, [view]: url }))
    }
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Hidden inputs */}
      <input 
        type="file" 
        ref={frontInputRef} 
        onChange={(e) => handlePhotoUpload(e, 'front')} 
        accept="image/*" 
        style={{ display: 'none' }} 
      />
      <input 
        type="file" 
        ref={sideInputRef} 
        onChange={(e) => handlePhotoUpload(e, 'side')} 
        accept="image/*" 
        style={{ display: 'none' }} 
      />
      <input 
        type="file" 
        ref={backInputRef} 
        onChange={(e) => handlePhotoUpload(e, 'back')} 
        accept="image/*" 
        style={{ display: 'none' }} 
      />
      <input 
        type="file" 
        ref={inbodyInputRef} 
        onChange={(e) => handlePhotoUpload(e, 'inbody')} 
        accept="image/*,.pdf" 
        style={{ display: 'none' }} 
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">{t("client.checkin.title") || "Check-ins"}</h1>
          <p className="text-gray-400">{t("client.checkin.subtitle") || "Track your progress and update your coach."}</p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="bg-[#141414] border border-white/5 p-1 mb-8">
          <TabsTrigger value="new" className="data-[state=active]:bg-[#d4a853] data-[state=active]:text-black rounded-lg px-6">
            <Plus className="w-4 h-4 me-2" /> {t("client.checkin.new") || "New Check-in"}
          </TabsTrigger>
          <TabsTrigger value="history" className="data-[state=active]:bg-[#d4a853] data-[state=active]:text-black rounded-lg px-6">
            <History className="w-4 h-4 me-2" /> {t("client.checkin.history") || "History"}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="new" className="mt-0">
          <form onSubmit={handleSubmit} className="space-y-8">
            
            {/* Step 1: Weight */}
            <Card className="bg-[#141414] border-gray-800 text-white">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#d4a853] text-black flex items-center justify-center font-bold">1</div>
                  <CardTitle>Current Weight</CardTitle>
                </div>
                <CardDescription className="text-gray-400 ms-11">
                  Weigh yourself in the morning on an empty stomach for accuracy.
                </CardDescription>
              </CardHeader>
              <CardContent className="ms-11">
                <div className="max-w-xs relative">
                  <Input 
                    type="number"
                    step="0.1"
                    placeholder="e.g. 82.5"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    className="bg-[#0a0a0a] border-gray-800 text-white text-lg h-12 pe-12 focus-visible:ring-[#d4a853]"
                    required
                  />
                  <span className="absolute right-4 top-3 text-gray-500 font-medium">kg</span>
                </div>
              </CardContent>
            </Card>

            {/* Step 2: Progress Photos */}
            <Card className="bg-[#141414] border-gray-800 text-white">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#d4a853] text-black flex items-center justify-center font-bold">2</div>
                  <CardTitle>Progress Photos</CardTitle>
                </div>
                <CardDescription className="text-gray-400 ms-11">
                  Take photos in good lighting, wearing the same clothes as your previous check-ins.
                </CardDescription>
              </CardHeader>
              <CardContent className="ms-11">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                  
                  {/* Front Photo */}
                  <div className="space-y-3">
                    <Label className="text-gray-300 font-medium text-base">Front View</Label>
                    <div 
                      onClick={() => !uploading.front && frontInputRef.current?.click()}
                      className={`border-2 border-dashed rounded-xl h-48 flex flex-col items-center justify-center cursor-pointer transition-colors overflow-hidden relative ${
                        photos.front ? 'border-[#d4a853] bg-[#d4a853]/10' : 'border-gray-700 bg-[#0a0a0a] hover:border-gray-500 hover:bg-gray-900'
                      }`}
                    >
                      {uploading.front ? (
                        <Loader2 className="w-10 h-10 text-[#d4a853] animate-spin" />
                      ) : photos.front ? (
                        <>
                          <img src={photos.front} alt="Front View" className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-black/60 opacity-0 hover:opacity-100 flex items-center justify-center transition-opacity">
                            <Camera className="w-8 h-8 text-white" />
                          </div>
                        </>
                      ) : (
                        <>
                          <Camera className="w-10 h-10 text-gray-600 mb-2" />
                          <span className="text-gray-400 font-medium text-sm">Click to upload</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Side Photo */}
                  <div className="space-y-3">
                    <Label className="text-gray-300 font-medium text-base">Side View</Label>
                    <div 
                      onClick={() => !uploading.side && sideInputRef.current?.click()}
                      className={`border-2 border-dashed rounded-xl h-48 flex flex-col items-center justify-center cursor-pointer transition-colors overflow-hidden relative ${
                        photos.side ? 'border-[#d4a853] bg-[#d4a853]/10' : 'border-gray-700 bg-[#0a0a0a] hover:border-gray-500 hover:bg-gray-900'
                      }`}
                    >
                      {uploading.side ? (
                        <Loader2 className="w-10 h-10 text-[#d4a853] animate-spin" />
                      ) : photos.side ? (
                        <>
                          <img src={photos.side} alt="Side View" className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-black/60 opacity-0 hover:opacity-100 flex items-center justify-center transition-opacity">
                            <Camera className="w-8 h-8 text-white" />
                          </div>
                        </>
                      ) : (
                        <>
                          <Camera className="w-10 h-10 text-gray-600 mb-2" />
                          <span className="text-gray-400 font-medium text-sm">Click to upload</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Back Photo */}
                  <div className="space-y-3">
                    <Label className="text-gray-300 font-medium text-base">Back View</Label>
                    <div 
                      onClick={() => !uploading.back && backInputRef.current?.click()}
                      className={`border-2 border-dashed rounded-xl h-48 flex flex-col items-center justify-center cursor-pointer transition-colors overflow-hidden relative ${
                        photos.back ? 'border-[#d4a853] bg-[#d4a853]/10' : 'border-gray-700 bg-[#0a0a0a] hover:border-gray-500 hover:bg-gray-900'
                      }`}
                    >
                      {uploading.back ? (
                        <Loader2 className="w-10 h-10 text-[#d4a853] animate-spin" />
                      ) : photos.back ? (
                        <>
                          <img src={photos.back} alt="Back View" className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-black/60 opacity-0 hover:opacity-100 flex items-center justify-center transition-opacity">
                            <Camera className="w-8 h-8 text-white" />
                          </div>
                        </>
                      ) : (
                        <>
                          <Camera className="w-10 h-10 text-gray-600 mb-2" />
                          <span className="text-gray-400 font-medium text-sm">Click to upload</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Inbody Photo */}
                  <div className="space-y-3">
                    <Label className="text-gray-300 font-medium text-base">InBody</Label>
                    <div 
                      onClick={() => !uploading.inbody && inbodyInputRef.current?.click()}
                      className={`border-2 border-dashed rounded-xl h-48 flex flex-col items-center justify-center cursor-pointer transition-colors overflow-hidden relative ${
                        photos.inbody ? 'border-[#d4a853] bg-[#d4a853]/10' : 'border-gray-700 bg-[#0a0a0a] hover:border-gray-500 hover:bg-gray-900'
                      }`}
                    >
                      {uploading.inbody ? (
                        <Loader2 className="w-10 h-10 text-[#d4a853] animate-spin" />
                      ) : photos.inbody ? (
                        <>
                          {photos.inbody.endsWith('.pdf') ? (
                            <div className="flex flex-col items-center justify-center w-full h-full text-[#d4a853]">
                              <FileText className="w-12 h-12 mb-2" />
                              <span className="text-xs font-bold">PDF Uploaded</span>
                            </div>
                          ) : (
                            <img src={photos.inbody} alt="InBody" className="w-full h-full object-cover" />
                          )}
                          <div className="absolute inset-0 bg-black/60 opacity-0 hover:opacity-100 flex items-center justify-center transition-opacity">
                            <Camera className="w-8 h-8 text-white" />
                          </div>
                        </>
                      ) : (
                        <>
                          <FileText className="w-10 h-10 text-gray-600 mb-2" />
                          <span className="text-gray-400 font-medium text-sm text-center px-2">Click to upload InBody</span>
                        </>
                      )}
                    </div>
                  </div>

                </div>
              </CardContent>
            </Card>

            {/* Step 3: Feedback */}
            <Card className="bg-[#141414] border-gray-800 text-white">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#d4a853] text-black flex items-center justify-center font-bold">3</div>
                  <CardTitle>Feedback & Notes</CardTitle>
                </div>
                <CardDescription className="text-gray-400 ms-11">
                  How did you feel this week? Did you struggle with any exercises or meals?
                </CardDescription>
              </CardHeader>
              <CardContent className="ms-11">
                <Textarea 
                  placeholder="e.g. I felt really strong on chest day, but I was a bit hungry at night on Thursday..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="bg-[#0a0a0a] border-gray-800 text-white min-h-[120px] focus-visible:ring-[#d4a853]"
                />
              </CardContent>
            </Card>

            {/* Submit Button */}
            <div className="flex justify-end pt-4">
              <Button type="submit" disabled={submitting} size="lg" className="bg-[#d4a853] text-black hover:bg-[#e8c87a] font-bold text-base px-8 h-12">
                {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Send className="w-5 h-5 me-2" /> Submit Check-in</>}
              </Button>
            </div>

          </form>
        </TabsContent>

        <TabsContent value="history" className="mt-0">
          {loadingHistory ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 text-[#d4a853] animate-spin" />
            </div>
          ) : history.length === 0 ? (
            <div className="text-center py-20 bg-[#141414] rounded-2xl border border-gray-800">
              <History className="w-12 h-12 text-gray-700 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-white mb-2">No Check-ins Yet</h3>
              <p className="text-gray-400">Your check-in history will appear here once you submit your first check-in.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {history.map((checkin) => (
                <Card key={checkin.id} className="bg-[#141414] border-gray-800 text-white overflow-hidden">
                  <div className="bg-[#1a1a1a] p-4 border-b border-gray-800 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-[#d4a853]">
                      <Calendar className="w-5 h-5" />
                      <span className="font-semibold">{formatDate(checkin.created_at)}</span>
                    </div>
                    <div className="bg-[#0a0a0a] px-4 py-1.5 rounded-full border border-gray-800 font-bold">
                      {checkin.weight} kg
                    </div>
                  </div>
                  <CardContent className="p-6">
                    <div className="grid md:grid-cols-2 gap-8">
                      <div>
                        <h4 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                          <ImageIcon className="w-4 h-4" /> Photos
                        </h4>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                          {checkin.front_photo_url ? (
                            <img src={checkin.front_photo_url} alt="Front" className="w-full aspect-[3/4] object-cover rounded-lg border border-gray-800" />
                          ) : <div className="w-full aspect-[3/4] bg-[#0a0a0a] rounded-lg border border-gray-800 flex items-center justify-center text-xs text-gray-600">No Front</div>}
                          
                          {checkin.side_photo_url ? (
                            <img src={checkin.side_photo_url} alt="Side" className="w-full aspect-[3/4] object-cover rounded-lg border border-gray-800" />
                          ) : <div className="w-full aspect-[3/4] bg-[#0a0a0a] rounded-lg border border-gray-800 flex items-center justify-center text-xs text-gray-600">No Side</div>}
                          
                          {checkin.back_photo_url ? (
                            <img src={checkin.back_photo_url} alt="Back" className="w-full aspect-[3/4] object-cover rounded-lg border border-gray-800" />
                          ) : <div className="w-full aspect-[3/4] bg-[#0a0a0a] rounded-lg border border-gray-800 flex items-center justify-center text-xs text-gray-600">No Back</div>}
                          
                          {checkin.inbody_photo_url ? (
                            checkin.inbody_photo_url.toLowerCase().endsWith('.pdf') ? (
                              <a href={checkin.inbody_photo_url} target="_blank" rel="noopener noreferrer" className="w-full aspect-[3/4] bg-[#0a0a0a] rounded-lg border border-gray-800 flex flex-col items-center justify-center hover:bg-white/5 transition-colors">
                                <FileText className="w-8 h-8 text-[#d4a853] mb-2" />
                                <span className="text-xs font-bold text-[#d4a853]">View InBody</span>
                              </a>
                            ) : (
                              <img src={checkin.inbody_photo_url} alt="Inbody" className="w-full aspect-[3/4] object-cover rounded-lg border border-gray-800" />
                            )
                          ) : <div className="w-full aspect-[3/4] bg-[#0a0a0a] rounded-lg border border-gray-800 flex items-center justify-center text-xs text-gray-600">No Inbody</div>}
                        </div>
                      </div>
                      
                      <div>
                        <h4 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                          <FileText className="w-4 h-4" /> Notes & Feedback
                        </h4>
                        <div className="bg-[#0a0a0a] p-4 rounded-xl border border-gray-800 min-h-[120px] text-gray-300">
                          {checkin.notes ? (
                            <p className="whitespace-pre-wrap">{checkin.notes}</p>
                          ) : (
                            <p className="text-gray-600 italic">No notes provided for this check-in.</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
