import type { ModuleContent } from '../types';
import { binarySearchTreesContent } from './binary-search-trees';
import en from './en.json';
import { heapsAndPriorityQueuesContent } from './heaps-and-priority-queues';
import pl from './pl.json';

export const trees: ModuleContent = {
  slug: 'trees',
  titles: { en: en.title, pl: pl.title },
  lessons: [binarySearchTreesContent, heapsAndPriorityQueuesContent],
};
