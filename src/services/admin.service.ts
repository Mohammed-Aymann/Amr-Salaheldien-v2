import { supabase } from '@/lib/supabase';

export const adminService = {
  async getDashboardStats() {
    // Total Clients
    const { count: clientsCount, error: clientsError } = await supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true })
      .eq('role', 'client');

    if (clientsError) console.error('Error fetching clients count:', clientsError);

    // Active Programs (Workouts assigned)
    const { count: workoutsCount, error: workoutsError } = await supabase
      .from('workouts')
      .select('*', { count: 'exact', head: true });

    if (workoutsError) console.error('Error fetching workouts count:', workoutsError);

    // Get 3 recent checkins that might need attention (or just recent users)
    const { data: needsAttention, error: attentionError } = await supabase
      .from('profiles')
      .select('id, full_name, avatar_url')
      .eq('role', 'client')
      .limit(3);

    if (attentionError) console.error('Error fetching attention profiles:', attentionError);

    return {
      totalClients: clientsCount || 0,
      activePrograms: workoutsCount || 0,
      needsAttention: needsAttention || [],
    };
  },

  async getGroupedPrograms() {
    // Fetch all workouts to group them by name
    const { data: workouts, error: workoutsError } = await supabase
      .from('workouts')
      .select('id, name, client_id');
      
    if (workoutsError) console.error('Error fetching workouts:', workoutsError);

    // Fetch all diets to group them by name
    const { data: diets, error: dietsError } = await supabase
      .from('diets')
      .select('id, name, client_id');

    if (dietsError) console.error('Error fetching diets:', dietsError);

    const workoutPlans: any[] = [];
    if (workouts) {
      const grouped = workouts.reduce((acc, w) => {
        if (!acc[w.name]) {
          acc[w.name] = { name: w.name, assignedTo: 0, clients: [] };
        }
        acc[w.name].assignedTo += 1;
        acc[w.name].clients.push(w.client_id);
        return acc;
      }, {} as any);
      
      Object.keys(grouped).forEach((key, index) => {
        workoutPlans.push({
          id: index + 1,
          name: key,
          description: "Assigned workout program",
          assignedTo: grouped[key].assignedTo,
          duration: "N/A",
          level: "Mixed",
          exercises: 0 // Would need deep fetch to count, keep simple for now
        });
      });
    }

    const dietPlans: any[] = [];
    if (diets) {
      const grouped = diets.reduce((acc, d) => {
        if (!acc[d.name]) {
          acc[d.name] = { name: d.name, assignedTo: 0, clients: [] };
        }
        acc[d.name].assignedTo += 1;
        acc[d.name].clients.push(d.client_id);
        return acc;
      }, {} as any);

      Object.keys(grouped).forEach((key, index) => {
        dietPlans.push({
          id: index + 1,
          name: key,
          description: "Assigned diet plan",
          assignedTo: grouped[key].assignedTo,
          macros: "Varies",
          meals: 0
        });
      });
    }

    return { workoutPlans, dietPlans };
  }
};
