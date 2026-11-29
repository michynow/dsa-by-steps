import type { ModuleContent } from '../types';
import en from './en.json';
import { mergeSortContent } from './merge-sort';
import { quickSortContent } from './quick-sort';
import pl from './pl.json';

export const sorting: ModuleContent = {
  slug: 'sorting',
  titles: { en: en.title, pl: pl.title },
  lessons: [mergeSortContent, quickSortContent],
};
