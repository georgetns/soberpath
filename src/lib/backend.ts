import type { Meeting } from './types'

/**
 * Meetings come from the synced static data (scripts/sync-aa-data.mjs).
 * Accounts, journals and private circles talk to Supabase directly
 * (src/lib/supabase.ts, src/lib/auth.tsx, src/lib/circles.ts).
 */
export interface Backend {
  readonly kind: 'local' | 'remote'
  getMeetings(): Promise<Meeting[]>
}

export class LocalBackend implements Backend {
  readonly kind = 'local' as const
  async getMeetings(): Promise<Meeting[]> {
    const { allMeetings } = await import('../data/meetings')
    return allMeetings() as unknown as Meeting[]
  }
}

let backend: Backend = new LocalBackend()

export function getBackend(): Backend {
  return backend
}

/** Swap in a remote backend at startup. */
export function setBackend(b: Backend): void {
  backend = b
}

export function randomId(): string {
  return crypto.randomUUID()
}
