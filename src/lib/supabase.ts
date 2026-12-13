import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js'

/**
 * Supabase is optional at build time: without VITE_SUPABASE_* env vars the app
 * runs fully offline/local (demo community, device-only data). Create a free
 * project at https://supabase.com, run supabase/schema.sql there, then fill .env —
 * accounts, private circles and synced journals activate automatically.
 */
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const supabase: SupabaseClient | null = url && anonKey ? createClient(url, anonKey) : null

export const isSupabaseEnabled = supabase !== null

export type { User }
