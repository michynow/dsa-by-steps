import type { ModuleContent } from '../types';
import en from './en.json';
import pl from './pl.json';
import { triesContent } from './tries';

export const trees: ModuleContent = {
  slug: 'trees',
  titles: { en: en.title, pl: pl.title },
  lessons: [triesContent],
};
