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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      clients: {
        Row: {
          address: string | null
          created_at: string
          document: string | null
          email: string | null
          id: string
          name: string
          notes: string | null
          phone: string | null
        }
        Insert: {
          address?: string | null
          created_at?: string
          document?: string | null
          email?: string | null
          id?: string
          name: string
          notes?: string | null
          phone?: string | null
        }
        Update: {
          address?: string | null
          created_at?: string
          document?: string | null
          email?: string | null
          id?: string
          name?: string
          notes?: string | null
          phone?: string | null
        }
        Relationships: []
      }
      contact_messages: {
        Row: {
          created_at: string
          device: string | null
          email: string | null
          id: string
          message: string
          name: string
          phone: string | null
          read: boolean
        }
        Insert: {
          created_at?: string
          device?: string | null
          email?: string | null
          id?: string
          message: string
          name: string
          phone?: string | null
          read?: boolean
        }
        Update: {
          created_at?: string
          device?: string | null
          email?: string | null
          id?: string
          message?: string
          name?: string
          phone?: string | null
          read?: boolean
        }
        Relationships: []
      }
      products: {
        Row: {
          active: boolean
          category: string
          created_at: string
          description: string | null
          featured: boolean
          id: string
          image_url: string | null
          name: string
          price: number
          stock: number
          updated_at: string
        }
        Insert: {
          active?: boolean
          category?: string
          created_at?: string
          description?: string | null
          featured?: boolean
          id?: string
          image_url?: string | null
          name: string
          price?: number
          stock?: number
          updated_at?: string
        }
        Update: {
          active?: boolean
          category?: string
          created_at?: string
          description?: string | null
          featured?: boolean
          id?: string
          image_url?: string | null
          name?: string
          price?: number
          stock?: number
          updated_at?: string
        }
        Relationships: []
      }
      quotes: {
        Row: {
          brand: string | null
          client_id: string | null
          created_at: string
          device_type: string
          id: string
          items: Json
          model: string | null
          notes: string | null
          number: number
          problem: string | null
          status: string
          total: number
          updated_at: string
          valid_until: string | null
        }
        Insert: {
          brand?: string | null
          client_id?: string | null
          created_at?: string
          device_type?: string
          id?: string
          items?: Json
          model?: string | null
          notes?: string | null
          number?: number
          problem?: string | null
          status?: string
          total?: number
          updated_at?: string
          valid_until?: string | null
        }
        Update: {
          brand?: string | null
          client_id?: string | null
          created_at?: string
          device_type?: string
          id?: string
          items?: Json
          model?: string | null
          notes?: string | null
          number?: number
          problem?: string | null
          status?: string
          total?: number
          updated_at?: string
          valid_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "quotes_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      service_order_parts: {
        Row: {
          created_at: string
          description: string
          id: string
          quantity: number
          service_order_id: string
          unit_cost: number
          used_on: string
        }
        Insert: {
          created_at?: string
          description: string
          id?: string
          quantity?: number
          service_order_id: string
          unit_cost?: number
          used_on?: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          quantity?: number
          service_order_id?: string
          unit_cost?: number
          used_on?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_order_parts_service_order_id_fkey"
            columns: ["service_order_id"]
            isOneToOne: false
            referencedRelation: "service_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      service_orders: {
        Row: {
          accessories: string | null
          brand: string | null
          client_id: string | null
          created_at: string
          delivered_at: string | null
          deposit: number
          device_type: string
          diagnosis: string | null
          estimated_cost: number | null
          final_cost: number | null
          id: string
          model: string | null
          notes: string | null
          number: number
          problem: string
          quote_id: string | null
          received_at: string
          serial_number: string | null
          status: string
          updated_at: string
          warranty_days: number
        }
        Insert: {
          accessories?: string | null
          brand?: string | null
          client_id?: string | null
          created_at?: string
          delivered_at?: string | null
          deposit?: number
          device_type?: string
          diagnosis?: string | null
          estimated_cost?: number | null
          final_cost?: number | null
          id?: string
          model?: string | null
          notes?: string | null
          number?: number
          problem: string
          quote_id?: string | null
          received_at?: string
          serial_number?: string | null
          status?: string
          updated_at?: string
          warranty_days?: number
        }
        Update: {
          accessories?: string | null
          brand?: string | null
          client_id?: string | null
          created_at?: string
          delivered_at?: string | null
          deposit?: number
          device_type?: string
          diagnosis?: string | null
          estimated_cost?: number | null
          final_cost?: number | null
          id?: string
          model?: string | null
          notes?: string | null
          number?: number
          problem?: string
          quote_id?: string | null
          received_at?: string
          serial_number?: string | null
          status?: string
          updated_at?: string
          warranty_days?: number
        }
        Relationships: [
          {
            foreignKeyName: "service_orders_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_orders_quote_id_fkey"
            columns: ["quote_id"]
            isOneToOne: false
            referencedRelation: "quotes"
            referencedColumns: ["id"]
          },
        ]
      }
      site_settings: {
        Row: {
          about: string
          address_city: string
          address_neighborhood: string
          address_street: string
          announcement: string
          hero_highlight: string
          hero_subtitle: string
          hero_title: string
          hours: string
          id: number
          map_lat: number | null
          map_lng: number | null
          map_zoom: number
          phone_display: string
          updated_at: string
          warranty_terms: string
          whatsapp: string
        }
        Insert: {
          about?: string
          address_city?: string
          address_neighborhood?: string
          address_street?: string
          announcement?: string
          hero_highlight?: string
          hero_subtitle?: string
          hero_title?: string
          hours?: string
          id?: number
          map_lat?: number | null
          map_lng?: number | null
          map_zoom?: number
          phone_display?: string
          updated_at?: string
          warranty_terms?: string
          whatsapp?: string
        }
        Update: {
          about?: string
          address_city?: string
          address_neighborhood?: string
          address_street?: string
          announcement?: string
          hero_highlight?: string
          hero_subtitle?: string
          hero_title?: string
          hours?: string
          id?: number
          map_lat?: number | null
          map_lng?: number | null
          map_zoom?: number
          phone_display?: string
          updated_at?: string
          warranty_terms?: string
          whatsapp?: string
        }
        Relationships: []
      }
      transactions: {
        Row: {
          amount: number
          category: string
          created_at: string
          date: string
          description: string | null
          id: string
          method: string
          service_order_id: string | null
          type: string
        }
        Insert: {
          amount: number
          category?: string
          created_at?: string
          date?: string
          description?: string | null
          id?: string
          method?: string
          service_order_id?: string | null
          type: string
        }
        Update: {
          amount?: number
          category?: string
          created_at?: string
          date?: string
          description?: string | null
          id?: string
          method?: string
          service_order_id?: string | null
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "transactions_service_order_id_fkey"
            columns: ["service_order_id"]
            isOneToOne: false
            referencedRelation: "service_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      xbox_games: {
        Row: {
          active: boolean
          created_at: string
          genre: string
          id: string
          image_url: string | null
          size_gb: number | null
          title: string
        }
        Insert: {
          active?: boolean
          created_at?: string
          genre?: string
          id?: string
          image_url?: string | null
          size_gb?: number | null
          title: string
        }
        Update: {
          active?: boolean
          created_at?: string
          genre?: string
          id?: string
          image_url?: string | null
          size_gb?: number | null
          title?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      track_order: {
        Args: { _number: number; _phone: string }
        Returns: {
          brand: string
          deposit: number
          device_type: string
          final_cost: number
          model: string
          number: number
          received_at: string
          status: string
          updated_at: string
          warranty_days: number
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "user"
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
      app_role: ["admin", "user"],
    },
  },
} as const
