import { readFileSync, writeFileSync } from "fs";
import { createClient } from "@supabase/supabase-js";
import { config } from "dotenv";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";
import { WorkoutX } from "@workoutx/sdk";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// تحميل المتغيرات من .env.local
config({ path: resolve(__dirname, "../.env.local") });

// ============ الإعدادات ============
const WORKOUTX_API_KEY = process.env.WORKOUTX_API_KEY;
const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY;
const SUPABASE_BUCKET = "exercises";

const EXERCISES_FILE = resolve(__dirname, "../src/data/exercises.ts");
const UNMATCHED_LOG = resolve(__dirname, "unmatched_exercises.json");

const REQUEST_DELAY_MS = 2200; // عشان نفضل تحت 30 req/min بأمان
// =====================================================

interface Exercise {
  id: string;
  name_en: string;
  name_ar: string;
  category: string;
  equipment: string;
  target_muscle: string;
  video?: string;
}

if (!WORKOUTX_API_KEY || !SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
  console.error("❌ تأكد من وجود المتغيرات الآتية في ملف .env.local:");
  console.error("WORKOUTX_API_KEY, VITE_SUPABASE_URL, SUPABASE_SERVICE_KEY");
  process.exit(1);
}

const workoutx = new WorkoutX({ apiKey: WORKOUTX_API_KEY });
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function searchByName(name: string): Promise<any | null> {
  try {
    const res = await workoutx.exercises.byName(name);
    return (res && res.data && res.data.length > 0) ? res.data[0] : null;
  } catch (e) {
    console.log(`  [!] خطأ في البحث بالاسم '${name}': ${e}`);
    return null;
  }
}

async function searchByFilters(bodyPart: string, equipment: string): Promise<any | null> {
  try {
    const res = await workoutx.exercises.list({ bodyPart, equipment, limit: 1 });
    return (res && res.data && res.data.length > 0) ? res.data[0] : null;
  } catch (e) {
    console.log(`  [!] خطأ في البحث بالفلاتر: ${e}`);
    return null;
  }
}

function getMediaUrl(match: any): string | null {
  return match.gifUrl ?? match.videoUrl ?? match.media ?? null;
}

async function downloadMedia(url: string): Promise<ArrayBuffer> {
  const res = await fetch(url, {
    headers: { "X-WorkoutX-Key": WORKOUTX_API_KEY! }
  });
  if (!res.ok) throw new Error(`فشل تحميل الميديا: ${res.status}`);
  return await res.arrayBuffer();
}

async function uploadToSupabase(exId: string, content: ArrayBuffer, ext: string): Promise<string> {
  const path = `${exId}.${ext}`;
  const contentType = ext === "gif" ? "image/gif" : "video/mp4";

  const { error } = await supabase.storage.from(SUPABASE_BUCKET).upload(path, content, {
    contentType,
    upsert: true,
  });

  if (error) throw new Error(error.message);

  const { data } = supabase.storage.from(SUPABASE_BUCKET).getPublicUrl(path);
  return data.publicUrl;
}

async function main() {
  const rawData = readFileSync(EXERCISES_FILE, "utf-8");
  
  const jsonStart = rawData.indexOf('[');
  const jsonEnd = rawData.lastIndexOf(']') + 1;
  
  if(jsonStart === -1 || jsonEnd === 0) {
    throw new Error("لم يتم العثور على مصفوفة JSON في ملف exercises.ts");
  }

  const jsonStr = rawData.substring(jsonStart, jsonEnd);
  const exercises: Exercise[] = JSON.parse(jsonStr);
  const unmatched: Exercise[] = [];

  for (let i = 0; i < exercises.length; i++) {
    const ex = exercises[i];
    console.log(`[${i + 1}/${exercises.length}] ${ex.id} - ${ex.name_en}`);

    let match = await searchByName(ex.name_en);
    await sleep(REQUEST_DELAY_MS);

    if (!match) {
      match = await searchByFilters(ex.category, ex.equipment);
      await sleep(REQUEST_DELAY_MS);
    }

    if (!match) {
      console.log("  [x] مفيش تطابق - هيتسجل في unmatched_exercises.json");
      unmatched.push(ex);
      continue;
    }

    const mediaUrl = getMediaUrl(match);
    if (!mediaUrl) {
      console.log("  [x] التطابق موجود بس من غير رابط ميديا");
      unmatched.push(ex);
      continue;
    }

    try {
      const content = await downloadMedia(mediaUrl);
      const ext = mediaUrl.toLowerCase().endsWith(".gif") ? "gif" : "mp4";
      const publicUrl = await uploadToSupabase(ex.id, content, ext);
      ex.video = publicUrl;
      console.log(`  [OK] ${publicUrl}`);
    } catch (e) {
      console.log(`  [!] فشل التحميل/الرفع: ${e}`);
      unmatched.push(ex);
    }
  }

  const newRawData = rawData.substring(0, jsonStart) + JSON.stringify(exercises, null, 2) + rawData.substring(jsonEnd);

  writeFileSync(EXERCISES_FILE, newRawData, "utf-8");
  writeFileSync(UNMATCHED_LOG, JSON.stringify(unmatched, null, 2), "utf-8");

  console.log(`\n✅ تم الانتهاء! ${exercises.length - unmatched.length} تمرين تم رفعهم وتحديثهم، ${unmatched.length} محتاجين مراجعة.`);
  console.log(`ملف التمارين المُحدث: ${EXERCISES_FILE}`);
  console.log(`قائمة التمارين التي لم يتم إيجادها: ${UNMATCHED_LOG}`);
}

main().catch((e) => {
  console.error("فشل تشغيل السكريبت:", e);
  process.exit(1);
});
