export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5";
  };
  graphql_public: {
    Tables: {
      [_ in never]: never;
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      graphql: {
        Args: {
          extensions?: Json;
          operationName?: string;
          query?: string;
          variables?: Json;
        };
        Returns: Json;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
  public: {
    Tables: {
      closure_day: {
        Row: {
          created_at: string;
          date: string;
          id: string;
          month_config_id: string;
          reason: string | null;
        };
        Insert: {
          created_at?: string;
          date: string;
          id?: string;
          month_config_id: string;
          reason?: string | null;
        };
        Update: {
          created_at?: string;
          date?: string;
          id?: string;
          month_config_id?: string;
          reason?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "closure_day_month_config_id_fkey";
            columns: ["month_config_id"];
            isOneToOne: false;
            referencedRelation: "month_config";
            referencedColumns: ["id"];
          },
        ];
      };
      group: {
        Row: {
          created_at: string;
          id: string;
          instructor_id: string;
          label: string;
          status: string;
          time: string;
          weekday: number;
        };
        Insert: {
          created_at?: string;
          id?: string;
          instructor_id: string;
          label: string;
          status?: string;
          time: string;
          weekday: number;
        };
        Update: {
          created_at?: string;
          id?: string;
          instructor_id?: string;
          label?: string;
          status?: string;
          time?: string;
          weekday?: number;
        };
        Relationships: [
          {
            foreignKeyName: "group_instructor_id_fkey";
            columns: ["instructor_id"];
            isOneToOne: false;
            referencedRelation: "instructor";
            referencedColumns: ["id"];
          },
        ];
      };
      group_membership: {
        Row: {
          cancelled_at: string | null;
          created_at: string;
          group_id: string;
          id: string;
          joined_at: string;
          member_id: string;
        };
        Insert: {
          cancelled_at?: string | null;
          created_at?: string;
          group_id: string;
          id?: string;
          joined_at: string;
          member_id: string;
        };
        Update: {
          cancelled_at?: string | null;
          created_at?: string;
          group_id?: string;
          id?: string;
          joined_at?: string;
          member_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "group_membership_group_id_fkey";
            columns: ["group_id"];
            isOneToOne: false;
            referencedRelation: "group";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "group_membership_member_id_fkey";
            columns: ["member_id"];
            isOneToOne: false;
            referencedRelation: "member";
            referencedColumns: ["id"];
          },
        ];
      };
      instructor: {
        Row: {
          active: boolean;
          created_at: string;
          id: string;
          name: string;
        };
        Insert: {
          active?: boolean;
          created_at?: string;
          id?: string;
          name: string;
        };
        Update: {
          active?: boolean;
          created_at?: string;
          id?: string;
          name?: string;
        };
        Relationships: [];
      };
      make_up_assignment: {
        Row: {
          created_at: string;
          id: string;
          member_id: string;
          origin_absence_id: string;
          target_date: string;
          target_group_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          member_id: string;
          origin_absence_id: string;
          target_date: string;
          target_group_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          member_id?: string;
          origin_absence_id?: string;
          target_date?: string;
          target_group_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "make_up_assignment_member_id_fkey";
            columns: ["member_id"];
            isOneToOne: false;
            referencedRelation: "member";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "make_up_assignment_origin_absence_id_fkey";
            columns: ["origin_absence_id"];
            isOneToOne: false;
            referencedRelation: "mid_month_absence";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "make_up_assignment_target_group_id_fkey";
            columns: ["target_group_id"];
            isOneToOne: false;
            referencedRelation: "group";
            referencedColumns: ["id"];
          },
        ];
      };
      member: {
        Row: {
          archived_at: string | null;
          contact: string;
          created_at: string;
          id: string;
          name: string;
          notes: string | null;
        };
        Insert: {
          archived_at?: string | null;
          contact: string;
          created_at?: string;
          id?: string;
          name: string;
          notes?: string | null;
        };
        Update: {
          archived_at?: string | null;
          contact?: string;
          created_at?: string;
          id?: string;
          name?: string;
          notes?: string | null;
        };
        Relationships: [];
      };
      member_month_subscription: {
        Row: {
          base_cost: number;
          carry_over_credit: number;
          created_at: string;
          final_cost: number;
          group_id: string;
          group_label_snapshot: string;
          id: string;
          member_id: string;
          member_name_snapshot: string;
          month_config_id: string;
          paid: boolean;
          paid_at: string | null;
          paid_method: string | null;
          pre_month_deduction: number;
          session_count: number;
          unit_price_snapshot: number;
        };
        Insert: {
          base_cost: number;
          carry_over_credit?: number;
          created_at?: string;
          final_cost: number;
          group_id: string;
          group_label_snapshot: string;
          id?: string;
          member_id: string;
          member_name_snapshot: string;
          month_config_id: string;
          paid?: boolean;
          paid_at?: string | null;
          paid_method?: string | null;
          pre_month_deduction?: number;
          session_count: number;
          unit_price_snapshot: number;
        };
        Update: {
          base_cost?: number;
          carry_over_credit?: number;
          created_at?: string;
          final_cost?: number;
          group_id?: string;
          group_label_snapshot?: string;
          id?: string;
          member_id?: string;
          member_name_snapshot?: string;
          month_config_id?: string;
          paid?: boolean;
          paid_at?: string | null;
          paid_method?: string | null;
          pre_month_deduction?: number;
          session_count?: number;
          unit_price_snapshot?: number;
        };
        Relationships: [
          {
            foreignKeyName: "member_month_subscription_group_id_fkey";
            columns: ["group_id"];
            isOneToOne: false;
            referencedRelation: "group";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "member_month_subscription_member_id_fkey";
            columns: ["member_id"];
            isOneToOne: false;
            referencedRelation: "member";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "member_month_subscription_month_config_id_fkey";
            columns: ["month_config_id"];
            isOneToOne: false;
            referencedRelation: "month_config";
            referencedColumns: ["id"];
          },
        ];
      };
      mid_month_absence: {
        Row: {
          group_id: string;
          id: string;
          member_id: string;
          note: string | null;
          notice: string;
          reported_at: string;
          session_date: string;
          status: string;
        };
        Insert: {
          group_id: string;
          id?: string;
          member_id: string;
          note?: string | null;
          notice: string;
          reported_at?: string;
          session_date: string;
          status?: string;
        };
        Update: {
          group_id?: string;
          id?: string;
          member_id?: string;
          note?: string | null;
          notice?: string;
          reported_at?: string;
          session_date?: string;
          status?: string;
        };
        Relationships: [
          {
            foreignKeyName: "mid_month_absence_group_id_fkey";
            columns: ["group_id"];
            isOneToOne: false;
            referencedRelation: "group";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "mid_month_absence_member_id_fkey";
            columns: ["member_id"];
            isOneToOne: false;
            referencedRelation: "member";
            referencedColumns: ["id"];
          },
        ];
      };
      month_config: {
        Row: {
          created_at: string;
          finalized_at: string | null;
          id: string;
          month: number;
          status: string;
          unit_price: number;
          year: number;
        };
        Insert: {
          created_at?: string;
          finalized_at?: string | null;
          id?: string;
          month: number;
          status?: string;
          unit_price: number;
          year: number;
        };
        Update: {
          created_at?: string;
          finalized_at?: string | null;
          id?: string;
          month?: number;
          status?: string;
          unit_price?: number;
          year?: number;
        };
        Relationships: [];
      };
      one_time_attendance: {
        Row: {
          created_at: string;
          group_id: string;
          id: string;
          paid: boolean;
          paid_method: string | null;
          price_charged: number;
          session_date: string;
          waiting_list_entry_id: string;
        };
        Insert: {
          created_at?: string;
          group_id: string;
          id?: string;
          paid?: boolean;
          paid_method?: string | null;
          price_charged: number;
          session_date: string;
          waiting_list_entry_id: string;
        };
        Update: {
          created_at?: string;
          group_id?: string;
          id?: string;
          paid?: boolean;
          paid_method?: string | null;
          price_charged?: number;
          session_date?: string;
          waiting_list_entry_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "one_time_attendance_group_id_fkey";
            columns: ["group_id"];
            isOneToOne: false;
            referencedRelation: "group";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "one_time_attendance_waiting_list_entry_id_fkey";
            columns: ["waiting_list_entry_id"];
            isOneToOne: false;
            referencedRelation: "waiting_list_entry";
            referencedColumns: ["id"];
          },
        ];
      };
      pre_month_absence: {
        Row: {
          id: string;
          member_month_subscription_id: string;
          note: string | null;
          reported_at: string;
          session_date: string;
        };
        Insert: {
          id?: string;
          member_month_subscription_id: string;
          note?: string | null;
          reported_at?: string;
          session_date: string;
        };
        Update: {
          id?: string;
          member_month_subscription_id?: string;
          note?: string | null;
          reported_at?: string;
          session_date?: string;
        };
        Relationships: [
          {
            foreignKeyName: "pre_month_absence_member_month_subscription_id_fkey";
            columns: ["member_month_subscription_id"];
            isOneToOne: false;
            referencedRelation: "member_month_subscription";
            referencedColumns: ["id"];
          },
        ];
      };
      waiting_list_entry: {
        Row: {
          contact: string;
          created_at: string;
          group_id: string;
          id: string;
          member_id: string | null;
          name: string;
          status: string;
          type: string;
        };
        Insert: {
          contact: string;
          created_at?: string;
          group_id: string;
          id?: string;
          member_id?: string | null;
          name: string;
          status?: string;
          type: string;
        };
        Update: {
          contact?: string;
          created_at?: string;
          group_id?: string;
          id?: string;
          member_id?: string | null;
          name?: string;
          status?: string;
          type?: string;
        };
        Relationships: [
          {
            foreignKeyName: "waiting_list_entry_group_id_fkey";
            columns: ["group_id"];
            isOneToOne: false;
            referencedRelation: "group";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "waiting_list_entry_member_id_fkey";
            columns: ["member_id"];
            isOneToOne: false;
            referencedRelation: "member";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    keyof (DefaultSchema["Tables"] & DefaultSchema["Views"]) | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
} as const;
