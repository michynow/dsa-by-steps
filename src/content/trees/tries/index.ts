import type { LessonContent } from '../../types';
import en from './en.json';
import { countWithPrefixExercise } from './exercise';
import { triesLesson } from './lesson';
import pl from './pl.json';

export const triesContent: LessonContent = {
  module: 'trees',
  lesson: triesLesson,
  terms: ['trie', 'prefix'],
  exercise: countWithPrefixExercise,
  messages: { en, pl },
};
