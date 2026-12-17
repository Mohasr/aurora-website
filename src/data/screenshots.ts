import home from '../assets/screenshots/home.webp'
import library from '../assets/screenshots/library.webp'
import gameDetail from '../assets/screenshots/game-detail.webp'
import statistics from '../assets/screenshots/statistics.webp'
import monthlyRecap from '../assets/screenshots/monthly-recap.webp'
import calendar from '../assets/screenshots/calendar.webp'
import achievements from '../assets/screenshots/achievements.webp'
import profile from '../assets/screenshots/profile.webp'
import musicHome from '../assets/screenshots/music-home.webp'
import musicFullscreen from '../assets/screenshots/music-fullscreen.webp'
import musicInsights from '../assets/screenshots/music-insights.webp'
import podcasts from '../assets/screenshots/podcasts.webp'
import books from '../assets/screenshots/books.webp'
import bookReader from '../assets/screenshots/book-reader.webp'
import settingsTemplates from '../assets/screenshots/settings-templates.webp'

export type ShotId =
  | 'home'
  | 'library'
  | 'game-detail'
  | 'statistics'
  | 'monthly-recap'
  | 'calendar'
  | 'achievements'
  | 'profile'
  | 'music-home'
  | 'music-fullscreen'
  | 'music-insights'
  | 'podcasts'
  | 'books'
  | 'book-reader'
  | 'settings-templates'

export type ShotCategory = 'games' | 'music' | 'podcasts' | 'books' | 'personalization'
export type GalleryFilter = 'all' | ShotCategory

export interface Shot {
  id: ShotId
  src: string
  category: ShotCategory
  width: number
  height: number
}

/** Every image below is a real capture of the Aurora desktop app (see scripts/capture-screenshots.mjs). */
export const SHOTS: Shot[] = [
  { id: 'home', src: home, category: 'games', width: 1600, height: 1000 },
  { id: 'library', src: library, category: 'games', width: 1600, height: 1000 },
  { id: 'game-detail', src: gameDetail, category: 'games', width: 1600, height: 1000 },
  { id: 'statistics', src: statistics, category: 'games', width: 1600, height: 1000 },
  { id: 'monthly-recap', src: monthlyRecap, category: 'games', width: 1600, height: 1000 },
  { id: 'calendar', src: calendar, category: 'games', width: 1600, height: 1000 },
  { id: 'achievements', src: achievements, category: 'games', width: 1600, height: 1000 },
  { id: 'profile', src: profile, category: 'games', width: 1600, height: 1000 },
  { id: 'music-home', src: musicHome, category: 'music', width: 1600, height: 1000 },
  { id: 'music-fullscreen', src: musicFullscreen, category: 'music', width: 1600, height: 1000 },
  { id: 'music-insights', src: musicInsights, category: 'music', width: 1600, height: 1000 },
  { id: 'podcasts', src: podcasts, category: 'podcasts', width: 1600, height: 1000 },
  { id: 'books', src: books, category: 'books', width: 1600, height: 1000 },
  { id: 'book-reader', src: bookReader, category: 'books', width: 1600, height: 1000 },
  { id: 'settings-templates', src: settingsTemplates, category: 'personalization', width: 1600, height: 1000 }
]

export const FILTERS: GalleryFilter[] = ['all', 'games', 'music', 'podcasts', 'books', 'personalization']

export const SHOT_BY_ID = Object.fromEntries(SHOTS.map((s) => [s.id, s])) as Record<ShotId, Shot>
