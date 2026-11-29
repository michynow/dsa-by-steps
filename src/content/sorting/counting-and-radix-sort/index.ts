import type { LessonContent } from '../../types';
import en from './en.json';
import { sortScoresExercise } from './exercise';
import { countingAndRadixSortLesson } from './lesson';
import pl from './pl.json';

export const countingAndRadixSortContent: LessonContent = {
  module: 'sorting',
  lesson: countingAndRadixSortLesson,
  terms: ['counting-sort', 'stable-sort', 'radix-sort'],
  exercise: sortScoresExercise,
  messages: { en, pl },
};
