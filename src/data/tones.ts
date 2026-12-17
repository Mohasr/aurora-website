import type { ShotCategory } from './screenshots'
import type { Tone } from '../i18n/copy'

/** Maps a screenshot's workspace category to its Aurora tint. */
export const CATEGORY_TONE: Record<ShotCategory, Tone> = {
  games: 'games',
  music: 'music',
  podcasts: 'podcasts',
  books: 'books',
  personalization: 'gold'
}
