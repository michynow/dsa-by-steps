import type { LessonContent } from '../../types';
import en from './en.json';
import { triageTicketsExercise } from './exercise';
import { quickSortLesson } from './lesson';
import pl from './pl.json';

export const quickSortContent: LessonContent = {
  module: 'sorting',
  lesson: quickSortLesson,
  terms: ['quick-sort', 'pivot', 'partition'],
  exercise: triageTicketsExercise,
  messages: { en, pl },
};
