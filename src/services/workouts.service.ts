import { supabase } from '@/lib/supabase'
import { notificationsService } from './notifications.service'

export const workoutsService = {
  // Save a custom weekly workout program for a specific client
  async saveClientWorkout(clientId: string, programName: string, weeklyPlan: Record<string, any[]>) {
    // 1. Delete previous workout if it exists (simplifying updates)
    // First, find existing workouts for this client
    const { data: existingWorkouts } = await supabase
      .from('workouts')
      .select('id')
      .eq('client_id', clientId)

    if (existingWorkouts && existingWorkouts.length > 0) {
      const workoutIds = existingWorkouts.map(w => w.id)
      await supabase
        .from('workouts')
        .delete()
        .in('id', workoutIds)
    }

    // 2. Insert new workout record
    const { data: workout, error: workoutError } = await supabase
      .from('workouts')
      .insert([
        { client_id: clientId, name: programName }
      ])
      .select()
      .single()

    if (workoutError || !workout) {
      return { error: workoutError }
    }

    const workoutId = workout.id

    // 3. Insert days and exercises
    for (const day of Object.keys(weeklyPlan)) {
      const exercises = weeklyPlan[day]
      if (exercises.length === 0) continue

      // Insert workout day
      const { data: workoutDay, error: dayError } = await supabase
        .from('workout_days')
        .insert([
          { workout_id: workoutId, day_of_week: day }
        ])
        .select()
        .single()

      if (dayError || !workoutDay) {
        return { error: dayError }
      }

      const workoutDayId = workoutDay.id

      // Insert exercises for this day
      const exerciseRecords = exercises.map((ex, index) => {
        let combinedNotes = ex.notes || '';
        if (ex.video_url) {
          combinedNotes = `VURL[${ex.video_url}]VURL_END ` + combinedNotes;
        }
        
        return {
          workout_day_id: workoutDayId,
          exercise_id: ex.exerciseId,
          sets: ex.sets,
          reps: ex.reps,
          rest: ex.rest,
          notes: combinedNotes,
          order_index: index
        };
      })

      const { error: exercisesError } = await supabase
        .from('workout_exercises')
        .insert(exerciseRecords)

      if (exercisesError) {
        return { error: exercisesError }
      }
    }

    // Trigger Notification
    try {
      await notificationsService.createNotification(
        clientId,
        "New Workout Plan 🔥",
        `Coach Amr has assigned a new workout plan: ${programName}. Tap to view it!`,
        'workout',
        '/dashboard/workout'
      )
    } catch (e) {
      console.error("Failed to send notification", e)
    }

    return { data: workout, error: null }
  },

  // Get active workout for a client (for the Client Workout page)
  async getClientActiveWorkout(clientId: string) {
    // Get workout details
    const { data: workout, error: workoutError } = await supabase
      .from('workouts')
      .select('*')
      .eq('client_id', clientId)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (workoutError || !workout) {
      return { data: null, error: workoutError }
    }

    // Get days for this workout
    const { data: days, error: daysError } = await supabase
      .from('workout_days')
      .select(`
        id,
        day_of_week,
        workout_exercises (
          id,
          sets,
          reps,
          rest,
          notes,
          order_index,
          is_completed,
          exercises (
            id,
            name,
            muscle,
            equipment
          )
        )
      `)
      .eq('workout_id', workout.id)

    if (daysError) {
      return { data: null, error: daysError }
    }

    // Format structure to matches client frontend representation
    const formattedPlan: Record<string, any[]> = {
      Saturday: [],
      Sunday: [],
      Monday: [],
      Tuesday: [],
      Wednesday: [],
      Thursday: [],
      Friday: [],
    }

    days.forEach(day => {
      const sortedExercises = (day.workout_exercises || []).sort((a: any, b: any) => a.order_index - b.order_index)
      formattedPlan[day.day_of_week] = sortedExercises.map((we: any) => {
        let finalVideoUrl = undefined;
        let finalNotes = we.notes || '';
        
        const vurlMatch = finalNotes.match(/^VURL\[(.*?)\]VURL_END\s*(.*)$/s);
        if (vurlMatch) {
          finalVideoUrl = vurlMatch[1];
          finalNotes = vurlMatch[2];
        }

        return {
          id: we.id, // the unique instance id in workout_exercises
          exerciseId: we.exercises?.id,
          name: we.exercises?.name || 'Unknown Exercise',
          muscle: we.exercises?.muscle || 'Unknown',
          equipment: we.exercises?.equipment || 'Bodyweight',
          sets: we.sets,
          reps: we.reps,
          rest: we.rest,
          notes: finalNotes,
          video_url: finalVideoUrl,
          isCompleted: we.is_completed
        };
      })
    })

    return { data: { workout, plan: formattedPlan }, error: null }
  },

  // Toggle exercise completion state (Legacy simple toggle)
  async toggleExerciseCompletion(workoutExerciseId: string, isCompleted: boolean) {
    const { data, error } = await supabase
      .from('workout_exercises')
      .update({ is_completed: isCompleted })
      .eq('id', workoutExerciseId)
      .select()

    return { data, error }
  },

  // ----------------------------------------------------
  // Live Workout Tracker (Logging actual sets)
  // ----------------------------------------------------

  // Get logged sets for a specific date (defaults to today)
  async getDailyWorkoutLogs(clientId: string, date: string = new Date().toISOString().split('T')[0]) {
    const { data, error } = await supabase
      .from('workout_logs')
      .select('*')
      .eq('client_id', clientId)
      .eq('date', date)

    return { data, error }
  },

  // Log a specific set (upsert based on unique constraint)
  async logWorkoutSet(
    clientId: string,
    workoutExerciseId: string,
    setNumber: number,
    repsCompleted: number,
    weightUsed: number,
    date: string = new Date().toISOString().split('T')[0]
  ) {
    const { data, error } = await supabase
      .from('workout_logs')
      .upsert({
        client_id: clientId,
        workout_exercise_id: workoutExerciseId,
        date: date,
        set_number: setNumber,
        reps_completed: repsCompleted,
        weight_used: weightUsed
      }, { onConflict: 'client_id, workout_exercise_id, date, set_number' })
      .select()
      .single()

    return { data, error }
  },

  // Admin: Get all logs for a specific client to view progress
  async getClientAllLogs(clientId: string) {
    const { data, error } = await supabase
      .from('workout_logs')
      .select(`
        *,
        workout_exercises (
          exercises (
            name,
            muscle
          )
        )
      `)
      .eq('client_id', clientId)
      .order('date', { ascending: false })
      .order('workout_exercise_id', { ascending: true })
      .order('set_number', { ascending: true })

    return { data, error }
  },

  // ----------------------------------------------------
  // Analytics
  // ----------------------------------------------------

  // Get aggregated workout volume analytics for charts
  async getWorkoutVolumeAnalytics(clientId: string) {
    const { data, error } = await supabase
      .from('workout_logs')
      .select('date, reps_completed, weight_used')
      .eq('client_id', clientId)
      .order('date', { ascending: true })

    if (error || !data) return { data: [], error }

    // Aggregate by date: Total Volume = sum(reps * weight)
    const aggregated = data.reduce((acc: Record<string, number>, log) => {
      const volume = (log.reps_completed || 0) * (log.weight_used || 0)
      acc[log.date] = (acc[log.date] || 0) + volume
      return acc
    }, {})

    const resultData = Object.keys(aggregated).map(date => ({
      date,
      volume: aggregated[date]
    }))

    return { data: resultData, error: null }
  }
}
