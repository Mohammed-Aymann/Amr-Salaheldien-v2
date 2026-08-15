import { supabase } from '@/lib/supabase'

export interface PlatformSettings {
  brand_name: string;
  motto: string;
  cover_image_url: string;
}

const DEFAULT_SETTINGS: PlatformSettings = {
  brand_name: "COACH AMR SALAHELDIEN",
  motto: "احترم الرحلة",
  cover_image_url: "/assets/images/coach-4.jpeg"
}

export const settingsService = {
  async getSettings(): Promise<PlatformSettings> {
    try {
      const { data, error } = await supabase.storage
        .from('exercises')
        .download('settings/platform.json')
      
      if (error || !data) {
        return DEFAULT_SETTINGS;
      }
      
      const text = await data.text();
      const parsed = JSON.parse(text) as Partial<PlatformSettings>;
      
      return {
        ...DEFAULT_SETTINGS,
        ...parsed
      };
    } catch (e) {
      console.error('Failed to parse settings:', e);
      return DEFAULT_SETTINGS;
    }
  },

  async updateSettings(settings: PlatformSettings) {
    const { data, error } = await supabase.storage
      .from('exercises')
      .upload('settings/platform.json', JSON.stringify(settings), { 
        contentType: 'application/json', 
        upsert: true 
      });
      
    return { data, error };
  },

  async uploadCoverImage(file: File) {
    const fileExt = file.name.split('.').pop();
    const fileName = `settings/cover-${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('exercises')
      .upload(fileName, file, { upsert: true });

    if (uploadError) return { error: uploadError };

    const { data } = supabase.storage
      .from('exercises')
      .getPublicUrl(fileName);

    return { url: data.publicUrl, error: null };
  }
}
