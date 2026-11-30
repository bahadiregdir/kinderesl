import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { neon } from '@neondatabase/serverless';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const WORKSHEETS_JSON_PATH = path.join(ROOT, 'src', 'data', 'worksheets.json');

function loadEnvLocal() {
  const envPath = path.join(ROOT, '.env.local');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
    if (m && !process.env[m[1]]) {
      process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
    }
  }
}

const STEPS_BY_SLUG = {
  'colors-esl-flashcards-preschool': [
    'Print and laminate the 8 Page 1 color flashcards (Full Color works great for wall display; use B&W if students will color the cards first).',
    'Hold up one card at a time, model the color word clearly, and lead a 30-second "Touch something red/blue!" classroom hunt.',
    'Hand out Page 2 so children color the pictures and trace the target words red, yellow, green, and purple.',
    'Close circle time by fanning out the deck and letting partners quiz each other on two favorite colors.',
  ],
  'body-parts-flashcards-and-song': [
    'Introduce head, eyes, ears, mouth, hands, and feet using Page 1 flashcards while pointing to each body part together.',
    'Chant the four-line Page 2 body song slowly with big movements, then speed up one round for playful listening practice.',
    'Play a quick silent-cue check: hold up a card without speaking and see how fast learners point to that part on themselves.',
    'Finish at tables with Page 2 word tracing for head and hands.',
  ],
  'classroom-objects-esl-flashcards': [
    'Pair the 8 Page 1 cards (book, pencil, crayon, bag, chair, table, glue, scissors) with real classroom objects inside a mystery bag.',
    'Pull one real item out at a time, have the group chant "It is a pencil!", and match it to the flashcard on the carpet.',
    'Send learners to desks to complete Page 2 draw-a-line matching between pictures and words (book, pencil, chair, bag).',
    'Keep the cut-apart cards in a morning pocket chart for quick "Bring me a crayon" tidy-up cues.',
  ],
  'preschool-weather-chart-and-cards': [
    'Cut apart the 5 Page 2 weather cards (sunny, cloudy, rainy, windy, snowy) and keep them by your morning circle window.',
    'Invite a daily weather helper to look outside, pick the matching card, and model "Today it is sunny!" for the class to echo.',
    'Place the selected card onto the Page 1 class weather chart (use sticky tack or velcro for daily reuse).',
    'Once or twice a week, print Page 1 for individual binders so children trace the weather sentence frame.',
  ],
  'feelings-cards-for-circle-time': [
    'Present the 6 Page 1 feeling cards one by one and have children make matching faces and posture ("Show me sleepy!").',
    'Tell two or three two-sentence stories (e.g., dropping an ice cream cone) and ask children to point to the matching feeling card.',
    'Distribute Page 2 so students listen to three short situations and circle the correct facial expression.',
    'Leave a set of cut cards near your calm-down corner so non-verbal or beginner ESL learners can point to how they feel.',
  ],
  'esl-circle-time-song-lyric-cards': [
    'Print the 4 Page 1 chant cards on cardstock (Full Color for clear visual cues across the rug) and laminate if reusing daily.',
    'Hold up the matching card before each classroom transition—Hello Time, Weather Look, Tidy Up, and Goodbye Time.',
    'Pair each short chant with consistent hand motions during week one so beginners join in rhythmically before speaking alone.',
    'By week two, hold up the card silently and let the class start the chant independently.',
  ],
  'circle-time-board-day-and-weather': [
    'Cut out the Page 2 pieces—7 days, 12 months, and 5 weather types—for your morning calendar pocket chart or magnetic board.',
    'Guide children to fill the Page 1 sentence frames aloud ("Today is Monday", "The month is...", "The weather is...").',
    'Let a morning helper place the matching cards on the display while classmates clap the syllables of the day and month.',
    'Complete the Page 1 tracing line for "today" during small-group seatwork.',
  ],
  'visual-schedule-cards-preschool': [
    'Review the 8 cut-apart Page 1 routine cards together before the school day starts so children recognize every picture cue.',
    'Arrange the morning sequence on a wall strip or build a two-step First/Next chart using Page 2.',
    'Move a wooden clothespin down one card after each transition and ask, "What did we finish? What comes next?"',
    'Practice tracing the key sequence words first and next on Page 2 with older 4–5 year olds.',
  ],
  'farm-animals-esl-lesson-plan': [
    'Follow the Page 1 20-minute lesson outline: warm up with a quick "What is on the farm?" chant and 4–5 picture cards.',
    'Model each animal name and sound with exaggerated TPR actions ("Cow says moo!") and let learners echo in chorus.',
    'Play a quick sound-guessing round where you make the animal sound and children point to the right farm animal.',
    'Hand out Page 2 draw-a-line matching from animal illustrations to sound words to check independent recall.',
  ],
  'letter-tracing-worksheets-a-to-z': [
    'Print the single focus letter page you are teaching this week (or place pages in dry-erase sleeves for reusable center rotations).',
    'Introduce the picture word at the top first, practice big sky-writing strokes together, and name the directional starting cue.',
    'Have all children touch their crayon to the first uppercase starting dot together before tracing the guided uppercase and lowercase rows.',
    'Invite ready learners to try the independent writing line at the bottom and trace/say the picture word aloud.',
  ],
  'preschool-cutting-practice-strips': [
    'Check scissor posture first: thumbs pointing up ("thumb drives the bus") and the helper hand holding the paper.',
    'Start with Page 1 straight-line strips so beginners build snip-and-slide rhythm from left to right before trying zigzag and curved paths.',
    'Offer Page 2 simple shapes as a second-session challenge where learners turn the paper slowly with their helper hand.',
    'Glue finished shapes onto construction paper for an instant collage check without needing extra prep.',
  ],
  'winter-vocabulary-pack-preschool': [
    'Introduce the 6 Page 1 winter pictures orally first using real winter items or gestures before handing out pencils.',
    'Have children point to and say each picture word aloud while coloring the B&W cards on Page 1 ("Say it, then color it").',
    'On Page 2, guide learners to name the picture prompt beside each line first so they connect meaning to print.',
    'Trace the winter words slowly from top to bottom, pausing between words to stretch hands.',
  ],
  'winter-clothes-esl-word-cards': [
    'Model the 6 cut-apart Page 1 clothing cards alongside exaggerated "putting on" mimes (zip up a coat, pull on boots, wrap a scarf).',
    'Play a lively TPR round: call out "Put on your hat!" without showing the card while learners act out the item.',
    'Hand out Page 2 and ask learners to help Penny the Penguin find and circle only the winter clothes.',
    'Store the Page 1 cards in a center basket for partner memory or "I have... who has?" review.',
  ],
  'valentines-day-preschool-printables': [
    'Start with a short circle talk about what a "kind friend" looks and sounds like in the classroom.',
    'On Page 1, let learners color the hearts, trace the word friend carefully, and share ideas for finishing the sentence frame.',
    'Help ages 3–4 dictate their finishing word while ages 5–6 sound out or copy a kind action word.',
    'Cut out the Page 2 friendship card ("You are a kind friend.") so each child can fold and gift it to a classmate or parent.',
  ],
  'community-helpers-cards-and-match': [
    'Hold up the 6 cut-apart Page 1 helper cards and elicit one concrete job each helper does ("Who helps when there is a fire?").',
    'Act out simple helper clues in circle time and let students hold up or tap the matching helper card.',
    'Complete Page 2 by drawing clean lines from each community helper to their tool (kit, truck, book, bus).',
    'Close with a quick oral check where students name a helper and tool pair aloud.',
  ],
  'shapes-flashcards-and-tracing': [
    'Present the 6 Page 1 shape flashcards (circle, square, triangle, rectangle, heart, star) and trace each outline with fingers in the air.',
    'Send learners on a 60-second classroom shape hunt to touch a real circle, square, or rectangle in the room.',
    'Count corners and straight vs. curved sides together before transitioning to desk work.',
    'Complete Page 2 guided tracing for circle, square, triangle, and rectangle, naming each finished shape aloud.',
  ],
  'farm-animal-bingo-preschool': [
    'Print Board A (Page 1) and Board B (Page 2) on sturdy paper—Full Color makes classroom sets reusable with plastic chips or pom-poms.',
    'Briefly name every farm animal on the grid first so beginner ESL students recognize all pictures before calling begins.',
    'Have every player place their first token on the FREE center square, then call animal names or animal sounds one at a time.',
    'Pause when a child spots three in a row and let them name their three winning animals aloud.',
  ],
  'tpr-classroom-command-cards-esl': [
    'Introduce the 6 Page 1 command cards (stand up, sit down, clap, jump, listen, raise your hand) by modeling each movement clearly.',
    'Show cards silently and say the phrase so beginners can respond physically even before they are ready to speak English.',
    'Invite a student helper to flip a command card for the rest of the circle to act out ("Teacher for 10 seconds").',
    'Finish at tables with Page 2 tracing for stand, sit, clap, and jump.',
  ],
  'beginning-sounds-clip-cards': [
    'Cut out the A–Z cards along the dashed lines (Pages 1–5) and supply wooden clothespins or dry-erase markers.',
    'Model one card aloud: say the picture word slowly, stretch the first sound ("/b/-/b/-ball"), and clip the matching letter.',
    'Use smaller sets of 6–8 familiar letters at a literacy center first rather than placing all 26 cards out at once.',
    'Keep the Page 5 A–Z teacher answer key box handy for quick center checks or place sticker dots on the card backs for self-checking.',
  ],
  'uppercase-lowercase-letter-match': [
    'Quickly flash 6 capital/lowercase partner cards together before handing out pencils so visual anchors are fresh.',
    'Complete Page 1 (A, M, T, S, F, L) first by having learners point to a capital letter, say its sound, and find its lowercase twin with a finger before drawing a line.',
    'Save Page 2 (B, P, D, H, N, K) for a second guided round—call extra attention to look-alike pairs b/d and p/b.',
    'Close by having students trace their matching lines one more time while reading each letter pair aloud.',
  ],
};

