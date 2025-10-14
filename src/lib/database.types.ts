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
          email: string
          full_name: string | null
          avatar_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name?: string | null
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string | null
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      posts: {
        Row: {
          id: string
          author_id: string
          title: string
          content: string
          status: 'draft' | 'published' | 'archived'
          excerpt: string | null  // 리스트에 노출할 요약본
          slug: string // url 노출
          view_count: number
          is_pinned: boolean
          published_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          author_id: string
          title: string
          content: string
          status?: 'draft' | 'published' | 'archived'
          excerpt?: string | null
          slug: string
          view_count?: number
          is_pinned?: boolean
          published_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          author_id?: string
          title?: string
          content?: string
          status?: 'draft' | 'published' | 'archived'
          excerpt?: string | null
          slug?: string
          view_count?: number
          is_pinned?: boolean
          published_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      post_images: {
        Row: {
          id: string
          post_id: string
          image_url: string
          file_size: number
          mime_type: string
          width: number | null
          height: number | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          post_id: string
          image_url: string
          file_size: number
          mime_type: string
          width?: number | null
          height?: number | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          post_id?: string
          image_url?: string
          file_size?: number
          mime_type?: string
          width?: number | null
          height?: number | null
          created_at?: string
          updated_at?: string
        }
      }
    }
  }
}