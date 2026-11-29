import type { ModuleContent } from '../types';
import { elementarySortsContent } from './elementary-sorts';
import en from './en.json';
import pl from './pl.json';

export const sorting: ModuleContent = {
  slug: 'sorting',
  titles: { en: en.title, pl: pl.title },
  lessons: [elementarySortsContent],
};
