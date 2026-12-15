import type { Metadata } from 'next';
import { getSiteUrl } from '@/config/site';
import { buildSeoDescription, buildSeoTitle } from '@/lib/seo-meta';
import { CLIPART_COUNT } from '@/lib/clipart';

export type ToolPreviewKind =
  | 'name-tracing'
  | 'bingo-maker'
  | 'letter-tracing'
  | 'number-tracing'
  | 'handwriting-maker'
  | 'flashcard-maker'
  | 'i-spy-maker'
  | 'matching-maker'
  | 'word-search-maker'
  | 'clip-cards-maker'
  | 'pattern-maker'
  | 'mini-book-maker'
  | 'domino-maker'
  | 'sound-boxes-maker'
  | 'generic';

export interface ToolRegistryItem {
  slug: string;
  path: string;
  seoTitle: string;
  description: string;
  ogTitle: string;
  ogSubtitle: string;
  ogBadges: string[];
  ogAlt: string;
  pinDescription: string;
  sampleHeading: string;
  sampleCaption: string;
  schemaName: string;
  previewKind: ToolPreviewKind;
}

export const TOOL_REGISTRY: Record<string, ToolRegistryItem> = {
  'name-tracing': {
    slug: 'name-tracing',
    path: '/tools/name-tracing',
    seoTitle: 'Free Name Tracing Worksheet Generator',
    description:
      'Create custom printable name tracing PDF worksheets for preschool and kindergarten in seconds. Supports US Letter & A4, batch class lists up to 30 names.',
    ogTitle: 'Free Name Tracing Worksheet Maker',
    ogSubtitle: 'Preschool & Kindergarten · Free PDF',
    ogBadges: ['US Letter & A4', 'Up to 30 Kids'],
    ogAlt:
      'Free Name Tracing Worksheet Maker — Printable dashed EMMA handwriting worksheet preview for preschool and kindergarten',
    pinDescription:
      'Free Custom Name Tracing Worksheet Maker for Preschool & Kindergarten! Type one name or a whole class list (up to 30 kids) and download US Letter or A4 dashed tracing PDFs free at KinderESL.com.',
    sampleHeading: 'Printable Output Preview',
    sampleCaption:
      'Clean ball-and-stick dashed letters with directional starting dots ready for US Letter or A4 printing.',
    schemaName: 'KinderESL Free Name Tracing Worksheet Generator',
    previewKind: 'name-tracing',
  },
  'bingo-maker': {
    slug: 'bingo-maker',
    path: '/tools/bingo-maker',
    seoTitle: 'Free ESL Picture & Word Bingo Card Generator',
    description:
      `Create up to 30 shuffled ESL picture or word bingo cards in Full Color or ink-saver B&W (US Letter & A4 PDF) + caller checklist. ${CLIPART_COUNT} drawings.`,
    ogTitle: 'Free ESL Picture Bingo Maker',
    ogSubtitle: 'Pictures & Words · 3×3 & 4×4 Free PDF',
    ogBadges: ['Picture & Word Modes', 'Caller Checklist'],
    ogAlt:
      'Free ESL Picture Bingo Card Generator — Printable 3x3 ESL vocabulary bingo card with FREE center space for preschool and kindergarten',
    pinDescription:
      'Free Printable ESL Picture & Word Bingo Card Generator for Preschool & Kindergarten! Build up to 30 uniquely shuffled 3x3 or 4x4 picture bingo cards plus a Teacher Caller Checklist at KinderESL.com.',
    sampleHeading: 'Printable Output Preview',
    sampleCaption:
      'Uniquely shuffled 3×3 or 4×4 student picture & word bingo boards paired with a printable caller sheet.',
    schemaName: 'KinderESL Free ESL Picture & Word Bingo Card Generator',
    previewKind: 'bingo-maker',
  },
  'flashcard-maker': {
    slug: 'flashcard-maker',
    path: '/tools/flashcard-maker',
    seoTitle: 'Free Printable ESL Picture Flashcard Maker',
    description:
      `Build ESL picture flashcards in Full Color or B&W (US Letter & A4 PDF) from ${CLIPART_COUNT} drawings or custom uploads. Supports 2×2, 2×3, and 3×3 decks.`,
    ogTitle: 'Free ESL Picture Flashcard Maker',
    ogSubtitle: `${CLIPART_COUNT} Drawings + Custom Upload · Free PDF`,
    ogBadges: ['2×2, 2×3 & 3×3 Cards', 'Picture + Trace Mode'],
    ogAlt:
      'Free Printable ESL Picture Flashcard Maker — Printable 2x2 ESL vocabulary flashcards with coloring-friendly line art',
    pinDescription:
      `Free Printable ESL Picture Flashcard Maker! Pick from ${CLIPART_COUNT} coloring-friendly drawings or upload your own images to create 2x2, 2x3, or 3x3 PDF flashcard decks at KinderESL.com.`,
    sampleHeading: 'Printable Output Preview',
    sampleCaption:
      'Clean 2×2, 2×3, and 3×3 printable flashcards with optional traceable words.',
    schemaName: 'KinderESL Free ESL Picture Flashcard Maker',
    previewKind: 'flashcard-maker',
  },
  'i-spy-maker': {
    slug: 'i-spy-maker',
    path: '/tools/i-spy-maker',
    seoTitle: 'Free Printable I Spy Worksheet Maker',
    description:
      `Create find-and-count I Spy PDFs in B&W (ink-saver) or Full Color in US Letter & A4 from ${CLIPART_COUNT} drawings, with counting boxes and Page 2 Answer Key.`,
    ogTitle: 'Free I Spy Worksheet Maker',
    ogSubtitle: 'Find, Color & Count · + Answer Key PDF',
    ogBadges: ['11 Seasonal & CVC Themes', 'Auto Answer Key'],
    ogAlt:
      'Free Printable I Spy Worksheet Maker — Custom find-and-count ESL and preschool I Spy worksheet preview with counting checklist',
    pinDescription:
      'Free Printable I Spy Worksheet Maker for Preschool & Kindergarten! Pick Winter, Christmas, Farm, or CVC Phonics themes, choose difficulty, and print US Letter or A4 PDFs + Answer Key at KinderESL.com.',
    sampleHeading: 'Printable Output Preview',
    sampleCaption:
      'Non-overlapping coloring-book search field with write-in counting boxes and answer key.',
    schemaName: 'KinderESL Free Printable I Spy Worksheet Maker',
    previewKind: 'i-spy-maker',
  },
  'matching-maker': {
    slug: 'matching-maker',
    path: '/tools/matching-maker',
    seoTitle: 'Free Beginning Sounds & Picture Matching Maker',
    description:
      `Create draw-a-line matching PDF worksheets in Full Color or ink-saver B&W (US Letter & A4) from ${CLIPART_COUNT} drawings, with Answer Key.`,
    ogTitle: 'Free Picture Matching Maker',
    ogSubtitle: 'Pictures ↔ Words & Letters · Free PDF',
    ogBadges: ['Picture & Phonics Modes', 'Auto Answer Key'],
    ogAlt:
      'Free Beginning Sounds and Picture Matching Maker — Printable draw-a-line matching worksheet with ESL illustrations',
    pinDescription:
      'Free Beginning Sounds & Picture Matching Worksheet Maker! Connect preschool illustrations to English words or beginning letters with automatic Answer Key in US Letter or A4 at KinderESL.com.',
    sampleHeading: 'Printable Output Preview',
    sampleCaption:
      'Clean draw-a-line matching columns with picture cards and beginning letters.',
    schemaName: 'KinderESL Free Beginning Sounds & Picture Matching Maker',
    previewKind: 'matching-maker',
  },
  'word-search-maker': {
    slug: 'word-search-maker',
    path: '/tools/word-search-maker',
    seoTitle: 'Free Easy Picture Word Search Maker (Pre-K & K)',
    description:
      'Generate beginner 6×6 & 8×8 picture word search PDFs in B&W or Full Color with across/down words, Picture Word Bank, and Answer Key.',
    ogTitle: 'Free Picture Word Search Maker',
    ogSubtitle: 'Kid-Friendly 6×6 & 8×8 · + Word Bank',
    ogBadges: ['No Backwards Words', 'Picture Word Bank'],
    ogAlt:
      'Free Easy Picture Word Search Maker — Kid-friendly 8x8 word search grid paired with illustrated Picture Word Bank',
    pinDescription:
      'Free Easy Picture Word Search Maker for Preschool & Kindergarten! Build 6x6 or 8x8 across-and-down puzzles with Picture Word Banks and Answer Keys at KinderESL.com.',
    sampleHeading: 'Printable Output Preview',
    sampleCaption:
      'Strictly left-to-right and top-to-bottom word puzzles paired with coloring icons.',
    schemaName: 'KinderESL Free Easy Picture Word Search Maker',
    previewKind: 'word-search-maker',
  },
  'clip-cards-maker': {
    slug: 'clip-cards-maker',
    path: '/tools/clip-cards-maker',
    seoTitle: 'Free Beginning Sounds Clip Cards Maker',
    description:
      `Create 2×2 & 2×3 beginning-sound clip cards in Full Color or B&W (US Letter & A4 PDF) from ${CLIPART_COUNT} drawings, with cut guides and Answer Key.`,
    ogTitle: 'Free Beginning Sounds Clip Cards',
    ogSubtitle: '2×2 & 2×3 Phonics Cards · Free PDF',
    ogBadges: [`${CLIPART_COUNT} Line-Art Drawings`, 'Dashed Cut Guides'],
    ogAlt:
      'Free Beginning Sounds Clip Cards Maker — Printable clothespin phonics cards with illustrations and 3 letter choices',
    pinDescription:
      `Free Beginning Sounds Clip Cards Maker! Print 2x2 or 2x3 clothespin phonics cards from ${CLIPART_COUNT} preschool drawings with UPPER, lower, or Aa letter choices at KinderESL.com.`,
    sampleHeading: 'Printable Output Preview',
    sampleCaption:
      'Printable phonics clip cards built for wooden clothespins and literacy centers.',
    schemaName: 'KinderESL Free Beginning Sounds Clip Cards Maker',
    previewKind: 'clip-cards-maker',
  },
  'letter-tracing': {
    slug: 'letter-tracing',
    path: '/tools/letter-tracing',
    seoTitle: 'Free Letter Tracing Worksheet Generator (A–Z)',
    description:
      'Generate custom printable A–Z alphabet letter tracing PDF worksheets for preschool and kindergarten. Choose single letters, SATPIN groups, or all 26 letters in US Letter or A4.',
    ogTitle: 'Free Letter Tracing Worksheet Maker',
    ogSubtitle: 'Preschool & Kindergarten · A–Z Free PDF',
    ogBadges: ['Full A–Z or SATPIN', 'Uppercase & Lowercase'],
    ogAlt:
      'Free Letter Tracing Worksheet Maker — Printable dashed Aa and Bb alphabet handwriting sheets with starting dots',
    pinDescription:
      'Free Printable A–Z Letter Tracing Worksheet Generator! Create custom single-letter, SATPIN, or 26-page alphabet tracing PDFs with starting dots in US Letter or A4 at KinderESL.com.',
    sampleHeading: 'Printable Output Preview',
    sampleCaption:
      'Zaner-Bloser uppercase and lowercase dashed letters with phonics word cues.',
    schemaName: 'KinderESL Free Letter Tracing Worksheet Generator',
    previewKind: 'letter-tracing',
  },
  'number-tracing': {
    slug: 'number-tracing',
    path: '/tools/number-tracing',
    seoTitle: 'Free Number Tracing Worksheet Generator (0–20)',
    description:
      'Create free printable number tracing PDF worksheets for numbers 0–10 or 0–20 with built-in Ten-Frame counting grids, dashed number words, and starting dots in US Letter or A4.',
    ogTitle: 'Free Number Tracing Worksheet Maker',
    ogSubtitle: 'Numbers 0–20 & Ten-Frames · Free PDF',
    ogBadges: ['0–10 & 0–20 Packs', 'Ten-Frame Counting'],
    ogAlt:
      'Free Number Tracing Worksheet Maker — Printable dashed numbers 0-20 with Ten-Frame counting grid for preschool and kindergarten',
    pinDescription:
      'Free Printable Number Tracing Worksheet Generator (0–20)! Includes Ten-Frame counting boxes, dashed number words, and teal starting dots in US Letter or A4 PDF at KinderESL.com.',
    sampleHeading: 'Printable Output Preview',
    sampleCaption:
      'Numeral formation practice paired with Ten-Frames and traceable number words.',
    schemaName: 'KinderESL Free Number Tracing Worksheet Generator',
    previewKind: 'number-tracing',
  },
  'handwriting-maker': {
    slug: 'handwriting-maker',
    path: '/tools/handwriting-maker',
    seoTitle: 'Free Sight Word & Handwriting Worksheet Maker',
    description:
      'Turn any sight word, Dolch, CVC phonics, or ESL vocabulary list into Read-Trace-Write or full-row handwriting practice PDFs in US Letter & A4.',
    ogTitle: 'Free Sight Word Handwriting Maker',
    ogSubtitle: 'Read · Trace · Write · Free PDF',
    ogBadges: ['Dolch & CVC Presets', 'Custom Word Lists'],
    ogAlt:
      'Free Sight Word & Handwriting Worksheet Maker — Printable Read, Trace, and Write dashed word practice sheet',
    pinDescription:
      'Free Printable Sight Word & Handwriting Worksheet Maker! Paste up to 18 sight words or pick Dolch & CVC presets to create Read-Trace-Write PDFs in US Letter or A4 at KinderESL.com.',
    sampleHeading: 'Printable Output Preview',
    sampleCaption:
      '3-column Read, Trace & Write layout or full-row word tracing for weekly lists.',
    schemaName: 'KinderESL Free Sight Word & Handwriting Worksheet Maker',
    previewKind: 'handwriting-maker',
  },
  'pattern-maker': {
    slug: 'pattern-maker',
    path: '/tools/pattern-maker',
    seoTitle: 'Free Cut & Paste Pattern Worksheet Maker',
    description:
      `Create AB, AAB, ABB & ABC cut-and-paste pattern PDFs in Full Color or B&W from ${CLIPART_COUNT} drawings (US Letter & A4), with Answer Key.`,
    ogTitle: 'Free Cut & Paste Pattern Maker',
    ogSubtitle: 'AB · AAB · ABB · ABC · Free PDF',
    ogBadges: ['4 Pattern Rows', 'Cut & Glue Tiles'],
    ogAlt:
      'Free Cut & Paste Pattern Worksheet Maker — Printable AB, AAB, ABB, and ABC preschool math sequencing worksheet',
    pinDescription:
      'Free Printable Cut & Paste Pattern Worksheet Maker for Preschool & Kindergarten! Generate AB, AAB, ABB, ABC, or Mixed sequencing sheets in US Letter or A4 at KinderESL.com.',
    sampleHeading: 'Printable Output Preview',
    sampleCaption:
      'Four sequence rows paired with dashed bottom scissor tiles and Page 2 Answer Key.',
    schemaName: 'KinderESL Free Cut & Paste Pattern Worksheet Maker',
    previewKind: 'pattern-maker',
  },
  'mini-book-maker': {
    slug: 'mini-book-maker',
    path: '/tools/mini-book-maker',
    seoTitle: 'Free Foldable ESL & CVC Decodable Mini-Book Maker',
    description:
      `Build 6 ready-made CVC Decodable Mini-Books (Short A–U) or turn ${CLIPART_COUNT} drawings into 1-sheet & half-page ESL books in Full Color or B&W (Letter & A4).`,
    ogTitle: 'Free Decodable Mini-Book Maker',
    ogSubtitle: 'CVC Phonics & ESL Readers · Free PDF',
    ogBadges: ['6 CVC Decodable Packs', 'Half-Page & 1-Sheet Zine'],
    ogAlt:
      'Free Foldable ESL and CVC Decodable Mini-Book Maker — Printable half-page and 1-sheet 8-panel emergent reader booklet for preschool and kindergarten',
    pinDescription:
      'Free Foldable CVC Decodable & ESL Mini-Book Maker for Preschool & Kindergarten! Pick Short A–U decodable story packs or Half-Page & 1-sheet 8-panel booklets in US Letter or A4 at KinderESL.com.',
    sampleHeading: 'Printable Output Preview',
    sampleCaption:
      'Colorable CVC decodable readers and emergent ESL story booklets.',
    schemaName: 'KinderESL Free Foldable ESL & CVC Decodable Mini-Book Maker',
    previewKind: 'mini-book-maker',
  },
  'domino-maker': {
    slug: 'domino-maker',
    path: '/tools/domino-maker',
    seoTitle: 'Free Picture Dominoes & Memory Match Maker',
    description:
      `Generate ESL Picture Dominoes or 3×4 Memory Match PDFs in Full Color or B&W from ${CLIPART_COUNT} drawings, with patterned backs and Loop Key.`,
    ogTitle: 'Free Dominoes & Memory Maker',
    ogSubtitle: 'Closed-Loop Dominoes & Pairs · Free PDF',
    ogBadges: ['Picture ↔ Word', 'Card Backs Included'],
    ogAlt:
      'Free Picture Dominoes & Memory Match Maker — Printable ESL picture-word domino tiles and memory match card deck',
    pinDescription:
      'Free Printable ESL Picture Dominoes & Memory Match Maker! Print closed-loop 2x4 picture-word dominoes or 3x4 memory cards + patterned backs at KinderESL.com.',
    sampleHeading: 'Printable Output Preview',
    sampleCaption:
      'Guaranteed closed-loop domino chains and double-sided memory matching cards.',
    schemaName: 'KinderESL Free Picture Dominoes & Memory Match Maker',
    previewKind: 'domino-maker',
  },
  'sound-boxes-maker': {
    slug: 'sound-boxes-maker',
    path: '/tools/sound-boxes-maker',
    seoTitle: 'Free Elkonin Sound Boxes Generator (Say It, Tap It, Map It)',
    description:
      'Create printable Elkonin Sound Boxes & Say It, Tap It, Map It PDFs for CVC words, digraphs & blends in Full Color or B&W (US Letter & A4) + Answer Key.',
    ogTitle: 'Free Elkonin Sound Boxes Maker',
    ogSubtitle: 'Say It · Tap It · Map It · Free PDF',
    ogBadges: ['CVC, Digraphs & Blends', 'Sheet & 2×2 Mats'],
    ogAlt:
      'Free Elkonin Sound Boxes Generator — Printable Say It, Tap It, Map It phonics worksheet with tapping dots and Answer Key',
    pinDescription:
      'Free Printable Elkonin Sound Boxes Generator (Say It, Tap It, Map It) for Kindergarten & ESL! Create CVC, digraph (sh/ch/ck), and blend phoneme mapping PDFs in US Letter or A4 at KinderESL.com.',
    sampleHeading: 'Printable Output Preview',
    sampleCaption:
      'Connected phoneme mapping boxes with tapping dots, Write-It lines, and 2×2 center mats.',
    schemaName: 'KinderESL Free Elkonin Sound Boxes Generator',
    previewKind: 'sound-boxes-maker',
  },
  'roll-and-graph-maker': {
    slug: 'roll-and-graph-maker',
    path: '/tools/roll-and-graph-maker',
    seoTitle: 'Free Roll & Graph Worksheet Generator (Dice Math & ESL)',
    description:
      `Create custom printable Roll & Graph PDF worksheets in Full Color or B&W (US Letter & A4) from ${CLIPART_COUNT} drawings with die faces and Most/Least prompts.`,
    ogTitle: 'Free Roll & Graph Maker',
    ogSubtitle: 'Roll a Die & Color Graph · Free PDF',
    ogBadges: ['6, 8 & 10 Rows', 'US Letter & A4'],
    ogAlt:
      'Free Roll and Graph Worksheet Generator — Printable dice math and ESL vocabulary graphing worksheet for preschool and kindergarten',
    pinDescription:
      'Free Printable Roll & Graph Worksheet Maker for Preschool & Kindergarten! Pick 2–6 vocabulary pictures, choose 6, 8, or 10 rows, and download US Letter or A4 PDFs at KinderESL.com.',
    sampleHeading: 'Printable Output Preview',
    sampleCaption:
      'Die face legend paired with a clean bar graph and optional Most / Least math reflection bar.',
    schemaName: 'KinderESL Free Roll & Graph Worksheet Generator',
    previewKind: 'generic',
  },
  'sight-word-maker': {
    slug: 'sight-word-maker',
    path: '/tools/sight-word-maker',
    seoTitle: 'Free Sight Word Practice Worksheet Generator (Trace, Find & Build)',
    description:
      'Generate multi-page Sight Word Practice PDFs (Read & Color, Trace & Write, Find & Circle grid, and Cut & Paste letter tiles) in US Letter & A4.',
    ogTitle: 'Free Sight Word Worksheet Maker',
    ogSubtitle: 'Read · Trace · Find · Build · Free PDF',
    ogBadges: ['Dolch & Fry Presets', 'Up to 8 Pages'],
    ogAlt:
      'Free Sight Word Practice Worksheet Generator — Printable read, trace, find, and cut-and-paste sight word worksheet',
    pinDescription:
      'Free Sight Word Practice Worksheet Maker for Kindergarten & ESL! Create Read, Trace, Find & Circle, and Cut & Paste letter tile PDFs for any word list at KinderESL.com.',
    sampleHeading: 'Printable Output Preview',
    sampleCaption:
      '4-in-1 literacy center worksheet: Read & Color, 4-line Trace & Write, Find & Circle, and Cut & Glue tiles.',
    schemaName: 'KinderESL Free Sight Word Practice Worksheet Generator',
    previewKind: 'generic',
  },
  'dot-marker-maker': {
    slug: 'dot-marker-maker',
    path: '/tools/dot-marker-maker',
    seoTitle: 'Free Do-A-Dot & Dot Marker Worksheet Generator (Letters & Numbers)',
    description:
      'Create custom printable Do-A-Dot / Q-Tip painting PDFs for letters A–Z, numbers 1–10, or short CVC words in US Letter & A4 with optional tracing row.',
    ogTitle: 'Free Do-A-Dot Worksheet Maker',
    ogSubtitle: 'Bingo Dauber & Q-Tip Fine Motor · Free PDF',
    ogBadges: ['Dauber & Q-Tip Sizes', 'Letters & Numbers'],
    ogAlt:
      'Free Do-A-Dot and Dot Marker Worksheet Generator — Printable circle-filled letter and number dabber worksheet for toddlers and preschool',
    pinDescription:
      'Free Printable Do-A-Dot & Dot Marker Worksheet Maker for Preschool! Build bingo dauber and Q-tip fine-motor PDFs for letters, numbers, and CVC words at KinderESL.com.',
    sampleHeading: 'Printable Output Preview',
    sampleCaption:
      'Evenly spaced dabber or Q-tip circles with optional corner picture badge and bottom tracing row.',
    schemaName: 'KinderESL Free Do-A-Dot & Dot Marker Worksheet Generator',
    previewKind: 'generic',
  },
  'sentence-builder-maker': {
    slug: 'sentence-builder-maker',
    path: '/tools/sentence-builder-maker',
    seoTitle: 'Free Cut & Paste Sentence Builder Worksheet Generator',
    description:
      'Create custom printable Cut & Paste Sentence Builder PDFs with picture prompts, glue boxes, handwriting lines, and shuffled word tiles in US Letter & A4.',
    ogTitle: 'Free Sentence Builder Maker',
    ogSubtitle: 'Cut, Glue & Write Sentences · Free PDF',
    ogBadges: ['Picture Prompts', 'US Letter & A4'],
    ogAlt:
      'Free Cut and Paste Sentence Builder Worksheet Generator — Printable early reading sentence unscramble worksheet with picture clues',
    pinDescription:
      'Free Cut & Paste Sentence Builder Worksheet Maker for Kindergarten & ESL! Turn any 3 sentences into illustrated cut, glue, and write PDFs at KinderESL.com.',
    sampleHeading: 'Printable Output Preview',
    sampleCaption:
      'Illustrated sentence rows with glue boxes, 4-line writing guides, and shuffled scissor tiles.',
    schemaName: 'KinderESL Free Cut & Paste Sentence Builder Worksheet Generator',
    previewKind: 'generic',
  },
  'certificate-maker': {
    slug: 'certificate-maker',
    path: '/tools/certificate-maker',
    seoTitle: 'Free Printable Preschool & ESL Award Certificate Maker',
    description:
      'Create custom landscape classroom award certificates (Star of the Week, Alphabet Master, 100 Days of School) for up to 30 students in US Letter & A4 PDF.',
    ogTitle: 'Free Classroom Certificate Maker',
    ogSubtitle: 'Star of the Week & Awards · Up to 30 Kids',
    ogBadges: ['Batch Class List', 'Landscape PDF'],
    ogAlt:
      'Free Printable Preschool Award Certificate Maker — Custom Star of the Week and Alphabet Master classroom award PDF',
    pinDescription:
      'Free Printable Preschool & Kindergarten Award Certificate Maker! Create Star of the Week, Alphabet Master, and Reading Superstar PDFs for up to 30 kids at KinderESL.com.',
    sampleHeading: 'Printable Output Preview',
    sampleCaption:
      'Landscape classroom award with mascot illustration, student name, teacher signature, and date.',
    schemaName: 'KinderESL Free Printable Preschool & ESL Award Certificate Maker',
    previewKind: 'generic',
  },
  'letter-to-santa-maker': {
    slug: 'letter-to-santa-maker',
    path: '/tools/letter-to-santa-maker',
    seoTitle: 'Free Printable Letter to Santa & Picture Wish List Maker',
    description:
      'Create personalized Dear Santa letters with dotted name tracing, preschool picture wish checkboxes, or kindergarten writing lines for up to 30 kids in US Letter & A4 PDF.',
    ogTitle: 'Free Letter to Santa & Wish List Maker',
    ogSubtitle: 'Tracing Name + Picture Wishes · Free PDF',
    ogBadges: ['Dotted Name Tracing', 'Batch Class List'],
    ogAlt:
      'Free Printable Letter to Santa & Picture Wish List Maker — Personalized preschool holiday worksheet PDF',
    pinDescription:
      'Free Printable Letter to Santa & Picture Wish List Maker! Kids trace their name, check picture wishes, and draw for Santa—batch up to 30 kids at KinderESL.com.',
    sampleHeading: 'Printable Output Preview',
    sampleCaption:
      'Dear Santa letter with dotted name tracing, picture wish checkboxes, and drawing box in Full Color or B&W.',
    schemaName: 'KinderESL Free Printable Letter to Santa & Picture Wish List Maker',
    previewKind: 'generic',
  },
  'color-by-code-maker': {
    slug: 'color-by-code-maker',
    path: '/tools/color-by-code-maker',
    seoTitle: 'Free Color by Sight Word & Number Worksheet Maker',
    description:
      'Generate crisp vector Color by Sight Word, Color by Number, and Color by Letter PDFs with Christmas Tree, Gift Box, Snowman, Rainbow, and Rocket templates.',
    ogTitle: 'Free Color by Sight Word & Number Maker',
    ogSubtitle: 'Christmas & Year-Round Templates · Free PDF',
    ogBadges: ['Custom Sight Words', 'Crisp Vector PDF'],
    ogAlt:
      'Free Color by Sight Word & Number Worksheet Maker — Christmas Tree, Snowman, and Rainbow printable PDF',
    pinDescription:
      'Free Color by Sight Word & Number Worksheet Maker! Customize 5 sight words, numbers, or letters on Christmas Tree, Snowman, or Rainbow templates at KinderESL.com.',
    sampleHeading: 'Printable Output Preview',
    sampleCaption:
      'Crisp vector coloring sheet with customizable 5-color key and optional color dots for pre-readers.',
    schemaName: 'KinderESL Free Color by Sight Word & Number Worksheet Maker',
    previewKind: 'generic',
  },
  'holiday-cards-maker': {
    slug: 'holiday-cards-maker',
    path: '/tools/holiday-cards-maker',
    seoTitle: 'Free Printable Classroom Holiday Cards & Gift Tags Maker',
    description:
      'Create Merry Christmas, Happy Holidays, Thank You, and Birthday classroom greeting cards (4/page) or hole-punched gift tags (8/page) for up to 32 students in US Letter & A4 PDF.',
    ogTitle: 'Free Classroom Holiday Cards & Gift Tags Maker',
    ogSubtitle: '4 Cards or 8 Tags/Page · Batch Class List',
    ogBadges: ['Hole-Punch Tags', 'Batch Class List'],
    ogAlt:
      'Free Printable Classroom Holiday Cards & Gift Tags Maker — Custom Christmas and year-round student cards PDF',
    pinDescription:
      'Free Printable Classroom Holiday Cards & Gift Tags Maker! Print 4 cards or 8 gift tags per page with student names in Full Color or B&W at KinderESL.com.',
    sampleHeading: 'Printable Output Preview',
    sampleCaption:
      'Dashed cut-line sheet with 4 greeting cards or 8 hole-punched gift tags personalized for your class.',
    schemaName: 'KinderESL Free Printable Classroom Holiday Cards & Gift Tags Maker',
    previewKind: 'generic',
  },
};

