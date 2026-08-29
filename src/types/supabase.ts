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
          auth_user_id: string
          register_number: string
          name: string
          department: string
          year: string
          email: string
          role: 'admin' | 'student'
          must_change_password: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          auth_user_id: string
          register_number: string
          name: string
          department: string
          year: string
          email: string
          role?: 'admin' | 'student'
          must_change_password?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          auth_user_id?: string
          register_number?: string
          name?: string
          department?: string
          year?: string
          email?: string
          role?: 'admin' | 'student'
          must_change_password?: boolean
          updated_at?: string
        }
      }
      // Add other tables as needed for complete typing (aptitude_topics, programming_performance, predictions, etc.)
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}
