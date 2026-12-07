import type { LessonContent } from '../../types';
import en from './en.json';
import { mostUrgentExercise } from './exercise';
import { heapsAndPriorityQueuesLesson } from './lesson';
import pl from './pl.json';

export const heapsAndPriorityQueuesContent: LessonContent = {
  module: 'trees',
  lesson: heapsAndPriorityQueuesLesson,
  terms: ['heap', 'priority-queue', 'heapify'],
  exercise: mostUrgentExercise,
  messages: { en, pl },
};
