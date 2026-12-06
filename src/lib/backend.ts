import type { ChatMessage, Meeting, Post } from './types'
import { SEED_MEETINGS } from '../data/meetings'

/**
 * Backend interface — the seam between the app and "the internet".
 *
 * v0.1 ships with `LocalBackend`: everything lives on the device (IndexedDB),
 * which is honest privacy-by-default and keeps the app 100% offline.
 *
 * When the community goes live, implement `SupabaseBackend` with the same shape:
 *
 *   export class SupabaseBackend implements Backend {
 *     async signInAnon() { return supabase.auth.signInAnonymously() }
 *     async getFeed()    { return (await supabase.from('posts').select('*').order('created_at', { ascending: false })).data }
 *     ...
 *   }
 *
 * No other part of the app needs to change.
 */
export interface Backend {
  readonly kind: 'local' | 'remote'
  getFeed(): Promise<Post[]>
  postToFeed(post: Post): Promise<void>
  reactToPost(postId: string): Promise<void>
  getChat(since: number): Promise<ChatMessage[]>
  sendChat(message: ChatMessage): Promise<void>
  getMeetings(): Promise<Meeting[]>
}

export class LocalBackend implements Backend {
  readonly kind = 'local' as const

  // Feed & chat persistence is handled by the store via kv db; meetings are static.
  async getFeed(): Promise<Post[]> {
    return []
  }
  async postToFeed(): Promise<void> {}
  async reactToPost(): Promise<void> {}
  async getChat(): Promise<ChatMessage[]> {
    return []
  }
  async sendChat(): Promise<void> {}
  async getMeetings(): Promise<Meeting[]> {
    return SEED_MEETINGS
  }
}

let backend: Backend = new LocalBackend()

export function getBackend(): Backend {
  return backend
}

/** Swap in a remote backend (e.g. SupabaseBackend) at startup. */
export function setBackend(b: Backend): void {
  backend = b
}

export function randomId(): string {
  return crypto.randomUUID()
}
