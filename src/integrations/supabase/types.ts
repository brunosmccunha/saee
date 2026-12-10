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
      activation_attempts: {
        Row: {
          attempted_at: string
          code_hash: string
          id: string
          ip_address: unknown
          success: boolean | null
        }
        ComputedFields: never
        Insert: {
          attempted_at?: string
          code_hash: string
          id?: string
          ip_address: unknown
          success?: boolean | null
        }
        Update: {
          attempted_at?: string
          code_hash?: string
          id?: string
          ip_address?: unknown
          success?: boolean | null
        }
        Relationships: []
      }
      activation_codes: {
        Row: {
          code_hash: string | null
          created_at: string
          created_by: string
          expires_at: string
          id: string
          used_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code_hash?: string | null
          created_at?: string
          created_by: string
          expires_at?: string
          id?: string
          used_at?: string | null
          user_id: string
        }
        Update: {
          code_hash?: string | null
          created_at?: string
          created_by?: string
          expires_at?: string
          id?: string
          used_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "activation_codes_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "course_coordinators_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activation_codes_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "minor_students_without_responsible_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activation_codes_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "module_contributors_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activation_codes_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activation_codes_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "teachers_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activation_codes_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activation_codes_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users_pending_activation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activation_codes_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activation_codes_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "view_active_students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activation_codes_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "view_active_teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activation_codes_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "view_responsibles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activation_codes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "course_coordinators_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activation_codes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "minor_students_without_responsible_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activation_codes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "module_contributors_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activation_codes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activation_codes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "teachers_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activation_codes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activation_codes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_pending_activation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activation_codes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activation_codes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "view_active_students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activation_codes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "view_active_teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activation_codes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "view_responsibles"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: string
          created_at: string | null
          id: string
          new_data: Json | null
          old_data: Json | null
          record_id: string
          table_name: string
          user_email: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string | null
          id?: string
          new_data?: Json | null
          old_data?: Json | null
          record_id: string
          table_name: string
          user_email?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string | null
          id?: string
          new_data?: Json | null
          old_data?: Json | null
          record_id?: string
          table_name?: string
          user_email?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      course_disciplines: {
        Row: {
          active: boolean
          course_period_id: string | null
          created_at: string
          discipline_id: string
          id: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          course_period_id?: string | null
          created_at?: string
          discipline_id: string
          id?: string
        }
        Update: {
          active?: boolean
          course_period_id?: string | null
          created_at?: string
          discipline_id?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_disciplines_discipline_id_fkey"
            columns: ["discipline_id"]
            isOneToOne: false
            referencedRelation: "disciplines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_course_disciplines_period"
            columns: ["course_period_id"]
            isOneToOne: false
            referencedRelation: "course_periods"
            referencedColumns: ["id"]
          },
        ]
      }
      course_periods: {
        Row: {
          active: boolean
          course_id: string
          created_at: string
          id: string
          period_number: number
          period_type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          course_id: string
          created_at?: string
          id?: string
          period_number: number
          period_type?: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          course_id?: string
          created_at?: string
          id?: string
          period_number?: number
          period_type?: string
          updated_at?: string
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
        ComputedFields: never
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
            referencedRelation: "course_periods"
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
          turnos: string[] | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          coordenador_id?: string | null
          created_at?: string
          formacao?: string | null
          group_id?: string | null
          id?: string
          name: string
          nivel?: string | null
          turnos?: string[] | null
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
          turnos?: string[] | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "courses_coordenador_id_fkey"
            columns: ["coordenador_id"]
            isOneToOne: false
            referencedRelation: "course_coordinators_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "courses_coordenador_id_fkey"
            columns: ["coordenador_id"]
            isOneToOne: false
            referencedRelation: "minor_students_without_responsible_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "courses_coordenador_id_fkey"
            columns: ["coordenador_id"]
            isOneToOne: false
            referencedRelation: "module_contributors_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "courses_coordenador_id_fkey"
            columns: ["coordenador_id"]
            isOneToOne: false
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "courses_coordenador_id_fkey"
            columns: ["coordenador_id"]
            isOneToOne: false
            referencedRelation: "teachers_safe_list"
            referencedColumns: ["id"]
          },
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
            referencedRelation: "users_pending_activation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "courses_coordenador_id_fkey"
            columns: ["coordenador_id"]
            isOneToOne: false
            referencedRelation: "users_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "courses_coordenador_id_fkey"
            columns: ["coordenador_id"]
            isOneToOne: false
            referencedRelation: "view_active_students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "courses_coordenador_id_fkey"
            columns: ["coordenador_id"]
            isOneToOne: false
            referencedRelation: "view_active_teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "courses_coordenador_id_fkey"
            columns: ["coordenador_id"]
            isOneToOne: false
            referencedRelation: "view_responsibles"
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
      deadline_alerts: {
        Row: {
          atualizado_em: string | null
          coordenador_id: string | null
          criado_em: string | null
          dias_ate_vencimento: number | null
          id: string
          prazo_vencimento: string
          registro_id: string
          responsavel_id: string | null
          status: string
          tipo: string
        }
        ComputedFields: never
        Insert: {
          atualizado_em?: string | null
          coordenador_id?: string | null
          criado_em?: string | null
          dias_ate_vencimento?: number | null
          id?: string
          prazo_vencimento: string
          registro_id: string
          responsavel_id?: string | null
          status?: string
          tipo: string
        }
        Update: {
          atualizado_em?: string | null
          coordenador_id?: string | null
          criado_em?: string | null
          dias_ate_vencimento?: number | null
          id?: string
          prazo_vencimento?: string
          registro_id?: string
          responsavel_id?: string | null
          status?: string
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "deadline_alerts_coordenador_id_fkey"
            columns: ["coordenador_id"]
            isOneToOne: false
            referencedRelation: "course_coordinators_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deadline_alerts_coordenador_id_fkey"
            columns: ["coordenador_id"]
            isOneToOne: false
            referencedRelation: "minor_students_without_responsible_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deadline_alerts_coordenador_id_fkey"
            columns: ["coordenador_id"]
            isOneToOne: false
            referencedRelation: "module_contributors_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deadline_alerts_coordenador_id_fkey"
            columns: ["coordenador_id"]
            isOneToOne: false
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deadline_alerts_coordenador_id_fkey"
            columns: ["coordenador_id"]
            isOneToOne: false
            referencedRelation: "teachers_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deadline_alerts_coordenador_id_fkey"
            columns: ["coordenador_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deadline_alerts_coordenador_id_fkey"
            columns: ["coordenador_id"]
            isOneToOne: false
            referencedRelation: "users_pending_activation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deadline_alerts_coordenador_id_fkey"
            columns: ["coordenador_id"]
            isOneToOne: false
            referencedRelation: "users_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deadline_alerts_coordenador_id_fkey"
            columns: ["coordenador_id"]
            isOneToOne: false
            referencedRelation: "view_active_students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deadline_alerts_coordenador_id_fkey"
            columns: ["coordenador_id"]
            isOneToOne: false
            referencedRelation: "view_active_teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deadline_alerts_coordenador_id_fkey"
            columns: ["coordenador_id"]
            isOneToOne: false
            referencedRelation: "view_responsibles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deadline_alerts_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "course_coordinators_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deadline_alerts_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "minor_students_without_responsible_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deadline_alerts_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "module_contributors_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deadline_alerts_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deadline_alerts_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "teachers_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deadline_alerts_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deadline_alerts_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "users_pending_activation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deadline_alerts_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "users_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deadline_alerts_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "view_active_students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deadline_alerts_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "view_active_teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deadline_alerts_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "view_responsibles"
            referencedColumns: ["id"]
          },
        ]
      }
      demands: {
        Row: {
          assigned_to: string | null
          completed_at: string | null
          created_at: string | null
          created_by: string | null
          description: string | null
          due_date: string | null
          group_id: string | null
          id: string
          paee_id: string | null
          pea_id: string | null
          pei_id: string | null
          priority: Database["public"]["Enums"]["demand_priority"]
          status: Database["public"]["Enums"]["demand_status"]
          title: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          completed_at?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          due_date?: string | null
          group_id?: string | null
          id?: string
          paee_id?: string | null
          pea_id?: string | null
          pei_id?: string | null
          priority?: Database["public"]["Enums"]["demand_priority"]
          status?: Database["public"]["Enums"]["demand_status"]
          title: string
          updated_at?: string | null
        }
        Update: {
          assigned_to?: string | null
          completed_at?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          due_date?: string | null
          group_id?: string | null
          id?: string
          paee_id?: string | null
          pea_id?: string | null
          pei_id?: string | null
          priority?: Database["public"]["Enums"]["demand_priority"]
          status?: Database["public"]["Enums"]["demand_status"]
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "demands_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "course_coordinators_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demands_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "minor_students_without_responsible_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demands_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "module_contributors_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demands_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demands_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "teachers_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demands_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demands_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "users_pending_activation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demands_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "users_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demands_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "view_active_students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demands_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "view_active_teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demands_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "view_responsibles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demands_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "course_coordinators_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demands_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "minor_students_without_responsible_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demands_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "module_contributors_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demands_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demands_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "teachers_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demands_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demands_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users_pending_activation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demands_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demands_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "view_active_students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demands_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "view_active_teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demands_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "view_responsibles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demands_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demands_paee_id_fkey"
            columns: ["paee_id"]
            isOneToOne: false
            referencedRelation: "paees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demands_paee_id_fkey"
            columns: ["paee_id"]
            isOneToOne: false
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["paee_id"]
          },
          {
            foreignKeyName: "demands_pea_id_fkey"
            columns: ["pea_id"]
            isOneToOne: false
            referencedRelation: "peas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demands_pea_id_fkey"
            columns: ["pea_id"]
            isOneToOne: false
            referencedRelation: "rai_full_data"
            referencedColumns: ["pea_id_full"]
          },
          {
            foreignKeyName: "demands_pei_id_fkey"
            columns: ["pei_id"]
            isOneToOne: false
            referencedRelation: "peis"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demands_pei_id_fkey"
            columns: ["pei_id"]
            isOneToOne: false
            referencedRelation: "rai_full_data"
            referencedColumns: ["pei_id"]
          },
        ]
      }
      disciplines: {
        Row: {
          active: boolean
          created_at: string
          description: string | null
          group_id: string | null
          id: string
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          description?: string | null
          group_id?: string | null
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          active?: boolean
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
      document_comments: {
        Row: {
          comment: string
          created_at: string | null
          document_id: string
          document_type: string
          id: string
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          comment: string
          created_at?: string | null
          document_id: string
          document_type: string
          id?: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          comment?: string
          created_at?: string | null
          document_id?: string
          document_type?: string
          id?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "document_comments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "course_coordinators_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_comments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "minor_students_without_responsible_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_comments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "module_contributors_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_comments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_comments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "teachers_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_comments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_comments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_pending_activation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_comments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_comments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "view_active_students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_comments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "view_active_teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_comments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "view_responsibles"
            referencedColumns: ["id"]
          },
        ]
      }
      groups: {
        Row: {
          created_at: string
          id: string
          is_protected: boolean | null
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_protected?: boolean | null
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_protected?: boolean | null
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      module_edit_history: {
        Row: {
          created_at: string | null
          edited_at: string | null
          editor_id: string
          fields_edited: Json | null
          id: string
          module_id: string
          module_type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          edited_at?: string | null
          editor_id: string
          fields_edited?: Json | null
          id?: string
          module_id: string
          module_type: string
        }
        Update: {
          created_at?: string | null
          edited_at?: string | null
          editor_id?: string
          fields_edited?: Json | null
          id?: string
          module_id?: string
          module_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "module_edit_history_editor_id_fkey"
            columns: ["editor_id"]
            isOneToOne: false
            referencedRelation: "course_coordinators_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "module_edit_history_editor_id_fkey"
            columns: ["editor_id"]
            isOneToOne: false
            referencedRelation: "minor_students_without_responsible_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "module_edit_history_editor_id_fkey"
            columns: ["editor_id"]
            isOneToOne: false
            referencedRelation: "module_contributors_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "module_edit_history_editor_id_fkey"
            columns: ["editor_id"]
            isOneToOne: false
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "module_edit_history_editor_id_fkey"
            columns: ["editor_id"]
            isOneToOne: false
            referencedRelation: "teachers_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "module_edit_history_editor_id_fkey"
            columns: ["editor_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "module_edit_history_editor_id_fkey"
            columns: ["editor_id"]
            isOneToOne: false
            referencedRelation: "users_pending_activation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "module_edit_history_editor_id_fkey"
            columns: ["editor_id"]
            isOneToOne: false
            referencedRelation: "users_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "module_edit_history_editor_id_fkey"
            columns: ["editor_id"]
            isOneToOne: false
            referencedRelation: "view_active_students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "module_edit_history_editor_id_fkey"
            columns: ["editor_id"]
            isOneToOne: false
            referencedRelation: "view_active_teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "module_edit_history_editor_id_fkey"
            columns: ["editor_id"]
            isOneToOne: false
            referencedRelation: "view_responsibles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          archived: boolean
          archived_at: string | null
          archived_by: string | null
          comment_id: string | null
          created_at: string | null
          document_id: string | null
          document_type: string | null
          id: string
          message: string
          metadata: Json | null
          read: boolean | null
          title: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          archived?: boolean
          archived_at?: string | null
          archived_by?: string | null
          comment_id?: string | null
          created_at?: string | null
          document_id?: string | null
          document_type?: string | null
          id?: string
          message: string
          metadata?: Json | null
          read?: boolean | null
          title: string
          type: string
          user_id: string
        }
        Update: {
          archived?: boolean
          archived_at?: string | null
          archived_by?: string | null
          comment_id?: string | null
          created_at?: string | null
          document_id?: string | null
          document_type?: string | null
          id?: string
          message?: string
          metadata?: Json | null
          read?: boolean | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_archived_by_fkey"
            columns: ["archived_by"]
            isOneToOne: false
            referencedRelation: "course_coordinators_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_archived_by_fkey"
            columns: ["archived_by"]
            isOneToOne: false
            referencedRelation: "minor_students_without_responsible_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_archived_by_fkey"
            columns: ["archived_by"]
            isOneToOne: false
            referencedRelation: "module_contributors_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_archived_by_fkey"
            columns: ["archived_by"]
            isOneToOne: false
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_archived_by_fkey"
            columns: ["archived_by"]
            isOneToOne: false
            referencedRelation: "teachers_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_archived_by_fkey"
            columns: ["archived_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_archived_by_fkey"
            columns: ["archived_by"]
            isOneToOne: false
            referencedRelation: "users_pending_activation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_archived_by_fkey"
            columns: ["archived_by"]
            isOneToOne: false
            referencedRelation: "users_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_archived_by_fkey"
            columns: ["archived_by"]
            isOneToOne: false
            referencedRelation: "view_active_students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_archived_by_fkey"
            columns: ["archived_by"]
            isOneToOne: false
            referencedRelation: "view_active_teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_archived_by_fkey"
            columns: ["archived_by"]
            isOneToOne: false
            referencedRelation: "view_responsibles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_comment_id_fkey"
            columns: ["comment_id"]
            isOneToOne: false
            referencedRelation: "document_comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "course_coordinators_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "minor_students_without_responsible_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "module_contributors_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "teachers_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_pending_activation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "view_active_students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "view_active_teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "view_responsibles"
            referencedColumns: ["id"]
          },
        ]
      }
      paee_access_log: {
        Row: {
          access_type: string
          accessed_at: string
          accessed_by: string
          accessed_by_email: string | null
          id: string
          ip_address: unknown
          paee_id: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          access_type: string
          accessed_at?: string
          accessed_by: string
          accessed_by_email?: string | null
          id?: string
          ip_address?: unknown
          paee_id: string
          user_agent?: string | null
        }
        Update: {
          access_type?: string
          accessed_at?: string
          accessed_by?: string
          accessed_by_email?: string | null
          id?: string
          ip_address?: unknown
          paee_id?: string
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "paee_access_log_paee_id_fkey"
            columns: ["paee_id"]
            isOneToOne: false
            referencedRelation: "paees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_access_log_paee_id_fkey"
            columns: ["paee_id"]
            isOneToOne: false
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["paee_id"]
          },
        ]
      }
      paee_authorization_history: {
        Row: {
          authorization_date: string
          authorized: boolean
          authorized_by: string
          authorizer_age_at_time: number
          authorizer_type: string
          authorizer_was_minor: boolean
          created_at: string | null
          id: string
          notes: string | null
          paee_id: string
        }
        ComputedFields: never
        Insert: {
          authorization_date?: string
          authorized: boolean
          authorized_by: string
          authorizer_age_at_time: number
          authorizer_type: string
          authorizer_was_minor: boolean
          created_at?: string | null
          id?: string
          notes?: string | null
          paee_id: string
        }
        Update: {
          authorization_date?: string
          authorized?: boolean
          authorized_by?: string
          authorizer_age_at_time?: number
          authorizer_type?: string
          authorizer_was_minor?: boolean
          created_at?: string | null
          id?: string
          notes?: string | null
          paee_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "paee_authorization_history_authorized_by_fkey"
            columns: ["authorized_by"]
            isOneToOne: false
            referencedRelation: "course_coordinators_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_history_authorized_by_fkey"
            columns: ["authorized_by"]
            isOneToOne: false
            referencedRelation: "minor_students_without_responsible_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_history_authorized_by_fkey"
            columns: ["authorized_by"]
            isOneToOne: false
            referencedRelation: "module_contributors_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_history_authorized_by_fkey"
            columns: ["authorized_by"]
            isOneToOne: false
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_history_authorized_by_fkey"
            columns: ["authorized_by"]
            isOneToOne: false
            referencedRelation: "teachers_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_history_authorized_by_fkey"
            columns: ["authorized_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_history_authorized_by_fkey"
            columns: ["authorized_by"]
            isOneToOne: false
            referencedRelation: "users_pending_activation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_history_authorized_by_fkey"
            columns: ["authorized_by"]
            isOneToOne: false
            referencedRelation: "users_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_history_authorized_by_fkey"
            columns: ["authorized_by"]
            isOneToOne: false
            referencedRelation: "view_active_students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_history_authorized_by_fkey"
            columns: ["authorized_by"]
            isOneToOne: false
            referencedRelation: "view_active_teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_history_authorized_by_fkey"
            columns: ["authorized_by"]
            isOneToOne: false
            referencedRelation: "view_responsibles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_history_paee_id_fkey"
            columns: ["paee_id"]
            isOneToOne: false
            referencedRelation: "paees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_history_paee_id_fkey"
            columns: ["paee_id"]
            isOneToOne: false
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["paee_id"]
          },
        ]
      }
      paee_authorization_requests: {
        Row: {
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          confirmed_at: string | null
          confirmed_by: string | null
          created_at: string | null
          id: string
          paee_id: string
          requested_at: string | null
          requested_by: string
          responded_at: string | null
          responded_by: string | null
          response: string | null
          response_data: Json | null
          status: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          cancel_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          confirmed_at?: string | null
          confirmed_by?: string | null
          created_at?: string | null
          id?: string
          paee_id: string
          requested_at?: string | null
          requested_by: string
          responded_at?: string | null
          responded_by?: string | null
          response?: string | null
          response_data?: Json | null
          status?: string
          updated_at?: string | null
        }
        Update: {
          cancel_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          confirmed_at?: string | null
          confirmed_by?: string | null
          created_at?: string | null
          id?: string
          paee_id?: string
          requested_at?: string | null
          requested_by?: string
          responded_at?: string | null
          responded_by?: string | null
          response?: string | null
          response_data?: Json | null
          status?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "paee_authorization_requests_cancelled_by_fkey"
            columns: ["cancelled_by"]
            isOneToOne: false
            referencedRelation: "course_coordinators_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_requests_cancelled_by_fkey"
            columns: ["cancelled_by"]
            isOneToOne: false
            referencedRelation: "minor_students_without_responsible_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_requests_cancelled_by_fkey"
            columns: ["cancelled_by"]
            isOneToOne: false
            referencedRelation: "module_contributors_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_requests_cancelled_by_fkey"
            columns: ["cancelled_by"]
            isOneToOne: false
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_requests_cancelled_by_fkey"
            columns: ["cancelled_by"]
            isOneToOne: false
            referencedRelation: "teachers_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_requests_cancelled_by_fkey"
            columns: ["cancelled_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_requests_cancelled_by_fkey"
            columns: ["cancelled_by"]
            isOneToOne: false
            referencedRelation: "users_pending_activation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_requests_cancelled_by_fkey"
            columns: ["cancelled_by"]
            isOneToOne: false
            referencedRelation: "users_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_requests_cancelled_by_fkey"
            columns: ["cancelled_by"]
            isOneToOne: false
            referencedRelation: "view_active_students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_requests_cancelled_by_fkey"
            columns: ["cancelled_by"]
            isOneToOne: false
            referencedRelation: "view_active_teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_requests_cancelled_by_fkey"
            columns: ["cancelled_by"]
            isOneToOne: false
            referencedRelation: "view_responsibles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_requests_confirmed_by_fkey"
            columns: ["confirmed_by"]
            isOneToOne: false
            referencedRelation: "course_coordinators_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_requests_confirmed_by_fkey"
            columns: ["confirmed_by"]
            isOneToOne: false
            referencedRelation: "minor_students_without_responsible_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_requests_confirmed_by_fkey"
            columns: ["confirmed_by"]
            isOneToOne: false
            referencedRelation: "module_contributors_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_requests_confirmed_by_fkey"
            columns: ["confirmed_by"]
            isOneToOne: false
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_requests_confirmed_by_fkey"
            columns: ["confirmed_by"]
            isOneToOne: false
            referencedRelation: "teachers_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_requests_confirmed_by_fkey"
            columns: ["confirmed_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_requests_confirmed_by_fkey"
            columns: ["confirmed_by"]
            isOneToOne: false
            referencedRelation: "users_pending_activation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_requests_confirmed_by_fkey"
            columns: ["confirmed_by"]
            isOneToOne: false
            referencedRelation: "users_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_requests_confirmed_by_fkey"
            columns: ["confirmed_by"]
            isOneToOne: false
            referencedRelation: "view_active_students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_requests_confirmed_by_fkey"
            columns: ["confirmed_by"]
            isOneToOne: false
            referencedRelation: "view_active_teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_requests_confirmed_by_fkey"
            columns: ["confirmed_by"]
            isOneToOne: false
            referencedRelation: "view_responsibles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_requests_paee_id_fkey"
            columns: ["paee_id"]
            isOneToOne: false
            referencedRelation: "paees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_requests_paee_id_fkey"
            columns: ["paee_id"]
            isOneToOne: false
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["paee_id"]
          },
          {
            foreignKeyName: "paee_authorization_requests_requested_by_fkey"
            columns: ["requested_by"]
            isOneToOne: false
            referencedRelation: "course_coordinators_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_requests_requested_by_fkey"
            columns: ["requested_by"]
            isOneToOne: false
            referencedRelation: "minor_students_without_responsible_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_requests_requested_by_fkey"
            columns: ["requested_by"]
            isOneToOne: false
            referencedRelation: "module_contributors_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_requests_requested_by_fkey"
            columns: ["requested_by"]
            isOneToOne: false
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_requests_requested_by_fkey"
            columns: ["requested_by"]
            isOneToOne: false
            referencedRelation: "teachers_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_requests_requested_by_fkey"
            columns: ["requested_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_requests_requested_by_fkey"
            columns: ["requested_by"]
            isOneToOne: false
            referencedRelation: "users_pending_activation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_requests_requested_by_fkey"
            columns: ["requested_by"]
            isOneToOne: false
            referencedRelation: "users_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_requests_requested_by_fkey"
            columns: ["requested_by"]
            isOneToOne: false
            referencedRelation: "view_active_students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_requests_requested_by_fkey"
            columns: ["requested_by"]
            isOneToOne: false
            referencedRelation: "view_active_teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_requests_requested_by_fkey"
            columns: ["requested_by"]
            isOneToOne: false
            referencedRelation: "view_responsibles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_requests_responded_by_fkey"
            columns: ["responded_by"]
            isOneToOne: false
            referencedRelation: "course_coordinators_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_requests_responded_by_fkey"
            columns: ["responded_by"]
            isOneToOne: false
            referencedRelation: "minor_students_without_responsible_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_requests_responded_by_fkey"
            columns: ["responded_by"]
            isOneToOne: false
            referencedRelation: "module_contributors_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_requests_responded_by_fkey"
            columns: ["responded_by"]
            isOneToOne: false
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_requests_responded_by_fkey"
            columns: ["responded_by"]
            isOneToOne: false
            referencedRelation: "teachers_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_requests_responded_by_fkey"
            columns: ["responded_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_requests_responded_by_fkey"
            columns: ["responded_by"]
            isOneToOne: false
            referencedRelation: "users_pending_activation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_requests_responded_by_fkey"
            columns: ["responded_by"]
            isOneToOne: false
            referencedRelation: "users_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_requests_responded_by_fkey"
            columns: ["responded_by"]
            isOneToOne: false
            referencedRelation: "view_active_students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_requests_responded_by_fkey"
            columns: ["responded_by"]
            isOneToOne: false
            referencedRelation: "view_active_teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_authorization_requests_responded_by_fkey"
            columns: ["responded_by"]
            isOneToOne: false
            referencedRelation: "view_responsibles"
            referencedColumns: ["id"]
          },
        ]
      }
      paee_modules: {
        Row: {
          completed: boolean
          created_at: string
          id: string
          last_updated_by: string | null
          module_data: NonNullable<Json>
          module_number: number
          paee_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean
          created_at?: string
          id?: string
          last_updated_by?: string | null
          module_data?: NonNullable<Json>
          module_number: number
          paee_id: string
          updated_at?: string
        }
        Update: {
          completed?: boolean
          created_at?: string
          id?: string
          last_updated_by?: string | null
          module_data?: NonNullable<Json>
          module_number?: number
          paee_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "paee_modules_last_updated_by_fkey"
            columns: ["last_updated_by"]
            isOneToOne: false
            referencedRelation: "course_coordinators_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_modules_last_updated_by_fkey"
            columns: ["last_updated_by"]
            isOneToOne: false
            referencedRelation: "minor_students_without_responsible_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_modules_last_updated_by_fkey"
            columns: ["last_updated_by"]
            isOneToOne: false
            referencedRelation: "module_contributors_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_modules_last_updated_by_fkey"
            columns: ["last_updated_by"]
            isOneToOne: false
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_modules_last_updated_by_fkey"
            columns: ["last_updated_by"]
            isOneToOne: false
            referencedRelation: "teachers_safe_list"
            referencedColumns: ["id"]
          },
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
            referencedRelation: "users_pending_activation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_modules_last_updated_by_fkey"
            columns: ["last_updated_by"]
            isOneToOne: false
            referencedRelation: "users_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_modules_last_updated_by_fkey"
            columns: ["last_updated_by"]
            isOneToOne: false
            referencedRelation: "view_active_students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_modules_last_updated_by_fkey"
            columns: ["last_updated_by"]
            isOneToOne: false
            referencedRelation: "view_active_teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_modules_last_updated_by_fkey"
            columns: ["last_updated_by"]
            isOneToOne: false
            referencedRelation: "view_responsibles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_modules_paee_id_fkey"
            columns: ["paee_id"]
            isOneToOne: false
            referencedRelation: "paees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paee_modules_paee_id_fkey"
            columns: ["paee_id"]
            isOneToOne: false
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["paee_id"]
          },
        ]
      }
      paees: {
        Row: {
          authorization_status: string | null
          created_at: string
          created_by: string
          group_id: string
          id: string
          last_authorization_change: string | null
          refusal_declaration_data: Json | null
          requires_reauthorization: boolean | null
          status: string
          student_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          authorization_status?: string | null
          created_at?: string
          created_by?: string
          group_id: string
          id?: string
          last_authorization_change?: string | null
          refusal_declaration_data?: Json | null
          requires_reauthorization?: boolean | null
          status?: string
          student_id: string
          updated_at?: string
        }
        Update: {
          authorization_status?: string | null
          created_at?: string
          created_by?: string
          group_id?: string
          id?: string
          last_authorization_change?: string | null
          refusal_declaration_data?: Json | null
          requires_reauthorization?: boolean | null
          status?: string
          student_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "paees_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "course_coordinators_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paees_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "minor_students_without_responsible_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paees_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "module_contributors_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paees_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paees_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "teachers_safe_list"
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
            referencedRelation: "users_pending_activation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paees_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paees_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "view_active_students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paees_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "view_active_teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paees_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "view_responsibles"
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
            isOneToOne: true
            referencedRelation: "course_coordinators_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paees_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: true
            referencedRelation: "minor_students_without_responsible_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paees_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: true
            referencedRelation: "module_contributors_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paees_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: true
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paees_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: true
            referencedRelation: "teachers_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paees_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paees_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: true
            referencedRelation: "users_pending_activation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paees_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: true
            referencedRelation: "users_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paees_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: true
            referencedRelation: "view_active_students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paees_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: true
            referencedRelation: "view_active_teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paees_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: true
            referencedRelation: "view_responsibles"
            referencedColumns: ["id"]
          },
        ]
      }
      password_recovery_requests: {
        Row: {
          handled_at: string | null
          handled_by: string | null
          id: string
          notes: string | null
          request_ip: unknown
          requested_at: string | null
          status: string | null
          user_identifier: string
        }
        ComputedFields: never
        Insert: {
          handled_at?: string | null
          handled_by?: string | null
          id?: string
          notes?: string | null
          request_ip?: unknown
          requested_at?: string | null
          status?: string | null
          user_identifier: string
        }
        Update: {
          handled_at?: string | null
          handled_by?: string | null
          id?: string
          notes?: string | null
          request_ip?: unknown
          requested_at?: string | null
          status?: string | null
          user_identifier?: string
        }
        Relationships: [
          {
            foreignKeyName: "password_recovery_requests_handled_by_fkey"
            columns: ["handled_by"]
            isOneToOne: false
            referencedRelation: "course_coordinators_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "password_recovery_requests_handled_by_fkey"
            columns: ["handled_by"]
            isOneToOne: false
            referencedRelation: "minor_students_without_responsible_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "password_recovery_requests_handled_by_fkey"
            columns: ["handled_by"]
            isOneToOne: false
            referencedRelation: "module_contributors_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "password_recovery_requests_handled_by_fkey"
            columns: ["handled_by"]
            isOneToOne: false
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "password_recovery_requests_handled_by_fkey"
            columns: ["handled_by"]
            isOneToOne: false
            referencedRelation: "teachers_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "password_recovery_requests_handled_by_fkey"
            columns: ["handled_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "password_recovery_requests_handled_by_fkey"
            columns: ["handled_by"]
            isOneToOne: false
            referencedRelation: "users_pending_activation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "password_recovery_requests_handled_by_fkey"
            columns: ["handled_by"]
            isOneToOne: false
            referencedRelation: "users_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "password_recovery_requests_handled_by_fkey"
            columns: ["handled_by"]
            isOneToOne: false
            referencedRelation: "view_active_students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "password_recovery_requests_handled_by_fkey"
            columns: ["handled_by"]
            isOneToOne: false
            referencedRelation: "view_active_teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "password_recovery_requests_handled_by_fkey"
            columns: ["handled_by"]
            isOneToOne: false
            referencedRelation: "view_responsibles"
            referencedColumns: ["id"]
          },
        ]
      }
      pea_modules: {
        Row: {
          completed: boolean
          created_at: string
          id: string
          last_updated_by: string | null
          module_data: NonNullable<Json>
          module_number: number
          pea_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean
          created_at?: string
          id?: string
          last_updated_by?: string | null
          module_data?: NonNullable<Json>
          module_number?: number
          pea_id: string
          updated_at?: string
        }
        Update: {
          completed?: boolean
          created_at?: string
          id?: string
          last_updated_by?: string | null
          module_data?: NonNullable<Json>
          module_number?: number
          pea_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pea_modules_last_updated_by_fkey"
            columns: ["last_updated_by"]
            isOneToOne: false
            referencedRelation: "course_coordinators_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pea_modules_last_updated_by_fkey"
            columns: ["last_updated_by"]
            isOneToOne: false
            referencedRelation: "minor_students_without_responsible_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pea_modules_last_updated_by_fkey"
            columns: ["last_updated_by"]
            isOneToOne: false
            referencedRelation: "module_contributors_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pea_modules_last_updated_by_fkey"
            columns: ["last_updated_by"]
            isOneToOne: false
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pea_modules_last_updated_by_fkey"
            columns: ["last_updated_by"]
            isOneToOne: false
            referencedRelation: "teachers_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pea_modules_last_updated_by_fkey"
            columns: ["last_updated_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pea_modules_last_updated_by_fkey"
            columns: ["last_updated_by"]
            isOneToOne: false
            referencedRelation: "users_pending_activation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pea_modules_last_updated_by_fkey"
            columns: ["last_updated_by"]
            isOneToOne: false
            referencedRelation: "users_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pea_modules_last_updated_by_fkey"
            columns: ["last_updated_by"]
            isOneToOne: false
            referencedRelation: "view_active_students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pea_modules_last_updated_by_fkey"
            columns: ["last_updated_by"]
            isOneToOne: false
            referencedRelation: "view_active_teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pea_modules_last_updated_by_fkey"
            columns: ["last_updated_by"]
            isOneToOne: false
            referencedRelation: "view_responsibles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pea_modules_pea_id_fkey"
            columns: ["pea_id"]
            isOneToOne: false
            referencedRelation: "peas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pea_modules_pea_id_fkey"
            columns: ["pea_id"]
            isOneToOne: false
            referencedRelation: "rai_full_data"
            referencedColumns: ["pea_id_full"]
          },
        ]
      }
      pea_rai_comments: {
        Row: {
          comment: string
          created_at: string | null
          id: string
          pea_id: string | null
          rai_id: string | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          comment: string
          created_at?: string | null
          id?: string
          pea_id?: string | null
          rai_id?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          comment?: string
          created_at?: string | null
          id?: string
          pea_id?: string | null
          rai_id?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pea_rai_comments_pea_id_fkey"
            columns: ["pea_id"]
            isOneToOne: false
            referencedRelation: "peas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pea_rai_comments_pea_id_fkey"
            columns: ["pea_id"]
            isOneToOne: false
            referencedRelation: "rai_full_data"
            referencedColumns: ["pea_id_full"]
          },
          {
            foreignKeyName: "pea_rai_comments_rai_id_fkey"
            columns: ["rai_id"]
            isOneToOne: false
            referencedRelation: "rai_full_data"
            referencedColumns: ["rai_id"]
          },
          {
            foreignKeyName: "pea_rai_comments_rai_id_fkey"
            columns: ["rai_id"]
            isOneToOne: false
            referencedRelation: "rais"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pea_rai_comments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "course_coordinators_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pea_rai_comments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "minor_students_without_responsible_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pea_rai_comments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "module_contributors_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pea_rai_comments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pea_rai_comments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "teachers_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pea_rai_comments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pea_rai_comments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_pending_activation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pea_rai_comments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pea_rai_comments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "view_active_students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pea_rai_comments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "view_active_teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pea_rai_comments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "view_responsibles"
            referencedColumns: ["id"]
          },
        ]
      }
      peas: {
        Row: {
          created_at: string
          created_by: string | null
          dias_aviso_antecipado: number | null
          id: string
          pei_discipline_id: string
          pei_modules_updated: Json | null
          pei_updated_at: string | null
          periodicidade_avaliacao: string | null
          prazo_conclusao: string | null
          status: string
          teacher_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          dias_aviso_antecipado?: number | null
          id?: string
          pei_discipline_id: string
          pei_modules_updated?: Json | null
          pei_updated_at?: string | null
          periodicidade_avaliacao?: string | null
          prazo_conclusao?: string | null
          status?: string
          teacher_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          dias_aviso_antecipado?: number | null
          id?: string
          pei_discipline_id?: string
          pei_modules_updated?: Json | null
          pei_updated_at?: string | null
          periodicidade_avaliacao?: string | null
          prazo_conclusao?: string | null
          status?: string
          teacher_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "peas_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "course_coordinators_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peas_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "minor_students_without_responsible_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peas_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "module_contributors_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peas_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peas_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "teachers_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peas_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peas_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users_pending_activation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peas_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peas_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "view_active_students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peas_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "view_active_teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peas_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "view_responsibles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peas_pei_discipline_id_fkey"
            columns: ["pei_discipline_id"]
            isOneToOne: true
            referencedRelation: "pei_disciplines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peas_pei_discipline_id_fkey"
            columns: ["pei_discipline_id"]
            isOneToOne: true
            referencedRelation: "rai_full_data"
            referencedColumns: ["pei_discipline_id"]
          },
          {
            foreignKeyName: "peas_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "course_coordinators_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peas_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "minor_students_without_responsible_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peas_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "module_contributors_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peas_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peas_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "teachers_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peas_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peas_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "users_pending_activation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peas_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "users_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peas_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "view_active_students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peas_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "view_active_teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peas_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "view_responsibles"
            referencedColumns: ["id"]
          },
        ]
      }
      pei_discipline_removal_log: {
        Row: {
          created_at: string | null
          discipline_id: string
          discipline_name: string
          had_pea: boolean
          had_rai: boolean
          id: string
          pea_data: Json | null
          pea_id: string | null
          pea_status: string | null
          pea_teacher_id: string | null
          pea_teacher_name: string | null
          pei_id: string
          rai_data: Json | null
          rai_id: string | null
          rai_status: string | null
          removal_reason: string
          removed_at: string
          removed_by: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          discipline_id: string
          discipline_name: string
          had_pea?: boolean
          had_rai?: boolean
          id?: string
          pea_data?: Json | null
          pea_id?: string | null
          pea_status?: string | null
          pea_teacher_id?: string | null
          pea_teacher_name?: string | null
          pei_id: string
          rai_data?: Json | null
          rai_id?: string | null
          rai_status?: string | null
          removal_reason: string
          removed_at?: string
          removed_by: string
        }
        Update: {
          created_at?: string | null
          discipline_id?: string
          discipline_name?: string
          had_pea?: boolean
          had_rai?: boolean
          id?: string
          pea_data?: Json | null
          pea_id?: string | null
          pea_status?: string | null
          pea_teacher_id?: string | null
          pea_teacher_name?: string | null
          pei_id?: string
          rai_data?: Json | null
          rai_id?: string | null
          rai_status?: string | null
          removal_reason?: string
          removed_at?: string
          removed_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "pei_discipline_removal_log_discipline_id_fkey"
            columns: ["discipline_id"]
            isOneToOne: false
            referencedRelation: "disciplines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pei_discipline_removal_log_removed_by_fkey"
            columns: ["removed_by"]
            isOneToOne: false
            referencedRelation: "course_coordinators_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pei_discipline_removal_log_removed_by_fkey"
            columns: ["removed_by"]
            isOneToOne: false
            referencedRelation: "minor_students_without_responsible_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pei_discipline_removal_log_removed_by_fkey"
            columns: ["removed_by"]
            isOneToOne: false
            referencedRelation: "module_contributors_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pei_discipline_removal_log_removed_by_fkey"
            columns: ["removed_by"]
            isOneToOne: false
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pei_discipline_removal_log_removed_by_fkey"
            columns: ["removed_by"]
            isOneToOne: false
            referencedRelation: "teachers_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pei_discipline_removal_log_removed_by_fkey"
            columns: ["removed_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pei_discipline_removal_log_removed_by_fkey"
            columns: ["removed_by"]
            isOneToOne: false
            referencedRelation: "users_pending_activation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pei_discipline_removal_log_removed_by_fkey"
            columns: ["removed_by"]
            isOneToOne: false
            referencedRelation: "users_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pei_discipline_removal_log_removed_by_fkey"
            columns: ["removed_by"]
            isOneToOne: false
            referencedRelation: "view_active_students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pei_discipline_removal_log_removed_by_fkey"
            columns: ["removed_by"]
            isOneToOne: false
            referencedRelation: "view_active_teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pei_discipline_removal_log_removed_by_fkey"
            columns: ["removed_by"]
            isOneToOne: false
            referencedRelation: "view_responsibles"
            referencedColumns: ["id"]
          },
        ]
      }
      pei_disciplines: {
        Row: {
          created_at: string
          created_by: string | null
          discipline_id: string
          id: string
          justification: string | null
          needs_adaptation: boolean
          pei_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          discipline_id: string
          id?: string
          justification?: string | null
          needs_adaptation?: boolean
          pei_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          discipline_id?: string
          id?: string
          justification?: string | null
          needs_adaptation?: boolean
          pei_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pei_disciplines_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "course_coordinators_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pei_disciplines_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "minor_students_without_responsible_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pei_disciplines_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "module_contributors_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pei_disciplines_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pei_disciplines_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "teachers_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pei_disciplines_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pei_disciplines_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users_pending_activation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pei_disciplines_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pei_disciplines_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "view_active_students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pei_disciplines_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "view_active_teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pei_disciplines_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "view_responsibles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pei_disciplines_discipline_id_fkey"
            columns: ["discipline_id"]
            isOneToOne: false
            referencedRelation: "disciplines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pei_disciplines_pei_id_fkey"
            columns: ["pei_id"]
            isOneToOne: false
            referencedRelation: "peis"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pei_disciplines_pei_id_fkey"
            columns: ["pei_id"]
            isOneToOne: false
            referencedRelation: "rai_full_data"
            referencedColumns: ["pei_id"]
          },
        ]
      }
      pei_modules: {
        Row: {
          completed: boolean
          created_at: string
          id: string
          last_updated_by: string | null
          module_data: NonNullable<Json>
          module_number: number
          pei_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean
          created_at?: string
          id?: string
          last_updated_by?: string | null
          module_data?: NonNullable<Json>
          module_number: number
          pei_id: string
          updated_at?: string
        }
        Update: {
          completed?: boolean
          created_at?: string
          id?: string
          last_updated_by?: string | null
          module_data?: NonNullable<Json>
          module_number?: number
          pei_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pei_modules_last_updated_by_fkey"
            columns: ["last_updated_by"]
            isOneToOne: false
            referencedRelation: "course_coordinators_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pei_modules_last_updated_by_fkey"
            columns: ["last_updated_by"]
            isOneToOne: false
            referencedRelation: "minor_students_without_responsible_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pei_modules_last_updated_by_fkey"
            columns: ["last_updated_by"]
            isOneToOne: false
            referencedRelation: "module_contributors_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pei_modules_last_updated_by_fkey"
            columns: ["last_updated_by"]
            isOneToOne: false
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pei_modules_last_updated_by_fkey"
            columns: ["last_updated_by"]
            isOneToOne: false
            referencedRelation: "teachers_safe_list"
            referencedColumns: ["id"]
          },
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
            referencedRelation: "users_pending_activation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pei_modules_last_updated_by_fkey"
            columns: ["last_updated_by"]
            isOneToOne: false
            referencedRelation: "users_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pei_modules_last_updated_by_fkey"
            columns: ["last_updated_by"]
            isOneToOne: false
            referencedRelation: "view_active_students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pei_modules_last_updated_by_fkey"
            columns: ["last_updated_by"]
            isOneToOne: false
            referencedRelation: "view_active_teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pei_modules_last_updated_by_fkey"
            columns: ["last_updated_by"]
            isOneToOne: false
            referencedRelation: "view_responsibles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pei_modules_pei_id_fkey"
            columns: ["pei_id"]
            isOneToOne: false
            referencedRelation: "peis"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pei_modules_pei_id_fkey"
            columns: ["pei_id"]
            isOneToOne: false
            referencedRelation: "rai_full_data"
            referencedColumns: ["pei_id"]
          },
        ]
      }
      peis: {
        Row: {
          bond_id: string | null
          coordinator_id: string | null
          course_id: string
          course_period_id: string | null
          created_at: string
          created_by: string | null
          dias_aviso_antecipado: number | null
          id: string
          paee_id: string
          periodicidade_avaliacao: string | null
          proxima_avaliacao_em: string | null
          school_semester: string
          school_year: number
          status: string
          turno: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bond_id?: string | null
          coordinator_id?: string | null
          course_id: string
          course_period_id?: string | null
          created_at?: string
          created_by?: string | null
          dias_aviso_antecipado?: number | null
          id?: string
          paee_id: string
          periodicidade_avaliacao?: string | null
          proxima_avaliacao_em?: string | null
          school_semester?: string
          school_year?: number
          status?: string
          turno?: string | null
          updated_at?: string
        }
        Update: {
          bond_id?: string | null
          coordinator_id?: string | null
          course_id?: string
          course_period_id?: string | null
          created_at?: string
          created_by?: string | null
          dias_aviso_antecipado?: number | null
          id?: string
          paee_id?: string
          periodicidade_avaliacao?: string | null
          proxima_avaliacao_em?: string | null
          school_semester?: string
          school_year?: number
          status?: string
          turno?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "peis_bond_id_fkey"
            columns: ["bond_id"]
            isOneToOne: false
            referencedRelation: "user_bonds"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peis_coordinator_id_fkey"
            columns: ["coordinator_id"]
            isOneToOne: false
            referencedRelation: "course_coordinators_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peis_coordinator_id_fkey"
            columns: ["coordinator_id"]
            isOneToOne: false
            referencedRelation: "minor_students_without_responsible_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peis_coordinator_id_fkey"
            columns: ["coordinator_id"]
            isOneToOne: false
            referencedRelation: "module_contributors_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peis_coordinator_id_fkey"
            columns: ["coordinator_id"]
            isOneToOne: false
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peis_coordinator_id_fkey"
            columns: ["coordinator_id"]
            isOneToOne: false
            referencedRelation: "teachers_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peis_coordinator_id_fkey"
            columns: ["coordinator_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peis_coordinator_id_fkey"
            columns: ["coordinator_id"]
            isOneToOne: false
            referencedRelation: "users_pending_activation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peis_coordinator_id_fkey"
            columns: ["coordinator_id"]
            isOneToOne: false
            referencedRelation: "users_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peis_coordinator_id_fkey"
            columns: ["coordinator_id"]
            isOneToOne: false
            referencedRelation: "view_active_students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peis_coordinator_id_fkey"
            columns: ["coordinator_id"]
            isOneToOne: false
            referencedRelation: "view_active_teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peis_coordinator_id_fkey"
            columns: ["coordinator_id"]
            isOneToOne: false
            referencedRelation: "view_responsibles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peis_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peis_course_period_id_fkey"
            columns: ["course_period_id"]
            isOneToOne: false
            referencedRelation: "course_periods"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peis_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "course_coordinators_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peis_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "minor_students_without_responsible_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peis_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "module_contributors_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peis_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peis_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "teachers_safe_list"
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
            referencedRelation: "users_pending_activation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peis_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peis_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "view_active_students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peis_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "view_active_teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peis_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "view_responsibles"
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
            foreignKeyName: "peis_paee_id_fkey"
            columns: ["paee_id"]
            isOneToOne: false
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["paee_id"]
          },
        ]
      }
      performance_logs: {
        Row: {
          created_at: string | null
          duration_ms: number
          id: string
          metadata: Json | null
          operation: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          duration_ms: number
          id?: string
          metadata?: Json | null
          operation: string
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          duration_ms?: number
          id?: string
          metadata?: Json | null
          operation?: string
          user_id?: string | null
        }
        Relationships: []
      }
      permissions: {
        Row: {
          created_at: string
          id: string
          permission: Database["public"]["Enums"]["permission_type"]
          profile_id: string
        }
        ComputedFields: never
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
          is_system_profile: boolean | null
          name: string
          profile_type: Database["public"]["Enums"]["profile_type"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          group_id: string
          id?: string
          is_system_profile?: boolean | null
          name: string
          profile_type?: Database["public"]["Enums"]["profile_type"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          group_id?: string
          id?: string
          is_system_profile?: boolean | null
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
      rai_modules: {
        Row: {
          completed: boolean
          created_at: string
          id: string
          last_updated_by: string | null
          module_data: NonNullable<Json>
          module_number: number
          rai_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean
          created_at?: string
          id?: string
          last_updated_by?: string | null
          module_data?: NonNullable<Json>
          module_number?: number
          rai_id: string
          updated_at?: string
        }
        Update: {
          completed?: boolean
          created_at?: string
          id?: string
          last_updated_by?: string | null
          module_data?: NonNullable<Json>
          module_number?: number
          rai_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "rai_modules_last_updated_by_fkey"
            columns: ["last_updated_by"]
            isOneToOne: false
            referencedRelation: "course_coordinators_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rai_modules_last_updated_by_fkey"
            columns: ["last_updated_by"]
            isOneToOne: false
            referencedRelation: "minor_students_without_responsible_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rai_modules_last_updated_by_fkey"
            columns: ["last_updated_by"]
            isOneToOne: false
            referencedRelation: "module_contributors_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rai_modules_last_updated_by_fkey"
            columns: ["last_updated_by"]
            isOneToOne: false
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rai_modules_last_updated_by_fkey"
            columns: ["last_updated_by"]
            isOneToOne: false
            referencedRelation: "teachers_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rai_modules_last_updated_by_fkey"
            columns: ["last_updated_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rai_modules_last_updated_by_fkey"
            columns: ["last_updated_by"]
            isOneToOne: false
            referencedRelation: "users_pending_activation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rai_modules_last_updated_by_fkey"
            columns: ["last_updated_by"]
            isOneToOne: false
            referencedRelation: "users_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rai_modules_last_updated_by_fkey"
            columns: ["last_updated_by"]
            isOneToOne: false
            referencedRelation: "view_active_students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rai_modules_last_updated_by_fkey"
            columns: ["last_updated_by"]
            isOneToOne: false
            referencedRelation: "view_active_teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rai_modules_last_updated_by_fkey"
            columns: ["last_updated_by"]
            isOneToOne: false
            referencedRelation: "view_responsibles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rai_modules_rai_id_fkey"
            columns: ["rai_id"]
            isOneToOne: false
            referencedRelation: "rai_full_data"
            referencedColumns: ["rai_id"]
          },
          {
            foreignKeyName: "rai_modules_rai_id_fkey"
            columns: ["rai_id"]
            isOneToOne: false
            referencedRelation: "rais"
            referencedColumns: ["id"]
          },
        ]
      }
      rais: {
        Row: {
          created_at: string
          created_by: string | null
          dias_aviso_antecipado: number | null
          id: string
          pea_id: string
          periodicidade_avaliacao: string | null
          prazo_conclusao: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          dias_aviso_antecipado?: number | null
          id?: string
          pea_id: string
          periodicidade_avaliacao?: string | null
          prazo_conclusao?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          dias_aviso_antecipado?: number | null
          id?: string
          pea_id?: string
          periodicidade_avaliacao?: string | null
          prazo_conclusao?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "rais_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "course_coordinators_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rais_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "minor_students_without_responsible_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rais_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "module_contributors_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rais_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rais_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "teachers_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rais_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rais_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users_pending_activation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rais_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rais_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "view_active_students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rais_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "view_active_teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rais_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "view_responsibles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rais_pea_id_fkey"
            columns: ["pea_id"]
            isOneToOne: true
            referencedRelation: "peas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rais_pea_id_fkey"
            columns: ["pea_id"]
            isOneToOne: true
            referencedRelation: "rai_full_data"
            referencedColumns: ["pea_id_full"]
          },
        ]
      }
      rate_limit_logs: {
        Row: {
          created_at: string | null
          function_name: string
          id: string
          ip_address: string | null
          user_email: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          function_name: string
          id?: string
          ip_address?: string | null
          user_email?: string | null
        }
        Update: {
          created_at?: string | null
          function_name?: string
          id?: string
          ip_address?: string | null
          user_email?: string | null
        }
        Relationships: []
      }
      user_bonds: {
        Row: {
          active: boolean
          course_id: string | null
          created_at: string
          id: string
          identifier: string
          turno: string | null
          type: string
          updated_at: string
          used_in_history: boolean | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          course_id?: string | null
          created_at?: string
          id?: string
          identifier: string
          turno?: string | null
          type: string
          updated_at?: string
          used_in_history?: boolean | null
          user_id: string
        }
        Update: {
          active?: boolean
          course_id?: string | null
          created_at?: string
          id?: string
          identifier?: string
          turno?: string | null
          type?: string
          updated_at?: string
          used_in_history?: boolean | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_bonds_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_bonds_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "course_coordinators_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_bonds_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "minor_students_without_responsible_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_bonds_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "module_contributors_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_bonds_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_bonds_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "teachers_safe_list"
            referencedColumns: ["id"]
          },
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
            referencedRelation: "users_pending_activation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_bonds_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_bonds_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "view_active_students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_bonds_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "view_active_teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_bonds_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "view_responsibles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_disciplines: {
        Row: {
          active: boolean
          created_at: string
          discipline_id: string
          group_id: string | null
          id: string
          role: string
          turno: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          discipline_id: string
          group_id?: string | null
          id?: string
          role?: string
          turno?: string | null
          user_id?: string | null
        }
        Update: {
          active?: boolean
          created_at?: string
          discipline_id?: string
          group_id?: string | null
          id?: string
          role?: string
          turno?: string | null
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
            referencedRelation: "course_coordinators_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_disciplines_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "minor_students_without_responsible_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_disciplines_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "module_contributors_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_disciplines_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_disciplines_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "teachers_safe_list"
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
            referencedRelation: "users_pending_activation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_disciplines_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_disciplines_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "view_active_students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_disciplines_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "view_active_teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_disciplines_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "view_responsibles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_permissions_cache: {
        Row: {
          is_administracao_geral: boolean | null
          is_system_admin: boolean | null
          permissions: string[] | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          is_administracao_geral?: boolean | null
          is_system_admin?: boolean | null
          permissions?: string[] | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          is_administracao_geral?: boolean | null
          is_system_admin?: boolean | null
          permissions?: string[] | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_profiles: {
        Row: {
          created_at: string
          id: string
          profile_id: string
          user_id: string
        }
        ComputedFields: never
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
            referencedRelation: "course_coordinators_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "minor_students_without_responsible_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "module_contributors_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "teachers_safe_list"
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
            referencedRelation: "users_pending_activation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "view_active_students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "view_active_teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "view_responsibles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string | null
          group_id: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          group_id?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          group_id?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles_cache: {
        Row: {
          is_clai_admin: boolean | null
          is_group_admin: boolean | null
          is_system_admin: boolean | null
          roles: Database["public"]["Enums"]["app_role"][]
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          is_clai_admin?: never
          is_group_admin?: never
          is_system_admin?: never
          roles?: Database["public"]["Enums"]["app_role"][]
          updated_at?: string | null
          user_id: string
        }
        Update: {
          is_clai_admin?: never
          is_group_admin?: never
          is_system_admin?: never
          roles?: Database["public"]["Enums"]["app_role"][]
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      users: {
        Row: {
          active: boolean
          birth_date: string | null
          created_at: string
          default_role: string | null
          email: string
          force_password_change: boolean | null
          id: string
          identifier: string
          last_password_reset: string | null
          name: string
          responsible_id: string | null
          type: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          birth_date?: string | null
          created_at?: string
          default_role?: string | null
          email: string
          force_password_change?: boolean | null
          id?: string
          identifier: string
          last_password_reset?: string | null
          name: string
          responsible_id?: string | null
          type: string
        }
        Update: {
          active?: boolean
          birth_date?: string | null
          created_at?: string
          default_role?: string | null
          email?: string
          force_password_change?: boolean | null
          id?: string
          identifier?: string
          last_password_reset?: string | null
          name?: string
          responsible_id?: string | null
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "course_coordinators_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "minor_students_without_responsible_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "module_contributors_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "teachers_safe_list"
            referencedColumns: ["id"]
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
            referencedRelation: "users_pending_activation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "users_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "view_active_students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "view_active_teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "view_responsibles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      activation_codes_safe_list: {
        Row: {
          code_hash: string | null
          created_at: string | null
          created_by: string | null
          created_by_name: string | null
          creator_email: string | null
          expires_at: string | null
          id: string | null
          status: string | null
          used_at: string | null
          user_email: string | null
          user_id: string | null
          user_identifier: string | null
          user_name: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "activation_codes_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "course_coordinators_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activation_codes_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "minor_students_without_responsible_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activation_codes_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "module_contributors_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activation_codes_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activation_codes_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "teachers_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activation_codes_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activation_codes_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users_pending_activation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activation_codes_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activation_codes_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "view_active_students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activation_codes_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "view_active_teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activation_codes_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "view_responsibles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activation_codes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "course_coordinators_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activation_codes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "minor_students_without_responsible_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activation_codes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "module_contributors_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activation_codes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activation_codes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "teachers_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activation_codes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activation_codes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_pending_activation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activation_codes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activation_codes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "view_active_students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activation_codes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "view_active_teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activation_codes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "view_responsibles"
            referencedColumns: ["id"]
          },
        ]
      }
      course_coordinators_safe_list: {
        Row: {
          birth_date: string | null
          created_at: string | null
          email: string | null
          force_password_change: boolean | null
          id: string | null
          identifier: string | null
          name: string | null
          responsible_id: string | null
          type: string | null
        }
        ComputedFields: never
        Insert: {
          birth_date?: string | null
          created_at?: string | null
          email?: string | null
          force_password_change?: boolean | null
          id?: string | null
          identifier?: string | null
          name?: string | null
          responsible_id?: string | null
          type?: string | null
        }
        Update: {
          birth_date?: string | null
          created_at?: string | null
          email?: string | null
          force_password_change?: boolean | null
          id?: string | null
          identifier?: string | null
          name?: string | null
          responsible_id?: string | null
          type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "course_coordinators_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "minor_students_without_responsible_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "module_contributors_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "teachers_safe_list"
            referencedColumns: ["id"]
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
            referencedRelation: "users_pending_activation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "users_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "view_active_students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "view_active_teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "view_responsibles"
            referencedColumns: ["id"]
          },
        ]
      }
      deadline_alerts_enriched: {
        Row: {
          atualizado_em: string | null
          coordenador_id: string | null
          criado_em: string | null
          curso_nome: string | null
          dias_ate_vencimento: number | null
          disciplina_nome: string | null
          estudante_identifier: string | null
          estudante_nome: string | null
          id: string | null
          periodo: string | null
          prazo_vencimento: string | null
          registro_id: string | null
          responsavel_id: string | null
          responsavel_nome: string | null
          status: string | null
          tipo: string | null
          turno: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "deadline_alerts_coordenador_id_fkey"
            columns: ["coordenador_id"]
            isOneToOne: false
            referencedRelation: "course_coordinators_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deadline_alerts_coordenador_id_fkey"
            columns: ["coordenador_id"]
            isOneToOne: false
            referencedRelation: "minor_students_without_responsible_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deadline_alerts_coordenador_id_fkey"
            columns: ["coordenador_id"]
            isOneToOne: false
            referencedRelation: "module_contributors_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deadline_alerts_coordenador_id_fkey"
            columns: ["coordenador_id"]
            isOneToOne: false
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deadline_alerts_coordenador_id_fkey"
            columns: ["coordenador_id"]
            isOneToOne: false
            referencedRelation: "teachers_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deadline_alerts_coordenador_id_fkey"
            columns: ["coordenador_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deadline_alerts_coordenador_id_fkey"
            columns: ["coordenador_id"]
            isOneToOne: false
            referencedRelation: "users_pending_activation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deadline_alerts_coordenador_id_fkey"
            columns: ["coordenador_id"]
            isOneToOne: false
            referencedRelation: "users_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deadline_alerts_coordenador_id_fkey"
            columns: ["coordenador_id"]
            isOneToOne: false
            referencedRelation: "view_active_students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deadline_alerts_coordenador_id_fkey"
            columns: ["coordenador_id"]
            isOneToOne: false
            referencedRelation: "view_active_teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deadline_alerts_coordenador_id_fkey"
            columns: ["coordenador_id"]
            isOneToOne: false
            referencedRelation: "view_responsibles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deadline_alerts_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "course_coordinators_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deadline_alerts_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "minor_students_without_responsible_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deadline_alerts_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "module_contributors_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deadline_alerts_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deadline_alerts_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "teachers_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deadline_alerts_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deadline_alerts_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "users_pending_activation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deadline_alerts_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "users_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deadline_alerts_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "view_active_students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deadline_alerts_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "view_active_teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deadline_alerts_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "view_responsibles"
            referencedColumns: ["id"]
          },
        ]
      }
      minor_students_without_responsible_safe_list: {
        Row: {
          birth_date: string | null
          created_at: string | null
          email: string | null
          force_password_change: boolean | null
          id: string | null
          identifier: string | null
          name: string | null
          responsible_id: string | null
          type: string | null
        }
        ComputedFields: never
        Insert: {
          birth_date?: string | null
          created_at?: string | null
          email?: string | null
          force_password_change?: boolean | null
          id?: string | null
          identifier?: string | null
          name?: string | null
          responsible_id?: string | null
          type?: string | null
        }
        Update: {
          birth_date?: string | null
          created_at?: string | null
          email?: string | null
          force_password_change?: boolean | null
          id?: string | null
          identifier?: string | null
          name?: string | null
          responsible_id?: string | null
          type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "course_coordinators_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "minor_students_without_responsible_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "module_contributors_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "teachers_safe_list"
            referencedColumns: ["id"]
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
            referencedRelation: "users_pending_activation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "users_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "view_active_students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "view_active_teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "view_responsibles"
            referencedColumns: ["id"]
          },
        ]
      }
      module_contributors_safe_list: {
        Row: {
          birth_date: string | null
          created_at: string | null
          email: string | null
          force_password_change: boolean | null
          id: string | null
          identifier: string | null
          name: string | null
          responsible_id: string | null
          type: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "course_coordinators_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "minor_students_without_responsible_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "module_contributors_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "teachers_safe_list"
            referencedColumns: ["id"]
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
            referencedRelation: "users_pending_activation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "users_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "view_active_students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "view_active_teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "view_responsibles"
            referencedColumns: ["id"]
          },
        ]
      }
      rai_full_data: {
        Row: {
          course_id: string | null
          course_name: string | null
          course_period_id: string | null
          discipline_id: string | null
          discipline_name: string | null
          paee_id: string | null
          pea_id: string | null
          pea_id_full: string | null
          pei_discipline_id: string | null
          pei_id: string | null
          period_number: number | null
          period_type: string | null
          prazo_conclusao: string | null
          rai_created_at: string | null
          rai_id: string | null
          rai_status: string | null
          school_semester: string | null
          school_year: number | null
          student_id: string | null
          student_identifier: string | null
          student_name: string | null
          teacher_email: string | null
          teacher_id: string | null
          teacher_name: string | null
          turno: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "paees_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: true
            referencedRelation: "course_coordinators_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paees_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: true
            referencedRelation: "minor_students_without_responsible_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paees_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: true
            referencedRelation: "module_contributors_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paees_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: true
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paees_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: true
            referencedRelation: "teachers_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paees_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paees_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: true
            referencedRelation: "users_pending_activation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paees_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: true
            referencedRelation: "users_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paees_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: true
            referencedRelation: "view_active_students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paees_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: true
            referencedRelation: "view_active_teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paees_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: true
            referencedRelation: "view_responsibles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peas_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "course_coordinators_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peas_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "minor_students_without_responsible_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peas_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "module_contributors_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peas_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peas_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "teachers_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peas_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peas_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "users_pending_activation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peas_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "users_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peas_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "view_active_students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peas_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "view_active_teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peas_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "view_responsibles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pei_disciplines_discipline_id_fkey"
            columns: ["discipline_id"]
            isOneToOne: false
            referencedRelation: "disciplines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peis_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "peis_course_period_id_fkey"
            columns: ["course_period_id"]
            isOneToOne: false
            referencedRelation: "course_periods"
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
            foreignKeyName: "peis_paee_id_fkey"
            columns: ["paee_id"]
            isOneToOne: false
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["paee_id"]
          },
          {
            foreignKeyName: "rais_pea_id_fkey"
            columns: ["pea_id"]
            isOneToOne: true
            referencedRelation: "peas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rais_pea_id_fkey"
            columns: ["pea_id"]
            isOneToOne: true
            referencedRelation: "rai_full_data"
            referencedColumns: ["pea_id_full"]
          },
        ]
      }
      recent_activity_summary: {
        Row: {
          created_at: string | null
          id: string | null
          name: string | null
          status: string | null
          type: string | null
          user_type: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      students_with_paee_safe_list: {
        Row: {
          birth_date: string | null
          created_at: string | null
          email: string | null
          force_password_change: boolean | null
          id: string | null
          identifier: string | null
          name: string | null
          paee_created_at: string | null
          paee_id: string | null
          paee_status: string | null
          responsible_id: string | null
          type: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "course_coordinators_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "minor_students_without_responsible_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "module_contributors_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "teachers_safe_list"
            referencedColumns: ["id"]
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
            referencedRelation: "users_pending_activation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "users_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "view_active_students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "view_active_teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "view_responsibles"
            referencedColumns: ["id"]
          },
        ]
      }
      teachers_safe_list: {
        Row: {
          birth_date: string | null
          created_at: string | null
          email: string | null
          force_password_change: boolean | null
          id: string | null
          identifier: string | null
          name: string | null
          responsible_id: string | null
          type: string | null
        }
        ComputedFields: never
        Insert: {
          birth_date?: string | null
          created_at?: string | null
          email?: string | null
          force_password_change?: boolean | null
          id?: string | null
          identifier?: string | null
          name?: string | null
          responsible_id?: string | null
          type?: string | null
        }
        Update: {
          birth_date?: string | null
          created_at?: string | null
          email?: string | null
          force_password_change?: boolean | null
          id?: string | null
          identifier?: string | null
          name?: string | null
          responsible_id?: string | null
          type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "course_coordinators_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "minor_students_without_responsible_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "module_contributors_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "teachers_safe_list"
            referencedColumns: ["id"]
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
            referencedRelation: "users_pending_activation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "users_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "view_active_students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "view_active_teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "view_responsibles"
            referencedColumns: ["id"]
          },
        ]
      }
      users_pending_activation: {
        Row: {
          activation_code_id: string | null
          birth_date: string | null
          code_created_at: string | null
          code_expires_at: string | null
          created_at: string | null
          email: string | null
          force_password_change: boolean | null
          id: string | null
          identifier: string | null
          name: string | null
          responsible_id: string | null
          type: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "course_coordinators_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "minor_students_without_responsible_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "module_contributors_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "teachers_safe_list"
            referencedColumns: ["id"]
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
            referencedRelation: "users_pending_activation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "users_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "view_active_students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "view_active_teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "view_responsibles"
            referencedColumns: ["id"]
          },
        ]
      }
      users_safe_list: {
        Row: {
          active: boolean | null
          birth_date: string | null
          created_at: string | null
          email: string | null
          force_password_change: boolean | null
          id: string | null
          identifier: string | null
          name: string | null
          responsible_id: string | null
          type: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean | null
          birth_date?: string | null
          created_at?: string | null
          email?: string | null
          force_password_change?: boolean | null
          id?: string | null
          identifier?: string | null
          name?: string | null
          responsible_id?: string | null
          type?: string | null
        }
        Update: {
          active?: boolean | null
          birth_date?: string | null
          created_at?: string | null
          email?: string | null
          force_password_change?: boolean | null
          id?: string | null
          identifier?: string | null
          name?: string | null
          responsible_id?: string | null
          type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "course_coordinators_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "minor_students_without_responsible_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "module_contributors_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "teachers_safe_list"
            referencedColumns: ["id"]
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
            referencedRelation: "users_pending_activation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "users_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "view_active_students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "view_active_teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "view_responsibles"
            referencedColumns: ["id"]
          },
        ]
      }
      view_active_students: {
        Row: {
          birth_date: string | null
          email: string | null
          id: string | null
          identifier: string | null
          name: string | null
          responsible_id: string | null
          type: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "course_coordinators_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "minor_students_without_responsible_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "module_contributors_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "students_with_paee_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "teachers_safe_list"
            referencedColumns: ["id"]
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
            referencedRelation: "users_pending_activation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "users_safe_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "view_active_students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "view_active_teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "view_responsibles"
            referencedColumns: ["id"]
          },
        ]
      }
      view_active_teachers: {
        Row: {
          email: string | null
          id: string | null
          identifier: string | null
          name: string | null
          type: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      view_responsibles: {
        Row: {
          email: string | null
          id: string | null
          identifier: string | null
          name: string | null
          type: string | null
        }
        ComputedFields: never
        Insert: {
          email?: string | null
          id?: string | null
          identifier?: string | null
          name?: string | null
          type?: string | null
        }
        Update: {
          email?: string | null
          id?: string | null
          identifier?: string | null
          name?: string | null
          type?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      add_all_menu_permissions: {
        Args: { target_profile_id: string }
        Returns: undefined
      }
      array_equals_unordered: {
        Args: { arr1: string[]; arr2: string[] }
        Returns: boolean
      }
      bond_is_in_use: {
        Args: {
          p_bond_identifier: string
          p_bond_type: string
          p_user_id: string
        }
        Returns: boolean
      }
      calcular_proxima_data: {
        Args: { data_inicio: string; periodicidade: string }
        Returns: string
      }
      can_create_pei: {
        Args: { _course_id: string; _paee_id: string; _user_email: string }
        Returns: boolean
      }
      can_create_pei_v2:
        | {
            Args: { _course_id: string; _paee_id: string; _user_id: string }
            Returns: boolean
          }
        | {
            Args: { _course_id: string; _paee_id: string; _user_email: string }
            Returns: boolean
          }
      can_insert_pei: {
        Args: { p_course_id: string; p_paee_id: string; p_user_id: string }
        Returns: boolean
      }
      can_manage_course: {
        Args: { _course_id: string; _user_id: string }
        Returns: boolean
      }
      can_manage_user: { Args: { target_user_id: string }; Returns: boolean }
      can_user_view_pei:
        | { Args: { pei_id: string; user_email: string }; Returns: boolean }
        | { Args: { pei_id: string; user_email: string }; Returns: boolean }
      can_view_group: {
        Args: { _group_id: string; _user_id: string }
        Returns: boolean
      }
      can_view_pea: {
        Args: { p_pea_id: string; p_user_id: string }
        Returns: boolean
      }
      can_view_pei_discipline: {
        Args: { p_pei_discipline_id: string; p_user_id: string }
        Returns: boolean
      }
      can_view_rai: {
        Args: { p_rai_id: string; p_user_id: string }
        Returns: boolean
      }
      can_view_user_bond: {
        Args: { _bond_user_id: string; _viewer_id: string }
        Returns: boolean
      }
      check_activation_rate_limit: {
        Args: { p_ip_address: unknown }
        Returns: boolean
      }
      check_is_group_admin: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      check_password_recovery_rate_limit: {
        Args: { p_ip: unknown }
        Returns: boolean
      }
      check_password_strength: { Args: { password: string }; Returns: boolean }
      cleanup_expired_activation_codes: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      cleanup_old_activation_attempts: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      course_has_dependencies: {
        Args: { course_uuid: string }
        Returns: boolean
      }
      course_has_disciplines: {
        Args: { course_uuid: string }
        Returns: boolean
      }
      course_has_paees: { Args: { course_uuid: string }; Returns: boolean }
      create_missing_peas: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      current_app_user_id: { Args: Record<PropertyKey, never>; Returns: string }
      current_user_has_role: {
        Args: { _role: Database["public"]["Enums"]["app_role"] }
        Returns: boolean
      }
      current_user_has_role_in_group:
        | {
            Args: {
              _group_id: string
              _role: Database["public"]["Enums"]["app_role"]
            }
            Returns: boolean
          }
        | {
            Args: {
              _group_id: string
              _role: Database["public"]["Enums"]["app_role"]
            }
            Returns: boolean
          }
      debug_my_permissions: {
        Args: Record<PropertyKey, never>
        Returns: {
          is_admin_geral: boolean
          is_system_admin: boolean
          my_email: string
          my_user_id: string
          profiles_count: number
        }[]
      }
      debug_paee_permissions: { Args: { _group_id: string }; Returns: Json }
      delete_paee: {
        Args: { force_delete_peis?: boolean; paee_id_param: string }
        Returns: Json
      }
      delete_paee_unguarded:
        | { Args: { paee_id_param: string }; Returns: Json }
        | {
            Args: { force_delete_peis?: boolean; paee_id_param: string }
            Returns: Json
          }
      delete_pei: { Args: { pei_id_param: string }; Returns: Json }
      delete_pei_unguarded: { Args: { pei_id_param: string }; Returns: Json }
      delete_permission_group: { Args: { p_group_id: string }; Returns: Json }
      detect_permission_inconsistencies: {
        Args: Record<PropertyKey, never>
        Returns: {
          description: string
          inconsistency_type: string
          severity: string
          user_email: string
          user_id: string
          user_name: string
        }[]
      }
      detect_permission_inconsistencies_unguarded: {
        Args: Record<PropertyKey, never>
        Returns: {
          description: string
          inconsistency_type: string
          severity: string
          user_email: string
          user_id: string
          user_name: string
        }[]
      }
      discipline_has_course_dependencies: {
        Args: { discipline_uuid: string }
        Returns: boolean
      }
      discipline_has_teachers: {
        Args: { discipline_uuid: string }
        Returns: boolean
      }
      f_unaccent: { Args: { "": string }; Returns: string }
      generate_unique_activation_code: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_all_rais_for_export: {
        Args: Record<PropertyKey, never>
        Returns: {
          course_name: string
          discipline_name: string
          pea_id: string
          rai_id: string
          rai_status: string
          student_id: string
          student_identifier: string
          student_name: string
          teacher_name: string
        }[]
      }
      get_all_user_permissions_data: {
        Args: { user_email: string }
        Returns: Json
      }
      get_bond_usage_info: { Args: { p_bond_id: string }; Returns: Json }
      get_coordinator_disciplines: {
        Args: {
          p_coordinator_id: string
          p_page?: number
          p_page_size?: number
          p_search?: string
          p_sort_by?: string
          p_sort_order?: string
          p_status?: string
        }
        Returns: {
          active: boolean
          created_at: string
          description: string
          group_id: string
          id: string
          name: string
          total_count: number
          updated_at: string
        }[]
      }
      get_current_auth_context: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_current_user_basic: {
        Args: Record<PropertyKey, never>
        Returns: {
          email: string
          id: string
          name: string
          type: string
        }[]
      }
      get_current_user_email: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_current_user_id: { Args: Record<PropertyKey, never>; Returns: string }
      get_dashboard_stats:
        | { Args: Record<PropertyKey, never>; Returns: Json }
        | { Args: { p_user_id: string }; Returns: Json }
      get_dashboard_stats_responsible: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_deadline_alerts_enriched: {
        Args: Record<PropertyKey, never>
        Returns: {
          atualizado_em: string
          coordenador_id: string
          coordenador_nome: string
          criado_em: string
          curso_nome: string
          dias_ate_vencimento: number
          disciplina_nome: string
          estudante_identifier: string
          estudante_nome: string
          id: string
          periodo: string
          prazo_vencimento: string
          registro_id: string
          responsavel_id: string
          responsavel_nome: string
          status: string
          tipo: string
          turno: string
        }[]
      }
      get_deadline_alerts_for_user: {
        Args: Record<PropertyKey, never>
        Returns: {
          atualizado_em: string | null
          coordenador_id: string | null
          criado_em: string | null
          curso_nome: string | null
          dias_ate_vencimento: number | null
          disciplina_nome: string | null
          estudante_identifier: string | null
          estudante_nome: string | null
          id: string | null
          periodo: string | null
          prazo_vencimento: string | null
          registro_id: string | null
          responsavel_id: string | null
          responsavel_nome: string | null
          status: string | null
          tipo: string | null
          turno: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "deadline_alerts_enriched"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_demands_enriched: {
        Args: { user_email: string }
        Returns: {
          assigned_email: string
          assigned_name: string
          assigned_to: string
          completed_at: string
          course_name: string
          created_at: string
          created_by: string
          creator_email: string
          creator_name: string
          description: string
          due_date: string
          group_id: string
          group_name: string
          id: string
          paee_id: string
          pei_id: string
          priority: string
          status: string
          student_identifier: string
          student_name: string
          title: string
          updated_at: string
        }[]
      }
      get_desynchronized_users: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          email: string
          identifier: string
          name: string
          type: string
          user_id: string
        }[]
      }
      get_discipline_teachers: {
        Args: { p_discipline_id: string }
        Returns: {
          discipline_id: string
          id: string
          role: string
          user_email: string
          user_id: string
          user_identifier: string
          user_name: string
        }[]
      }
      get_materialized_views_info: {
        Args: Record<PropertyKey, never>
        Returns: {
          definition: string
          has_indexes: boolean
          row_count: number
          view_name: unknown
        }[]
      }
      get_module_name: {
        Args: { doc_type: string; module_num: number }
        Returns: string
      }
      get_own_user_profile: {
        Args: Record<PropertyKey, never>
        Returns: {
          email: string
          force_password_change: boolean
          id: string
          name: string
        }[]
      }
      get_own_user_profile_complete: {
        Args: Record<PropertyKey, never>
        Returns: {
          birth_date: string
          created_at: string
          email: string
          force_password_change: boolean
          id: string
          identifier: string
          name: string
          responsible_id: string
          type: string
        }[]
      }
      get_paee_authorization_history_secure: {
        Args: { p_paee_id: string }
        Returns: {
          authorization_date: string
          authorized: boolean
          authorized_by: string
          authorizer_age_at_time: number
          authorizer_type: string
          authorizer_was_minor: boolean
          created_at: string
          id: string
          notes: string
          paee_id: string
        }[]
      }
      get_paee_authorization_request_secure: {
        Args: { p_paee_id: string }
        Returns: {
          cancel_reason: string
          cancelled_at: string
          cancelled_by: string
          confirmed_at: string
          confirmed_by: string
          created_at: string
          id: string
          paee_id: string
          requested_at: string
          requested_by: string
          responded_at: string
          responded_by: string
          response: string
          response_data: Json
          status: string
          updated_at: string
        }[]
      }
      get_paee_details_secure: {
        Args: { p_paee_id: string }
        Returns: {
          authorization_status: string
          created_at: string
          created_by: string
          group_id: string
          id: string
          status: string
          student_birth_date: string
          student_email: string
          student_id: string
          student_identifier: string
          student_name: string
          updated_at: string
        }[]
      }
      get_paee_modules_secure: {
        Args: { p_paee_id: string }
        Returns: {
          completed: boolean
          created_at: string
          id: string
          last_updated_by: string
          module_data: Json
          module_number: number
          paee_id: string
          updated_at: string
        }[]
      }
      get_paees_with_relations: {
        Args: Record<PropertyKey, never>
        Returns: {
          paee_created_at: string
          paee_group_id: string
          paee_id: string
          paee_status: string
          paee_student_id: string
          paee_updated_at: string
          student_email: string
          student_identifier: string
          student_name: string
        }[]
      }
      get_pea_editing_data: {
        Args: { p_pea_id: string }
        Returns: {
          course_id: string
          course_name: string
          paee_id: string
          pea_id: string
          pea_updated_at: string
          pei_discipline_id: string
          pei_id: string
          pei_updated_at: string
          period_number: number
          period_type: string
          school_semester: string
          school_year: number
          student_id: string
          student_identifier: string
          student_name: string
          turno: string
        }[]
      }
      get_pea_editing_data_secure:
        | {
            Args: { p_pea_id: string }
            Returns: {
              course_id: string
              course_name: string
              paee_id: string
              pea_id: string
              pea_updated_at: string
              pei_discipline_id: string
              pei_id: string
              pei_updated_at: string
              period_number: number
              period_type: string
              school_semester: string
              school_year: number
              student_id: string
              student_identifier: string
              student_name: string
              turno: string
            }[]
          }
        | { Args: { p_pea_id: string; p_user_email: string }; Returns: Json }
      get_pea_full_data_by_id: {
        Args: { p_pea_id: string }
        Returns: {
          course_id: string
          course_name: string
          course_period_id: string
          dias_aviso_antecipado: number
          discipline_id: string
          discipline_name: string
          paee_id: string
          pea_created_at: string
          pea_id: string
          pea_status: string
          pea_updated_at: string
          pei_discipline_id: string
          pei_id: string
          period_number: number
          period_type: string
          periodicidade_avaliacao: string
          prazo_conclusao: string
          school_semester: string
          school_year: number
          student_id: string
          student_identifier: string
          student_name: string
          teacher_email: string
          teacher_id: string
          teacher_name: string
          turno: string
        }[]
      }
      get_peas_by_paee_id: {
        Args: { p_paee_id: string }
        Returns: {
          course_id: string
          course_name: string
          discipline_id: string
          discipline_name: string
          pea_created_at: string
          pea_id: string
          pea_pei_discipline_id: string
          pea_periodicidade_avaliacao: string
          pea_prazo_conclusao: string
          pea_status: string
          pea_teacher_id: string
          pea_updated_at: string
          pei_id: string
          school_semester: string
          school_year: number
          teacher_email: string
          teacher_id: string
          teacher_name: string
        }[]
      }
      get_peas_by_paee_id_unguarded: {
        Args: { p_paee_id: string }
        Returns: {
          course_id: string
          course_name: string
          discipline_id: string
          discipline_name: string
          pea_created_at: string
          pea_id: string
          pea_pei_discipline_id: string
          pea_periodicidade_avaliacao: string
          pea_prazo_conclusao: string
          pea_status: string
          pea_teacher_id: string
          pea_updated_at: string
          pei_id: string
          school_semester: string
          school_year: number
          teacher_email: string
          teacher_id: string
          teacher_name: string
        }[]
      }
      get_peas_with_relations: {
        Args: Record<PropertyKey, never>
        Returns: {
          course_id: string
          course_name: string
          created_at: string
          discipline_id: string
          discipline_name: string
          id: string
          paee_id: string
          pei_discipline_id: string
          pei_id: string
          period_number: number
          period_type: string
          school_semester: string
          school_year: number
          status: string
          student_id: string
          student_identifier: string
          student_name: string
          teacher_id: string
          teacher_name: string
          turno: string
        }[]
      }
      get_pei_basic_secure: {
        Args: { p_pei_id: string }
        Returns: {
          course_id: string
          id: string
          paee_id: string
          school_semester: string
          school_year: number
          turno: string
        }[]
      }
      get_pei_full_data_by_id: { Args: { p_pei_id: string }; Returns: Json }
      get_pei_modules_secure: {
        Args: { p_pei_id: string }
        Returns: {
          completed: boolean
          created_at: string
          id: string
          last_updated_by: string
          module_data: Json
          module_number: number
          pei_id: string
          updated_at: string
        }[]
      }
      get_pei_with_peas_and_rais: {
        Args: { p_paee_id: string; user_email: string }
        Returns: Json
      }
      get_pei_with_peas_and_rais_unguarded: {
        Args: { p_paee_id: string; user_email: string }
        Returns: Json
      }
      get_peis_with_relations: {
        Args: { p_paee_id?: string }
        Returns: {
          bond_id: string
          coordinator_id: string
          course_id: string
          course_name: string
          course_period_id: string
          created_at: string
          discipline_id: string
          discipline_name: string
          id: string
          needs_adaptation: boolean
          paee_id: string
          pea_id: string
          pea_status: string
          pea_teacher_id: string
          pei_discipline_id: string
          school_semester: string
          school_year: number
          status: string
          student_id: string
          student_identifier: string
          student_name: string
          turno: string
          updated_at: string
        }[]
      }
      get_rai_editing_data: {
        Args: { p_rai_id: string }
        Returns: {
          course_id: string
          course_name: string
          paee_id: string
          pea_id: string
          pei_id: string
          period_number: number
          period_type: string
          rai_id: string
          school_semester: string
          school_year: number
          student_id: string
          student_identifier: string
          student_name: string
          turno: string
        }[]
      }
      get_rai_editing_data_secure: {
        Args: { p_rai_id?: string }
        Returns: {
          course_id: string
          course_name: string
          paee_id: string
          pea_id: string
          pei_id: string
          period_number: number
          period_type: string
          rai_id: string
          school_semester: string
          school_year: number
          student_id: string
          student_identifier: string
          student_name: string
          turno: string
        }[]
      }
      get_rai_for_export: {
        Args: { p_rai_id: string }
        Returns: {
          course_id: string
          course_name: string
          course_period_id: string
          discipline_id: string
          discipline_name: string
          paee_id: string
          pea_id: string
          pea_prazo_conclusao: string
          pea_status: string
          pei_id: string
          pei_status: string
          period_number: number
          period_type: string
          rai_created_at: string
          rai_dias_aviso_antecipado: number
          rai_id: string
          rai_modules: Json
          rai_periodicidade_avaliacao: string
          rai_prazo_conclusao: string
          rai_status: string
          rai_updated_at: string
          school_semester: string
          school_year: number
          student_id: string
          student_identifier: string
          student_name: string
          teacher_email: string
          teacher_id: string
          teacher_name: string
          turno: string
        }[]
      }
      get_rai_full_data_by_id: {
        Args: { p_rai_id: string }
        Returns: {
          course_id: string
          course_name: string
          course_period_id: string
          discipline_id: string
          discipline_name: string
          paee_id: string
          pea_id: string
          pea_id_full: string
          pei_discipline_id: string
          pei_id: string
          period_number: number
          period_type: string
          prazo_conclusao: string
          rai_created_at: string
          rai_id: string
          rai_status: string
          school_semester: string
          school_year: number
          student_id: string
          student_identifier: string
          student_name: string
          teacher_email: string
          teacher_id: string
          teacher_name: string
          turno: string
        }[]
      }
      get_rai_full_data_by_id_unguarded: {
        Args: { p_rai_id: string }
        Returns: {
          course_id: string
          course_name: string
          course_period_id: string
          discipline_id: string
          discipline_name: string
          paee_id: string
          pea_id: string
          pea_id_full: string
          pei_discipline_id: string
          pei_id: string
          period_number: number
          period_type: string
          prazo_conclusao: string
          rai_created_at: string
          rai_id: string
          rai_status: string
          school_semester: string
          school_year: number
          student_id: string
          student_identifier: string
          student_name: string
          teacher_email: string
          teacher_id: string
          teacher_name: string
          turno: string
        }[]
      }
      get_rai_module_full_by_id: {
        Args: { p_rai_id: string }
        Returns: {
          completed: boolean
          created_at: string
          last_updated_by: string
          module_data: Json
          module_number: number
          rai_id: string
          updated_at: string
        }[]
      }
      get_rais_by_paee_id: {
        Args: { p_paee_id: string }
        Returns: {
          course_name: string
          discipline_id: string
          discipline_name: string
          pea_pei_discipline_id: string
          pei_id: string
          rai_created_at: string
          rai_id: string
          rai_pea_id: string
          rai_prazo_conclusao: string
          rai_status: string
          school_semester: string
          school_year: number
          teacher_email: string
          teacher_id: string
          teacher_name: string
        }[]
      }
      get_rais_by_peas: {
        Args: { p_pea_ids: string[] }
        Returns: {
          created_at: string
          created_by: string
          id: string
          pea_id: string
          prazo_conclusao: string
          status: string
          teacher_email: string
          teacher_id: string
          teacher_name: string
          updated_at: string
        }[]
      }
      get_rais_stats: {
        Args: Record<PropertyKey, never>
        Returns: {
          status: string
        }[]
      }
      get_rais_with_relations: {
        Args: Record<PropertyKey, never>
        Returns: {
          course_id: string
          course_name: string
          created_at: string
          discipline_id: string
          discipline_name: string
          id: string
          paee_id: string
          pea_id: string
          pei_id: string
          period_number: number
          period_type: string
          school_semester: string
          school_year: number
          status: string
          student_id: string
          student_identifier: string
          student_name: string
          teacher_id: string
          teacher_name: string
          turno: string
        }[]
      }
      get_user_active_bond: { Args: { user_email: string }; Returns: string }
      get_user_deadline_alerts: {
        Args: Record<PropertyKey, never>
        Returns: {
          atualizado_em: string
          coordenador_email: string
          coordenador_id: string
          coordenador_nome: string
          criado_em: string
          curso_id: string
          curso_nome: string
          dias_ate_vencimento: number
          disciplina_id: string
          disciplina_nome: string
          estudante_id: string
          estudante_identifier: string
          estudante_nome: string
          id: string
          periodo: number
          prazo_vencimento: string
          registro_id: string
          responsavel_email: string
          responsavel_id: string
          responsavel_nome: string
          status: string
          tipo: string
          turno: string
        }[]
      }
      get_user_disciplines_optimized: {
        Args: {
          p_page?: number
          p_page_size?: number
          p_search?: string
          p_sort_by?: string
          p_sort_order?: string
          p_status?: string
          p_user_email: string
        }
        Returns: {
          active: boolean
          created_at: string
          description: string
          group_id: string
          id: string
          name: string
          total_count: number
          updated_at: string
        }[]
      }
      get_user_enrolled_course_ids: {
        Args: { _user_id: string }
        Returns: {
          course_id: string
        }[]
      }
      get_user_group_id: { Args: { user_email: string }; Returns: string }
      get_user_group_ids: {
        Args: { _user_id: string }
        Returns: {
          group_id: string
        }[]
      }
      get_user_group_ids_via_profiles: {
        Args: { p_user_id: string }
        Returns: string[]
      }
      get_user_id_by_email: { Args: { user_email: string }; Returns: string }
      get_user_id_from_auth: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_user_minor_students: {
        Args: { responsible_user_id: string }
        Returns: {
          student_id: string
        }[]
      }
      get_user_permissions: {
        Args: { _user_email: string }
        Returns: {
          permission: string
        }[]
      }
      get_user_permissions_audit_report: {
        Args: { filter_group_id?: string; filter_user_id?: string }
        Returns: {
          actual_is_clai_admin: boolean
          actual_is_group_admin: boolean
          actual_is_system_admin: boolean
          actual_roles: string[]
          cache_admin_mismatch: boolean
          cache_role_mismatch: boolean
          cache_updated_at: string
          cached_is_clai_admin: boolean
          cached_is_group_admin: boolean
          cached_is_system_admin: boolean
          cached_roles: string[]
          group_count: number
          groups: Json
          has_cache_inconsistency: boolean
          missing_cache_entry: boolean
          orphan_profiles: boolean
          profile_count: number
          profiles: Json
          user_email: string
          user_id: string
          user_name: string
          user_type: string
        }[]
      }
      get_user_teaching_course_ids: {
        Args: { _user_id: string }
        Returns: {
          course_id: string
        }[]
      }
      get_users_by_ids: {
        Args: { user_ids: string[] }
        Returns: {
          email: string
          id: string
          identifier: string
          name: string
          type: string
        }[]
      }
      get_visible_user_ids: {
        Args: { viewer_id: string }
        Returns: {
          user_id: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      has_role_in_group: {
        Args: {
          _group_id: string
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      hash_activation_code: { Args: { p_code: string }; Returns: string }
      is_admin_by_any_method: { Args: { p_user_id: string }; Returns: boolean }
      is_administracao_geral_admin:
        | { Args: { _user_id: string }; Returns: boolean }
        | { Args: { user_email: string }; Returns: boolean }
      is_administracao_geral_member: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      is_coordinator_of_course: {
        Args: { _course_id: string; _user_id: string }
        Returns: boolean
      }
      is_coordinator_of_discipline: {
        Args: { _coordinator_id: string; _discipline_id: string }
        Returns: boolean
      }
      is_coordinator_of_student: {
        Args: { _coordinator_id: string; _student_id: string }
        Returns: boolean
      }
      is_global_admin: { Args: { _email: string }; Returns: boolean }
      is_global_admin_via_profiles: {
        Args: { p_user_id: string }
        Returns: boolean
      }
      is_group_admin: {
        Args: { _email: string; _group_id: string }
        Returns: boolean
      }
      is_group_admin_of_user: {
        Args: { target_user_id: string }
        Returns: boolean
      }
      is_group_admin_via_profiles: {
        Args: { p_group_id: string; p_user_id: string }
        Returns: boolean
      }
      is_pea_teacher: {
        Args: { p_pea_id: string; p_user_id: string }
        Returns: boolean
      }
      is_self_or_privileged: { Args: { p_user_id: string }; Returns: boolean }
      is_system_admin:
        | { Args: { _user_email: string }; Returns: boolean }
        | { Args: { _user_id: string }; Returns: boolean }
      is_teacher_of_course: {
        Args: { _course_id: string; _user_id: string }
        Returns: boolean
      }
      is_teacher_of_student: { Args: { student_id: string }; Returns: boolean }
      log_performance: {
        Args: { p_duration_ms: number; p_metadata?: Json; p_operation: string }
        Returns: undefined
      }
      manage_pei_disciplines_secure: {
        Args: {
          p_created_by: string
          p_discipline_ids: string[]
          p_pei_id: string
        }
        Returns: {
          created_at: string
          created_by: string | null
          discipline_id: string
          id: string
          justification: string | null
          needs_adaptation: boolean
          pei_id: string
        }[]
        SetofOptions: {
          from: "*"
          to: "pei_disciplines"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      pei_has_dependencies: { Args: { pei_uuid: string }; Returns: Json }
      period_has_disciplines: {
        Args: { period_uuid: string }
        Returns: boolean
      }
      recover_deleted_auth_user: {
        Args: { p_email: string; p_temp_password: string; p_user_id: string }
        Returns: Json
      }
      refresh_deadline_alerts: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      refresh_rai_full_data: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      refresh_recent_activity_summary: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      save_pei_module_secure: {
        Args: {
          p_completed: boolean
          p_module_data: Json
          p_module_number: number
          p_pei_id: string
        }
        Returns: {
          completed: boolean
          created_at: string
          id: string
          last_updated_by: string | null
          module_data: NonNullable<Json>
          module_number: number
          pei_id: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "pei_modules"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      search_users_by_name: {
        Args: { search_term: string }
        Returns: {
          active: boolean
          birth_date: string | null
          created_at: string
          default_role: string | null
          email: string
          force_password_change: boolean | null
          id: string
          identifier: string
          last_password_reset: string | null
          name: string
          responsible_id: string | null
          type: string
        }[]
        SetofOptions: {
          from: "*"
          to: "users"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      show_limit: { Args: Record<PropertyKey, never>; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
      sync_missing_user_cache: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      sync_pei_module8_disciplines: {
        Args: {
          p_discipline_ids: string[]
          p_pei_id: string
          p_removal_reason: string
          p_removed_by: string
        }
        Returns: Json
      }
      sync_user_cache: { Args: { target_user_id: string }; Returns: undefined }
      teacher_has_pea_for_student: {
        Args: { _student_id: string; _teacher_id: string }
        Returns: boolean
      }
      test_paee_insert_permission: {
        Args: { _group_id: string; _user_id: string }
        Returns: {
          auth_uid_in_context: boolean
          can_insert_final: boolean
          has_profile_in_group: boolean
          is_system_admin_result: boolean
        }[]
      }
      unaccent: { Args: { "": string }; Returns: string }
      update_peas_modules_bulk: {
        Args: { p_discipline_ids: string[]; p_module_number: number }
        Returns: {
          updated_count: number
        }[]
      }
      upsert_aggregated_notification: {
        Args: {
          p_document_id: string
          p_document_type: string
          p_message: string
          p_module_name?: string
          p_module_number?: number
          p_title: string
          p_type: string
          p_user_id: string
        }
        Returns: string
      }
      user_belongs_to_course: {
        Args: { _course_id: string; _user_id: string }
        Returns: boolean
      }
      user_belongs_to_group: {
        Args: { _group_id: string; _user_id: string }
        Returns: boolean
      }
      user_can_access_paee: { Args: { paee_uuid: string }; Returns: boolean }
      user_can_access_pea_fast:
        | { Args: { p_pea_id: string; p_user_email: string }; Returns: boolean }
        | { Args: { p_pea_id: string; p_user_id: string }; Returns: boolean }
      user_can_access_pei: { Args: { pei_uuid: string }; Returns: boolean }
      user_can_access_rai_fast:
        | { Args: { p_rai_id: string; p_user_email: string }; Returns: boolean }
        | { Args: { p_rai_id: string; p_user_id: string }; Returns: boolean }
      user_can_edit_paee: { Args: { paee_uuid: string }; Returns: boolean }
      user_can_edit_pea: { Args: { pea_uuid: string }; Returns: boolean }
      user_can_edit_pei: { Args: { pei_uuid: string }; Returns: boolean }
      user_can_edit_rai: { Args: { rai_uuid: string }; Returns: boolean }
      user_can_manage_user: {
        Args: { _manager_id: string; _target_user_id: string }
        Returns: boolean
      }
      user_can_manage_user_discipline: {
        Args: { _discipline_id: string; _user_id: string }
        Returns: boolean
      }
      user_can_view_course_discipline: {
        Args: { cd_id: string }
        Returns: boolean
      }
      user_can_view_demand: {
        Args: { demand_id: string; user_email: string }
        Returns: boolean
      }
      user_can_view_discipline: {
        Args: { p_discipline_id: string; p_user_email: string }
        Returns: boolean
      }
      user_can_view_group: {
        Args: { _group_id: string; _user_id: string }
        Returns: boolean
      }
      user_can_view_module_history:
        | {
            Args: {
              p_module_id: string
              p_module_type: string
              p_user_email: string
            }
            Returns: boolean
          }
        | {
            Args: {
              p_module_id: string
              p_module_type: string
              p_user_id: string
            }
            Returns: boolean
          }
      user_can_view_own_responsible: {
        Args: { _target_id: string; _viewer_id: string }
        Returns: boolean
      }
      user_can_view_paee:
        | { Args: { _paee_id: string; _user_id: string }; Returns: boolean }
        | { Args: { paee_uuid: string }; Returns: boolean }
      user_can_view_paee_by_teaching: {
        Args: { p_paee_id: string; p_user_email: string }
        Returns: boolean
      }
      user_can_view_paee_module:
        | {
            Args: { p_paee_id: string; p_user_email: string }
            Returns: boolean
          }
        | { Args: { p_module_id: string; p_user_id: string }; Returns: boolean }
      user_can_view_paee_modules: {
        Args: { p_paee_id: string; p_user_id: string }
        Returns: boolean
      }
      user_can_view_pea: { Args: { pea_uuid: string }; Returns: boolean }
      user_can_view_pea_module: {
        Args: { p_module_id: string; p_user_id: string }
        Returns: boolean
      }
      user_can_view_pei: {
        Args: { p_user_id?: string; pei_id: string }
        Returns: boolean
      }
      user_can_view_pei_discipline: {
        Args: { p_pei_discipline_id: string; p_user_email: string }
        Returns: boolean
      }
      user_can_view_pei_module:
        | { Args: { _pei_id: string; _user_email: string }; Returns: boolean }
        | { Args: { p_module_id: string; p_user_id: string }; Returns: boolean }
      user_can_view_rai: { Args: { rai_uuid: string }; Returns: boolean }
      user_can_view_rai_module:
        | { Args: { _rai_id: string; _user_email: string }; Returns: boolean }
        | { Args: { p_module_id: string; p_user_id: string }; Returns: boolean }
      user_can_view_sensitive_data: {
        Args: { target_user_id: string }
        Returns: boolean
      }
      user_can_view_user_discipline: {
        Args: { ud_id: string }
        Returns: boolean
      }
      user_has_dependencies: { Args: { user_uuid: string }; Returns: Json }
      user_has_insert_paee_permission: {
        Args: { _group_id: string; _user_id: string }
        Returns: boolean
      }
      user_has_permission: {
        Args: { p_permission: string; p_user_id: string }
        Returns: boolean
      }
      user_has_profile_in_group: {
        Args: { _group_id: string; _profile_name: string; _user_email: string }
        Returns: boolean
      }
      user_is_coordinator_in_group: {
        Args: { _group_id: string; _user_email: string }
        Returns: boolean
      }
      user_is_course_coordinator:
        | { Args: { _course_id: string; _user_id: string }; Returns: boolean }
        | {
            Args: { p_course_id: string; p_user_email: string }
            Returns: boolean
          }
      user_is_discipline_coordinator: {
        Args: { _discipline_id: string; _user_id: string }
        Returns: boolean
      }
      user_is_discipline_teacher: {
        Args: { _pei_discipline_id: string; _user_id: string }
        Returns: boolean
      }
      user_is_global_admin: { Args: { _user_id: string }; Returns: boolean }
      user_is_group_admin: {
        Args: { _group_id: string; _user_id: string }
        Returns: boolean
      }
      user_is_paee_student: {
        Args: { _paee_id: string; _user_email: string }
        Returns: boolean
      }
      user_is_pea_discipline_teacher: {
        Args: { _pea_id: string; _user_id: string }
        Returns: boolean
      }
      user_is_pei_course_coordinator: {
        Args: { _pei_id: string; _user_email: string }
        Returns: boolean
      }
      user_is_rai_teacher: {
        Args: { _rai_id: string; _user_email: string }
        Returns: boolean
      }
      user_is_student_coordinator: {
        Args: { coord_id: string; student_id: string }
        Returns: boolean
      }
      user_is_student_in_course: {
        Args: { p_course_id: string; p_user_id: string }
        Returns: boolean
      }
      user_is_student_teacher: {
        Args: { student_id: string; teacher_id: string }
        Returns: boolean
      }
      user_is_teacher_in_course: {
        Args: { p_course_id: string; p_user_id: string }
        Returns: boolean
      }
      user_is_teacher_of_student: {
        Args: { _student_id: string; _teacher_id: string }
        Returns: boolean
      }
      user_profile_visible: { Args: { _profile_id: string }; Returns: boolean }
      validar_periodicidade_hierarquica: {
        Args: { periodicidade_filho: string; periodicidade_pai: string }
        Returns: boolean
      }
      validate_activation_code:
        | {
            Args: { p_code_hash: string }
            Returns: {
              code_id: string
              error_message: string
              expires_at: string
              is_valid: boolean
              user_email: string
              user_id: string
              user_identifier: string
              user_name: string
            }[]
          }
        | {
            Args: { p_code_hash: string; p_email: string }
            Returns: {
              code_id: string
              expires_at: string
              user_id: string
              user_identifier: string
              user_name: string
            }[]
          }
      validate_activation_code_secure: {
        Args: { p_code: string; p_ip_address: unknown }
        Returns: {
          activation_code_id: string
          error_message: string
          is_valid: boolean
          user_id: string
        }[]
      }
      validate_user_in_auth:
        | { Args: { user_email_param: string }; Returns: boolean }
        | { Args: { user_uuid: string }; Returns: boolean }
    }
    Enums: {
      app_role:
        | "global_admin"
        | "group_admin"
        | "coordinator"
        | "teacher"
        | "student"
        | "guardian"
        | "system_admin"
        | "clai_admin"
      demand_priority: "Baixa" | "Média" | "Alta" | "Urgente"
      demand_status: "Pendente" | "Em andamento" | "Concluída" | "Cancelada"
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
        | "add_paee"
        | "edit_paee"
        | "delete_paee"
        | "view_paee"
        | "view_pea"
        | "add_pea"
        | "edit_pea"
        | "delete_pea"
        | "view_rai"
        | "add_rai"
        | "edit_rai"
        | "delete_rai"
        | "menu_disciplines"
      profile_type: "student" | "staff" | "guardian"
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
      app_role: [
        "global_admin",
        "group_admin",
        "coordinator",
        "teacher",
        "student",
        "guardian",
        "system_admin",
        "clai_admin",
      ],
      demand_priority: ["Baixa", "Média", "Alta", "Urgente"],
      demand_status: ["Pendente", "Em andamento", "Concluída", "Cancelada"],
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
        "add_paee",
        "edit_paee",
        "delete_paee",
        "view_paee",
        "view_pea",
        "add_pea",
        "edit_pea",
        "delete_pea",
        "view_rai",
        "add_rai",
        "edit_rai",
        "delete_rai",
        "menu_disciplines",
      ],
      profile_type: ["student", "staff", "guardian"],
    },
  },
} as const
