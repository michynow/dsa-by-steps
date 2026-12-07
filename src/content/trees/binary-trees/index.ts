import type { LessonContent } from '../../types';
import en from './en.json';
import { levelRowsExercise } from './exercise';
import { binaryTreesLesson } from './lesson';
import pl from './pl.json';

export const binaryTreesContent: LessonContent = {
  module: 'trees',
  lesson: binaryTreesLesson,
  terms: [
    'binary-tree',
    'root',
    'leaf',
    'traversal',
    'depth',
    'height',
    'recursion',
    'pre-order',
    'in-order',
    'post-order',
    'level-order',
  ],
  exercise: levelRowsExercise,
  messages: { en, pl },
};
