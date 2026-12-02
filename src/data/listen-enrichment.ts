export interface ListenThemeEnrichment {
  slug: string;
  circleTimeIntro: string;
  sentencePattern: (label: string) => string;
  activities: string[];
  topicSlugs: string[];
}

const ENRICHMENT_MAP: Record<string, ListenThemeEnrichment> = {
  farm: {
    slug: 'farm',
    circleTimeIntro:
      'Open this Farm Animals audio board on your classroom screen or tablet during morning circle time. Tap each animal card once at normal speed, then switch to 0.75x slow mode so beginners hear the crisp initial and final consonant sounds before repeating the animal name together.',
    sentencePattern: (label) => `I see a ${label.toLowerCase()} on the farm.`,
    activities: [
      'Animal Sound & Echo: Play one farm card silently on your phone, act out the animal sound ("Moo!", "Quack!"), and have students tap the matching picture on the board.',
      'Listen & Find Relay: Turn on Listen & Find mode and invite two learners up to the smartboard to point to the animal they hear.',
      'Barn Sorting Circle: Pair the audio board with printed farm flashcards and sort animals into "two legs" versus "four legs" while saying each sentence frame aloud.',
    ],
    topicSlugs: ['farm-animals'],
  },
  cvc: {
    slug: 'cvc',
    circleTimeIntro:
      'Use the CVC Phonics audio board to bridge spoken vocabulary and early reading. Before showing letters on paper, play each short-vowel picture word at 0.75x speed so learners hear all three individual sounds cleanly and connect the spoken word to a familiar object.',
    sentencePattern: (label) => `Say and tap the sounds in ${label.toLowerCase()}.`,
    activities: [
      'Say It, Tap It: Play a CVC card, clap three times for the beginning, middle vowel, and ending sound, then repeat the blended word.',
      'Middle Vowel Stand-Up: Call out a target vowel such as short /æ/; play random cards and have children stand up only when they hear that vowel.',
      'QR Listening Center: Print CVC Elkonin sound boxes with the QR code so small groups can check their own pronunciation independently.',
    ],
    topicSlugs: ['farm-animals', 'food'],
  },
  animals: {
    slug: 'animals',
    circleTimeIntro:
      'This Animals & Bugs sound board brings together pets, woodland creatures, ocean life, and backyard insects in one place. Use it to build everyday noun vocabulary alongside simple action verbs like hop, swim, fly, and crawl during preschool ESL warm-ups.',
    sentencePattern: (label) => `Look at the ${label.toLowerCase()}; it can move!`,
    activities: [
      'Habitat Sort: Ask learners to listen to each card and group the animals into "water", "land", or "sky" corners of the rug.',
      'Move Like the Animal: Play an audio card and have the whole circle move like that creature for five seconds before freezing.',
      'Big vs Small Compare: Pick any two cards on the board and practice saying "The ___ is big, and the ___ is small."',
    ],
    topicSlugs: ['insects', 'farm-animals'],
  },
  food: {
    slug: 'food',
    circleTimeIntro:
      'Food and snack words are among the most motivating topics for young ESL learners because children encounter them at snack time every day. Play three to five cards before snack break and model polite sharing phrases alongside each picture.',
    sentencePattern: (label) => `I like ${label.toLowerCase()}, please!`,
    activities: [
      'Yum or Yuck Thumbs: Tap a food card and let students show thumbs up ("I like ___") or thumbs sideways ("No thank you") in a friendly circle.',
      'Grocery Basket Memory: Play four food cards in Play All mode, hide the screen, and ask children which foods were in the basket.',
      'Color & Food Match: Name a color ("Find something red!") and let learners tap the matching fruit or snack on the board.',
    ],
    topicSlugs: ['food'],
  },
  winter: {
    slug: 'winter',
    circleTimeIntro:
      'Introduce Winter & Snow vocabulary during cold-weather morning meetings when children are already wearing hats, mittens, and boots. Hearing the spoken words alongside clear illustrations helps ESL beginners connect seasonal clothing and weather words to real life.',
    sentencePattern: (label) => `In winter, I see a ${label.toLowerCase()}.`,
    activities: [
      'Bundle Up Pantomime: Tap a winter clothing card and pretend to zip, pull on, or wrap that item while repeating the word.',
      'Snowflake Count & Listen: Pair Listen & Find with ten-frame counters so students place one cotton ball down each time they identify a winter card.',
      'Cold vs Warm Sort: Contrast winter cards with summer clothing or sunny weather cards to build antonym pairs.',
    ],
    topicSlugs: ['winter', 'weather', 'clothes'],
  },
  classroom: {
    slug: 'classroom',
    circleTimeIntro:
      'Classroom Objects are essential survival vocabulary for the first month of preschool ESL. Instead of translating directions, tap the pencil, scissors, glue, or book card on the board while holding up the real object so children link sound, picture, and action.',
    sentencePattern: (label) => `Please pass me the ${label.toLowerCase()}.`,
    activities: [
      'Touch & Show Desk Check: Play a classroom card and ask students to hold up that exact supply from their table caddy.',
      'What Is Missing?: Show five classroom cards, have children close their eyes, name four, and guess the missing supply.',
      'Cleanup Chant: Use Play All mode before transitioning to centers and ask children to tidy each item as it is spoken.',
    ],
    topicSlugs: ['community-helpers'],
  },
  weather: {
    slug: 'weather',
    circleTimeIntro:
      'Make this Weather & Sky board part of your daily calendar routine. Look out the classroom window together, ask "How is the weather today?", and let a helper tap the matching weather card so the whole class hears and repeats the phrase.',
    sentencePattern: (label) => `Look outside—it is ${label.toLowerCase()} today!`,
    activities: [
      'Weather Reporter Helper: Pick one daily meteorologist to tap today’s weather and lead the class echo at 0.75x and normal speed.',
      'Rainy Day Movement: Tap cards rapidly—students wiggle fingers like rain, spin like wind, or stretch arms wide like the sun.',
      'Dress for the Weather: Pair each weather card with a matching clothing card ("It is rainy, bring an umbrella!").',
    ],
    topicSlugs: ['weather', 'winter', 'spring'],
  },
  body: {
    slug: 'body',
    circleTimeIntro:
      'Body Parts vocabulary pairs naturally with movement and Total Physical Response (TPR). Use this audio board before singing "Head, Shoulders, Knees, and Toes" so ESL beginners hear each word clearly isolated before speeding up in a song.',
    sentencePattern: (label) => `Touch your ${label.toLowerCase()}!`,
    activities: [
      'Teacher Says (TPR): Play a body-part card and have children point to that part on themselves without speaking first—great for silent-period learners.',
      'Monster Drawing Dictation: Tap a body-part card plus a number ("Two eyes! Three hands!") and let pairs draw a silly monster.',
      'Mirror Partner Check: Have partners face each other, listen to the board, and point to their own nose, ears, or hands.',
    ],
    topicSlugs: ['body'],
  },
  clothes: {
    slug: 'clothes',
    circleTimeIntro:
      'Children notice what their classmates are wearing every morning, making Clothes an easy win for daily ESL conversation. Play the clothing cards during morning greetings and ask students to stand up if they are wearing that color or item.',
    sentencePattern: (label) => `I am wearing a ${label.toLowerCase()}.`,
    activities: [
      'Stand Up If You Wear It: Tap a clothing card ("hat", "socks", "shirt") and invite anyone wearing it to wave.',
      'Packing a Suitcase: Use Listen & Find to pick four clothes for a sunny trip or a snowy trip.',
      'Laundry Line Match: Clip paper clothing cutouts onto a string in the exact order heard in Play All mode.',
    ],
    topicSlugs: ['clothes', 'winter'],
  },
  transport: {
    slug: 'transport',
    circleTimeIntro:
      'Vehicles capture preschool attention immediately. Use the Transportation audio board to practice vehicle nouns alongside simple prepositions and verbs ("drive", "fly", "sail", "ride") during morning circle or block-center play.',
    sentencePattern: (label) => `Let’s ride in the ${label.toLowerCase()}!`,
    activities: [
      'Land, Air, or Water: Play each vehicle card and have children steer a wheel (land), spread wings (air), or paddle (water).',
      'Red Light, Green Light Sounds: Tap a transport card when holding up green, and freeze when you pause the audio.',
      'Block City Parking: Place printed transport cards on block roads and park toy vehicles on the matching word.',
    ],
    topicSlugs: ['transportation'],
  },
  household: {
    slug: 'household',
    circleTimeIntro:
      'Home & Household vocabulary helps children talk about their rooms, furniture, and everyday family spaces in English. Pair these audio cards with dollhouse props or room posters so learners connect familiar home objects to clear English pronunciation.',
    sentencePattern: (label) => `There is a ${label.toLowerCase()} in my house.`,
    activities: [
      'Room Detective: Tap an object and ask whether it belongs in the bedroom, kitchen, or living room.',
      'Hide the Toy Mouse: Use flashcards from the board and ask "Is the mouse under the bed or on the table?"',
      'Home Draw & Label: Have students pick their favorite three household cards, listen twice, and draw them in a simple house outline.',
    ],
    topicSlugs: ['family'],
  },
  feelings: {
    slug: 'feelings',
    circleTimeIntro:
      'Teaching Feelings & Emotions gives preschoolers the English words they need to express themselves safely in class. Use this board during morning check-in so even shy or silent-period learners can tap the face that matches how they feel.',
    sentencePattern: (label) => `Today I feel ${label.toLowerCase()}.`,
    activities: [
      'Morning Check-In Tap: Invite each child to point to or tap the emotion card that matches their mood as they arrive.',
      'Emotion Mirror Faces: Play an audio card and hold up small mirrors so children practice making the matching facial expression.',
      'Story Character Check: Pause a picture book and ask "How does the bear feel?" while tapping the matching card.',
    ],
    topicSlugs: ['family', 'body'],
  },
  helpers: {
    slug: 'helpers',
    circleTimeIntro:
      'Community Helpers connect English vocabulary to real people children see in their neighborhood—doctors, teachers, firefighters, and bakers. Use this board before role-play centers so learners hear clear pronunciation for each job title.',
    sentencePattern: (label) => `The ${label.toLowerCase()} helps our town.`,
    activities: [
      'Who Uses This Tool?: Hold up a toy stethoscope, book, or hat and ask students to tap the helper who uses it.',
      'Thank-You Card Corner: Let learners choose one helper from the board, listen to the word, and draw a thank-you picture.',
      'Classroom Job Parade: Act out a helper’s daily job silently while classmates guess by tapping the audio card.',
    ],
    topicSlugs: ['community-helpers'],
  },
  routines: {
    slug: 'routines',
    circleTimeIntro:
      'Daily Routines vocabulary powers smooth classroom transitions—lining up, washing hands, eating lunch, reading, and cleaning up. Play the matching card right before a transition so children hear the English phrase in context every single day.',
    sentencePattern: (label) => `Now it is time to ${label.toLowerCase()}.`,
    activities: [
      'First, Next, Then Timeline: Pick three routine cards from the board to show your morning schedule in order.',
      'Silent Charades Transition: Tap a routine card quietly for one helper to act out while the class guesses the transition.',
      'Home Bedtime Sequence: Send the QR link home so parents and children can review morning and bedtime steps together.',
    ],
    topicSlugs: ['family'],
  },
  nature: {
    slug: 'nature',
    circleTimeIntro:
      'Take English outside with the Nature & Outdoors sound board. Before a nature walk or playground hunt, preview five cards at 0.75x speed so children know how to name trees, rocks, grass, clouds, and flowers when they spot them outdoors.',
    sentencePattern: (label) => `I found a ${label.toLowerCase()} outside!`,
    activities: [
      'Playground Scavenger Checklist: Print an I Spy sheet with matching nature words and check off each item found outdoors.',
      'Living vs Non-Living Sort: Listen to each card and decide whether it grows (tree, flower) or does not grow (rock, mountain).',
      'Nature Collage Talk: Glue real fallen leaves or pebbles onto paper and practice saying "This is a ___."',
    ],
    topicSlugs: ['spring', 'summer', 'fall'],
  },
  shapes: {
    slug: 'shapes',
    circleTimeIntro:
      'Shapes are one of the fastest ways to combine early math with English speaking. Tap each shape card on the board, trace its outline in the air with two fingers, and challenge preschoolers to spot that same shape somewhere in the classroom.',
    sentencePattern: (label) => `It is a ${label.toLowerCase()}!`,
    activities: [
      'Classroom Shape Hunt: Play one shape card and give learners ten seconds to point to a real clock (circle) or window (rectangle).',
      'Playdough Shape Stamp: Roll playdough flat and form each shape as its audio card plays.',
      'Shape & Color Combo: Combine with color words—"Draw a yellow circle! Trace a blue square!"',
    ],
    topicSlugs: ['winter'],
  },
  spring: {
    slug: 'spring',
    circleTimeIntro:
      'Spring & Garden vocabulary celebrates rain, rainbows, flowers, butterflies, and baby chicks. Use this board during March and April circle time to introduce nature cycles alongside colorful spring craft and tracing sheets.',
    sentencePattern: (label) => `In spring, I can see a ${label.toLowerCase()}.`,
    activities: [
      'Rainbow Color Order: Tap the rainbow and flower cards, then line up crayons in rainbow order.',
      'Butterfly Life Cycle Stretch: Curl up like a caterpillar, freeze in a cocoon, and flutter like a butterfly when you play the card.',
      'Garden Counting: Pair spring flashcards with ten-frames to count flowers, raindrops, or bunnies.',
    ],
    topicSlugs: ['spring', 'insects', 'weather'],
  },
  summer: {
    slug: 'summer',
    circleTimeIntro:
      'Summer & Beach words bring bright energy to end-of-year ESL lessons and summer camp groups. Tap the cards to preview sun, sand, shells, and beach toys before playing matching games or packing a pretend beach bag.',
    sentencePattern: (label) => `Let’s bring a ${label.toLowerCase()} to the beach.`,
    activities: [
      'Beach Bag Memory Game: Play five summer cards and ask students to recall what is packed in the beach bag.',
      'Sink or Float Guess: Hold up small toy props matching the board and guess whether each sinks or floats in a water bin.',
      'Sunny vs Rainy Sort: Compare summer beach items with rainy-day gear.',
    ],
    topicSlugs: ['summer', 'weather'],
  },
  fall: {
    slug: 'fall',
    circleTimeIntro:
      'Fall & Autumn vocabulary pairs leaves, pumpkins, acorns, owls, and squirrels with crisp autumn counting and sorting activities. Use this board in September and October circle time to build rich seasonal English phrases.',
    sentencePattern: (label) => `In fall, I see an ${label.toLowerCase()}.`,
    activities: [
      'Leaf Color & Size Sort: Listen to the fall cards, then sort paper leaves by big/small and red/yellow/orange.',
      'Squirrel Acorn Count: Hide paper acorns around the rug and count how many each squirrel collects.',
      'Forest Animal Freeze: Act like an owl or squirrel when the matching audio plays.',
    ],
    topicSlugs: ['fall', 'nature'],
  },
  halloween: {
    slug: 'halloween',
    circleTimeIntro:
      'Keep October ESL lessons friendly and playful with these Halloween picture audio cards—featuring cute pumpkins, bats, ghosts, and candy. Preview the words at 0.75x speed before singing counting chants or playing Picture Bingo.',
    sentencePattern: (label) => `Boo! It is a friendly ${label.toLowerCase()}.`,
    activities: [
      'Friendly Ghost Whisper: Repeat each Halloween word in a silly whisper voice, then in a regular voice.',
      'Pumpkin Face Shapes: Pair Halloween cards with shapes ("Draw triangle eyes on the pumpkin!").',
      'Trick-or-Treat Bag Sort: Use Listen & Find to drop matching picture cards into a paper treat bag.',
    ],
    topicSlugs: ['holidays', 'fall'],
  },
  christmas: {
    slug: 'christmas',
    circleTimeIntro:
      'Celebrate December classroom themes with clear, cheerful Christmas vocabulary—trees, bells, stars, gifts, and stockings. Use Play All mode during craft prep or pair the QR code with holiday coloring and counting sheets.',
    sentencePattern: (label) => `Look at the shiny ${label.toLowerCase()}!`,
    activities: [
      'Decorate the Tree: Print a blank tree outline and let students draw or glue ornaments as you tap each card.',
      'Jingle Bell Echo: Shake a classroom bell once for each syllable in gift (1), star (1), and ornament (3).',
      'Gift Box Guess: Hide a small prop in a gift bag and have learners guess by tapping the matching card.',
    ],
    topicSlugs: ['holidays', 'winter'],
  },
  valentines: {
    slug: 'valentines',
    circleTimeIntro:
      'February Valentine’s Day cards focus on kindness, hearts, cards, and friendly classroom sharing. Use this compact audio board to teach polite friendship phrases ("Here is a card for you!", "Thank you!") alongside heart pattern sheets.',
    sentencePattern: (label) => `Happy Valentine’s Day! Here is a ${label.toLowerCase()}.`,
    activities: [
      'Kindness Card Exchange: Have pairs practice saying "Thank you!" while handing over a heart or card picture.',
      'Heart Pattern Line: Alternate red and pink hearts while naming each Valentine card on the board.',
      'Sound & Match: Use Listen & Find with printed Valentine clip cards in a small literacy center.',
    ],
    topicSlugs: ['holidays'],
  },
};

export function getListenThemeEnrichment(slug: string): ListenThemeEnrichment | undefined {
  return ENRICHMENT_MAP[slug.toLowerCase()];
}

export function isListenThemeIndexable(slug: string, cardCount: number): boolean {
  const hasCustom = Boolean(getListenThemeEnrichment(slug));
  return cardCount >= 8 || hasCustom;
}