export const TOOL_COUNT = Object.keys(TOOL_REGISTRY).length;

export function getToolConfig(slug: string): ToolRegistryItem {
  const existing = TOOL_REGISTRY[slug];
  if (existing) return existing;

  const formatted = slug
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');

  return {
    slug,
    path: `/tools/${slug}`,
    seoTitle: `Free ${formatted}`,
    description: `Free printable preschool and kindergarten ${formatted.toLowerCase()} PDF generator in US Letter & A4.`,
    ogTitle: `Free ${formatted}`,
    ogSubtitle: 'Preschool & Kindergarten · Free PDF',
    ogBadges: ['US Letter & A4', '100% Free PDF'],
    ogAlt: `${formatted} — Free Printable Preschool & Kindergarten PDF Tool on KinderESL`,
    pinDescription: `Free ${formatted} for Preschool & Kindergarten educators! Download instant US Letter or A4 printables at KinderESL.com.`,
    sampleHeading: 'Printable Output Preview',
    sampleCaption: 'Instant classroom-ready PDF formatted for US Letter and A4 paper.',
    schemaName: `KinderESL Free ${formatted}`,
    previewKind: 'generic',
  };
}

export function getToolOgImagePath(slug: string): string {
  return `/tools/${slug}/opengraph-image`;
}

