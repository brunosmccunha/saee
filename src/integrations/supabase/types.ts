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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      course_disciplines: {
        Row: {
          course_semester_id: string | null
          created_at: string
          discipline_id: string
          id: string
        }
        Insert: {
          course_semester_id?: string | null
          created_at?: string
          discipline_id: string
          id?: string
        }
        Update: {
          course_semester_id?: string | null
          created_at?: string
          discipline_id?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_disciplines_course_semester_id_fkey"
            columns: ["course_semester_id"]
            isOneToOne: false
            referencedRelation: "course_semesters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_disciplines_discipline_id_fkey"
            columns: ["discipline_id"]
            isOneToOne: false
            referencedRelation: "disciplines"
            referencedColumns: ["id"]
          },
        ]
      }
      course_semesters: {
        Row: {
          active: boolean
          course_year_id: string
          created_at: string
          id: string
          semester: number
          turno: string[] | null
          updated_at: string
        }
        Insert: {
          active?: boolean
          course_year_id: string
          created_at?: string
          id?: string
          semester: number
          turno?: string[] | null
          updated_at?: string
        }
        Update: {
          active?: boolean
          course_year_id?: string
          created_at?: string
          id?: string
          semester?: number
          turno?: string[] | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_semesters_course_year_id_fkey"
            columns: ["course_year_id"]
            isOneToOne: false
            referencedRelation: "course_years"
            referencedColumns: ["id"]
          },
        ]
      }
      course_years: {
        Row: {
          active: boolean
          course_id: string
          created_at: string
          id: string
          updated_at: string
          year: number
        }
        Insert: {
          active?: boolean
          course_id: string
          created_at?: string
          id?: string
          updated_at?: string
          year: number
        }
        Update: {
          active?: boolean
          course_id?: string
          created_at?: string
          id?: string
          updated_at?: string
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "course_years_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      courses: {
        Row: {
          active: boolean
          coordenador_id: string | null
          created_at: string
          formacao: string | null
          group_id: string | null
          id: string
          name: string
          nivel: string | null
          updated_at: string
        }
        Insert: {
          active?: boolean
          coordenador_id?: string | null
          created_at?: string
          formacao?: string | null
          group_id?: string | null
          id?: string
          name: string
          nivel?: string | null
          updated_at?: string
        }
        Update: {
          active?: boolean
          coordenador_id?: string | null
          created_at?: string
          formacao?: string | null
          group_id?: string | null
          id?: string
          name?: string
          nivel?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "courses_coordenador_id_fkey"
            columns: ["coordenador_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "courses_coordenador_id_fkey"
            columns: ["coordenador_id"]
            isOneToOne: false
            referencedRelation: "users_with_active_bond"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "courses_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
        ]
      }
      disciplines: {
        Row: {
          active: boolean
          code: string
          created_at: string
          description: string | null
          group_id: string | null
          id: string
          name: string
          updated_at: string
        }
        Insert: {
          active?: boolean
          code: string
          created_at?: string
          description?: string | null
          group_id?: string | null
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          code?: string
          created_at?: string
          description?: string | null
          group_id?: string | null
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "disciplines_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
        ]
      }
      groups: {
        Row: {
          created_at: string
          id: string
          name: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      paee_modules: {
        Row: {
          completed: boolean
          created_at: string
          id: string
          last_updated_by: string | null
          module_data: Json
          module_number: number
          paee_id: string
          updated_at: string
        }
        Insert: {
          completed?: boolean
          created_at?: string
          id?: string
          last_updated_by?: string | null
          module_data?: Json
          module_number: number
          paee_id: string
          updated_at?: string
        }
        Update: {
          completed?: boolean
          created_at?: string
          id?: string
          last_updated_by?: string | null
          module_data?: Json
          module_number?: number
          paee_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "paee_modules_last_updated_by_fkey"
            columns: ["last_updated_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_modules_last_updated_by_fkey"
            columns: ["last_updated_by"]
            isOneToOne: false
            referencedRelation: "users_with_active_bond"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_modules_paee_id_fkey"
            columns: ["paee_id"]
            isOneToOne: false
            referencedRelation: "paees"
            referencedColumns: ["id"]
          },
        ]
      }
      paees: {
        Row: {
          course_semester_id: string | null
          created_at: string
          created_by: string | null
          group_id: string
          id: string
          status: string
          student_id: string
          updated_at: string
        }
        Insert: {
          course_semester_id?: string | null
          created_at?: string
          created_by?: string | null
          group_id: string
          id?: string
          status?: string
          student_id: string
          updated_at?: string
        }
        Update: {
          course_semester_id?: string | null
          created_at?: string
          created_by?: string | null
          group_id?: string
          id?: string
          status?: string
          student_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "paees_course_semester_id_fkey"
            columns: ["course_semester_id"]
            isOneToOne: false
            referencedRelation: "course_semesters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paees_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paees_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users_with_active_bond"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paees_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paees_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paees_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "users_with_active_bond"
            referencedColumns: ["id"]
          },
        ]
      }
      pei_modules: {
        Row: {
          completed: boolean
          created_at: string
          id: string
          last_updated_by: string | null
          module_data: Json
          module_number: number
          pei_id: string
          updated_at: string
        }
        Insert: {
          completed?: boolean
          created_at?: string
          id?: string
          last_updated_by?: string | null
          module_data?: Json
          module_number: number
          pei_id: string
          updated_at?: string
        }
        Update: {
          completed?: boolean
          created_at?: string
          id?: string
          last_updated_by?: string | null
          module_data?: Json
          module_number?: number
          pei_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pei_modules_last_updated_by_fkey"
            columns: ["last_updated_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pei_modules_last_updated_by_fkey"
            columns: ["last_updated_by"]
            isOneToOne: false
            referencedRelation: "users_with_active_bond"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pei_modules_pei_id_fkey"
            columns: ["pei_id"]
            isOneToOne: false
            referencedRelation: "peis"
            referencedColumns: ["id"]
          },
        ]
      }
      peis: {
        Row: {
          course_semester_id: string
          created_at: string
          created_by: string | null
          discipline_id: string
          id: string
          needs_pei: boolean
          paee_id: string
          status: string
          teacher_id: string
          updated_at: string
        }
        Insert: {
          course_semester_id: string
          created_at?: string
          created_by?: string | null
          discipline_id: string
          id?: string
          needs_pei?: boolean
          paee_id: string
          status?: string
          teacher_id: string
          updated_at?: string
        }
        Update: {
          course_semester_id?: string
          created_at?: string
          created_by?: string | null
          discipline_id?: string
          id?: string
          needs_pei?: boolean
          paee_id?: string
          status?: string
          teacher_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "peis_course_semester_id_fkey"
            columns: ["course_semester_id"]
            isOneToOne: false
            referencedRelation: "course_semesters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peis_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peis_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users_with_active_bond"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peis_discipline_id_fkey"
            columns: ["discipline_id"]
            isOneToOne: false
            referencedRelation: "disciplines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peis_paee_id_fkey"
            columns: ["paee_id"]
            isOneToOne: false
            referencedRelation: "paees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peis_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peis_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "users_with_active_bond"
            referencedColumns: ["id"]
          },
        ]
      }
      permissions: {
        Row: {
          created_at: string
          id: string
          permission: Database["public"]["Enums"]["permission_type"]
          profile_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          permission: Database["public"]["Enums"]["permission_type"]
          profile_id: string
        }
        Update: {
          created_at?: string
          id?: string
          permission?: Database["public"]["Enums"]["permission_type"]
          profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "permissions_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          group_id: string
          id: string
          name: string
          profile_type: Database["public"]["Enums"]["profile_type"]
          updated_at: string
        }
        Insert: {
          created_at?: string
          group_id: string
          id?: string
          name: string
          profile_type?: Database["public"]["Enums"]["profile_type"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          group_id?: string
          id?: string
          name?: string
          profile_type?: Database["public"]["Enums"]["profile_type"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
        ]
      }
      user_bonds: {
        Row: {
          active: boolean
          created_at: string
          id: string
          identifier: string
          type: string
          updated_at: string
          user_id: string
        }
        Insert: {
          active?: boolean
          created_at?: string
          id?: string
          identifier: string
          type: string
          updated_at?: string
          user_id: string
        }
        Update: {
          active?: boolean
          created_at?: string
          id?: string
          identifier?: string
          type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_bonds_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_bonds_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_with_active_bond"
            referencedColumns: ["id"]
          },
        ]
      }
      user_disciplines: {
        Row: {
          active: boolean
          created_at: string
          discipline_id: string | null
          group_id: string | null
          id: string
          role: string
          user_id: string | null
        }
        Insert: {
          active?: boolean
          created_at?: string
          discipline_id?: string | null
          group_id?: string | null
          id?: string
          role?: string
          user_id?: string | null
        }
        Update: {
          active?: boolean
          created_at?: string
          discipline_id?: string | null
          group_id?: string | null
          id?: string
          role?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "user_disciplines_discipline_id_fkey"
            columns: ["discipline_id"]
            isOneToOne: false
            referencedRelation: "disciplines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_disciplines_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_disciplines_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_disciplines_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_with_active_bond"
            referencedColumns: ["id"]
          },
        ]
      }
      user_profiles: {
        Row: {
          created_at: string
          id: string
          profile_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          profile_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          profile_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_profiles_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_with_active_bond"
            referencedColumns: ["id"]
          },
        ]
      }
      users: {
        Row: {
          birth_date: string | null
          created_at: string
          email: string
          id: string
          identifier: string
          name: string
          password_hash: string
          primary_bond_id: string | null
          responsible_id: string | null
          type: string
        }
        Insert: {
          birth_date?: string | null
          created_at?: string
          email: string
          id?: string
          identifier: string
          name: string
          password_hash: string
          primary_bond_id?: string | null
          responsible_id?: string | null
          type: string
        }
        Update: {
          birth_date?: string | null
          created_at?: string
          email?: string
          id?: string
          identifier?: string
          name?: string
          password_hash?: string
          primary_bond_id?: string | null
          responsible_id?: string | null
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "users_primary_bond_id_fkey"
            columns: ["primary_bond_id"]
            isOneToOne: false
            referencedRelation: "user_bonds"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_primary_bond_id_fkey"
            columns: ["primary_bond_id"]
            isOneToOne: false
            referencedRelation: "users_with_active_bond"
            referencedColumns: ["active_bond_id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "users_with_active_bond"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      users_with_active_bond: {
        Row: {
          active_bond_id: string | null
          active_identifier: string | null
          active_type: string | null
          birth_date: string | null
          bond_active: boolean | null
          created_at: string | null
          email: string | null
          id: string | null
          name: string | null
          password_hash: string | null
          primary_bond_id: string | null
          responsible_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "users_primary_bond_id_fkey"
            columns: ["primary_bond_id"]
            isOneToOne: false
            referencedRelation: "user_bonds"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_primary_bond_id_fkey"
            columns: ["primary_bond_id"]
            isOneToOne: false
            referencedRelation: "users_with_active_bond"
            referencedColumns: ["active_bond_id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "users_with_active_bond"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      add_all_menu_permissions: {
        Args: { target_profile_id: string }
        Returns: undefined
      }
      check_password_strength: {
        Args: { password: string }
        Returns: boolean
      }
      course_has_disciplines: {
        Args: { course_uuid: string }
        Returns: boolean
      }
      course_has_paees: {
        Args: { course_uuid: string }
        Returns: boolean
      }
      course_has_years: {
        Args: { course_uuid: string }
        Returns: boolean
      }
      discipline_has_teachers: {
        Args: { discipline_uuid: string }
        Returns: boolean
      }
      get_user_active_bond: {
        Args: { user_email: string }
        Returns: string
      }
      get_user_group_id: {
        Args: { user_email: string }
        Returns: string
      }
      is_global_admin: {
        Args: { user_email: string }
        Returns: boolean
      }
      is_group_admin: {
        Args: { target_group_id: string; user_email: string }
        Returns: boolean
      }
      is_system_admin: {
        Args: { user_email: string }
        Returns: boolean
      }
      semester_has_disciplines: {
        Args: { semester_uuid: string }
        Returns: boolean
      }
      switch_user_bond: {
        Args: { p_bond_id: string; p_user_id: string }
        Returns: boolean
      }
      user_is_student_in_course: {
        Args: { p_course_id: string; p_user_id: string }
        Returns: boolean
      }
      user_is_teacher_in_course: {
        Args: { p_course_id: string; p_user_id: string }
        Returns: boolean
      }
      year_has_semesters: {
        Args: { year_uuid: string }
        Returns: boolean
      }
    }
    Enums: {
      permission_type:
        | "view_dashboard"
        | "add_pei"
        | "edit_pei"
        | "delete_pei"
        | "view_pei"
        | "add_user"
        | "edit_user"
        | "delete_user"
        | "view_user"
        | "add_group"
        | "edit_group"
        | "delete_group"
        | "view_group"
        | "add_course"
        | "edit_course"
        | "delete_course"
        | "view_course"
        | "view_pei_module"
        | "generate_report"
        | "view_report"
        | "add_demand"
        | "edit_demand"
        | "delete_demand"
        | "view_demand"
        | "menu_dashboard"
        | "menu_pei"
        | "menu_users"
        | "menu_groups"
        | "menu_courses"
        | "menu_pei_modules"
        | "menu_reports"
        | "menu_demands"
        | "menu_settings"
      profile_type: "student" | "staff"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      permission_type: [
        "view_dashboard",
        "add_pei",
        "edit_pei",
        "delete_pei",
        "view_pei",
        "add_user",
        "edit_user",
        "delete_user",
        "view_user",
        "add_group",
        "edit_group",
        "delete_group",
        "view_group",
        "add_course",
        "edit_course",
        "delete_course",
        "view_course",
        "view_pei_module",
        "generate_report",
        "view_report",
        "add_demand",
        "edit_demand",
        "delete_demand",
        "view_demand",
        "menu_dashboard",
        "menu_pei",
        "menu_users",
        "menu_groups",
        "menu_courses",
        "menu_pei_modules",
        "menu_reports",
        "menu_demands",
        "menu_settings",
      ],
      profile_type: ["student", "staff"],
    },
  },
} as const
