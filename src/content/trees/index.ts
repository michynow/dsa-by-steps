import type { ModuleContent } from '../types';
import { balancedTreesContent } from './balanced-trees';
import { binarySearchTreesContent } from './binary-search-trees';
import { binaryTreesContent } from './binary-trees';
import en from './en.json';
import { heapsAndPriorityQueuesContent } from './heaps-and-priority-queues';
import pl from './pl.json';
import { triesContent } from './tries';

export const trees: ModuleContent = {
  slug: 'trees',
  titles: { en: en.title, pl: pl.title },
  lessons: [
    binaryTreesContent,
    binarySearchTreesContent,
    balancedTreesContent,
    heapsAndPriorityQueuesContent,
    triesContent,
  ],
};
