import type { LessonContent } from '../../types';
import en from './en.json';
import { isBalancedExercise } from './exercise';
import { balancedTreesLesson } from './lesson';
import pl from './pl.json';

export const balancedTreesContent: LessonContent = {
  module: 'trees',
  lesson: balancedTreesLesson,
  terms: ['height', 'balance-factor', 'avl-tree', 'rotation'],
  exercise: isBalancedExercise,
  messages: { en, pl },
};