export function getToolOgImageUrl(slug: string, siteUrl = getSiteUrl()): string {
  return `${siteUrl.replace(/\/+$/, '')}${getToolOgImagePath(slug)}`;
}

export function buildToolMetadata(slug: string): Metadata {
  const tool = getToolConfig(slug);
  const siteUrl = getSiteUrl();
  const pageUrl = `${siteUrl}${tool.path}`;
  const ogImageUrl = getToolOgImageUrl(tool.slug, siteUrl);
  const pageTitle = buildSeoTitle(tool.seoTitle);
  const pageDescription = buildSeoDescription(tool.description);

  return {
    title: pageTitle,
    description: pageDescription,
    alternates: { canonical: pageUrl },
    openGraph: {
      title: pageTitle,
      description: pageDescription,
      url: pageUrl,
      type: 'website',
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: tool.ogAlt,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: pageTitle,
      description: pageDescription,
      images: [ogImageUrl],
    },
    robots: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      googleBot: {
        index: true,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
        'max-video-preview': -1,
      },
    },
  };
}

export function buildToolWebAppSchema(slug: string) {
  const tool = getToolConfig(slug);
  const siteUrl = getSiteUrl();
  const pageUrl = `${siteUrl}${tool.path}`;
  const ogImageUrl = getToolOgImageUrl(tool.slug, siteUrl);

  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: tool.schemaName,
    url: pageUrl,
    description: buildSeoDescription(tool.description),
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'Any',
    isAccessibleForFree: true,
    inLanguage: 'en-US',
    image: ogImageUrl,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
  };
}
