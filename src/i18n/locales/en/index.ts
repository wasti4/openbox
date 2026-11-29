import { LocaleBundle } from '../../../types/locale';
import { coreEn } from './core';
import { glossaryEn } from './glossary';
import { chaptersAEn } from './chaptersA';
import { chaptersBEn } from './chaptersB';
import { challengesEn } from './challenges';
import { labsEn } from './labs';

const enBundle: LocaleBundle = {
  ...coreEn,
  glossary: glossaryEn,
  chapters: {
    ...chaptersAEn,
    ...chaptersBEn,
  },
  challenges: challengesEn,
  labs: labsEn,
};

export default enBundle;
