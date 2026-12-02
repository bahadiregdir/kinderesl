import type { FAQItem, Worksheet } from '@/types/worksheet';
import { guides } from '@/data/guides';
import { LISTEN_THEME_PACKS, resolveListenWords } from '@/lib/audio';

export interface WorksheetInsights {
  skillsBuilt: { label: string; detail: string }[];
  beforeYouPrint: {
    paperSummary: string;
    colorSummary: string;
    materials: string[];
    prepTime: string;
    copiesTip: string;
  };
  differentiationByAge: { ageLabel: string; note: string }[];
  useInYourWeek: {
    ideas: string[];
    matchingGuide: { slug: string; title: string } | null;
    matchingListen: { slug: string; title: string; wordCount: number } | null;
  };
  enrichedFaqs: FAQItem[];
}

const ACTIVITY_SKILLS: Record<string, { label: string; detail: (ws: Worksheet) => string }> = {
  tracing: {
    label: 'Pencil Grip & Stroke Direction',
    detail: (ws) =>
      `Tracing paths in "${ws.title}" reinforce top-to-bottom stroke habits, wrist control, and visual-motor tracking for ${ws.ages}.`,
  },
  coloring: {
    label: 'Fine-Motor Endurance & Color Naming',
    detail: (ws) =>
      `High-contrast outlines in "${ws.title}" help learners stay inside boundaries while practicing color names in ${ws.eslLevel} English.`,
  },
  'cut-and-paste': {
    label: 'Scissor Control & Bilateral Coordination',
    detail: (ws) =>
      `Cutting and placing pieces in "${ws.title}" trains one hand to stabilize the paper while the dominant hand opens and closes child-safe scissors.`,
  },
  matching: {
    label: 'Visual Discrimination & Word-Picture Association',
    detail: (ws) =>
      `Drawing clean match lines in "${ws.title}" connects spoken ${ws.subjectName.toLowerCase()} concepts directly to clear visual anchors.`,
  },
  counting: {
    label: 'One-to-One Correspondence & Cardinality',
    detail: (ws) =>
      `Touching and counting items in "${ws.title}" helps children pair each spoken English number word with exactly one picture.`,
  },
  'odd-one-out': {
    label: 'Early Logic & Categorization',
    detail: (ws) =>
      `Spotting what does not belong in "${ws.title}" builds visual scanning and simple English reasoning ("These are the same; this one is different").`,
  },
  flashcards: {
    label: 'Oral Recall & Speaking Fluency',
    detail: (ws) =>
      `Card-based prompts in "${ws.title}" turn passive recognition into quick spoken responses during circle time and partner games.`,
  },
};

const SUBJECT_SKILLS: Record<string, { label: string; detail: (ws: Worksheet) => string }> = {
  alphabet: {
    label: 'Letter Recognition & Phonemic Anchor',
    detail: (ws) =>
      `Focuses on ${ws.skill.toLowerCase()} so learners connect letter shapes to spoken beginning sounds.`,
  },
  phonics: {
    label: 'Sound-to-Print Decoding',
    detail: (ws) =>
      `Builds ${ws.skill.toLowerCase()} by isolating spoken phonemes before blending or matching letters.`,
  },
  'numbers-counting': {
    label: 'Early Number Sense',
    detail: (ws) =>
      `Strengthens ${ws.skill.toLowerCase()} through structured visual sets designed for ${ws.ages}.`,
  },
  'shapes-colors': {
    label: 'Attribute Recognition & Descriptive Language',
    detail: (ws) =>
      `Develops ${ws.skill.toLowerCase()} alongside everyday English shape and color adjectives.`,
  },
  vocabulary: {
    label: 'Listening Comprehension & Core Nouns',
    detail: (ws) =>
      `Targets ${ws.skill.toLowerCase()} using clear illustrations that non-readers can identify immediately.`,
  },
  'thinking-skills': {
    label: 'Visual Reasoning & Pre-Math Logic',
    detail: (ws) =>
      `Exercises ${ws.skill.toLowerCase()} to prepare preschool learners for reading directionality and pattern rules.`,
  },
};

