export interface LetterPageData {
  slug: string;
  letter: string;
  lower: string;
  soundLabel: string;
  phonicsTip: string;
  upperStrokeCue: string;
  lowerStrokeCue: string;
  anchorWords: string[];
  classroomActivity: string;
}

export const LETTER_PAGES: LetterPageData[] = [
  {
    slug: 'letter-a',
    letter: 'A',
    lower: 'a',
    soundLabel: '/æ/ as in apple',
    phonicsTip: 'Have students open their mouth wide like biting a crunchy apple while saying short /æ/.',
    upperStrokeCue: 'Start at the top dot, slant down left, jump back to the top, slant down right, then bridge across the middle.',
    lowerStrokeCue: 'Make a magic C curve around, push straight up to the middle line, and pull straight down to the baseline.',
    anchorWords: ['apple', 'ant', 'alligator', 'ax'],
    classroomActivity: 'Air-write giant triangle peaks in the sky before tracing with a jumbo crayon.',
  },
  {
    slug: 'letter-b',
    letter: 'B',
    lower: 'b',
    soundLabel: '/b/ as in ball',
    phonicsTip: 'Press lips gently together and pop a quick voiced /b/ burst—keep it short without adding "uh".',
    upperStrokeCue: 'Pull straight down from top to bottom, hop back to the top, curve to the middle, and curve to the bottom.',
    lowerStrokeCue: 'Start high at the top line, dive straight down, bounce halfway up, and loop forward ("bat before the ball").',
    anchorWords: ['ball', 'bat', 'bee', 'bus', 'bear'],
    classroomActivity: 'Remind learners "bat first, then ball" to prevent b/d reversals during independent writing.',
  },
  {
    slug: 'letter-c',
    letter: 'C',
    lower: 'c',
    soundLabel: '/k/ as in cat',
    phonicsTip: 'Tap the back of the tongue softly to the roof of the mouth for a crisp, unvoiced /k/ sound.',
    upperStrokeCue: 'Start just below the top line, curve up to touch the top, sweep left around to the bottom, and curl up.',
    lowerStrokeCue: 'Start just below the dashed middle line and make a smooth half-circle curve down to the baseline.',
    anchorWords: ['cat', 'cup', 'cow', 'cake', 'car'],
    classroomActivity: 'Use "magic C" as the foundation stroke—it unlocks a, d, g, o, and q later.',
  },
  {
    slug: 'letter-d',
    letter: 'D',
    lower: 'd',
    soundLabel: '/d/ as in dog',
    phonicsTip: 'Touch the tip of the tongue behind the top front teeth for a crisp, voiced /d/.',
    upperStrokeCue: 'Pull straight down from top to bottom, jump back to the top, and draw one big curve all the way to the base.',
    lowerStrokeCue: 'Make a magic C first, climb straight up to the top line, and slide straight back down ("doorknob then door").',
    anchorWords: ['dog', 'duck', 'deer', 'door', 'drum'],
    classroomActivity: 'Have kids say "C-up-down" aloud as they trace lowercase d so they never confuse it with b.',
  },
  {
    slug: 'letter-e',
    letter: 'E',
    lower: 'e',
    soundLabel: '/ɛ/ as in egg',
    phonicsTip: 'Smile slightly and relax the jaw for short /ɛ/—contrast with short /ɪ/ using minimal pairs like pen/pin.',
    upperStrokeCue: 'Pull straight down, jump to the top and slide across, add a middle shelf, and finish across the bottom.',
    lowerStrokeCue: 'Start halfway between the middle and bottom lines, slide straight across, then curve up and around like c.',
    anchorWords: ['egg', 'elephant', 'elbow', 'elf'],
    classroomActivity: 'Highlight the horizontal "hit the ball, run the bases" start for lowercase e with a yellow dot.',
  },
  {
    slug: 'letter-f',
    letter: 'F',
    lower: 'f',
    soundLabel: '/f/ as in fish',
    phonicsTip: 'Gently rest top teeth on the bottom lip and blow steady air—no voice vibration in the throat.',
    upperStrokeCue: 'Pull straight down, jump to the top for the roof line, and add a shorter shelf at the dashed middle line.',
    lowerStrokeCue: 'Curve up like a candy cane from just below the top line, pull straight down, then cross at the middle line.',
    anchorWords: ['fish', 'fan', 'fox', 'frog', 'flower'],
    classroomActivity: 'Have students feel the gentle puff of air on their hand when saying /f/ words.',
  },
  {
    slug: 'letter-g',
    letter: 'G',
    lower: 'g',
    soundLabel: '/g/ as in goat',
    phonicsTip: 'Feel the throat vibrate at the back of the mouth for hard /g/, contrasting it with unvoiced /k/.',
    upperStrokeCue: 'Make a big C from top to bottom, push up to the dashed middle line, and tuck in a short horizontal step.',
    lowerStrokeCue: 'Start with magic C, close the circle up to the middle line, then dive below the baseline into a fishhook.',
    anchorWords: ['goat', 'gift', 'girl', 'grapes', 'guitar'],
    classroomActivity: 'Point out that lowercase g is a "basement/tail letter" whose hook dips below the bottom line.',
  },
  {
    slug: 'letter-h',
    letter: 'H',
    lower: 'h',
    soundLabel: '/h/ as in hat',
    phonicsTip: 'Open the mouth and breathe out a warm puff of air like fogging a mirror—voiceless /h/.',
    upperStrokeCue: 'Pull two tall vertical lines down from top to bottom, then connect them across the dashed middle line.',
    lowerStrokeCue: 'Start at the top line, dive straight down, bounce back up to the middle line, and arch over into a hill.',
    anchorWords: ['hat', 'hen', 'hand', 'horse', 'house'],
    classroomActivity: 'Trace tall stick + hop-over hill with fingers on textured sandpaper or a laminated sheet.',
  },
  {
    slug: 'letter-i',
    letter: 'I',
    lower: 'i',
    soundLabel: '/ɪ/ as in igloo',
    phonicsTip: 'Crinkle the nose slightly and keep the tongue relaxed in the center for crisp short /ɪ/.',
    upperStrokeCue: 'Pull straight down from top to bottom, then add a neat hat across the top and shoes across the bottom.',
    lowerStrokeCue: 'Pull straight down from the dashed middle line to the baseline, then tap a gentle floating dot above.',
    anchorWords: ['igloo', 'insect', 'inch', 'iguana'],
    classroomActivity: 'Remind preschoolers to use a tiny dot—not a giant colored circle—above lowercase i.',
  },
  {
    slug: 'letter-j',
    letter: 'J',
    lower: 'j',
    soundLabel: '/dʒ/ as in jam',
    phonicsTip: 'Round the lips slightly and release a voiced /dʒ/ pop—avoid sliding into /y/.',
    upperStrokeCue: 'Pull down from the top line and curve smoothly left at the bottom; optionally add a top bar.',
    lowerStrokeCue: 'Start at the middle line, dive past the baseline to curve into a hook, and finish with a dot above.',
    anchorWords: ['jam', 'jug', 'jump', 'jet', 'jar'],
    classroomActivity: 'Compare lowercase i and j side by side: both have a dot, but j dives underground.',
  },
  {
    slug: 'letter-k',
    letter: 'K',
    lower: 'k',
    soundLabel: '/k/ as in kite',
    phonicsTip: 'Give a crisp unvoiced /k/ kick—teach alongside c when introducing beginning /k/ sounds.',
    upperStrokeCue: 'Pull straight down, jump out to the top right, kick in to the middle line, and kick out to the bottom.',
    lowerStrokeCue: 'Pull tall straight down from top to bottom, then make a smaller karate-kick starting at the middle line.',
    anchorWords: ['kite', 'king', 'key', 'kangaroo'],
    classroomActivity: 'Notice that lowercase k’s angled legs stay below the dashed middle line.',
  },
  {
    slug: 'letter-l',
    letter: 'L',
    lower: 'l',
    soundLabel: '/l/ as in lion',
    phonicsTip: 'Lift the tongue tip firmly behind the top teeth and hold a smooth voiced /lll/ hum.',
    upperStrokeCue: 'Start at the top line, pull straight down to the bottom, and turn right along the baseline.',
    lowerStrokeCue: 'Start at the very top line and pull one clean, straight vertical stroke down to the baseline.',
    anchorWords: ['lion', 'leaf', 'lamp', 'lemon', 'log'],
    classroomActivity: 'Practice straight top-to-bottom posture before adding curves—great for early pencil control.',
  },
  {
    slug: 'letter-m',
    letter: 'M',
    lower: 'm',
    soundLabel: '/m/ as in moon',
    phonicsTip: 'Close both lips and hum /mmm/—students can feel the vibration right on their lips.',
    upperStrokeCue: 'Pull straight down, hop back to the top, slant down to the bottom middle, slant up to the top, and pull straight down.',
    lowerStrokeCue: 'Pull straight down from the middle line, bounce up and curve over one hill, then bounce up for a second hill.',
    anchorWords: ['moon', 'mouse', 'map', 'milk', 'monkey'],
    classroomActivity: 'Count "down, bump, bump" aloud while tracing lowercase m so hills stay even.',
  },
  {
    slug: 'letter-n',
    letter: 'N',
    lower: 'n',
    soundLabel: '/n/ as in nest',
    phonicsTip: 'Press the tongue tip against the roof behind the teeth while humming /nnn/ through the nose.',
    upperStrokeCue: 'Pull straight down, hop back to the top, slant diagonally down to the right corner, and climb straight up.',
    lowerStrokeCue: 'Pull straight down from the middle line, bounce back up, and curve over one neat arch to the baseline.',
    anchorWords: ['nest', 'net', 'nose', 'nut', 'nurse'],
    classroomActivity: 'Contrast 1-hill n with 2-hill m using tactile pipe cleaners or finger tracing.',
  },
  {
    slug: 'letter-o',
    letter: 'O',
    lower: 'o',
    soundLabel: '/ɒ/ as in octopus',
    phonicsTip: 'Drop the jaw into an open oval shape for short /ɒ/ (American /ɑː/ in octopus).',
    upperStrokeCue: 'Start just below the top line, curve counter-clockwise like a magic C, and close the oval smoothly at the top.',
    lowerStrokeCue: 'Start just below the middle line, sweep counter-clockwise to the baseline, and close the circle cleanly.',
    anchorWords: ['octopus', 'orange', 'owl', 'otter', 'ox'],
    classroomActivity: 'Always guide students counter-clockwise from the 2 o’clock position so o connects into cursive/print smoothly.',
  },
  {
    slug: 'letter-p',
    letter: 'P',
    lower: 'p',
    soundLabel: '/p/ as in pig',
    phonicsTip: 'Hold a strip of paper in front of the mouth—it should flutter with the crisp unvoiced /p/ puff.',
    upperStrokeCue: 'Pull straight down from top to bottom, hop back to the top, and loop forward to the dashed middle line.',
    lowerStrokeCue: 'Start at the middle line, dive straight down below the baseline, bounce up, and curve forward to close.',
    anchorWords: ['pig', 'pen', 'pot', 'penguin', 'pizza'],
    classroomActivity: 'Show how uppercase P sits on the line while lowercase p drops its tail below the baseline.',
  },
  {
    slug: 'letter-q',
    letter: 'Q',
    lower: 'q',
    soundLabel: '/kw/ as in queen',
    phonicsTip: 'Explain that q and u are "best friends" in English that team up to say /kw/.',
    upperStrokeCue: 'Draw a full capital O counter-clockwise, then add a short diagonal kickstand at the bottom right.',
    lowerStrokeCue: 'Make a magic C, climb up to the middle line, dive below the baseline, and flick a small tail to the right.',
    anchorWords: ['queen', 'quilt', 'quail', 'question'],
    classroomActivity: 'Contrast lowercase p (dives then curves forward) with q (magic C first, then dives with a backwards flick).',
  },
  {
    slug: 'letter-r',
    letter: 'R',
    lower: 'r',
    soundLabel: '/r/ as in rabbit',
    phonicsTip: 'Curl the tongue slightly back without touching the roof—avoid rolling /r/ or substituting /w/.',
    upperStrokeCue: 'Pull straight down, hop to the top, loop around to the middle line, and kick a diagonal leg to the baseline.',
    lowerStrokeCue: 'Pull down from the middle line to the base, bounce back up, and add a short rainbow hook at the top.',
    anchorWords: ['rabbit', 'rain', 'ring', 'rat', 'rainbow'],
    classroomActivity: 'Remind kids not to let lowercase r’s hook droop too far down, or it starts looking like n.',
  },
  {
    slug: 'letter-s',
    letter: 'S',
    lower: 's',
    soundLabel: '/s/ as in sun',
    phonicsTip: 'Keep teeth gently together and hiss like a friendly snake—steady voiceless /sss/.',
    upperStrokeCue: 'Start near the top right, curve up and left like a tiny c, then snake back down and around to the bottom left.',
    lowerStrokeCue: 'Follow the exact same snake curve between the dashed middle line and the baseline.',
    anchorWords: ['sun', 'sock', 'snake', 'star', 'sled'],
    classroomActivity: 'Trace "snake paths" with a finger before switching to a pencil for smooth S-curves.',
  },
  {
    slug: 'letter-t',
    letter: 'T',
    lower: 't',
    soundLabel: '/t/ as in tiger',
    phonicsTip: 'Tap the tongue tip sharply behind the top teeth for a clean, unvoiced /t/ without "tuh".',
    upperStrokeCue: 'Pull straight down from top to bottom, then hop back to the top and draw a neat roof across.',
    lowerStrokeCue: 'Start at the top line, pull straight down to the baseline, and cross cleanly right on the dashed middle line.',
    anchorWords: ['tiger', 'tree', 'tent', 'truck', 'table'],
    classroomActivity: 'Notice uppercase T crosses at the very top while lowercase t crosses in the middle.',
  },
  {
    slug: 'letter-u',
    letter: 'U',
    lower: 'u',
    soundLabel: '/ʌ/ as in umbrella',
    phonicsTip: 'Relax the tongue low in the mouth for a short, quick /ʌ/ sound.',
    upperStrokeCue: 'Start at the top left, pull down, scoop smoothly along the baseline, and climb straight up to the top right.',
    lowerStrokeCue: 'Start at the middle line, scoop down to touch the baseline, climb to the middle, and pull straight down for a kickstand.',
    anchorWords: ['umbrella', 'up', 'under', 'uncle'],
    classroomActivity: 'Always include the vertical tail on lowercase u so kids distinguish it cleanly from v.',
  },
  {
    slug: 'letter-v',
    letter: 'V',
    lower: 'v',
    soundLabel: '/v/ as in van',
    phonicsTip: 'Use the exact mouth shape as /f/ (top teeth on bottom lip) and turn on the voice box for /vvv/.',
    upperStrokeCue: 'Start at the top left, slant diagonally down to the baseline center, then slant diagonally up to the top right.',
    lowerStrokeCue: 'Make the same crisp V-point between the dashed middle line and the baseline.',
    anchorWords: ['van', 'vase', 'vest', 'violin', 'vet'],
    classroomActivity: 'Practice sharp bottom corners so v stays pointy while u stays rounded.',
  },
  {
    slug: 'letter-w',
    letter: 'W',
    lower: 'w',
    soundLabel: '/w/ as in web',
    phonicsTip: 'Pucker lips into a tight small circle like blowing a kiss, then open smoothly into the vowel.',
    upperStrokeCue: 'Slant down, slant up to the top, slant down again, and slant up to finish—four crisp diagonal strokes.',
    lowerStrokeCue: 'Repeat the four zig-zag diagonals neatly between the middle line and baseline.',
    anchorWords: ['web', 'wind', 'wig', 'water', 'wagon'],
    classroomActivity: 'Chant "down-up-down-up" in rhythm as preschoolers trace W.',
  },
  {
    slug: 'letter-x',
    letter: 'X',
    lower: 'x',
    soundLabel: '/ks/ as in fox',
    phonicsTip: 'Teach /ks/ using ending sounds (fox, box, six) where young ESL learners hear it most clearly.',
    upperStrokeCue: 'Slant from top left to bottom right, lift the pencil, then cross from top right to bottom left.',
    lowerStrokeCue: 'Cross two neat diagonal lines between the middle line and baseline, meeting right at the center.',
    anchorWords: ['fox', 'box', 'six', 'wax', 'x-ray'],
    classroomActivity: 'Pair X tracing with a quick "Find the X" treasure map game on the back of the sheet.',
  },
  {
    slug: 'letter-y',
    letter: 'Y',
    lower: 'y',
    soundLabel: '/j/ as in yarn',
    phonicsTip: 'Start with a high smile-glide /y/ (like yes, yellow) before introducing vowel-y at the end of words.',
    upperStrokeCue: 'Make a small V from the top line to the middle line, then pull straight down from the point to the baseline.',
    lowerStrokeCue: 'Slant down from middle to base, lift pencil, and slant from top right all the way below the baseline.',
    anchorWords: ['yarn', 'yak', 'yellow', 'yo-yo', 'yogurt'],
    classroomActivity: 'Highlight the basement line so kids give lowercase y a long slanted tail.',
  },
  {
    slug: 'letter-z',
    letter: 'Z',
    lower: 'z',
    soundLabel: '/z/ as in zebra',
    phonicsTip: 'Use the /s/ snake hiss and turn on the voice box to buzz like a bee (/zzz/).',
    upperStrokeCue: 'Slide straight across the top, zip diagonally down to the bottom left, and slide straight across the baseline.',
    lowerStrokeCue: 'Zip across the middle line, slant down left, and slide across the baseline in one continuous zig-zag.',
    anchorWords: ['zebra', 'zipper', 'zoo', 'zero', 'zig-zag'],
    classroomActivity: 'Have kids buzz like bees while zipping across the Z lines in one smooth motion.',
  },
];

