import { supabase } from '@/lib/supabase'

export const exerciseService = {
  // Get all exercises
  async getExercises() {
    const { data, error } = await supabase
      .from('exercises')
      .select('*')
      .order('id', { ascending: true })
      
    return { data, error }
  },

  // Add a new exercise
  async addExercise(name: string, muscle: string, equipment: string) {
    const { data, error } = await supabase
      .from('exercises')
      .insert([
        { name, muscle, equipment }
      ])
      .select()
      
    return { data, error }
  },

  // Delete an exercise
  async deleteExercise(id: number) {
    const { error } = await supabase
      .from('exercises')
      .delete()
      .eq('id', id)
      
    return { error }
  }
}
