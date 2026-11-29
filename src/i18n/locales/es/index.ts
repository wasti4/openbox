import { LocaleBundle } from '../../../types/locale';
import { coreEs } from './core';
import { glossaryEs } from './glossary';
import { chaptersAEs } from './chaptersA';
import { chaptersBEs } from './chaptersB';
import { challengesEs } from './challenges';
import { labsEs } from './labs';

const esBundle: LocaleBundle = {
  ...coreEs,
  glossary: glossaryEs,
  chapters: {
    ...chaptersAEs,
    ...chaptersBEs,
  },
  challenges: challengesEs,
  labs: labsEs,
};

export default esBundle;