export interface NumberPageData {
  slug: string;
  num: number;
  word: string;
  rhyme: string;
  mathTip: string;
  countingPrompt: string;
}

export const NUMBER_PAGES: NumberPageData[] = [
  {
    slug: 'number-0',
    num: 0,
    word: 'Zero',
    rhyme: 'Around and around and around you go, that is the way to make a zero!',
    mathTip: 'Show an empty ten-frame alongside full ones so preschoolers grasp that zero means "none" or "empty set".',
    countingPrompt: 'Clap zero times (freeze like a statue!) to make the concept of zero concrete and fun.',
  },
  {
    slug: 'number-1',
    num: 1,
    word: 'One',
    rhyme: 'Top to bottom, then you’re done—you just wrote the number one!',
    mathTip: 'Practice pointing to a single object while saying "one" so students build 1-to-1 correspondence early.',
    countingPrompt: 'Find one red crayon, one nose, and one dot in the ten-frame.',
  },
  {
    slug: 'number-2',
    num: 2,
    word: 'Two',
    rhyme: 'Half a heart says "I love you," add a line and make a two!',
    mathTip: 'Use pairs (two eyes, two shoes, two hands) to help ESL learners connect the spoken word "two" with quantity.',
    countingPrompt: 'Fill the first two boxes of the ten-frame with counters and count aloud: "One, two!"',
  },
  {
    slug: 'number-3',
    num: 3,
    word: 'Three',
    rhyme: 'Around the tree, around the tree—that is the way to make a three!',
    mathTip: 'Remind students to keep both curves facing left; air-tracing "bump, bump" helps prevent backward 3s.',
    countingPrompt: 'Count three fingers and color three squares in the ten-frame.',
  },
  {
    slug: 'number-4',
    num: 4,
    word: 'Four',
    rhyme: 'Down and over, down some more—that is the way to make a four!',
    mathTip: 'Teach 4 as "two and two" using counters so children begin subitizing small groups without recounting.',
    countingPrompt: 'Clap 4 times, jump 4 times, and trace all four rows on the worksheet.',
  },
  {
    slug: 'number-5',
    num: 5,
    word: 'Five',
    rhyme: 'Down and around, then put on a hat—number five looks just like that!',
    mathTip: 'Five fills the entire top row of a ten-frame—an essential benchmark number for kindergarten addition.',
    countingPrompt: 'Show a "high five" hand and notice how one full top row on the ten-frame equals 5.',
  },
  {
    slug: 'number-6',
    num: 6,
    word: 'Six',
    rhyme: 'Down to a loop, six rolls a hoop!',
    mathTip: 'Help students see 6 on a ten-frame as "five on top and one more on the bottom".',
    countingPrompt: 'Count 5 counters on the top row, then add 1 more counter on the second row.',
  },
  {
    slug: 'number-7',
    num: 7,
    word: 'Seven',
    rhyme: 'Across the sky and down from heaven—that is the way to make a seven!',
    mathTip: 'Point out that 7 starts with a flat top roof before slanting diagonally down left.',
    countingPrompt: 'Count 7 objects around the classroom and check them off on the ten-frame.',
  },
  {
    slug: 'number-8',
    num: 8,
    word: 'Eight',
    rhyme: 'Make an S and do not wait, climb back up to make an eight!',
    mathTip: 'Teaching the continuous S-curve (instead of two stacked circles) gives kids smoother handwriting later.',
    countingPrompt: 'Spot 8 as "5 on top + 3 on the bottom" (or 2 empty boxes left in the ten-frame).',
  },
  {
    slug: 'number-9',
    num: 9,
    word: 'Nine',
    rhyme: 'Make a loop and then a line—that is the way to make a nine!',
    mathTip: 'Show that 9 is "almost 10"—just one empty box left in the ten-frame.',
    countingPrompt: 'Count 9 counters in the ten-frame and ask: "How many more to make 10?"',
  },
  {
    slug: 'number-10',
    num: 10,
    word: 'Ten',
    rhyme: 'A straight line down and a zero friend—put them together to make a ten!',
    mathTip: 'Celebrate filling every single box of the ten-frame! Ten is the cornerstone of place value and base-10 math.',
    countingPrompt: 'Count all 10 fingers, fill all 10 ten-frame boxes, and trace 10 with a partner.',
  },
];

