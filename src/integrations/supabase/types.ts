export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      client_coaches: {
        Row: {
          client_id: string
          coach_id: string
          created_at: string
          id: string
        }
        ComputedFields: never
        Insert: {
          client_id: string
          coach_id: string
          created_at?: string
          id?: string
        }
        Update: {
          client_id?: string
          coach_id?: string
          created_at?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "client_coaches_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "client_coaches_coach_id_fkey"
            columns: ["coach_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      client_invites: {
        Row: {
          accepted_at: string | null
          accepted_by: string | null
          coach_id: string
          created_at: string
          email: string | null
          expires_at: string
          id: string
          status: string
          token: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          accepted_by?: string | null
          coach_id: string
          created_at?: string
          email?: string | null
          expires_at?: string
          id?: string
          status?: string
          token?: string
        }
        Update: {
          accepted_at?: string | null
          accepted_by?: string | null
          coach_id?: string
          created_at?: string
          email?: string | null
          expires_at?: string
          id?: string
          status?: string
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "client_invites_coach_id_fkey"
            columns: ["coach_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      exercises: {
        Row: {
          coach_id: string | null
          coaching_cue: string
          created_at: string
          default_reps: string
          default_sets: number
          id: string
          movement_pattern: Database["public"]["Enums"]["movement_pattern"]
          muscle_group: string
          name: string
          rest_seconds: number
          updated_at: string
          youtube_url: string
        }
        ComputedFields: never
        Insert: {
          coach_id?: string | null
          coaching_cue?: string
          created_at?: string
          default_reps?: string
          default_sets?: number
          id?: string
          movement_pattern: Database["public"]["Enums"]["movement_pattern"]
          muscle_group: string
          name: string
          rest_seconds?: number
          updated_at?: string
          youtube_url: string
        }
        Update: {
          coach_id?: string | null
          coaching_cue?: string
          created_at?: string
          default_reps?: string
          default_sets?: number
          id?: string
          movement_pattern?: Database["public"]["Enums"]["movement_pattern"]
          muscle_group?: string
          name?: string
          rest_seconds?: number
          updated_at?: string
          youtube_url?: string
        }
        Relationships: [
          {
            foreignKeyName: "exercises_coach_id_fkey"
            columns: ["coach_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          coaching_track: string
          created_at: string
          full_name: string
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          coaching_track?: string
          created_at?: string
          full_name?: string
          id: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          coaching_track?: string
          created_at?: string
          full_name?: string
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      recovery_logs: {
        Row: {
          adaptation_notes: string | null
          client_id: string
          coach_id: string
          completed_at: string
          duration_seconds: number
          id: string
          is_adapted_by_ai: boolean
          session_name: string
        }
        ComputedFields: never
        Insert: {
          adaptation_notes?: string | null
          client_id: string
          coach_id: string
          completed_at?: string
          duration_seconds?: number
          id?: string
          is_adapted_by_ai?: boolean
          session_name: string
        }
        Update: {
          adaptation_notes?: string | null
          client_id?: string
          coach_id?: string
          completed_at?: string
          duration_seconds?: number
          id?: string
          is_adapted_by_ai?: boolean
          session_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "recovery_logs_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recovery_logs_coach_id_fkey"
            columns: ["coach_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      set_logs: {
        Row: {
          assignment_id: string
          client_id: string
          coach_id: string
          completed_at: string
          id: string
          reps: number
          set_number: number
          weight: number
          workout_exercise_id: string
        }
        ComputedFields: never
        Insert: {
          assignment_id: string
          client_id: string
          coach_id: string
          completed_at?: string
          id?: string
          reps: number
          set_number: number
          weight?: number
          workout_exercise_id: string
        }
        Update: {
          assignment_id?: string
          client_id?: string
          coach_id?: string
          completed_at?: string
          id?: string
          reps?: number
          set_number?: number
          weight?: number
          workout_exercise_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "set_logs_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "workout_assignments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "set_logs_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "set_logs_coach_id_fkey"
            columns: ["coach_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "set_logs_workout_exercise_id_fkey"
            columns: ["workout_exercise_id"]
            isOneToOne: false
            referencedRelation: "workout_exercises"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      week_proposals: {
        Row: {
          client_id: string
          coach_id: string
          created_at: string
          id: string
          original_snapshot: NonNullable<Json>
          plan: Json | null
          request: NonNullable<Json>
          review_note: string
          reviewed_at: string | null
          status: string
          week_start: string
        }
        ComputedFields: never
        Insert: {
          client_id: string
          coach_id: string
          created_at?: string
          id?: string
          original_snapshot: NonNullable<Json>
          plan?: Json | null
          request: NonNullable<Json>
          review_note?: string
          reviewed_at?: string | null
          status?: string
          week_start: string
        }
        Update: {
          client_id?: string
          coach_id?: string
          created_at?: string
          id?: string
          original_snapshot?: NonNullable<Json>
          plan?: Json | null
          request?: NonNullable<Json>
          review_note?: string
          reviewed_at?: string | null
          status?: string
          week_start?: string
        }
        Relationships: [
          {
            foreignKeyName: "week_proposals_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "week_proposals_coach_id_fkey"
            columns: ["coach_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      workout_assignments: {
        Row: {
          adaptation_count: number
          adaptation_notes: string | null
          adapted_at: string | null
          adapted_session: Json | null
          ai_generation_pending: boolean
          assigned_date: string
          client_id: string
          coach_id: string
          created_at: string
          id: string
          is_adapted_by_ai: boolean
          needs_coach_review: boolean
          status: string
          workout_id: string
        }
        ComputedFields: never
        Insert: {
          adaptation_count?: number
          adaptation_notes?: string | null
          adapted_at?: string | null
          adapted_session?: Json | null
          ai_generation_pending?: boolean
          assigned_date: string
          client_id: string
          coach_id: string
          created_at?: string
          id?: string
          is_adapted_by_ai?: boolean
          needs_coach_review?: boolean
          status?: string
          workout_id: string
        }
        Update: {
          adaptation_count?: number
          adaptation_notes?: string | null
          adapted_at?: string | null
          adapted_session?: Json | null
          ai_generation_pending?: boolean
          assigned_date?: string
          client_id?: string
          coach_id?: string
          created_at?: string
          id?: string
          is_adapted_by_ai?: boolean
          needs_coach_review?: boolean
          status?: string
          workout_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workout_assignments_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workout_assignments_coach_id_fkey"
            columns: ["coach_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workout_assignments_workout_id_fkey"
            columns: ["workout_id"]
            isOneToOne: false
            referencedRelation: "workouts"
            referencedColumns: ["id"]
          },
        ]
      }
      workout_exercises: {
        Row: {
          created_at: string
          exercise_id: string
          id: string
          position: number
          reps: string
          rest_seconds: number
          sets: number
          workout_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          exercise_id: string
          id?: string
          position: number
          reps: string
          rest_seconds: number
          sets: number
          workout_id: string
        }
        Update: {
          created_at?: string
          exercise_id?: string
          id?: string
          position?: number
          reps?: string
          rest_seconds?: number
          sets?: number
          workout_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workout_exercises_exercise_id_fkey"
            columns: ["exercise_id"]
            isOneToOne: false
            referencedRelation: "exercises"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workout_exercises_workout_id_fkey"
            columns: ["workout_id"]
            isOneToOne: false
            referencedRelation: "workouts"
            referencedColumns: ["id"]
          },
        ]
      }
      workout_logs: {
        Row: {
          adaptation_notes: string | null
          assignment_id: string
          client_id: string
          coach_id: string
          completed_at: string
          duration_seconds: number
          id: string
          is_adapted_by_ai: boolean
        }
        ComputedFields: never
        Insert: {
          adaptation_notes?: string | null
          assignment_id: string
          client_id: string
          coach_id: string
          completed_at?: string
          duration_seconds?: number
          id?: string
          is_adapted_by_ai?: boolean
        }
        Update: {
          adaptation_notes?: string | null
          assignment_id?: string
          client_id?: string
          coach_id?: string
          completed_at?: string
          duration_seconds?: number
          id?: string
          is_adapted_by_ai?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "workout_logs_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "workout_assignments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workout_logs_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workout_logs_coach_id_fkey"
            columns: ["coach_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      workouts: {
        Row: {
          cardio_minutes: number
          coach_id: string
          created_at: string
          description: string
          estimated_minutes: number
          id: string
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cardio_minutes?: number
          coach_id: string
          created_at?: string
          description?: string
          estimated_minutes?: number
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          cardio_minutes?: number
          coach_id?: string
          created_at?: string
          description?: string
          estimated_minutes?: number
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "workouts_coach_id_fkey"
            columns: ["coach_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      client_activity_days: {
        Row: {
          activity_date: string | null
          client_id: string | null
          duration_seconds: number | null
          sessions: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      coach_client_stats: {
        Row: {
          ai_adaptations: number | null
          client_id: string | null
          coach_id: string | null
          weekly_assignments: number | null
          weekly_completions: number | null
        }
        ComputedFields: never
        Insert: {
          ai_adaptations?: never
          client_id?: string | null
          coach_id?: string | null
          weekly_assignments?: never
          weekly_completions?: never
        }
        Update: {
          ai_adaptations?: never
          client_id?: string | null
          coach_id?: string | null
          weekly_assignments?: never
          weekly_completions?: never
        }
        Relationships: [
          {
            foreignKeyName: "client_coaches_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "client_coaches_coach_id_fkey"
            columns: ["coach_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      complete_account_setup: {
        Args: {
          p_full_name: string
          p_invite_code?: string
          p_role: Database["public"]["Enums"]["app_role"]
        }
        Returns: Database["public"]["Enums"]["app_role"]
      }
      create_workout_plan: {
        Args: {
          p_assigned_date: string
          p_client_id: string
          p_description: string
          p_estimated_minutes: number
          p_items: Json
          p_name: string
        }
        Returns: string
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      provision_coaching_client: {
        Args: {
          p_client_id: string
          p_coach_id: string
          p_full_name: string
          p_track: string
        }
        Returns: undefined
      }
      review_week_proposal: {
        Args: {
          p_approve: boolean
          p_coach: string
          p_id: string
          p_note: string
        }
        Returns: undefined
      }
      save_client_adaptation: {
        Args: { p_assignment_id: string; p_notes: string }
        Returns: string
      }
      week_snapshot: {
        Args: { p_client: string; p_start: string }
        Returns: Json
      }
    }
    Enums: {
      app_role: "coach" | "client"
      movement_pattern:
        | "Squat"
        | "Hinge"
        | "Push"
        | "Pull"
        | "Carry"
        | "Core"
        | "Mobility"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["coach", "client"],
      movement_pattern: [
        "Squat",
        "Hinge",
        "Push",
        "Pull",
        "Carry",
        "Core",
        "Mobility",
      ],
    },
  },
} as const
