import { supabase } from '@/lib/supabase'

export const checkinsService = {
  // Upload photo to Supabase Storage
  async uploadProgressPhoto(clientId: string, file: File, view: 'front' | 'side' | 'back' | 'inbody') {
    const fileExt = file.name.split('.').pop()
    const fileName = `${clientId}/${Date.now()}_${view}.${fileExt}`
    
    const { error } = await supabase.storage
      .from('progress-photos')
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: true
      })

    if (error) {
      return { url: null, error }
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('progress-photos')
      .getPublicUrl(fileName)

    return { url: publicUrl, error: null }
  },

  // Submit weekly check-in data
  async submitCheckIn(
    clientId: string,
    weight: number,
    photos: { front: string | null; side: string | null; back: string | null; inbody: string | null },
    notes: string
  ) {
    // 1. Insert check-in record
    const { data: checkIn, error: checkInError } = await supabase
      .from('check_ins')
      .insert([
        {
          client_id: clientId,
          weight,
          front_photo_url: photos.front,
          side_photo_url: photos.side,
          back_photo_url: photos.back,
          inbody_photo_url: photos.inbody,
          notes
        }
      ])
      .select()
      .single()

    if (checkInError) {
      return { error: checkInError }
    }

    // 2. Update client's current weight in clients_data table
    const { error: updateError } = await supabase
      .from('clients_data')
      .update({ current_weight: weight })
      .eq('id', clientId)

    return { data: checkIn, error: updateError }
  },

  // Fetch check-ins history for a client (for the admin view)
  async getClientCheckins(clientId: string) {
    const { data, error } = await supabase
      .from('check_ins')
      .select('*')
      .eq('client_id', clientId)
      .order('created_at', { ascending: false })

    return { data, error }
  }
}
