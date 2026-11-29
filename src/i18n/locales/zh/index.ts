import { LocaleBundle } from '../../../types/locale';
import { coreZh } from './core';
import { glossaryZh } from './glossary';
import { chaptersAZh } from './chaptersA';
import { chaptersBZh } from './chaptersB';
import { challengesZh } from './challenges';
import { labsZh } from './labs';

const zhBundle: LocaleBundle = {
  ...coreZh,
  glossary: glossaryZh,
  chapters: {
    ...chaptersAZh,
    ...chaptersBZh,
  },
  challenges: challengesZh,
  labs: labsZh,
};

export default zhBundle;
