export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instanciate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "12.2.12 (cd3cf9e)"
  }
  public: {
    Tables: {
      churn_predictions: {
        Row: {
          churn_probability: number
          confidence_score: number | null
          created_at: string
          customer_id: string | null
          features: Json | null
          id: string
          model_version: string
          predicted_clv: number | null
          prediction_date: string
          risk_level: string
          user_id: string | null
        }
        Insert: {
          churn_probability: number
          confidence_score?: number | null
          created_at?: string
          customer_id?: string | null
          features?: Json | null
          id?: string
          model_version: string
          predicted_clv?: number | null
          prediction_date?: string
          risk_level: string
          user_id?: string | null
        }
        Update: {
          churn_probability?: number
          confidence_score?: number | null
          created_at?: string
          customer_id?: string | null
          features?: Json | null
          id?: string
          model_version?: string
          predicted_clv?: number | null
          prediction_date?: string
          risk_level?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "churn_predictions_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_interactions: {
        Row: {
          created_at: string
          customer_id: string | null
          details: Json | null
          id: string
          interaction_type: string
          timestamp: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          customer_id?: string | null
          details?: Json | null
          id?: string
          interaction_type: string
          timestamp?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          customer_id?: string | null
          details?: Json | null
          id?: string
          interaction_type?: string
          timestamp?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "customer_interactions_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      customers: {
        Row: {
          avg_order_value: number | null
          created_at: string
          customer_id: string
          days_since_last_purchase: number | null
          email: string
          id: string
          last_activity: string | null
          name: string
          order_count: number | null
          phone: string | null
          product_returns: number | null
          registration_date: string
          support_tickets: number | null
          total_spent: number | null
          updated_at: string
          user_id: string | null
        }
        Insert: {
          avg_order_value?: number | null
          created_at?: string
          customer_id: string
          days_since_last_purchase?: number | null
          email: string
          id?: string
          last_activity?: string | null
          name: string
          order_count?: number | null
          phone?: string | null
          product_returns?: number | null
          registration_date?: string
          support_tickets?: number | null
          total_spent?: number | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          avg_order_value?: number | null
          created_at?: string
          customer_id?: string
          days_since_last_purchase?: number | null
          email?: string
          id?: string
          last_activity?: string | null
          name?: string
          order_count?: number | null
          phone?: string | null
          product_returns?: number | null
          registration_date?: string
          support_tickets?: number | null
          total_spent?: number | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      model_performance: {
        Row: {
          accuracy: number | null
          auc_roc: number | null
          created_at: string
          dataset_size: number | null
          f1_score: number | null
          feature_importance: Json | null
          id: string
          model_version: string
          precision: number | null
          recall: number | null
          training_date: string
          user_id: string | null
        }
        Insert: {
          accuracy?: number | null
          auc_roc?: number | null
          created_at?: string
          dataset_size?: number | null
          f1_score?: number | null
          feature_importance?: Json | null
          id?: string
          model_version: string
          precision?: number | null
          recall?: number | null
          training_date?: string
          user_id?: string | null
        }
        Update: {
          accuracy?: number | null
          auc_roc?: number | null
          created_at?: string
          dataset_size?: number | null
          f1_score?: number | null
          feature_importance?: Json | null
          id?: string
          model_version?: string
          precision?: number | null
          recall?: number | null
          training_date?: string
          user_id?: string | null
        }
        Relationships: []
      }
      retention_campaigns: {
        Row: {
          ai_generated_content: string | null
          campaign_type: string
          clicked_at: string | null
          converted_at: string | null
          created_at: string
          customer_id: string | null
          id: string
          opened_at: string | null
          sent_at: string | null
          status: string
          strategy: string
          updated_at: string
          user_id: string | null
        }
        Insert: {
          ai_generated_content?: string | null
          campaign_type: string
          clicked_at?: string | null
          converted_at?: string | null
          created_at?: string
          customer_id?: string | null
          id?: string
          opened_at?: string | null
          sent_at?: string | null
          status?: string
          strategy: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          ai_generated_content?: string | null
          campaign_type?: string
          clicked_at?: string | null
          converted_at?: string | null
          created_at?: string
          customer_id?: string | null
          id?: string
          opened_at?: string | null
          sent_at?: string | null
          status?: string
          strategy?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "retention_campaigns_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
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
    Enums: {},
  },
} as const