export interface SoundBoxPackSeoData {
  slug: string;
  presetId: string;
  title: string;
  seoTitle: string;
  description: string;
  focusSkill: string;
  teachingTip: string;
  wordFamilies: string[];
}

export const SOUND_BOX_PACK_PAGES: SoundBoxPackSeoData[] = [
  {
    slug: 'short-a',
    presetId: 'short-a',
    title: 'Short A CVC Elkonin Sound Boxes',
    seoTitle: 'Short A CVC Elkonin Sound Boxes PDF',
    description:
      'Free printable Short A CVC Elkonin sound boxes worksheet maker featuring cat, hat, bat, mat, and bag with tap dots, audio QR codes, and answer key.',
    focusSkill: 'Short /æ/ CVC blending & segmenting (-at, -ag)',
    teachingTip: 'Have learners push one counter into each box as they say /c/ - /a/ - /t/, then sweep a finger underneath to blend "cat".',
    wordFamilies: ['-at (cat, hat, bat, mat)', '-ag (bag)'],
  },
  {
    slug: 'short-e',
    presetId: 'short-e',
    title: 'Short E CVC Elkonin Sound Boxes',
    seoTitle: 'Short E CVC Elkonin Sound Boxes PDF',
    description:
      'Generate free printable Short E Elkonin sound boxes worksheets for bed, pen, web, net, and bell with optional letter scaffolds and audio QR.',
    focusSkill: 'Short /ɛ/ phoneme segmentation (-ed, -en, -et, -ell)',
    teachingTip: 'Contrast short /ɛ/ (pen) with short /ɪ/ (pin) orally before mapping letters into the three sound boxes.',
    wordFamilies: ['-ed (bed)', '-en (pen)', '-et (net)', '-eb (web)', '-ell (bell)'],
  },
  {
    slug: 'short-i',
    presetId: 'short-i',
    title: 'Short I CVC Elkonin Sound Boxes',
    seoTitle: 'Short I CVC Elkonin Sound Boxes PDF',
    description:
      'Print free Short I CVC Elkonin boxes for pig, wig, bib, bin, and lid. Customize blank or scaffolded boxes, tap dots, and US Letter or A4 PDF.',
    focusSkill: 'Short /ɪ/ CVC phoneme mapping (-ig, -ib, -in, -id)',
    teachingTip: 'Use "Say It, Tap It, Map It": tap the three dots below the boxes first, then write one grapheme per box.',
    wordFamilies: ['-ig (pig, wig)', '-ib (bib)', '-in (bin)', '-id (lid)'],
  },
  {
    slug: 'short-o',
    presetId: 'short-o',
    title: 'Short O CVC Elkonin Sound Boxes',
    seoTitle: 'Short O CVC Elkonin Sound Boxes PDF',
    description:
      'Free Short O Elkonin sound boxes generator with dog, log, pot, mop, and rock. Great for kindergarten phonics centers and ESL small groups.',
    focusSkill: 'Short /ɒ/ phoneme segmenting (-og, -ot, -op, -ock)',
    teachingTip: 'Point out that "ck" in rock makes just one /k/ sound, so both letters share the final sound box.',
    wordFamilies: ['-og (dog, log)', '-ot (pot)', '-op (mop)', '-ock (rock)'],
  },
  {
    slug: 'short-u',
    presetId: 'short-u',
    title: 'Short U CVC Elkonin Sound Boxes',
    seoTitle: 'Short U CVC Elkonin Sound Boxes PDF',
    description:
      'Create free Short U CVC Elkonin sound box worksheets featuring bug, sun, jug, cup, and bus with tap dots, color or B&W art, and audio QR.',
    focusSkill: 'Short /ʌ/ CVC blending & spelling (-ug, -un, -up, -us)',
    teachingTip: 'Turn on "Highlight Vowels" in the generator so students visually spot the middle short-u vowel in every word.',
    wordFamilies: ['-ug (bug, jug)', '-un (sun)', '-up (cup)', '-us (bus)'],
  },
  {
    slug: 'digraphs',
    presetId: 'digraphs',
    title: 'Digraphs (sh, ch, ck, th) Elkonin Sound Boxes',
    seoTitle: 'Digraphs sh ch ck Elkonin Sound Boxes',
    description:
      'Printable Elkonin sound boxes for consonant digraphs (fish, duck, sheep, chick, rock, bell, wash, mouth) teaching that two letters can make one sound.',
    focusSkill: 'Consonant digraphs sh, ch, ck, ll, th (1 box per sound)',
    teachingTip: 'Remind students that sound boxes count SOUNDS, not letters: "fish" has 4 letters but only 3 boxes (/f/ - /i/ - /sh/).',
    wordFamilies: ['sh (fish, sheep, wash)', 'ch (chick)', 'ck (duck, rock)', 'th (mouth)'],
  },
  {
    slug: 'blends',
    presetId: 'blends',
    title: 'Consonant Blends (4-Sound) Elkonin Sound Boxes',
    seoTitle: 'Consonant Blends 4-Box Sound Boxes PDF',
    description:
      'Free 4-box Elkonin sound boxes generator for CCVC and CVCC consonant blends: sled, clap, jump, hand, nest, gift, wind, and truck.',
    focusSkill: 'Initial & final consonant blends (4 phonemes)',
    teachingTip: 'Unlike digraphs, each letter in a blend keeps its own sound—have students stretch /s/-/l/-/e/-/d/ across 4 boxes.',
    wordFamilies: ['CCVC (sled, clap, truck)', 'CVCC (jump, hand, nest, gift, wind)'],
  },
  {
    slug: 'vowel-teams',
    presetId: 'vowel-teams',
    title: 'Vowel Teams (oa, ai, ea, oo, ee) Sound Boxes',
    seoTitle: 'Vowel Teams Elkonin Sound Boxes PDF',
    description:
      'Printable Elkonin sound boxes for long vowel teams (boat, coat, rain, leaf, boot, book, foot, bee) showing two vowels sharing one phoneme box.',
    focusSkill: 'Long vowel teams & digraphs (oa, ai, ea, oo, ee)',
    teachingTip: 'Use the Scaffolded or Blank mode to reinforce that two vowel letters team up inside a single middle sound box.',
    wordFamilies: ['oa (boat, coat)', 'ai (rain)', 'ea (leaf)', 'oo (boot, book, foot)', 'ee (bee)'],
  },
];

export function getLetterPage(slug: string): LetterPageData | undefined {
  return LETTER_PAGES.find((l) => l.slug === slug.toLowerCase());
}

export function getNumberPage(slug: string): NumberPageData | undefined {
  return NUMBER_PAGES.find((n) => n.slug === slug.toLowerCase());
}

export function getSoundBoxPackPage(slug: string): SoundBoxPackSeoData | undefined {
  return SOUND_BOX_PACK_PAGES.find((p) => p.slug === slug.toLowerCase());
}
