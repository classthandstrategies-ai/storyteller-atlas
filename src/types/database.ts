export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          username: string | null;
          display_name: string | null;
          bio: string | null;
          avatar_url: string | null;
          role: "explorer" | "storyteller" | "curator" | "guardian";
          heritage_score: number;
          home_town_id: string | null;
          is_admin: boolean;
          created_at: string;
        };
        Insert: {
          id: string;
          username?: string | null;
          display_name?: string | null;
          bio?: string | null;
          avatar_url?: string | null;
          role?: "explorer" | "storyteller" | "curator" | "guardian";
          heritage_score?: number;
          home_town_id?: string | null;
          is_admin?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          username?: string | null;
          display_name?: string | null;
          bio?: string | null;
          avatar_url?: string | null;
          role?: "explorer" | "storyteller" | "curator" | "guardian";
          heritage_score?: number;
          home_town_id?: string | null;
          is_admin?: boolean;
          created_at?: string;
        };
      };
      stories: {
        Row: {
          id: string;
          title: string;
          slug: string;
          summary: string | null;
          content: string | null;
          story_type: "documented" | "legend";
          category: string;
          era: string;
          author_id: string;
          town_id: string | null;
          location_name: string | null;
          latitude: number | null;
          longitude: number | null;
          header_image_url: string | null;
          is_published: boolean;
          is_featured: boolean;
          view_count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          slug: string;
          summary?: string | null;
          content?: string | null;
          story_type: "documented" | "legend";
          category: string;
          era: string;
          author_id: string;
          town_id?: string | null;
          location_name?: string | null;
          latitude?: number | null;
          longitude?: number | null;
          header_image_url?: string | null;
          is_published?: boolean;
          is_featured?: boolean;
          view_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          slug?: string;
          summary?: string | null;
          content?: string | null;
          story_type?: "documented" | "legend";
          category?: string;
          era?: string;
          author_id?: string;
          town_id?: string | null;
          location_name?: string | null;
          latitude?: number | null;
          longitude?: number | null;
          header_image_url?: string | null;
          is_published?: boolean;
          is_featured?: boolean;
          view_count?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      towns: {
        Row: {
          id: string;
          name: string;
          name_historical: string | null;
          slug: string;
          state_id: string;
          district_id: string | null;
          latitude: number | null;
          longitude: number | null;
          header_image_url: string | null;
          summary: string | null;
          significance_tags: string[];
          founding_era: string | null;
          is_verified: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          name_historical?: string | null;
          slug: string;
          state_id: string;
          district_id?: string | null;
          latitude?: number | null;
          longitude?: number | null;
          header_image_url?: string | null;
          summary?: string | null;
          significance_tags?: string[];
          founding_era?: string | null;
          is_verified?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          name_historical?: string | null;
          slug?: string;
          state_id?: string;
          district_id?: string | null;
          latitude?: number | null;
          longitude?: number | null;
          header_image_url?: string | null;
          summary?: string | null;
          significance_tags?: string[];
          founding_era?: string | null;
          is_verified?: boolean;
          created_at?: string;
        };
      };
      states: {
        Row: {
          id: string;
          name: string;
          code: string;
        };
        Insert: {
          id?: string;
          name: string;
          code: string;
        };
        Update: {
          id?: string;
          name?: string;
          code?: string;
        };
      };
      districts: {
        Row: {
          id: string;
          name: string;
          state_id: string;
        };
        Insert: {
          id?: string;
          name: string;
          state_id: string;
        };
        Update: {
          id?: string;
          name?: string;
          state_id?: string;
        };
      };
      walking_tours: {
        Row: {
          id: string;
          title: string;
          slug: string;
          description: string | null;
          town_id: string | null;
          author_id: string;
          difficulty: "easy" | "moderate" | "challenging";
          distance_km: number | null;
          duration_minutes: number | null;
          is_published: boolean;
          is_featured: boolean;
          cover_image_url: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          slug: string;
          description?: string | null;
          town_id?: string | null;
          author_id: string;
          difficulty: "easy" | "moderate" | "challenging";
          distance_km?: number | null;
          duration_minutes?: number | null;
          is_published?: boolean;
          is_featured?: boolean;
          cover_image_url?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          slug?: string;
          description?: string | null;
          town_id?: string | null;
          author_id?: string;
          difficulty?: "easy" | "moderate" | "challenging";
          distance_km?: number | null;
          duration_minutes?: number | null;
          is_published?: boolean;
          is_featured?: boolean;
          cover_image_url?: string | null;
          created_at?: string;
        };
      };
      tour_stops: {
        Row: {
          id: string;
          tour_id: string;
          story_id: string | null;
          title: string;
          description: string | null;
          latitude: number;
          longitude: number;
          sequence_order: number;
          image_url: string | null;
        };
        Insert: {
          id?: string;
          tour_id: string;
          story_id?: string | null;
          title: string;
          description?: string | null;
          latitude: number;
          longitude: number;
          sequence_order: number;
          image_url?: string | null;
        };
        Update: {
          id?: string;
          tour_id?: string;
          story_id?: string | null;
          title?: string;
          description?: string | null;
          latitude?: number;
          longitude?: number;
          sequence_order?: number;
          image_url?: string | null;
        };
      };
      elders: {
        Row: {
          id: string;
          name: string;
          age: number | null;
          town_id: string | null;
          bio: string | null;
          photo_url: string | null;
          is_last_witness: boolean;
          specialization_tags: string[];
          added_by: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          age?: number | null;
          town_id?: string | null;
          bio?: string | null;
          photo_url?: string | null;
          is_last_witness?: boolean;
          specialization_tags?: string[];
          added_by: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          age?: number | null;
          town_id?: string | null;
          bio?: string | null;
          photo_url?: string | null;
          is_last_witness?: boolean;
          specialization_tags?: string[];
          added_by?: string;
          created_at?: string;
        };
      };
      oral_histories: {
        Row: {
          id: string;
          elder_id: string;
          interviewer_id: string;
          title: string;
          transcript: string | null;
          audio_url: string | null;
          duration_seconds: number | null;
          story_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          elder_id: string;
          interviewer_id: string;
          title: string;
          transcript?: string | null;
          audio_url?: string | null;
          duration_seconds?: number | null;
          story_id?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          elder_id?: string;
          interviewer_id?: string;
          title?: string;
          transcript?: string | null;
          audio_url?: string | null;
          duration_seconds?: number | null;
          story_id?: string | null;
          created_at?: string;
        };
      };
      story_tags: {
        Row: {
          id: string;
          story_id: string;
          tag: string;
        };
        Insert: {
          id?: string;
          story_id: string;
          tag: string;
        };
        Update: {
          id?: string;
          story_id?: string;
          tag?: string;
        };
      };
      story_reactions: {
        Row: {
          id: string;
          story_id: string;
          user_id: string;
          reaction_type: string;
        };
        Insert: {
          id?: string;
          story_id: string;
          user_id: string;
          reaction_type: string;
        };
        Update: {
          id?: string;
          story_id?: string;
          user_id?: string;
          reaction_type?: string;
        };
      };
      story_comments: {
        Row: {
          id: string;
          story_id: string;
          author_id: string;
          content: string;
          parent_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          story_id: string;
          author_id: string;
          content: string;
          parent_id?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          story_id?: string;
          author_id?: string;
          content?: string;
          parent_id?: string | null;
          created_at?: string;
        };
      };
      story_verifications: {
        Row: {
          id: string;
          story_id: string;
          user_id: string;
          vote: "confirm" | "dispute";
          reason: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          story_id: string;
          user_id: string;
          vote: "confirm" | "dispute";
          reason?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          story_id?: string;
          user_id?: string;
          vote?: "confirm" | "dispute";
          reason?: string | null;
          created_at?: string;
        };
      };
      story_corrections: {
        Row: {
          id: string;
          story_id: string;
          submitted_by: string;
          correction_text: string;
          field_name: string | null;
          status: "pending" | "approved" | "rejected";
          reviewed_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          story_id: string;
          submitted_by: string;
          correction_text: string;
          field_name?: string | null;
          status?: "pending" | "approved" | "rejected";
          reviewed_by?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          story_id?: string;
          submitted_by?: string;
          correction_text?: string;
          field_name?: string | null;
          status?: "pending" | "approved" | "rejected";
          reviewed_by?: string | null;
          created_at?: string;
        };
      };
      bookmarks: {
        Row: {
          id: string;
          user_id: string;
          bookmarkable_id: string;
          bookmarkable_type: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          bookmarkable_id: string;
          bookmarkable_type: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          bookmarkable_id?: string;
          bookmarkable_type?: string;
          created_at?: string;
        };
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          type: string;
          title: string;
          body: string;
          link_url: string | null;
          is_read: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          type: string;
          title: string;
          body: string;
          link_url?: string | null;
          is_read?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          type?: string;
          title?: string;
          body?: string;
          link_url?: string | null;
          is_read?: boolean;
          created_at?: string;
        };
      };
      challenges: {
        Row: {
          id: string;
          title: string;
          description: string;
          challenge_type: string;
          target_count: number;
          start_date: string;
          end_date: string;
          is_active: boolean;
          badge_reward: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          description: string;
          challenge_type: string;
          target_count: number;
          start_date: string;
          end_date: string;
          is_active?: boolean;
          badge_reward?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          description?: string;
          challenge_type?: string;
          target_count?: number;
          start_date?: string;
          end_date?: string;
          is_active?: boolean;
          badge_reward?: string | null;
          created_at?: string;
        };
      };
      challenge_participants: {
        Row: {
          id: string;
          challenge_id: string;
          user_id: string;
          progress_count: number;
          is_completed: boolean;
          joined_at: string | null;
          completed_at: string | null;
        };
        Insert: {
          id?: string;
          challenge_id: string;
          user_id: string;
          progress_count?: number;
          is_completed?: boolean;
          joined_at?: string | null;
          completed_at?: string | null;
        };
        Update: {
          id?: string;
          challenge_id?: string;
          user_id?: string;
          progress_count?: number;
          is_completed?: boolean;
          joined_at?: string | null;
          completed_at?: string | null;
        };
      };
      user_badges: {
        Row: {
          id: string;
          user_id: string;
          badge_id: string;
          earned_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          badge_id: string;
          earned_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          badge_id?: string;
          earned_at?: string;
        };
      };
      content_reports: {
        Row: {
          id: string;
          content_type: string;
          content_id: string;
          reporter_id: string;
          reason: string;
          details: string | null;
          status: "pending" | "reviewed" | "dismissed";
          reviewed_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          content_type: string;
          content_id: string;
          reporter_id: string;
          reason: string;
          details?: string | null;
          status?: "pending" | "reviewed" | "dismissed";
          reviewed_by?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          content_type?: string;
          content_id?: string;
          reporter_id?: string;
          reason?: string;
          details?: string | null;
          status?: "pending" | "reviewed" | "dismissed";
          reviewed_by?: string | null;
          created_at?: string;
        };
      };
      dynasties: {
        Row: {
          id: string;
          name: string;
          period_start: string | null;
          period_end: string | null;
          region: string | null;
          description: string | null;
          color_hex: string | null;
        };
        Insert: {
          id?: string;
          name: string;
          period_start?: string | null;
          period_end?: string | null;
          region?: string | null;
          description?: string | null;
          color_hex?: string | null;
        };
        Update: {
          id?: string;
          name?: string;
          period_start?: string | null;
          period_end?: string | null;
          region?: string | null;
          description?: string | null;
          color_hex?: string | null;
        };
      };
      festivals: {
        Row: {
          id: string;
          name: string;
          town_id: string | null;
          month: number;
          description: string | null;
          category: string | null;
        };
        Insert: {
          id?: string;
          name: string;
          town_id?: string | null;
          month: number;
          description?: string | null;
          category?: string | null;
        };
        Update: {
          id?: string;
          name?: string;
          town_id?: string | null;
          month?: number;
          description?: string | null;
          category?: string | null;
        };
      };
      town_follows: {
        Row: {
          id: string;
          user_id: string;
          town_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          town_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          town_id?: string;
          created_at?: string;
        };
      };
      town_discussions: {
        Row: {
          id: string;
          town_id: string;
          author_id: string;
          title: string;
          content: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          town_id: string;
          author_id: string;
          title: string;
          content: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          town_id?: string;
          author_id?: string;
          title?: string;
          content?: string;
          created_at?: string;
        };
      };
      tour_reviews: {
        Row: {
          id: string;
          tour_id: string;
          user_id: string;
          rating: number;
          comment: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          tour_id: string;
          user_id: string;
          rating: number;
          comment?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          tour_id?: string;
          user_id?: string;
          rating?: number;
          comment?: string | null;
          created_at?: string;
        };
      };
      tour_progress: {
        Row: {
          id: string;
          tour_id: string;
          user_id: string;
          completed_stops: number[];
          is_completed: boolean;
          completed_at: string | null;
        };
        Insert: {
          id?: string;
          tour_id: string;
          user_id: string;
          completed_stops?: number[];
          is_completed?: boolean;
          completed_at?: string | null;
        };
        Update: {
          id?: string;
          tour_id?: string;
          user_id?: string;
          completed_stops?: number[];
          is_completed?: boolean;
          completed_at?: string | null;
        };
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      user_role: "explorer" | "storyteller" | "curator" | "guardian";
      story_type: "documented" | "legend";
      tour_difficulty: "easy" | "moderate" | "challenging";
      verification_vote: "confirm" | "dispute";
      correction_status: "pending" | "approved" | "rejected";
      report_status: "pending" | "reviewed" | "dismissed";
    };
  };
};

