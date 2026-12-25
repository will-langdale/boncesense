import type { LocaleContent } from '../types.ts'
import { art } from './art.ts'
import { books } from './books.ts'
import { entertainment } from './entertainment.ts'
import { everydayLife } from './everyday-life.ts'
import { foodAndDrink } from './food-and-drink.ts'
import { games } from './games.ts'
import { geography } from './geography.ts'
import { history } from './history.ts'
import { language } from './language.ts'
import { music } from './music.ts'
import { nature } from './nature.ts'
import { scienceAndIdeas } from './science-and-ideas.ts'
import { seasonal } from './seasonal.ts'
import { sport } from './sport.ts'
import { technology } from './technology.ts'

export const enGB = {
  difficultyLabels: { Easy: 'Easy', Medium: 'Medium', Hard: 'Hard' },
  topicLabels: {
    'art': 'Art',
    'books': 'Books',
    'entertainment': 'Entertainment',
    'everyday-life': 'Everyday life',
    'food-and-drink': 'Food & drink',
    'games': 'Games',
    'geography': 'Geography',
    'history': 'History',
    'language': 'Language',
    'music': 'Music',
    'nature': 'Nature',
    'science-and-ideas': 'Science & ideas',
    'seasonal': 'Seasonal',
    'sport': 'Sport',
    'technology': 'Technology',
  },
  modeLabels: { describe: 'Describe It!', act: 'Act It!', sing: 'Sing It!' },
  modeInstructions: {
    act: 'Act out each prompt silently.',
    sing: 'Sing the song for your team to guess.',
  },
  decks: {
    ...art,
    ...books,
    ...entertainment,
    ...everydayLife,
    ...foodAndDrink,
    ...games,
    ...geography,
    ...history,
    ...language,
    ...music,
    ...nature,
    ...scienceAndIdeas,
    ...seasonal,
    ...sport,
    ...technology,
  },
} satisfies LocaleContent
