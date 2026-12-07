import type { LessonContent } from '../../types';
import en from './en.json';
import { isValidShelfExercise } from './exercise';
import { binarySearchTreesLesson } from './lesson';
import pl from './pl.json';

export const binarySearchTreesContent: LessonContent = {
  module: 'trees',
  lesson: binarySearchTreesLesson,
  terms: ['binary-search-tree', 'subtree', 'in-order-traversal', 'in-order-successor'],
  exercise: isValidShelfExercise,
  messages: { en, pl },
};
