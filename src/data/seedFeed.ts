import type { Post } from '../lib/types'

// Sample community content so the feed is never empty on first launch.
// Clearly local/sample in v0.1 — once a Backend is connected (see src/lib/backend.ts),
// real member posts from the server take over.
export const SEED_FEED: Post[] = [
  {
    id: 'seed-1',
    authorId: 'seed',
    authorNickname: 'Alex_Tm',
    text:
      '90 de zile astăzi. La început părea imposibil — o zi, apoi încă una. Dacă ești la ziua 1: ești aici, asta e partea grea. 💪',
    createdAt: Date.now() - 1000 * 60 * 60 * 26,
    reactions: 21,
    seed: true,
  },
  {
    id: 'seed-2',
    authorId: 'seed',
    authorNickname: 'Dana_Iași',
    text:
      'Mi-am notat banii neconsumați în aplicație: 1.240 lei în 2 luni. Am pus banii deoparte și în vară merg la mare cu copiii. Așa merită.',
    createdAt: Date.now() - 1000 * 60 * 60 * 8,
    reactions: 14,
    seed: true,
  },
  {
    id: 'seed-3',
    authorId: 'seed',
    authorNickname: 'Cristi_CJ',
    text:
      'Sfat pentru poftele de la o întâlnire care a mers la mine: apă, plimbare 15 minute, telefon la un prieten din grup. Trece. Întotdeauna trece.',
    createdAt: Date.now() - 1000 * 60 * 60 * 3,
    reactions: 9,
    seed: true,
  },
  {
    id: 'seed-4',
    authorId: 'seed',
    authorNickname: 'Mihai_B',
    text:
      'Am alunecat în weekend. Am fost tentat să șterg aplicația din rușine. Nu am șters-o — am apăsat „nou început” și am continuat. Cadere ≠ sfârșit.',
    createdAt: Date.now() - 1000 * 60 * 60 * 50,
    reactions: 33,
    seed: true,
  },
]
