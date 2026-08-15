import { supabase } from '@/lib/supabase'

export type NotificationType = 'reminder' | 'system' | 'workout' | 'diet' | 'checkin'

export const notificationsService = {
  // Get all notifications for the current user
  async getUserNotifications(userId: string) {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(50) // Keep the UI clean by fetching only the last 50

    return { data, error }
  },

  // Get count of unread notifications
  async getUnreadCount(userId: string) {
    const { count, error } = await supabase
      .from('notifications')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('is_read', false)

    return { count, error }
  },

  // Create a new notification (Coach sending to client, or system reminder)
  async createNotification(
    userId: string,
    title: string,
    message: string,
    type: NotificationType,
    link?: string
  ) {
    const { data, error } = await supabase
      .from('notifications')
      .insert([{
        user_id: userId,
        title,
        message,
        type,
        link,
        is_read: false
      }])
      .select()
      .single()

    if (error) {
      console.error("🔥 Error creating notification in Supabase:", error)
    }

    return { data, error }
  },

  // Mark a single notification as read
  async markAsRead(notificationId: string) {
    const { data, error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', notificationId)
      .select()
      .single()

    return { data, error }
  },

  // Mark all notifications as read for a user
  async markAllAsRead(userId: string) {
    const { data, error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('user_id', userId)
      .eq('is_read', false)
      .select()

    return { data, error }
  },

  // Check if a specific type of reminder was sent recently (e.g. within 24 hours)
  async hasRecentReminder(userId: string, type: NotificationType, hours: number = 24) {
    const timeAgo = new Date(Date.now() - hours * 60 * 60 * 1000).toISOString()
    const { data, error } = await supabase
      .from('notifications')
      .select('id')
      .eq('user_id', userId)
      .eq('type', type)
      .gte('created_at', timeAgo)
      .limit(1)

    if (error || !data) return false
    return data.length > 0
  }
}
