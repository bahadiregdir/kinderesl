import { LETTER_PAGES, type LetterPageData, type LetterExampleWord } from './letter-pages-data';
import {
  NUMBER_PAGES,
  SOUND_BOX_PACK_PAGES,
  type NumberPageData,
  type SoundBoxPackSeoData,
  type SegmentedWordItem,
} from './number-and-soundbox-data';

export {
  LETTER_PAGES,
  NUMBER_PAGES,
  SOUND_BOX_PACK_PAGES,
  type LetterPageData,
  type LetterExampleWord,
  type NumberPageData,
  type SoundBoxPackSeoData,
  type SegmentedWordItem,
};

export function getLetterPage(slug: string): LetterPageData | undefined {
  return LETTER_PAGES.find((l) => l.slug === slug.toLowerCase());
}

export function getNumberPage(slug: string): NumberPageData | undefined {
  return NUMBER_PAGES.find((n) => n.slug === slug.toLowerCase());
}

export function getSoundBoxPackPage(slug: string): SoundBoxPackSeoData | undefined {
  return SOUND_BOX_PACK_PAGES.find((p) => p.slug === slug.toLowerCase());
}

export function hasEnoughLetterContent(item: LetterPageData): boolean {
  return (
    item.exampleWords.length >= 8 &&
    Boolean(item.confusablePair.tip) &&
    Boolean(item.miniLesson.see) &&
    Boolean(item.ageExtensions.age3to4)
  );
}

export function hasEnoughNumberContent(item: NumberPageData): boolean {
  return (
    item.formationSteps.length >= 2 &&
    item.countingGames.length >= 3 &&
    Boolean(item.tenFrameIdea) &&
    Boolean(item.reversalTip)
  );
}

export function hasEnoughSoundBoxContent(item: SoundBoxPackSeoData): boolean {
  return (
    item.wordSegmentations.length >= 12 &&
    item.routineSteps.length >= 3 &&
    item.commonMistakes.length >= 2 &&
    Boolean(item.howItWorks)
  );
}