async function main() {
  loadEnvLocal();
  const slugs = Object.keys(STEPS_BY_SLUG);
  console.log(`Prepared authentic steps for ${slugs.length} worksheets.`);

  let jsonUpdated = 0;
  if (fs.existsSync(WORKSHEETS_JSON_PATH)) {
    const items = JSON.parse(fs.readFileSync(WORKSHEETS_JSON_PATH, 'utf8'));
    const next = items.map((item) => {
      const steps = STEPS_BY_SLUG[item.slug];
      if (!steps) return item;
      jsonUpdated += 1;
      return {
        ...item,
        teacherNote: {
          ...(item.teacherNote || {}),
          steps,
        },
      };
    });
    fs.writeFileSync(WORKSHEETS_JSON_PATH, `${JSON.stringify(next, null, 2)}\n`, 'utf8');
  }
  console.log(`Updated src/data/worksheets.json entries: ${jsonUpdated}`);

  const dbUrl = process.env.DATABASE_URL?.trim();
  if (!dbUrl) {
    console.log('DATABASE_URL not set; skipping Neon DB update.');
    return;
  }

  const sql = neon(dbUrl);
  let dbUpdated = 0;
  for (const [slug, steps] of Object.entries(STEPS_BY_SLUG)) {
    const stepsJson = JSON.stringify(steps);
    const res = await sql`
      UPDATE worksheets
      SET
        data = jsonb_set(data, '{teacherNote,steps}', ${stepsJson}::jsonb, true),
        updated_at = NOW()
      WHERE slug = ${slug}
      RETURNING slug
    `;
    if (res.length > 0) dbUpdated += 1;
  }
  console.log(`Updated Neon DB worksheet rows: ${dbUpdated}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
