import type { LessonContent } from '../../types';
import en from './en.json';
import { rankPlayersExercise } from './exercise';
import { elementarySortsLesson } from './lesson';
import pl from './pl.json';

export const elementarySortsContent: LessonContent = {
  module: 'sorting',
  lesson: elementarySortsLesson,
  terms: ['bubble-sort', 'selection-sort', 'insertion-sort', 'stable-sort', 'quadratic-time'],
  exercise: rankPlayersExercise,
  messages: { en, pl },
};
