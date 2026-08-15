import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { CheckCircle2, Dumbbell, Clock, Info, Flame, Loader2, ChevronDown, ChevronUp, Save, Download } from "lucide-react"
import { toast } from "sonner"
import { useAuth } from "@/contexts/AuthContext"
import { useLanguage } from "@/contexts/LanguageContext"
import { workoutsService } from "@/services/workouts.service"
import { settingsService } from "@/services/settings.service"
import { EXERCISES_DATA } from "@/data/exercises"

const daysOfWeek = ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]

interface WorkoutLog {
  workout_exercise_id: string;
  set_number: number;
  [key: string]: any;
}

interface WorkoutExercise {
  id: string;
  name: string;
  muscle?: string;
  sets: string;
  reps: string;
  video_url?: string;
  notes?: string;
  [key: string]: any;
}

export default function ClientWorkout() {
  const { user, profile } = useAuth()
  const { t } = useLanguage()
  
  // Get current day of week in Egypt time or local time to default the tab
  const todayIndex = new Date().getDay()
  const mappedIndex = todayIndex === 6 ? 0 : todayIndex + 1
  
  const [selectedDay, setSelectedDay] = useState(daysOfWeek[mappedIndex])
  const [workoutPlan, setWorkoutPlan] = useState<Record<string, WorkoutExercise[]>>({
    Saturday: [], Sunday: [], Monday: [], Tuesday: [], Wednesday: [], Thursday: [], Friday: [],
  })
  const [dailyLogs, setDailyLogs] = useState<WorkoutLog[]>([])
  const [loading, setLoading] = useState(true)
  const [expandedExercise, setExpandedExercise] = useState<string | null>(null)

  const [savingSet, setSavingSet] = useState<string | null>(null)
  const [exporting, setExporting] = useState(false)
  const [setInputs, setSetInputs] = useState<Record<string, { reps: string, weight: string }>>({})

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return
      setLoading(true)
      
      const { data: workoutData } = await workoutsService.getClientActiveWorkout(user.id)
      if (workoutData) {
        const enrichedPlan: Record<string, WorkoutExercise[]> = {}
        for (const day of Object.keys(workoutData.plan)) {
          enrichedPlan[day] = (workoutData.plan[day] || []).map((ex: WorkoutExercise) => {
            if (ex.video_url) return ex
            const match = EXERCISES_DATA.find(
              d => d.name_en.toLowerCase() === ex.name.toLowerCase()
            )
            return match?.video ? { ...ex, video_url: match.video } : ex
          })
        }
        setWorkoutPlan(enrichedPlan)
      }

      const today = new Date().toISOString().split('T')[0]
      const { data: logsData } = await workoutsService.getDailyWorkoutLogs(user.id, today)
      if (logsData) {
        setDailyLogs(logsData)
        
        const initialInputs: Record<string, { reps: string, weight: string }> = {}
        logsData.forEach(log => {
          initialInputs[`${log.workout_exercise_id}-${log.set_number}`] = {
            reps: log.reps_completed.toString(),
            weight: log.weight_used?.toString() || ""
          }
        })
        setSetInputs(initialInputs)
      }
      
      setLoading(false)
    }
    fetchData()
  }, [user])

  const currentDayExercises = workoutPlan[selectedDay] || []
  
  let fullyCompletedExercisesCount = 0
  currentDayExercises.forEach(ex => {
    const targetSets = parseInt(ex.sets) || 1
    const loggedSetsForEx = dailyLogs.filter(log => log.workout_exercise_id === ex.id)
    if (loggedSetsForEx.length >= targetSets) {
      fullyCompletedExercisesCount++
    }
  })

  const progress = currentDayExercises.length > 0 
    ? Math.round((fullyCompletedExercisesCount / currentDayExercises.length) * 100)
    : 0

  const isRestDay = currentDayExercises.length === 0

  const handleInputChange = (exerciseId: string, setNum: number, field: 'reps' | 'weight', value: string) => {
    setSetInputs(prev => ({
      ...prev,
      [`${exerciseId}-${setNum}`]: {
        ...(prev[`${exerciseId}-${setNum}`] || { reps: "", weight: "" }),
        [field]: value
      }
    }))
  }

  const handleSaveSet = async (exerciseId: string, setNum: number, targetRepsStr: string) => {
    if (!user) return
    const inputKey = `${exerciseId}-${setNum}`
    const inputs = setInputs[inputKey] || { reps: "", weight: "" }
    
    const repsToSave = parseInt(inputs.reps) || parseInt(targetRepsStr.replace(/\D/g, '')) || 0
    const weightToSave = parseFloat(inputs.weight) || 0

    setSavingSet(inputKey)

    const today = new Date().toISOString().split('T')[0]
    const { data, error } = await workoutsService.logWorkoutSet(
      user.id,
      exerciseId,
      setNum,
      repsToSave,
      weightToSave,
      today
    )

    if (data && !error) {
      setDailyLogs(prev => {
        const existingIndex = prev.findIndex(l => l.workout_exercise_id === exerciseId && l.set_number === setNum)
        if (existingIndex >= 0) {
          const newLogs = [...prev]
          newLogs[existingIndex] = data
          return newLogs
        }
        return [...prev, data]
      })
    } else {
      console.error("Error saving set", error)
    }

    setSavingSet(null)
  }

  const renderMedia = (url: string | undefined, isThumbnail: boolean = false) => {
    if (!url) return null;
    const lowerUrl = url.toLowerCase();
    
    if (isThumbnail) {
      if (lowerUrl.includes('youtube.com') || lowerUrl.includes('youtu.be') || lowerUrl.endsWith('.mp4') || lowerUrl.endsWith('.mov')) {
        return (
          <div className="w-14 h-14 md:w-20 md:h-20 rounded-xl border border-white/10 bg-black/50 flex items-center justify-center">
            <svg className="w-6 h-6 md:w-8 md:h-8 text-[#d4a853] opacity-80" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
          </div>
        );
      }
      return (
        <img 
          src={url} 
          alt="Exercise"
          className="w-14 h-14 md:w-20 md:h-20 rounded-xl border border-white/10 object-cover bg-black/50"
          loading="lazy"
        />
      );
    }

    if (lowerUrl.includes('youtube.com') || lowerUrl.includes('youtu.be')) {
      const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|shorts\/|watch\?v=|watch\?.+&v=))((\w|-){11})/);
      const videoId = match ? match[1] : null;
      if (videoId) {
        return (
          <div className="w-full max-w-[500px] mx-auto aspect-video rounded-xl overflow-hidden border border-white/10 shadow-[0_0_15px_rgba(212,168,83,0.15)] bg-black">
            <iframe 
              className="w-full h-full" 
              src={`https://www.youtube.com/embed/${videoId}?rel=0`} 
              title="YouTube video player" 
              frameBorder="0" 
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
              allowFullScreen
            ></iframe>
          </div>
        );
      }
    }
    
    if (lowerUrl.endsWith('.mp4') || lowerUrl.endsWith('.webm') || lowerUrl.endsWith('.mov')) {
      return (
        <video 
          src={url} 
          controls 
          playsInline
          className="w-full max-w-[500px] mx-auto rounded-xl border border-white/10 shadow-[0_0_15px_rgba(212,168,83,0.15)] bg-black"
        />
      );
    }

    return (
      <img 
        src={url} 
        alt="Exercise" 
        className="rounded-xl border border-white/10 max-w-full h-auto max-h-[300px] shadow-[0_0_15px_rgba(212,168,83,0.15)] mix-blend-screen mx-auto"
        loading="lazy"
      />
    );
  }

  const exportPDF = async () => {
    setExporting(true);
    
    // Fetch dynamic branding settings
    const platformSettings = await settingsService.getSettings();
    let bgImageSrc = platformSettings.cover_image_url || `${window.location.origin}/assets/images/coach-4.jpeg`;
    
    try {
      const response = await fetch(bgImageSrc);
      const blob = await response.blob();
      bgImageSrc = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(blob);
      });
    } catch (e) {
      console.error("Failed to load bg image", e);
    }

    const allVideoUrls = new Set<string>();
    Object.values(workoutPlan).forEach(exercises => {
      exercises.forEach(ex => { if (ex.video_url) allVideoUrls.add(ex.video_url); });
    });

    const imageMap: Record<string, string> = {};
    await Promise.all(
      Array.from(allVideoUrls).map(async (url) => {
        const lowerUrl = url.toLowerCase();
        const isVideo = lowerUrl.includes('youtube.com') || 
                        lowerUrl.includes('youtu.be') || 
                        lowerUrl.endsWith('.mp4') || 
                        lowerUrl.endsWith('.mov') || 
                        lowerUrl.endsWith('.webm');
        
        if (isVideo) return; // Skip fetching videos as images

        try {
          const res = await fetch(url);
          const blob = await res.blob();
          const dataUrl = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          });
          imageMap[url] = dataUrl;
        } catch (e) {
          console.error("Failed to preload exercise image", url, e);
        }
      })
    ).then(() => {
        toast.success("PDF Downloaded successfully!");
    }).catch(err => {
      console.error("PDF generation failed:", err);
      toast.error("Failed to generate PDF");
    }).finally(() => {
      setExporting(false);
    });

    const resolveImg = (url?: string) => (url ? (imageMap[url] || "") : "");

    const clientName = profile?.full_name || user?.email?.split('@')[0] || "Client"

    const today = new Date().toLocaleDateString('en-US', { 
      year: 'numeric', month: 'long', day: 'numeric' 
    })

    let dayOverviewHTML = ''
    let dayCounter = 1
    daysOfWeek.forEach((day) => {
      const dayExercises = workoutPlan[day] || []
      const isRest = dayExercises.length === 0
      const muscles = isRest ? 'Rest' : [...new Set(dayExercises.map(e => e.muscle || 'Full Body'))].join(' / ')
      dayOverviewHTML += `
        <div class="overview-row">
          <div class="ov-left">
            <div class="ov-day">DAY ${String(dayCounter).padStart(2, '0')}</div>
            <div class="ov-name">${day}</div>
          </div>
          <div class="ov-right ${isRest ? 'ov-rest' : ''}">${isRest ? 'REST DAY' : muscles}</div>
        </div>
      `
      dayCounter++
    })

    let daysHTML = ''
    let dayNum = 1
    daysOfWeek.forEach((day) => {
      const dayExercises = workoutPlan[day] || []

      if (dayExercises.length === 0) {
        daysHTML += `
          <div class="day-page">
            <div class="day-page-bg"><img src="${bgImageSrc}" alt="" /></div>
            <div class="day-header">
              <div class="day-info-left">
                <div class="day-subtitle">DAY ${String(dayNum).padStart(2, '0')}</div>
                <div class="day-title">${day}</div>
              </div>
              <div class="day-info-right">
                <div class="day-meta">STATUS</div>
                <div class="day-meta-value" style="color:#d4a853;">REST DAY</div>
              </div>
            </div>
            
            <div class="rest-hero">
              <div class="rest-icon">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#d4a853" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>
                  <path d="M19 3v4"/><path d="M21 5h-4"/>
                </svg>
              </div>
              <h2 class="rest-heading">RECOVER & REBUILD</h2>
              <p class="rest-text">Your muscles grow when you rest. Stay hydrated, eat well, and prepare your body and mind for the next session.</p>
              <div class="rest-quote">"النجاح مش بس في التمرين، النجاح في الالتزام."</div>
            </div>
            
            <div class="page-footer">
              <div class="footer-brand">COACH AMR SALAHELDIEN</div>
              <div class="footer-motto">احترم الرحلة</div>
            </div>
          </div>
        `
      } else {
        let exercisesHTML = ''
        dayExercises.forEach((ex, index) => {
          const resolvedImg = resolveImg(ex.video_url);
          
          let videoHtml = '';
          if (resolvedImg) {
            videoHtml = `<div class="ex-media"><img src="${resolvedImg}" alt="${ex.name}" /></div>`;
          } else if (ex.video_url) {
            videoHtml = `
              <div class="ex-media" style="display:flex;align-items:center;justify-content:center;background:#1a1a1a;border:1px solid #333;border-radius:12px;padding:24px;">
                <a href="${ex.video_url}" target="_blank" style="color:#d4a853;text-decoration:none;font-weight:bold;display:flex;flex-direction:column;align-items:center;gap:8px;">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
                  <span>Watch Video Tutorial</span>
                </a>
              </div>
            `;
          } else {
            videoHtml = '<div class="ex-media placeholder-media"></div>';
          }
            
          const notesHtml = ex.notes 
            ? `<div class="ex-notes"><span class="note-icon">✦</span> ${ex.notes}</div>` 
            : ''

          exercisesHTML += `
            <div class="ex-card">
              <div class="ex-header">
                <div class="ex-index">${String(index + 1).padStart(2, '0')}</div>
                <div class="ex-title">
                  <h2>${ex.name}</h2>
                  <p>${ex.muscle || 'Full Body'} <span class="dot">•</span> ${ex.sets} SETS <span class="dot">•</span> ${ex.reps} REPS ${ex.rest ? `<span class="dot">•</span> ${ex.rest} REST` : ''}</p>
                </div>
              </div>
              <div class="ex-body">
                ${videoHtml}
                <div class="ex-content">
                  ${notesHtml}
                </div>
              </div>
            </div>
          `
        })

        const dayMuscles = [...new Set(dayExercises.map(e => e.muscle || 'Full Body'))].join(' • ')
        
        daysHTML += `
          <div class="day-page">
            <div class="day-page-bg"><img src="${bgImageSrc}" alt="" /></div>
            <div class="day-header">
              <div class="day-info-left">
                <div class="day-subtitle">DAY ${String(dayNum).padStart(2, '0')}</div>
                <div class="day-title">${day}</div>
              </div>
              <div class="day-info-right">
                <div class="day-meta">FOCUS</div>
                <div class="day-meta-value">${dayMuscles}</div>
                <div style="margin-top: 16px;">
                  <div class="day-meta">EXERCISES</div>
                  <div class="day-meta-value">${dayExercises.length}</div>
                </div>
              </div>
            </div>
            
            <div class="exercises-list">
              ${exercisesHTML}
            </div>
            
            <div class="page-footer">
              <div class="footer-brand">${platformSettings.brand_name || 'COACH AMR SALAHELDIEN'}</div>
              <div class="footer-motto">${platformSettings.motto || 'احترم الرحلة'}</div>
            </div>
          </div>
        `
      }
      dayNum++
    })

    const printHTML = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Workout Plan — ${clientName}</title>
  <base href="${window.location.origin}/" />
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Space+Grotesk:wght@700&display=swap');
    @import url('https://fonts.googleapis.com/css2?family=Tajawal:wght@400;700;800;900&display=swap');

    * { margin: 0; padding: 0; box-sizing: border-box; }

    body {
      font-family: 'Inter', system-ui, sans-serif;
      background-color: #050505;
      color: #ffffff;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    /* ========= COVER PAGE ========= */
    .cover-page {
      min-height: 100vh;
      padding: 60px 40px;
      background: #050505;
      position: relative;
      page-break-after: always;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
    }
    
    .cover-bg {
      position: absolute;
      top: 0; left: 0; right: 0; bottom: 0;
      pointer-events: none;
      z-index: 0;
      overflow: hidden;
    }
    .cover-bg img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center top;
      opacity: 0.35;
      filter: contrast(1.1) grayscale(20%);
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    .cover-bg::after {
      content: '';
      position: absolute;
      top: 0; left: 0; right: 0; bottom: 0;
      background: linear-gradient(to bottom, rgba(5,5,5,0.2) 0%, rgba(5,5,5,1) 90%);
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    .cover-content {
      position: relative;
      z-index: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      height: 100%;
      min-height: calc(100vh - 120px);
      width: 100%;
    }

    .cover-brand-top {
      font-size: 13px;
      font-weight: 800;
      color: #d4a853;
      letter-spacing: 6px;
      text-transform: uppercase;
      margin-bottom: auto;
    }

    .cover-title-group {
      margin-top: auto;
      margin-bottom: 60px;
    }
    
    .cover-title {
      font-family: 'Space Grotesk', sans-serif;
      font-size: 80px;
      font-weight: 700;
      line-height: 0.85;
      text-transform: uppercase;
      letter-spacing: -3px;
      margin-bottom: 24px;
      color: #fff;
    }
    .cover-title span { color: #d4a853; }
    
    .cover-client {
      font-size: 20px;
      color: #aaa;
      font-weight: 400;
      letter-spacing: 0.5px;
    }
    .cover-client strong {
      font-weight: 800;
      color: #fff;
    }
    .cover-date {
      font-size: 14px;
      color: #888;
      margin-top: 12px;
      font-weight: 500;
      letter-spacing: 2px;
      text-transform: uppercase;
    }

    .cover-overview {
      width: 100%;
      max-width: 500px;
      border-top: 1px solid #222;
      padding-top: 30px;
      display: flex;
      flex-direction: column;
      gap: 16px;
      margin-bottom: auto;
    }
    
    .overview-row {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      border-bottom: 1px dashed #1a1a1a;
      padding-bottom: 16px;
    }
    .ov-left { display: flex; gap: 20px; align-items: baseline; }
    .ov-day { font-size: 11px; color: #d4a853; font-weight: 800; width: 50px; text-transform: uppercase; letter-spacing: 1px; }
    .ov-name { font-size: 15px; color: #fff; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; }
    .ov-right { font-size: 13px; color: #888; text-transform: uppercase; font-weight: 600; letter-spacing: 1px; }
    .ov-rest { opacity: 0.5; }

    .cover-bottom {
      font-size: 10px;
      color: #555;
      letter-spacing: 2px;
      text-transform: uppercase;
      width: 100%;
      display: flex;
      justify-content: space-between;
      border-top: 1px solid #1a1a1a;
      padding-top: 24px;
      margin-top: 60px;
    }
    .cover-bottom .golden { color: #d4a853; font-weight: 800; }

    .day-page {
      min-height: 100vh;
      padding: 60px;
      background: #050505;
      page-break-after: always;
      display: block;
      position: relative;
    }
    .day-page:last-child {
      page-break-after: auto;
    }

    .day-page-bg {
      position: absolute;
      top: 0; left: 0; right: 0; bottom: 0;
      pointer-events: none;
      z-index: 0;
    }
    .day-page-bg img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center top;
      opacity: 0.1;
      filter: grayscale(30%);
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .day-page-bg::after {
      content: '';
      position: absolute;
      top: 0; left: 0; right: 0; bottom: 0;
      background: linear-gradient(to bottom, rgba(5,5,5,0.3) 0%, rgba(5,5,5,0.9) 85%);
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    .day-page > *:not(.day-page-bg) {
      position: relative;
      z-index: 1;
    }

    .day-header {
      margin-bottom: 40px;
      border-bottom: 1px solid #1a1a1a;
      padding-bottom: 30px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
    }
    .day-info-left {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .day-subtitle {
      font-size: 13px;
      font-weight: 700;
      color: #d4a853;
      letter-spacing: 3px;
      text-transform: uppercase;
    }
    .day-title {
      font-family: 'Space Grotesk', sans-serif;
      font-size: 48px;
      font-weight: 700;
      line-height: 1;
      text-transform: uppercase;
      letter-spacing: -1.5px;
      color: #fff;
    }
    .day-info-right {
      text-align: right;
    }
    .day-meta {
      font-size: 10px;
      color: #666;
      text-transform: uppercase;
      letter-spacing: 1.5px;
      margin-bottom: 6px;
      font-weight: 800;
    }
    .day-meta-value {
      font-size: 16px;
      font-weight: 800;
      color: #fff;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    /* Exercises */
    .exercises-list {
      display: block;
      min-height: 400px;
    }

    .ex-card {
      background: #050505;
      border-top: 1px solid #1a1a1a;
      padding: 32px 0 0 0;
      margin-bottom: 32px;
      page-break-inside: avoid;
      break-inside: avoid;
    }
    
    .ex-header {
      display: flex;
      align-items: flex-start;
      gap: 24px;
      margin-bottom: 24px;
    }
    .ex-index {
      font-size: 24px;
      font-weight: 900;
      color: #d4a853;
      font-family: 'Space Grotesk', sans-serif;
      line-height: 1;
    }
    .ex-title h2 {
      font-size: 20px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: -0.5px;
      color: #fff;
      margin-bottom: 8px;
      line-height: 1.2;
    }
    .ex-title p {
      font-size: 11px;
      color: #888;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 1px;
    }
    .dot {
      color: #333;
      margin: 0 8px;
    }

    .ex-body {
      display: flex;
      gap: 32px;
    }
    .ex-media {
      width: 160px;
      height: 160px;
      background: #111;
      border-radius: 12px;
      overflow: hidden;
      flex-shrink: 0;
      border: 1px solid #1a1a1a;
    }
    .ex-media img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      filter: contrast(1.05) brightness(0.9);
    }
    .placeholder-media {
      border: 1px dashed #222;
      background: #0a0a0a;
    }

    .ex-content {
      flex: 1;
      display: flex;
      flex-direction: column;
    }
    .ex-notes {
      font-size: 12px;
      color: #aaa;
      background: #111;
      padding: 12px 16px;
      border-radius: 8px;
      margin-bottom: 24px;
      border-left: 2px solid #d4a853;
      display: flex;
      gap: 10px;
      align-items: flex-start;
      line-height: 1.5;
    }
    .note-icon {
      color: #d4a853;
      font-size: 14px;
      line-height: 1.2;
    }

    /* Rest Day */
    .rest-hero {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: 40px;
      min-height: 50vh;
    }
    .rest-icon {
      width: 100px;
      height: 100px;
      border-radius: 50%;
      background: rgba(212,168,83,0.08);
      border: 2px solid rgba(212,168,83,0.25);
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 32px;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .rest-heading {
      font-family: 'Space Grotesk', sans-serif;
      font-size: 32px;
      font-weight: 700;
      color: #fff;
      margin-bottom: 16px;
      letter-spacing: -1px;
    }
    .rest-text {
      font-size: 15px;
      color: #888;
      max-width: 400px;
      line-height: 1.6;
      margin-bottom: 32px;
    }
    .rest-quote {
      font-family: 'Tajawal', sans-serif;
      font-size: 18px;
      font-weight: 700;
      color: #d4a853;
      direction: rtl;
      padding: 16px 24px;
      background: rgba(212,168,83,0.05);
      border: 1px solid rgba(212,168,83,0.1);
      border-radius: 12px;
    }

    /* Page Footer */
    .page-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 24px;
      border-top: 1px solid #1a1a1a;
      margin-top: 60px;
    }
    .footer-brand {
      font-size: 10px;
      font-weight: 800;
      color: #555;
      letter-spacing: 2px;
    }
    .footer-motto {
      font-family: 'Tajawal', sans-serif;
      font-size: 13px;
      font-weight: 800;
      color: #d4a853;
    }

    /* Print */
    @media print {
      @page { size: A4; margin: 0; }
      body { padding: 0; background: #050505 !important; }
      .cover-page, .day-page { min-height: 100vh; padding: 15mm; }
    }
  </style>
</head>
<body>

  <!-- ===== COVER PAGE ===== -->
  <div class="cover-page">
    <div class="cover-bg"><img src="${bgImageSrc}" alt="" /></div>
    <div class="cover-content">
      <div class="cover-brand-top">Coach Amr Salaheldien</div>
      
      <div class="cover-title-group">
        <h1 class="cover-title">WORK<span>OUT</span><br/>PLAN</h1>
        <div class="cover-client">PREPARED FOR <strong>${clientName}</strong></div>
        <div class="cover-date">${today}</div>
      </div>
      
      <div class="cover-overview">
        ${dayOverviewHTML}
      </div>
      
      <div class="cover-bottom">
        <div>© ${new Date().getFullYear()} <span class="golden">COACH AMR</span></div>
        <div>EST. 2026</div>
      </div>
    </div>
  </div>

  <!-- ===== DAY PAGES ===== -->
  ${daysHTML}

  <script>
    var printed = false;
    function doPrint() {
      if (printed) return;
      printed = true;
      window.print();
    }
    function tryPrint() {
      if (printed) return;
      var images = document.querySelectorAll('img');
      var allDone = true;
      images.forEach(function(img) {
        if (!img.complete) {
          allDone = false;
        } else if (img.naturalWidth === 0) {
          img.style.display = 'none';
        }
      });
      if (allDone) {
        setTimeout(doPrint, 800);
      } else {
        setTimeout(tryPrint, 300);
      }
    }
    setTimeout(tryPrint, 500);
    setTimeout(doPrint, 4000);
  </script>
</body>
</html>
    `

    const printWindow = window.open('', '_blank')
    if (printWindow) {
      printWindow.document.write(printHTML)
      printWindow.document.close()
    } else {
      toast.error("Please allow popups to print your plan.")
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 text-[#d4a853] animate-spin" />
      </div>
    )
  }

  return (
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700" id="workout-content">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-white mb-2 flex items-center gap-3">
              <Dumbbell className="w-8 h-8 text-[#d4a853]" /> {t("client.workout.title") || "Your Workout Plan"}
            </h1>
            <p className="text-gray-400 text-lg">{t("client.workout.subtitle") || "Follow your assigned exercises carefully."}</p>
          </div>
          
          <Button 
            onClick={exportPDF}
            variant="outline"
            className="border-[#d4a853] text-[#d4a853] hover:bg-[#d4a853] hover:text-black font-semibold shadow-[0_0_15px_rgba(212,168,83,0.2)]"
            disabled={exporting}
          >
            {exporting ? (
              <Loader2 className="w-4 h-4 me-2 animate-spin" />
            ) : (
              <Download className="w-4 h-4 me-2" />
            )}
            Export PDF
          </Button>
        </div>

      {/* Progress Card */}
      {!isRestDay && (
        <Card className="glass-card border-white/5 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 p-6 opacity-5">
            <Flame className="w-32 h-32" />
          </div>
          <CardContent className="p-6 relative z-10">
            <div className="flex justify-between items-end mb-4">
              <div>
                <p className="text-sm text-gray-400 uppercase tracking-wider font-bold mb-1">Today's Progress</p>
                <h2 className="text-3xl font-black text-[#d4a853] drop-shadow-md">{progress}% Completed</h2>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-400 font-medium">{fullyCompletedExercisesCount} of {currentDayExercises.length} exercises done</p>
              </div>
            </div>
            <Progress value={progress} className="h-3 bg-white/5 [&>div]:bg-gradient-to-r [&>div]:from-[#d4a853] [&>div]:to-yellow-500 rounded-full" />
          </CardContent>
        </Card>
      )}

      {/* Weekly Tabs */}
      <Tabs value={selectedDay} className="w-full" onValueChange={setSelectedDay}>
        <TabsList className="glass-card border border-white/10 p-1.5 rounded-xl mb-6 flex-wrap h-auto gap-1">
          {daysOfWeek.map(day => (
            <TabsTrigger
              key={day}
              value={day}
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#d4a853] data-[state=active]:to-yellow-600 data-[state=active]:text-black text-white font-semibold text-sm rounded-lg py-2 px-4 transition-all"
            >
              {day}
            </TabsTrigger>
          ))}
        </TabsList>

        {daysOfWeek.map(day => (
          <TabsContent key={day} value={day} className="mt-0 space-y-4">
            
            {isRestDay ? (
              <div className="flex flex-col items-center justify-center py-20 text-center glass-card rounded-2xl border border-white/5">
                <div className="w-20 h-20 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mb-6">
                  <span className="text-4xl">🧘‍♂️</span>
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">Rest Day</h3>
                <p className="text-gray-400 text-lg max-w-sm">
                  Your muscles need time to recover and grow. Enjoy your day off, stay hydrated, and eat well!
                </p>
              </div>
            ) : (
              <div className="grid gap-4">
                {currentDayExercises.map((exercise, index) => {
                  const targetSets = parseInt(exercise.sets) || 1
                  const loggedSets = dailyLogs.filter(log => log.workout_exercise_id === exercise.id)
                  const isFullyDone = loggedSets.length >= targetSets
                  const isExpanded = expandedExercise === exercise.id
                  
                  return (
                    <Card 
                      key={exercise.id} 
                      className={`transition-all duration-300 border overflow-hidden ${
                        isFullyDone 
                          ? 'bg-green-950/20 border-green-900/50' 
                          : 'glass-card border-white/5 hover:border-white/10'
                      }`}
                    >
                      <CardContent className="p-0">
                        {/* Summary Header (Clickable) */}
                        <div 
                          className="flex items-stretch cursor-pointer select-none"
                          onClick={() => setExpandedExercise(isExpanded ? null : exercise.id)}
                        >
                          {/* Number & Check Area */}
                          <div 
                            className={`flex flex-col items-center justify-center w-16 md:w-24 transition-colors ${
                              isFullyDone ? 'bg-green-500/10 text-green-500' : 'bg-white/5 text-gray-500'
                            }`}
                          >
                            {isFullyDone ? (
                              <CheckCircle2 className="w-8 h-8 drop-shadow-[0_0_8px_rgba(34,197,94,0.5)]" />
                            ) : (
                              <div className="flex flex-col items-center gap-1">
                                <span className="text-xs font-bold uppercase tracking-widest text-gray-500">Ex</span>
                                <span className="text-2xl font-black text-[#d4a853]">{index + 1}</span>
                              </div>
                            )}
                          </div>
                          
                          {/* Exercise Thumbnail */}
                          {exercise.video_url && (
                            <div className="flex items-center justify-center px-2 shrink-0">
                              {renderMedia(exercise.video_url, true)}
                            </div>
                          )}

                          {/* Details Area */}
                          <div className="flex-1 p-4 md:p-6 flex items-center justify-between gap-4">
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <h3 className={`text-lg md:text-xl font-bold ${isFullyDone ? 'text-gray-300 line-through decoration-green-500/50 decoration-2' : 'text-white'}`}>
                                  {exercise.name}
                                </h3>
                                <Badge variant="secondary" className="bg-white/10 text-gray-300 text-[10px] px-2 py-0 border-none">
                                  {exercise.muscle}
                                </Badge>
                              </div>
                              <p className="text-sm text-gray-400 font-medium">
                                Target: {exercise.sets} Sets × {exercise.reps} Reps
                              </p>
                              {exercise.notes && (
                                <p className="text-[11px] font-medium text-[#d4a853] mt-1.5 bg-[#d4a853]/10 px-2 py-1 rounded w-fit flex items-center gap-1.5">
                                  <Info className="w-3 h-3" /> {exercise.notes}
                                </p>
                              )}
                            </div>
                            
                            <div className="flex items-center gap-4 text-gray-400">
                              <div className="hidden sm:flex items-center gap-1 bg-white/5 px-3 py-1 rounded-full text-sm">
                                <Clock className="w-4 h-4 text-[#d4a853]" /> {exercise.rest}
                              </div>
                              <div className="p-2 rounded-full bg-white/5 hover:bg-white/10 transition-colors">
                                {isExpanded ? <ChevronUp className="w-5 h-5 text-white" /> : <ChevronDown className="w-5 h-5 text-white" />}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Expanded Live Tracking Area */}
                        {isExpanded && (
                          <div className="border-t border-white/5 bg-black/40 p-4 md:p-6">
                            {exercise.video_url && (
                              <div className="mb-6">
                                {renderMedia(exercise.video_url, false)}
                              </div>
                            )}
                            <div className="mb-4 flex items-center gap-2 text-sm text-[#d4a853] bg-[#d4a853]/10 px-3 py-2 rounded-lg inline-flex">
                              <Info className="w-4 h-4" /> 
                              Log your actual performance for each set.
                            </div>
                            
                            <div className="space-y-3">
                              {/* Headers */}
                              <div className="grid grid-cols-12 gap-2 text-xs font-bold uppercase tracking-wider text-gray-500 px-2">
                                <div className="col-span-2 text-center">Set</div>
                                <div className="col-span-3">Reps</div>
                                <div className="col-span-4">Weight (kg)</div>
                                <div className="col-span-3 text-center">Action</div>
                              </div>
                              
                              {/* Set Rows */}
                              {Array.from({ length: targetSets }).map((_, setIdx) => {
                                const setNum = setIdx + 1
                                const inputKey = `${exercise.id}-${setNum}`
                                const currentInput = setInputs[inputKey] || { reps: "", weight: "" }
                                const isSetLogged = dailyLogs.some(log => log.workout_exercise_id === exercise.id && log.set_number === setNum)
                                const isSaving = savingSet === inputKey

                                return (
                                  <div key={setNum} className={`grid grid-cols-12 gap-2 items-center bg-white/5 p-2 rounded-xl border ${isSetLogged ? 'border-green-500/30' : 'border-white/5'}`}>
                                    <div className="col-span-2 flex justify-center">
                                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${isSetLogged ? 'bg-green-500/20 text-green-400' : 'bg-white/10 text-gray-400'}`}>
                                        {setNum}
                                      </div>
                                    </div>
                                    <div className="col-span-3">
                                      <Input 
                                        type="number" 
                                        placeholder={exercise.reps.replace(/\D/g, '') || "0"} 
                                        value={currentInput.reps}
                                        onChange={(e) => handleInputChange(exercise.id, setNum, 'reps', e.target.value)}
                                        className="h-10 bg-black/50 border-white/10 text-white text-center focus-visible:ring-[#d4a853]"
                                      />
                                    </div>
                                    <div className="col-span-4">
                                      <Input 
                                        type="number" 
                                        placeholder="0.0" 
                                        value={currentInput.weight}
                                        onChange={(e) => handleInputChange(exercise.id, setNum, 'weight', e.target.value)}
                                        className="h-10 bg-black/50 border-white/10 text-white text-center focus-visible:ring-[#d4a853]"
                                      />
                                    </div>
                                    <div className="col-span-3 flex justify-center">
                                      <Button 
                                        size="sm"
                                        onClick={() => handleSaveSet(exercise.id, setNum, exercise.reps)}
                                        disabled={isSaving}
                                        className={`w-full max-w-[80px] h-10 ${isSetLogged ? 'bg-green-600 hover:bg-green-500 text-white' : 'bg-[#d4a853] hover:bg-yellow-500 text-black font-bold'}`}
                                      >
                                        {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : (isSetLogged ? <CheckCircle2 className="w-4 h-4" /> : <Save className="w-4 h-4" />)}
                                      </Button>
                                    </div>
                                  </div>
                                )
                              })}
                            </div>
                          </div>
                        )}

                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  )
}
