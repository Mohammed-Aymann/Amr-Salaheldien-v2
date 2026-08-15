import { useState, useEffect, useRef } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { settingsService } from '@/services/settings.service'
import type { PlatformSettings } from '@/services/settings.service'
import { toast } from 'sonner'
import { Save, Upload, Loader2, Image as ImageIcon } from 'lucide-react'

export default function AdminSettings() {
  const [settings, setSettings] = useState<PlatformSettings>({
    brand_name: "",
    motto: "",
    cover_image_url: ""
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const fetchSettings = async () => {
    setLoading(true)
    const data = await settingsService.getSettings()
    setSettings(data)
    setLoading(false)
  }

  useEffect(() => {
    fetchSettings()
  }, [])

  const handleSave = async () => {
    setSaving(true)
    const { error } = await settingsService.updateSettings(settings)
    if (error) {
      toast.error('Failed to save settings')
    } else {
      toast.success('Settings saved successfully! PDFs will now use these settings.')
    }
    setSaving(false)
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5MB")
      return
    }

    setUploadingImage(true)
    const { url, error } = await settingsService.uploadCoverImage(file)
    
    if (error) {
      toast.error("Failed to upload image")
    } else if (url) {
      setSettings(prev => ({ ...prev, cover_image_url: url }))
      toast.success("Image uploaded successfully")
    }
    setUploadingImage(false)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 text-[#d4a853] animate-spin" />
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Platform Settings</h1>
        <p className="text-gray-400">Customize your brand identity for PDF exports and client views.</p>
      </div>

      <Card className="bg-[#141414] border-white/5 shadow-2xl">
        <CardHeader>
          <CardTitle className="text-xl text-white">Brand Identity (PDF Export)</CardTitle>
          <CardDescription className="text-gray-400">
            These details will be printed on all client workout programs and diets exported as PDF.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            
            <div className="space-y-2">
              <Label className="text-gray-300">Brand Name</Label>
              <Input 
                value={settings.brand_name} 
                onChange={(e) => setSettings({...settings, brand_name: e.target.value})}
                placeholder="e.g. Coach Amr Fitness"
                className="bg-[#0a0a0a] border-white/10 text-white focus-visible:ring-[#d4a853]" 
              />
              <p className="text-xs text-gray-500">This appears at the bottom of the PDF pages.</p>
            </div>

            <div className="space-y-2">
              <Label className="text-gray-300">Brand Motto / Slogan</Label>
              <Input 
                value={settings.motto} 
                onChange={(e) => setSettings({...settings, motto: e.target.value})}
                placeholder="e.g. Trust The Process"
                className="bg-[#0a0a0a] border-white/10 text-white focus-visible:ring-[#d4a853]" 
              />
              <p className="text-xs text-gray-500">This appears next to your brand name on the PDF footer.</p>
            </div>

            <div className="space-y-2 pt-4 border-t border-white/5">
              <Label className="text-gray-300">PDF Cover Image / Logo</Label>
              <p className="text-xs text-gray-500 mb-4">
                This image will be used as the background/cover for the PDF. 
                A dark image works best since the text is gold and white.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-6 items-start">
                {/* Image Preview */}
                <div className="w-full sm:w-64 aspect-[4/3] bg-[#0a0a0a] border border-white/10 rounded-xl overflow-hidden flex items-center justify-center relative group">
                  {settings.cover_image_url ? (
                    <img src={settings.cover_image_url} alt="Cover" className="w-full h-full object-cover opacity-80" />
                  ) : (
                    <ImageIcon className="w-10 h-10 text-gray-600" />
                  )}
                  
                  {/* Upload Overlay */}
                  <div 
                    className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity cursor-pointer"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="w-6 h-6 text-white" />
                  </div>
                </div>

                <div className="flex-1 space-y-4 w-full">
                  <Input 
                    type="file" 
                    accept="image/*" 
                    className="hidden" 
                    ref={fileInputRef}
                    onChange={handleImageUpload}
                  />
                  <Button 
                    variant="outline" 
                    className="w-full sm:w-auto border-white/10 text-white hover:bg-white/5"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadingImage}
                  >
                    {uploadingImage ? (
                      <><Loader2 className="w-4 h-4 me-2 animate-spin" /> Uploading...</>
                    ) : (
                      <><Upload className="w-4 h-4 me-2" /> Upload New Cover</>
                    )}
                  </Button>
                  
                  <div className="bg-[#1a1a1a] p-4 rounded-xl border border-[#d4a853]/20">
                    <h4 className="text-sm font-semibold text-[#d4a853] mb-1">Preview Info</h4>
                    <p className="text-xs text-gray-400">
                      When a client exports their workout to PDF, the cover will use this image, 
                      and the bottom of the pages will read:<br/><br/>
                      <strong className="text-white">{settings.brand_name || 'No Brand Name'}</strong> 
                      <span className="mx-2 text-[#d4a853]">•</span> 
                      <span className="text-gray-300">{settings.motto || 'No Motto'}</span>
                    </p>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button 
          onClick={handleSave} 
          disabled={saving} 
          size="lg"
          className="bg-gradient-to-r from-[#d4a853] to-yellow-600 text-black hover:from-[#e8c87a] hover:to-[#d4a853] font-bold px-8 shadow-[0_0_15px_rgba(212,168,83,0.3)]"
        >
          {saving ? <Loader2 className="w-5 h-5 me-2 animate-spin" /> : <Save className="w-5 h-5 me-2" />}
          Save Settings
        </Button>
      </div>
    </div>
  )
}
