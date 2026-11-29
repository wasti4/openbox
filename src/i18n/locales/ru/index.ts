import { LocaleBundle } from '../../../types/locale';
import { coreRu } from './core';
import { glossaryRu } from './glossary';
import { chaptersARu } from './chaptersA';
import { chaptersBRu } from './chaptersB';
import { challengesRu } from './challenges';
import { labsRu } from './labs';

const ruBundle: LocaleBundle = {
  ...coreRu,
  glossary: glossaryRu,
  chapters: {
    ...chaptersARu,
    ...chaptersBRu,
  },
  challenges: challengesRu,
  labs: labsRu,
};

export default ruBundle;
