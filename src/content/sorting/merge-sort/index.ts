import type { LessonContent } from '../../types';
import en from './en.json';
import { countDisagreementsExercise } from './exercise';
import { mergeSortLesson } from './lesson';
import pl from './pl.json';

export const mergeSortContent: LessonContent = {
  module: 'sorting',
  lesson: mergeSortLesson,
  terms: ['merge-sort', 'merge', 'inversion', 'divide-and-conquer'],
  exercise: countDisagreementsExercise,
  messages: { en, pl },
};
