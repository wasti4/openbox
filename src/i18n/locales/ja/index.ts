import { LocaleBundle } from '../../../types/locale';
import { coreJa } from './core';
import { glossaryJa } from './glossary';
import { chaptersAJa } from './chaptersA';
import { chaptersBJa } from './chaptersB';
import { challengesJa } from './challenges';
import { labsJa } from './labs';

const jaBundle: LocaleBundle = {
  ...coreJa,
  glossary: glossaryJa,
  chapters: {
    ...chaptersAJa,
    ...chaptersBJa,
  },
  challenges: challengesJa,
  labs: labsJa,
};

export default jaBundle;