export default Database;

// ---------------------------------------------------------------------------
// Helper: typed table row access
// ---------------------------------------------------------------------------
export type Tables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"];

export type TablesInsert<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Insert"];

export type TablesUpdate<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Update"];

// ---------------------------------------------------------------------------
// Convenience row-type aliases for all main tables
// ---------------------------------------------------------------------------
export type Profile = Tables<"profiles">;
export type Story = Tables<"stories">;
export type Town = Tables<"towns">;
export type State = Tables<"states">;
export type District = Tables<"districts">;
export type WalkingTour = Tables<"walking_tours">;
export type TourStop = Tables<"tour_stops">;
export type Elder = Tables<"elders">;
export type OralHistory = Tables<"oral_histories">;
export type StoryTag = Tables<"story_tags">;
export type StoryReaction = Tables<"story_reactions">;
export type StoryComment = Tables<"story_comments">;
export type StoryVerification = Tables<"story_verifications">;
export type StoryCorrection = Tables<"story_corrections">;
export type Bookmark = Tables<"bookmarks">;
export type Notification = Tables<"notifications">;
export type Challenge = Tables<"challenges">;
export type ChallengeParticipant = Tables<"challenge_participants">;
export type UserBadge = Tables<"user_badges">;
export type ContentReport = Tables<"content_reports">;
export type Dynasty = Tables<"dynasties">;
export type Festival = Tables<"festivals">;
export type TownFollow = Tables<"town_follows">;
export type TownDiscussion = Tables<"town_discussions">;
export type TourReview = Tables<"tour_reviews">;
export type TourProgress = Tables<"tour_progress">;
