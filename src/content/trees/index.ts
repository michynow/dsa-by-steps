import type { ModuleContent } from '../types';
import { binaryTreesContent } from './binary-trees';
import en from './en.json';
import pl from './pl.json';

export const trees: ModuleContent = {
  slug: 'trees',
  titles: { en: en.title, pl: pl.title },
  lessons: [binaryTreesContent],
};
