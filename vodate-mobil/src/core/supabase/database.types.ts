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
    PostgrestVersion: "17.1"
  }
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      categories: {
        Row: {
          created_at: string
          description: string | null
          emoji: string | null
          id: number
          is_active: boolean
          name: string
          position: number
          slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          emoji?: string | null
          id?: never
          is_active?: boolean
          name: string
          position?: number
          slug: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          emoji?: string | null
          id?: never
          is_active?: boolean
          name?: string
          position?: number
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      conversations: {
        Row: {
          created_at: string
          id: string
          last_message_at: string
          recipient_id: string
          recipient_last_read_at: string
          requester_id: string
          requester_last_read_at: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          last_message_at: string
          recipient_id: string
          recipient_last_read_at?: string
          requester_id: string
          requester_last_read_at: string
          status?: string
        }
        Update: {
          created_at?: string
          id?: string
          last_message_at?: string
          recipient_id?: string
          recipient_last_read_at?: string
          requester_id?: string
          requester_last_read_at?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversations_recipient_id_fkey"
            columns: ["recipient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_requester_id_fkey"
            columns: ["requester_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          category_id: number | null
          created_at: string
          id: string
          published_at: string | null
          status: string
          summary: string | null
          title: string | null
          updated_at: string
          voting_closed_at: string | null
          voting_open: boolean
          total_votes: number | null
        }
        ComputedFields: "total_votes"
        Insert: {
          category_id?: number | null
          created_at?: string
          id?: string
          published_at?: string | null
          status?: string
          summary?: string | null
          title?: string | null
          updated_at?: string
          voting_closed_at?: string | null
          voting_open?: boolean
        }
        Update: {
          category_id?: number | null
          created_at?: string
          id?: string
          published_at?: string | null
          status?: string
          summary?: string | null
          title?: string | null
          updated_at?: string
          voting_closed_at?: string | null
          voting_open?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "events_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          body: string
          conversation_id: string
          created_at: string
          id: string
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          conversation_id: string
          created_at?: string
          id: string
          sender_id: string
        }
        Update: {
          body?: string
          conversation_id?: string
          created_at?: string
          id?: string
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          actor_id: string | null
          created_at: string
          event_id: string | null
          id: string
          pushed_at: string | null
          read_at: string | null
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          created_at?: string
          event_id?: string | null
          id?: string
          pushed_at?: string | null
          read_at?: string | null
          type: string
          user_id: string
        }
        Update: {
          actor_id?: string | null
          created_at?: string
          event_id?: string | null
          id?: string
          pushed_at?: string | null
          read_at?: string | null
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profile_private: {
        Row: {
          birth_date: string | null
          created_at: string
          id: string
          matching_enabled: boolean
          notify_message_preview: boolean
          notify_messages: boolean
          notify_new_events: boolean
          phone: string | null
          province_id: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          birth_date?: string | null
          created_at?: string
          id: string
          matching_enabled?: boolean
          notify_message_preview?: boolean
          notify_messages?: boolean
          notify_new_events?: boolean
          phone?: string | null
          province_id?: number | null
          updated_at?: string
        }
        Update: {
          birth_date?: string | null
          created_at?: string
          id?: string
          matching_enabled?: boolean
          notify_message_preview?: boolean
          notify_messages?: boolean
          notify_new_events?: boolean
          phone?: string | null
          province_id?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profile_private_id_fkey"
            columns: ["id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profile_private_province_id_fkey"
            columns: ["province_id"]
            isOneToOne: false
            referencedRelation: "provinces"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          deleted_at: string | null
          display_name: string | null
          gender: Database["public"]["Enums"]["gender"] | null
          id: string
          onboarding_completed_at: string | null
          updated_at: string
          username: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          deleted_at?: string | null
          display_name?: string | null
          gender?: Database["public"]["Enums"]["gender"] | null
          id: string
          onboarding_completed_at?: string | null
          updated_at?: string
          username?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          deleted_at?: string | null
          display_name?: string | null
          gender?: Database["public"]["Enums"]["gender"] | null
          id?: string
          onboarding_completed_at?: string | null
          updated_at?: string
          username?: string | null
        }
        Relationships: []
      }
      provinces: {
        Row: {
          id: number
          name: string
        }
        ComputedFields: never
        Insert: {
          id: number
          name: string
        }
        Update: {
          id?: number
          name?: string
        }
        Relationships: []
      }
      push_tokens: {
        Row: {
          locale: string
          platform: string
          token: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          locale: string
          platform: string
          token: string
          updated_at?: string
          user_id: string
        }
        Update: {
          locale?: string
          platform?: string
          token?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "push_tokens_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      sides: {
        Row: {
          created_at: string
          description: string | null
          event_id: string
          id: string
          name: string
          position: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          event_id: string
          id?: string
          name: string
          position?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          event_id?: string
          id?: string
          name?: string
          position?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "sides_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      starter_events: {
        Row: {
          created_at: string
          event_id: string
          position: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_id: string
          position?: number
        }
        Update: {
          created_at?: string
          event_id?: string
          position?: number
        }
        Relationships: [
          {
            foreignKeyName: "starter_events_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: true
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      tweet_media: {
        Row: {
          created_at: string
          height: number | null
          id: string
          original_thumbnail_url: string | null
          original_url: string
          position: number
          storage_path: string | null
          thumbnail_storage_path: string | null
          tweet_id: string
          type: string
          width: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          height?: number | null
          id?: string
          original_thumbnail_url?: string | null
          original_url: string
          position: number
          storage_path?: string | null
          thumbnail_storage_path?: string | null
          tweet_id: string
          type: string
          width?: number | null
        }
        Update: {
          created_at?: string
          height?: number | null
          id?: string
          original_thumbnail_url?: string | null
          original_url?: string
          position?: number
          storage_path?: string | null
          thumbnail_storage_path?: string | null
          tweet_id?: string
          type?: string
          width?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "tweet_media_tweet_id_fkey"
            columns: ["tweet_id"]
            isOneToOne: false
            referencedRelation: "tweets"
            referencedColumns: ["id"]
          },
        ]
      }
      tweets: {
        Row: {
          author_avatar: string | null
          author_id: string
          author_name: string | null
          author_username: string
          edit_history: Json | null
          entities: Json | null
          event_id: string
          fetched_at: string
          id: string
          raw_json: NonNullable<Json>
          text: string
          tweet_id: string
          tweeted_at: string
          type: string
          url: string
        }
        ComputedFields: never
        Insert: {
          author_avatar?: string | null
          author_id: string
          author_name?: string | null
          author_username: string
          edit_history?: never
          entities?: never
          event_id: string
          fetched_at?: string
          id?: string
          raw_json: NonNullable<Json>
          text?: string
          tweet_id: string
          tweeted_at: string
          type: string
          url: string
        }
        Update: {
          author_avatar?: string | null
          author_id?: string
          author_name?: string | null
          author_username?: string
          edit_history?: never
          entities?: never
          event_id?: string
          fetched_at?: string
          id?: string
          raw_json?: NonNullable<Json>
          text?: string
          tweet_id?: string
          tweeted_at?: string
          type?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "tweets_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      user_blocks: {
        Row: {
          blocked_id: string
          blocker_id: string
          created_at: string
        }
        ComputedFields: never
        Insert: {
          blocked_id: string
          blocker_id: string
          created_at?: string
        }
        Update: {
          blocked_id?: string
          blocker_id?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_blocks_blocked_id_fkey"
            columns: ["blocked_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_blocks_blocker_id_fkey"
            columns: ["blocker_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_reports: {
        Row: {
          conversation_id: string | null
          created_at: string
          id: string
          reason: string
          reported_id: string
          reporter_id: string
        }
        ComputedFields: never
        Insert: {
          conversation_id?: string | null
          created_at?: string
          id?: string
          reason: string
          reported_id: string
          reporter_id: string
        }
        Update: {
          conversation_id?: string | null
          created_at?: string
          id?: string
          reason?: string
          reported_id?: string
          reporter_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_reports_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_reports_reported_id_fkey"
            columns: ["reported_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_reports_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      votes: {
        Row: {
          created_at: string
          event_id: string
          id: string
          side_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_id: string
          id?: string
          side_id: string
          user_id?: string
        }
        Update: {
          created_at?: string
          event_id?: string
          id?: string
          side_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "votes_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "votes_event_id_side_id_fkey"
            columns: ["event_id", "side_id"]
            isOneToOne: false
            referencedRelation: "sides"
            referencedColumns: ["event_id", "id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      block_user: { Args: { p_user_id: string }; Returns: undefined }
      can_notify: { Args: { p_actor: string; p_to: string }; Returns: boolean }
      cast_vote: {
        Args: { p_event_id: string; p_side_id: string }
        Returns: {
          is_my_vote: boolean
          name: string
          percentage: number
          position: number
          side_id: string
          vote_count: number
        }[]
      }
      check_username: { Args: { p_username: string }; Returns: string }
      complete_onboarding: {
        Args: {
          p_avatar_url?: string
          p_birth_date: string
          p_display_name: string
          p_gender: Database["public"]["Enums"]["gender"]
          p_province_id?: number
          p_username: string
        }
        Returns: {
          avatar_url: string | null
          created_at: string
          deleted_at: string | null
          display_name: string | null
          gender: Database["public"]["Enums"]["gender"] | null
          id: string
          onboarding_completed_at: string | null
          updated_at: string
          username: string | null
        }
        SetofOptions: {
          from: "*"
          to: "profiles"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      delete_my_account: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      delete_my_messages: {
        Args: { p_conversation_id: string }
        Returns: undefined
      }
      fanout_new_event: { Args: { p_event_id: string }; Returns: number }
      find_matches: {
        Args: {
          p_genders: Database["public"]["Enums"]["gender"][]
          p_max_age?: number
          p_min_age?: number
          p_page?: number
          p_thresholds: Json
        }
        Returns: {
          avatar_url: string
          category_stats: Json
          overall_pct: number
          total_common: number
          user_id: string
          username: string
        }[]
      }
      get_blocked_users: {
        Args: Record<PropertyKey, never>
        Returns: {
          avatar_url: string
          user_id: string
          username: string
        }[]
      }
      get_city_champions: { Args: Record<PropertyKey, never>; Returns: Json }
      get_conversation_details: {
        Args: { p_user_id: string }
        Returns: {
          avatar_url: string
          category_stats: Json
          display_name: string
          overall_pct: number
          total_common: number
          user_id: string
          username: string
        }[]
      }
      get_conversation_with: {
        Args: { p_user_id: string }
        Returns: {
          avatar_url: string
          conversation_id: string
          user_id: string
          username: string
          viewer_state: string
        }[]
      }
      get_conversations: {
        Args: { p_before?: string; p_before_id?: string; p_kind: string }
        Returns: {
          avatar_url: string
          conversation_id: string
          is_pending: boolean
          last_message: string
          last_message_at: string
          last_message_is_mine: boolean
          unread_count: number
          user_id: string
          username: string
        }[]
      }
      get_event_results: {
        Args: { p_event_id: string }
        Returns: {
          is_my_vote: boolean
          name: string
          percentage: number
          position: number
          side_id: string
          vote_count: number
        }[]
      }
      get_messages: {
        Args: {
          p_before?: string
          p_before_id?: string
          p_conversation_id: string
        }
        Returns: {
          body: string
          created_at: string
          id: string
          is_mine: boolean
        }[]
      }
      get_monthly_leaderboard: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_notifications: {
        Args: { p_before?: string; p_before_id?: string }
        Returns: {
          actor_avatar_url: string
          actor_id: string
          actor_username: string
          created_at: string
          event_id: string
          event_title: string
          id: string
          is_read: boolean
          type: string
        }[]
      }
      get_unread_count: { Args: Record<PropertyKey, never>; Returns: number }
      get_unread_notification_count: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_blocked_pair: { Args: { a: string; b: string }; Returns: boolean }
      lock_user_pair: { Args: { a: string; b: string }; Returns: undefined }
      mark_conversation_read: {
        Args: { p_conversation_id: string; p_read_until: string }
        Returns: undefined
      }
      mark_notifications_read: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      messaging_uid: { Args: Record<PropertyKey, never>; Returns: string }
      notify_conversation: {
        Args: { p_conversation_id: string; p_other: string; p_to: string }
        Returns: undefined
      }
      register_push_token: {
        Args: { p_locale: string; p_platform: string; p_token: string }
        Returns: undefined
      }
      report_user: {
        Args: { p_reason: string; p_user_id: string }
        Returns: undefined
      }
      request_push: { Args: { p_payload: Json }; Returns: undefined }
      respond_message_request: {
        Args: { p_accept: boolean; p_conversation_id: string }
        Returns: undefined
      }
      save_event_draft: {
        Args: {
          p_category_id?: number
          p_event_id: string
          p_sides: Json
          p_summary: string
          p_title: string
        }
        Returns: undefined
      }
      send_message: {
        Args: { p_body: string; p_message_id: string; p_recipient_id: string }
        Returns: {
          body: string
          conversation_id: string
          created_at: string
          id: string
          is_mine: boolean
        }[]
      }
      total_votes: {
        Args: {
          e: Omit<
            Database["public"]["Tables"]["events"]["Row"],
            Database["public"]["Tables"]["events"]["ComputedFields"]
          >
        }
        Returns: number
      }
      unblock_user: { Args: { p_user_id: string }; Returns: undefined }
      unregister_push_token: { Args: { p_token: string }; Returns: undefined }
    }
    Enums: {
      gender: "female" | "male" | "other"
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
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      gender: ["female", "male", "other"],
    },
  },
} as const
