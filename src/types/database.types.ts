export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          role: 'admin' | 'client'
          full_name: string | null
          phone: string | null
          avatar_url: string | null
          created_at: string
        }
        Insert: {
          id: string
          role?: 'admin' | 'client'
          full_name?: string | null
          phone?: string | null
          avatar_url?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          role?: 'admin' | 'client'
          full_name?: string | null
          phone?: string | null
          avatar_url?: string | null
          created_at?: string
        }
      }
      exercises: {
        Row: {
          id: number
          name: string
          muscle: string
          equipment: string | null
          created_at: string
        }
        Insert: {
          name: string
          muscle: string
          equipment?: string | null
        }
        Update: {
          name?: string
          muscle?: string
          equipment?: string | null
        }
      }
    }
  }
}