const AGE_GUIDANCE: Record<string, { label: string; detail: (ws: Worksheet, sampleWords: string) => string }> = {
  '3-4': {
    label: 'Ages 3–4 (Preschool)',
    detail: (ws, sampleWords) =>
      `Use hand-over-hand modeling or jumbo crayons/dot markers on "${ws.title}" (${ws.eslLevel}). Focus on pointing and saying 2–3 core words (${sampleWords}) before expecting full tracing.`,
  },
  '4-5': {
    label: 'Ages 4–5 (Pre-K)',
    detail: (ws, sampleWords) =>
      `Model the first row of "${ws.title}" together, then let learners complete the remaining ${ws.pages > 1 ? `${ws.pages} pages` : 'page'} independently while naming ${sampleWords} aloud.`,
  },
  '5-6': {
    label: 'Ages 5–6 (Kindergarten)',
    detail: (ws, sampleWords) =>
      `Extend "${ws.title}" by asking learners to write target words (${sampleWords}) on the back or say full English sentences using their completed sheet.`,
  },
};

export function buildWorksheetInsights(ws: Worksheet): WorksheetInsights {
  const vocab = (ws.vocabulary || []).filter(Boolean);
  const sampleWords =
    vocab.length > 0 ? vocab.slice(0, 4).join(', ') : ws.skill.toLowerCase();

  const skillsBuilt: { label: string; detail: string }[] = [];
  for (const act of ws.activityTypes || []) {
    const entry = ACTIVITY_SKILLS[act];
    if (entry && skillsBuilt.length < 3) {
      skillsBuilt.push({ label: entry.label, detail: entry.detail(ws) });
    }
  }
  const subjEntry = SUBJECT_SKILLS[ws.subject];
  if (subjEntry) {
    skillsBuilt.push({ label: subjEntry.label, detail: subjEntry.detail(ws) });
  }
  if (ws.teacherNote?.skillFocus) {
    skillsBuilt.push({
      label: `Targeted Focus: ${ws.teacherNote.skillFocus}`,
      detail: `${ws.teacherNote.learningGoal} Designed for ${ws.eslLevel} learners (${ws.ages}).`,
    });
  }

  const materials: string[] = ['Standard US Letter (8.5×11") or ISO A4 paper'];
  const acts = new Set(ws.activityTypes || []);
  if (acts.has('tracing')) materials.push('Beginner pencils or chunky triangular crayons');
  if (acts.has('coloring')) materials.push('Washable crayons or colored pencils');
  if (acts.has('cut-and-paste')) materials.push('Blunt child-safe scissors and glue sticks');
  if (acts.has('counting')) materials.push('Small plastic counters or pom-poms (optional)');
  if (acts.has('flashcards')) materials.push('Cardstock or laminating pouches for reuse');
  if (materials.length === 1) {
    materials.push('Pencils, crayons, and optional dry-erase sleeve');
  }

  const hasColor = Boolean(ws.colorPdfPath || (ws.colorPreviewImages && ws.colorPreviewImages.length > 0));
  const prepMinutes = acts.has('cut-and-paste') || acts.has('flashcards') ? ws.pages * 2 + 2 : Math.max(2, ws.pages);

  const beforeYouPrint = {
    paperSummary: `Formatted cleanly for both US Letter and ISO A4 (${ws.pages} ${ws.pages === 1 ? 'page' : 'pages'}).`,
    colorSummary: hasColor
      ? `Includes both Full Color (great for laminated centers) and Ink-Saver Black & White for classroom copies.`
      : `Designed in crisp Ink-Saver Black & White line art so classroom copies stay clean and low-ink.`,
    materials,
    prepTime: `About ${prepMinutes} minutes to print${acts.has('cut-and-paste') ? ' and set out scissors/glue' : ''}.`,
    copiesTip: `Print 1 copy per child for ${ws.title}, or slip a single copy into a clear dry-erase pocket for small-group rotation.`,
  };

  const differentiationByAge = (ws.ageBands && ws.ageBands.length > 0 ? ws.ageBands : ['4-5']).map((band) => {
    const mapper = AGE_GUIDANCE[band];
    if (mapper) {
      return { ageLabel: mapper.label, note: mapper.detail(ws, sampleWords) };
    }
    return {
      ageLabel: `Ages ${band}`,
      note: `Adjust pacing for ${ws.eslLevel} learners by modeling one example of ${ws.skill.toLowerCase()} before independent work.`,
    };
  });

  const w1 = vocab[0] || ws.subjectName.toLowerCase();
  const w2 = vocab[1] || vocab[0] || ws.topics[0] || 'picture';
  const w3 = vocab[2] || vocab[1] || vocab[0] || ws.skill.toLowerCase();

  const ideas = [
    `Circle-Time Preview (${ws.title}): Hold up the sheet and model pointing with the sentence frame "This is a ${w1}." before handing out pencils.`,
    `Partner Check: After finishing ${ws.pages === 1 ? 'the page' : `all ${ws.pages} pages`}, have pairs point to ${w2} and ${w3} and say "I can see ${w2}."`,
    ws.teacherNote?.extensionActivity
      ? `Extension: ${ws.teacherNote.extensionActivity}`
      : `Home Connection: Send the finished ${ws.title} sheet home so families can review ${sampleWords} together.`,
  ];

  const directGuide = guides.find((g) => g.relatedWorksheetSlugs.includes(ws.slug));
  const subjectKeyword = ws.subject.split('-')[0];
  const fallbackGuide =
    directGuide ||
    guides.find((g) => g.slug.includes(subjectKeyword) || g.category.toLowerCase().includes(subjectKeyword)) ||
    guides[0];

  const matchedListenWords = resolveListenWords(vocab);
  let matchingListen: { slug: string; title: string; wordCount: number } | null = null;
  if (matchedListenWords.length > 0) {
    const topicPack = LISTEN_THEME_PACKS.find((p) =>
      ws.topics.some((t) => t.toLowerCase().includes(p.slug) || p.slug.includes(t.toLowerCase()))
    );
    const chosenPack = topicPack || LISTEN_THEME_PACKS.find((p) => p.slug === matchedListenWords[0].theme);
    if (chosenPack) {
      matchingListen = {
        slug: chosenPack.slug,
        title: chosenPack.title,
        wordCount: matchedListenWords.length,
      };
    }
  }

  const enrichedFaqs: FAQItem[] = [...(ws.faqs || [])];
  const existingQuestions = new Set(enrichedFaqs.map((f) => f.question.toLowerCase()));

  const candidateFaqs: FAQItem[] = [
    {
      question: `What age group is ${ws.title} designed for?`,
      answer: `${ws.title} is built for ${ws.ages} (${ws.gradeLevel}) at the ${ws.eslLevel} English level, focusing on ${ws.skill.toLowerCase()}.`,
    },
    {
      question: `Does ${ws.title} include a black-and-white ink-saver PDF?`,
      answer: hasColor
        ? `Yes. You can toggle between Ink-Saver Black & White and Full Color before downloading ${ws.title} in US Letter or A4.`
        : `Yes. ${ws.title} is formatted in crisp black-and-white line art so you can print classroom sets while saving printer ink.`,
    },
    {
      question: `How many pages are included in ${ws.title}?`,
      answer: `This printable packet includes ${ws.pages} ${ws.pages === 1 ? 'page' : 'pages'} covering ${ws.skill.toLowerCase()} in both US Letter and ISO A4 sizes.`,
    },
    {
      question: `Which English words are practiced in ${ws.title}?`,
      answer:
        vocab.length > 0
          ? `Key vocabulary and phonics targets in ${ws.title} include: ${vocab.join(', ')}.`
          : `${ws.title} practices ${ws.skill.toLowerCase()} for ${ws.subjectName.toLowerCase()} learners.`,
    },
  ];

  for (const cand of candidateFaqs) {
    if (enrichedFaqs.length >= 4) break;
    if (!existingQuestions.has(cand.question.toLowerCase())) {
      enrichedFaqs.push(cand);
      existingQuestions.add(cand.question.toLowerCase());
    }
  }

  return {
    skillsBuilt,
    beforeYouPrint,
    differentiationByAge,
    useInYourWeek: {
      ideas,
      matchingGuide: fallbackGuide ? { slug: fallbackGuide.slug, title: fallbackGuide.title } : null,
      matchingListen,
    },
    enrichedFaqs,
  };
}
