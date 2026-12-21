import { supabase, isSupabaseEnabled } from './supabase'

export interface BugReport {
  email: string | null
  description: string
}

/** Trimite raportul în public.bug_reports (citești în Supabase → Table Editor). */
export async function sendBugReport(report: BugReport): Promise<void> {
  if (!isSupabaseEnabled || !supabase) throw new Error('supabase_not_configured')
  const { data: u } = await supabase.auth.getUser()
  const { error } = await supabase.from('bug_reports').insert({
    user_id: u.user?.id ?? null,
    email: report.email,
    description: report.description.trim(),
    user_agent: navigator.userAgent,
  })
  if (error) throw error
}
