import { supabase } from '@/lib/supabase'

export const clientsService = {
  // Get all clients (profiles with role = 'client') and their data
  async getClients() {
    const { data, error } = await supabase
      .from('profiles')
      .select(`
        id,
        full_name,
        phone,
        role,
        created_at,
        clients_data (
          status,
          plan_type,
          join_date,
          current_weight,
          target_weight,
          start_weight,
          fitness_goal,
          experience_level,
          streak
        )
      `)
      .eq('role', 'client')
      .order('created_at', { ascending: false })

    return { data, error }
  },

  // Get a single client profile with all their data
  async getClient(clientId: string) {
    const { data, error } = await supabase
      .from('profiles')
      .select(`
        id,
        full_name,
        phone,
        avatar_url,
        created_at,
        clients_data (
          status,
          plan_type,
          join_date,
          age,
          height,
          start_weight,
          current_weight,
          target_weight,
          experience_level,
          fitness_goal,
          streak,
          notes,
          is_free_trial,
          trial_end_date,
          subscription_end_date
        )
      `)
      .eq('id', clientId)
      .single()

    return { data, error }
  },

  // Create or update client fitness data
  async updateClientData(clientId: string, updates: Record<string, any>) {
    const { data, error } = await supabase
      .from('clients_data')
      .upsert({ id: clientId, ...updates })
      .select()

    return { data, error }
  },

  async checkHasOnboarded(clientId: string) {
    const { data, error } = await supabase
      .from('clients_data')
      .select('id')
      .eq('id', clientId)
      .single()
      
    // If we have data and no error, user is onboarded
    return { hasOnboarded: !!data && !error }
  },

  // Delete a client (admin only) — removes clients_data row
  async deleteClient(clientId: string) {
    // Delete clients_data first (cascade should handle it, but be explicit)
    const { error: dataError } = await supabase
      .from('clients_data')
      .delete()
      .eq('id', clientId)

    if (dataError) return { error: dataError }

    // Delete profile
    const { error: profileError } = await supabase
      .from('profiles')
      .delete()
      .eq('id', clientId)

    return { error: profileError }
  },

  // Admin: update client profile info (name, phone)
  async adminUpdateClient(clientId: string, profileUpdates: Record<string, any>, dataUpdates: Record<string, any>) {
    const results = { profileError: null as any, dataError: null as any }

    if (Object.keys(profileUpdates).length > 0) {
      const { error } = await supabase
        .from('profiles')
        .update(profileUpdates)
        .eq('id', clientId)
      results.profileError = error
    }

    if (Object.keys(dataUpdates).length > 0) {
      const { error } = await supabase
        .from('clients_data')
        .upsert({ id: clientId, ...dataUpdates })
      results.dataError = error
    }

    return results
  },

  // Get all clients with Pending status
  async getPendingClients() {
    const { data, error } = await supabase
      .from('profiles')
      .select(`
        id,
        full_name,
        phone,
        created_at,
        clients_data!inner (
          status,
          age,
          height,
          start_weight,
          fitness_goal,
          experience_level,
          notes
        )
      `)
      .eq('role', 'client')
      .eq('clients_data.status', 'Pending')
      .order('created_at', { ascending: false })

    return { data, error }
  },

  // Approve a pending client
  async approveClient(clientId: string, planType: 'Free' | 'Silver' | 'Gold' | 'Premium', isFreeTrial: boolean) {
    const now = new Date()
    const subscriptionEnd = new Date()
    subscriptionEnd.setMonth(subscriptionEnd.getMonth() + 2) // 2 months subscription

    let trialEnd = null
    if (planType === 'Free' || isFreeTrial) {
      trialEnd = new Date()
      trialEnd.setMonth(trialEnd.getMonth() + 1) // 1 month free trial
      isFreeTrial = true
    }

    const { data, error } = await supabase
      .from('clients_data')
      .update({
        status: 'Active',
        plan_type: planType,
        is_free_trial: isFreeTrial,
        trial_end_date: trialEnd?.toISOString() || null,
        subscription_end_date: subscriptionEnd.toISOString(),
        join_date: now.toISOString()
      })
      .eq('id', clientId)
      .select()

    return { data, error }
  },

  // Reject a pending client (delete them)
  async rejectClient(clientId: string) {
    return this.deleteClient(clientId)
  },

  // Deactivate a client account
  async deactivateClient(clientId: string) {
    const { data, error } = await supabase
      .from('clients_data')
      .update({ status: 'Inactive' })
      .eq('id', clientId)
      .select()
    
    return { data, error }
  },

  // Reactivate a client account
  async reactivateClient(clientId: string) {
    const { data, error } = await supabase
      .from('clients_data')
      .update({ status: 'Active' })
      .eq('id', clientId)
      .select()
    
    return { data, error }
  },

  async renewSubscription(clientId: string, planType: 'Silver' | 'Gold' | 'Premium', months: number = 2) {
    const { data: currentData } = await supabase.from('clients_data').select('subscription_end_date').eq('id', clientId).single();
    
    let subscriptionEnd = new Date();
    if (currentData?.subscription_end_date) {
      const currentEnd = new Date(currentData.subscription_end_date);
      if (currentEnd > subscriptionEnd) {
        subscriptionEnd = currentEnd;
      }
    }
    
    subscriptionEnd.setMonth(subscriptionEnd.getMonth() + months);

    const { data, error } = await supabase
      .from('clients_data')
      .update({
        status: 'Active',
        plan_type: planType,
        subscription_end_date: subscriptionEnd.toISOString(),
        is_free_trial: false, // Renewal cancels any free trial
        trial_end_date: null
      })
      .eq('id', clientId)
      .select()
    
    return { data, error }
  }
}
