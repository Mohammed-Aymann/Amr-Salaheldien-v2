import { supabase } from '@/lib/supabase'
import { notificationsService } from './notifications.service'

export const dietsService = {
  // Save custom diet plan for a specific client
  async saveClientDiet(
    clientId: string, 
    planName: string, 
    macros: { calories: string; protein: string; carbs: string; fats: string }, 
    meals: any[]
  ) {
    // 1. Delete previous diet plan if it exists
    const { data: existingDiets } = await supabase
      .from('diets')
      .select('id')
      .eq('client_id', clientId)

    if (existingDiets && existingDiets.length > 0) {
      const dietIds = existingDiets.map(d => d.id)
      await supabase
        .from('diets')
        .delete()
        .in('id', dietIds)
    }

    // 2. Insert new diet record
    const { data: diet, error: dietError } = await supabase
      .from('diets')
      .insert([
        {
          client_id: clientId,
          name: planName,
          calories: parseInt(macros.calories) || 2000,
          protein: parseInt(macros.protein) || 150,
          carbs: parseInt(macros.carbs) || 200,
          fats: parseInt(macros.fats) || 60
        }
      ])
      .select()
      .single()

    if (dietError || !diet) {
      return { error: dietError }
    }

    const dietId = diet.id

    // 3. Insert meals
    const mealRecords = meals.map(meal => {
      // Split the text list by commas/newlines into an array of items
      const itemsArray = meal.items
        ? meal.items.split(/[,\n]/).map((item: string) => item.trim()).filter((item: string) => item.length > 0)
        : []

      return {
        diet_id: dietId,
        name: meal.name,
        time: meal.time || '12:00 PM',
        items: itemsArray,
        calories: parseInt(meal.calories) || 0,
        protein: parseInt(meal.protein) || 0,
        carbs: parseInt(meal.carbs) || 0,
        fats: parseInt(meal.fats) || 0
      }
    })

    const { error: mealsError } = await supabase
      .from('diet_meals')
      .insert(mealRecords)

      if (mealsError) {
        return { error: mealsError }
      }
      
      // Trigger Notification
      try {
        await notificationsService.createNotification(
          clientId,
          "New Diet Plan 🥗",
          `Coach Amr has assigned a new diet plan: ${planName}. Tap to view your meals!`,
          'diet',
          '/dashboard/diet'
        )
      } catch (e) {
        console.error("Failed to send notification", e)
      }

      return { data: diet, error: null }
    },

  // Get active diet for a client (for the Client Diet page)
  async getClientActiveDiet(clientId: string) {
    const { data: diet, error: dietError } = await supabase
      .from('diets')
      .select('*')
      .eq('client_id', clientId)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (dietError || !diet) {
      return { data: null, error: dietError }
    }

    const { data: meals, error: mealsError } = await supabase
      .from('diet_meals')
      .select('*')
      .eq('diet_id', diet.id)

    if (mealsError) {
      return { data: null, error: mealsError }
    }

    return {
      data: {
        diet,
        meals: (meals || []).map((m) => ({
          id: m.id,
          name: m.name,
          time: m.time,
          items: m.items,
          calories: m.calories,
          protein: m.protein,
          carbs: m.carbs,
          fats: m.fats
        }))
      },
      error: null
    }
  }
}
