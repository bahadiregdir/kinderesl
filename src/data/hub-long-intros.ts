import type { Worksheet } from '@/types/worksheet';

export interface HubLongIntro {
  whatChildrenLearn: string;
  vocabularyList: string[];
  circleTimeIdeas: string[];
  yearFit: string;
  guideSlug: string;
  guideLabel: string;
}

const TOPIC_INTROS: Record<string, HubLongIntro> = {
  'farm-animals': {
    whatChildrenLearn:
      'Farm animal units give three- to six-year-old ESL learners immediate, high-energy speaking practice because children already recognize animal sounds across languages. By pairing clear barn-animal illustrations with matching, cut-and-paste, and beginning-sound activities, learners build both noun vocabulary and early phonics awareness.',
    vocabularyList: ['cow', 'pig', 'sheep', 'duck', 'chicken', 'horse', 'hen', 'goat', 'barn', 'egg'],
    circleTimeIdeas: [
      'Sound Mystery Bag: Pull a toy farm animal from a cloth bag, make its sound ("Moo!"), and have children name it in English.',
      'Barn Dance Freeze: Move like ducks, horses, or pigs around the rug and freeze when the teacher calls "Nighttime in the barn!"',
      'Audio Check-In: Open our Farm Sound Library board and let helpers tap each animal at 0.75x speed for the class to echo.',
    ],
    yearFit:
      'Farm themes work wonderfully in early fall (September–October) when establishing circle-time participation, or in spring alongside baby animals and life-cycle lessons.',
    guideSlug: 'teaching-farm-animals-esl-preschool',
    guideLabel: 'Teaching Farm Animals ESL Guide',
  },
  winter: {
    whatChildrenLearn:
      'Winter units combine seasonal vocabulary (snow, mittens, coat, snowman) with foundational early math and visual discrimination skills. Counting snowflakes on ten-frames, matching warm winter gear, and sorting winter shapes help preschoolers connect real-world cold-weather clothing to English phrases.',
    vocabularyList: ['snow', 'snowman', 'mittens', 'hat', 'coat', 'boots', 'scarf', 'penguin', 'sled', 'ice'],
    circleTimeIdeas: [
      'Bundle Up Race: Call out winter clothing items ("Put on your mittens!") while children pretend to pull on each piece.',
      'Snowball Ten-Frame Toss: Toss cotton balls onto a floor ten-frame and count how many landed inside.',
      'Winter Weather Check: Pair morning window observations with the Winter & Snow Picture Sound Library.',
    ],
    yearFit:
      'Best taught across December, January, and February when students arrive in coats and boots and can immediately point to real clothing items in class.',
    guideSlug: 'preschool-winter-math-and-vocabulary',
    guideLabel: 'Preschool Winter Math & Vocabulary Guide',
  },
  insects: {
    whatChildrenLearn:
      'Insects and backyard bugs invite close observation, counting spots, and sorting by size or movement. Preschoolers practice distinguishing wings from legs, counting ladybug dots, and naming common garden creatures in short English sentences.',
    vocabularyList: ['bee', 'ant', 'ladybug', 'butterfly', 'bug', 'spider', 'caterpillar', 'leaf', 'web', 'flower'],
    circleTimeIdeas: [
      'Crawl, Buzz, or Fly: Show a bug card and let children buzz like bees, march like ants, or flutter like butterflies.',
      'Ladybug Spot Math: Place black paper dots on two red wings to practice counting up to six and ten.',
      'Magnifying Glass Hunt: Hide bug flashcards around the reading corner for an indoor scavenger hunt.',
    ],
    yearFit:
      'Ideal for spring (April–May) and early summer when insects appear outdoors on playground walks.',
    guideSlug: 'esl-circle-time-routines-preschool',
    guideLabel: 'Preschool ESL Circle Time Routines',
  },
  food: {
    whatChildrenLearn:
      'Food and snack vocabulary gives young ESL learners practical English they can use every single day at snack time and lunch. Sorting fruits, naming drinks, and practicing polite phrases ("Yes, please", "I like apples") turn daily routines into natural language practice.',
    vocabularyList: ['apple', 'banana', 'orange', 'grapes', 'bread', 'milk', 'water', 'cake', 'egg', 'carrot'],
    circleTimeIdeas: [
      'Yum or No Thank You: Hold up food cards and practice polite full-sentence responses.',
      'Color Picnic Sort: Group pretend fruits and snacks onto colored paper plates.',
      'Snack Time Preview: Play three food words from the Sound Library right before opening lunchboxes.',
    ],
    yearFit:
      'Food units fit naturally any month of the year and pair especially well with fall harvest lessons in October and November.',
    guideSlug: '15-free-esl-games-for-preschool-circle-time',
    guideLabel: '15 Free ESL Circle Time Games',
  },
  clothes: {
    whatChildrenLearn:
      'Clothing themes teach nouns children see on themselves every morning while reinforcing color adjectives ("red hat", "blue socks") and action verbs ("put on", "zip up").',
    vocabularyList: ['hat', 'coat', 'shirt', 'pants', 'dress', 'socks', 'shoes', 'mittens', 'scarf', 'zipper'],
    circleTimeIdeas: [
      'Stand Up If You Wear It: Call out a clothing item and color; anyone wearing it stands and waves.',
      'Suitcase Packing: Sort summer shirts and winter coats into two pretend suitcases.',
      'Dressing Chant: Act out pulling on boots, hats, and coats in order before going outside.',
    ],
    yearFit:
      'Great during seasonal transitions in November (winter gear) and April (spring jackets and rain boots).',
    guideSlug: 'esl-circle-time-routines-preschool',
    guideLabel: 'Preschool ESL Circle Time Routines',
  },
  weather: {
    whatChildrenLearn:
      'Weather vocabulary anchors daily morning meetings across the entire school year. Children learn to describe sunny, rainy, cloudy, windy, and snowy days while connecting weather patterns to appropriate clothing.',
    vocabularyList: ['sunny', 'rainy', 'cloudy', 'windy', 'snowy', 'storm', 'rainbow', 'umbrella', 'sun', 'cloud'],
    circleTimeIdeas: [
      'Daily Weather Helper: Assign one student each morning to check the window and tap today’s weather card.',
      'Weather Fingerplay: Tap desks softly for rain, blow gently for wind, and stretch arms wide for sun.',
      'Graph the Week: Track five days of weather with tally marks or picture stickers.',
    ],
    yearFit:
      'Introduced in September as part of daily calendar routines and revisited heavily during winter and spring units.',
    guideSlug: 'esl-circle-time-routines-preschool',
    guideLabel: 'Preschool ESL Circle Time Routines',
  },
  family: {
    whatChildrenLearn:
      'Family and home themes help young learners name the important people in their lives and talk about familiar rooms and routines in gentle, personal English.',
    vocabularyList: ['mom', 'dad', 'baby', 'sister', 'brother', 'grandma', 'grandpa', 'home', 'bed', 'chair'],
    circleTimeIdeas: [
      'Finger Family Song: Introduce each family member on one finger before tracing or matching.',
      'House Drawing Share: Let students draw their home and point to who lives there.',
      'Puppet Greeting: Have a puppet ask "Who is this?" while holding family cards.',
    ],
    yearFit:
      'Usually taught in September or October as a welcoming "All About Me & My Family" unit.',
    guideSlug: 'how-to-teach-name-writing-preschool',
    guideLabel: 'How to Teach Name Writing in Preschool',
  },
  body: {
    whatChildrenLearn:
      'Body parts vocabulary connects directly to movement, songs, and classroom directions. Preschoolers learn to point, count ("two eyes, ten fingers"), and respond to TPR commands without translation.',
    vocabularyList: ['head', 'eyes', 'ears', 'nose', 'mouth', 'hands', 'arms', 'legs', 'feet', 'fingers'],
    circleTimeIdeas: [
      'Teacher Says: Call out "Touch your nose!" or "Wave your hands!" for silent-period friendly comprehension.',
      'Mirror Check: Point to facial features in small hand mirrors while saying each word.',
      'Count Together: Count two eyes, two ears, two hands, and ten fingers.',
    ],
    yearFit:
      'Works best in the first six weeks of preschool ESL alongside basic classroom routines.',
    guideSlug: '15-free-esl-games-for-preschool-circle-time',
    guideLabel: '15 Free ESL Circle Time Games',
  },
  transportation: {
    whatChildrenLearn:
      'Transportation units teach vehicle names alongside motion verbs (drive, fly, sail, stop, go) and simple spatial sorting by land, air, and water.',
    vocabularyList: ['car', 'bus', 'train', 'truck', 'plane', 'boat', 'bike', 'ship', 'van', 'rocket'],
    circleTimeIdeas: [
      'Land, Air, or Water Jump: Tape three zones on the floor and jump into the zone matching the vehicle card.',
      'Red Light, Green Light: Hold up red and green circles while students steer pretend cars.',
      'Sound Match: Imitate a train whistle, plane engine, or bicycle bell for classmates to guess.',
    ],
    yearFit:
      'Popular in winter indoor months (January–February) or spring block-center rotations.',
    guideSlug: '15-free-esl-games-for-preschool-circle-time',
    guideLabel: '15 Free ESL Circle Time Games',
  },
  spring: {
    whatChildrenLearn:
      'Spring themes unite weather changes, plant growth, rainbows, and garden insects. Preschoolers practice color sequences, counting petals and raindrops, and describing outdoor discoveries.',
    vocabularyList: ['flower', 'rain', 'rainbow', 'butterfly', 'chick', 'bunny', 'tree', 'grass', 'sun', 'seed'],
    circleTimeIdeas: [
      'Seed to Flower Stretch: Crouch low like a seed, wiggle like roots, and stretch tall like a blooming flower.',
      'Rainbow Crayon Line-Up: Arrange crayons in rainbow order before coloring.',
      'Spring Walk Checklist: Spot flowers, birds, and leaves outside after circle time.',
    ],
    yearFit:
      'Taught across March, April, and May as weather warms and gardens bloom.',
    guideSlug: 'seasonal-preschool-esl-lesson-plans-fall-halloween-spring',
    guideLabel: 'Seasonal Preschool ESL Lesson Plans',
  },
  summer: {
    whatChildrenLearn:
      'Summer themes focus on sun safety, beach toys, ocean animals, and cool snacks. Worksheets emphasize counting shells, matching pairs, and reviewing key vocabulary from the year.',
    vocabularyList: ['sun', 'beach', 'sand', 'water', 'fish', 'crab', 'hat', 'ice cream', 'boat', 'ball'],
    circleTimeIdeas: [
      'Pack the Beach Bag: Place five real summer items under a towel and guess what is hidden.',
      'Ocean Wave Parachute: Lift a blue scarf up and down like ocean waves.',
      'Summer Review Bingo: Use Picture Bingo cards to review favorite words from the whole year.',
    ],
    yearFit:
      'Ideal for May, June, July, and summer ESL camps.',
    guideSlug: 'seasonal-preschool-esl-lesson-plans-fall-halloween-spring',
    guideLabel: 'Seasonal Preschool ESL Lesson Plans',
  },
  fall: {
    whatChildrenLearn:
      'Fall and autumn units build rich seasonal vocabulary around changing leaves, pumpkins, acorns, and woodland animals while practicing size sorting, pattern completion, and counting.',
    vocabularyList: ['leaf', 'pumpkin', 'acorn', 'tree', 'apple', 'owl', 'squirrel', 'mushroom', 'orange', 'brown'],
    circleTimeIdeas: [
      'Leaf Sorting Tray: Sort paper or real leaves by red, yellow, orange, and brown.',
      'Pumpkin Size Line-Up: Order three paper pumpkins from small to medium to big.',
      'Squirrel Acorn Count: Count five acorns into a basket before tracing numbers.',
    ],
    yearFit:
      'Taught in September, October, and November as autumn colors appear.',
    guideSlug: 'seasonal-preschool-esl-lesson-plans-fall-halloween-spring',
    guideLabel: 'Seasonal Preschool ESL Lesson Plans',
  },
  holidays: {
    whatChildrenLearn:
      'Classroom holiday units keep language learning festive and accessible with clear, friendly illustrations for Halloween, Christmas, Valentine’s Day, and seasonal celebrations.',
    vocabularyList: ['pumpkin', 'bat', 'ghost', 'tree', 'star', 'gift', 'bell', 'heart', 'card', 'candy'],
    circleTimeIdeas: [
      'Holiday Shape Hunt: Spot circles, triangles, and stars on holiday decorations.',
      'Kindness Card Pass: Practice saying "Here you are!" and "Thank you!" during holiday exchanges.',
      'Quiet Whisper Words: Practice new holiday words in a playful whisper voice.',
    ],
    yearFit:
      'Planned 3–4 weeks ahead of October (Halloween), December (Christmas), and February (Valentine’s Day).',
    guideSlug: 'seasonal-preschool-esl-lesson-plans-fall-halloween-spring',
    guideLabel: 'Seasonal Preschool ESL Lesson Plans',
  },
  'community-helpers': {
    whatChildrenLearn:
      'Community helper lessons introduce everyday neighborhood jobs and tools—connecting English nouns with role-play and gratitude.',
    vocabularyList: ['teacher', 'doctor', 'nurse', 'firefighter', 'police', 'baker', 'chef', 'vet', 'bus', 'book'],
    circleTimeIdeas: [
      'Tool Guess: Show a toy thermometer, spoon, or book and match it to the helper.',
      'Classroom Helper Jobs: Rotate line leader, weather reporter, and book helper each week.',
      'Thank-You Drawing: Draw a picture for a school or neighborhood helper.',
    ],
    yearFit:
      'Great in late winter (February–March) or alongside transportation units.',
    guideSlug: 'esl-circle-time-routines-preschool',
    guideLabel: 'Preschool ESL Circle Time Routines',
  },
};

const MONTH_INTROS: Record<string, HubLongIntro> = {
  january: {
    whatChildrenLearn:
      'January opens the winter semester with fresh handwriting routines, winter weather and clothing vocabulary, and foundational number sense from 1 to 10.',
    vocabularyList: ['snow', 'snowman', 'mittens', 'coat', 'penguin', 'cold', 'hat', 'boots', 'one', 'five'],
    circleTimeIdeas: [
      'New Year Name Check: Revisit name tracing strips after winter break to rebuild pencil grip.',
      'Winter Gear Dress-Up: Act out putting on hats, scarves, and mittens in English.',
      'Snowflake Ten-Frame: Count cotton balls onto ten-frames during morning math warm-ups.',
    ],
    yearFit: 'January anchors winter vocabulary and resets calm classroom center routines.',
    guideSlug: 'preschool-winter-math-and-vocabulary',
    guideLabel: 'Preschool Winter Math & Vocabulary Guide',
  },
  february: {
    whatChildrenLearn:
      'February blends kindness and Valentine’s Day shapes with early phonics, beginning sounds, and friendship phrases.',
    vocabularyList: ['heart', 'pink', 'red', 'card', 'friend', 'kind', 'happy', 'star', 'two', 'six'],
    circleTimeIdeas: [
      'Heart Pattern Line: Alternate pink and red paper hearts in ABAB and AABB patterns.',
      'Kindness Greeting Circle: Pass a plush heart and say "Good morning, friend!"',
      'Beginning Sound Match: Pair heart cards with /h/ and /k/ sound boxes.',
    ],
    yearFit: 'February bridges mid-winter themes into early spring literacy.',
    guideSlug: 'cvc-words-list-kindergarten-phonics-guide',
    guideLabel: 'CVC Words & Kindergarten Phonics Guide',
  },
  march: {
    whatChildrenLearn:
      'March welcomes changing spring weather, wind, rain, rainbows, and growing confidence with alphabet tracing and CVC blending.',
    vocabularyList: ['wind', 'rain', 'cloud', 'rainbow', 'kite', 'green', 'flower', 'seed', 'seven', 'eight'],
    circleTimeIdeas: [
      'Wind & Kite Movement: Wave tissue scarves gently for breeze and fast for wind.',
      'Rainbow Color Order: Name all rainbow colors while lining up crayons.',
      'Daily Weather Graph: Record sunny, rainy, and windy days all month.',
    ],
    yearFit: 'March launches spring science and weather observation routines.',
    guideSlug: 'seasonal-preschool-esl-lesson-plans-fall-halloween-spring',
    guideLabel: 'Seasonal Preschool ESL Lesson Plans',
  },
  april: {
    whatChildrenLearn:
      'April focuses on garden life, insects, spring animals, and fine-motor scissor and matching skills.',
    vocabularyList: ['bug', 'bee', 'ladybug', 'butterfly', 'flower', 'bunny', 'egg', 'chick', 'nine', 'ten'],
    circleTimeIdeas: [
      'Bug Movement Freeze: Buzz like bees, march like ants, and flutter like butterflies.',
      'Ladybug Spot Counting: Count spots on wings to practice numbers 1–10.',
      'Spring Scavenger Walk: Spot flowers and leaves outdoors after circle time.',
    ],
    yearFit: 'April is peak spring outdoor-observation and counting-center season.',
    guideSlug: 'ten-frame-counting-activities-preschool-kindergarten',
    guideLabel: 'Ten-Frame Counting Activities Guide',
  },
  may: {
    whatChildrenLearn:
      'May reviews full-year alphabet, CVC phonics, and counting fluency while introducing outdoor nature and early summer concepts.',
    vocabularyList: ['sun', 'tree', 'grass', 'flower', 'bird', 'fish', 'water', 'bike', 'cat', 'dog'],
    circleTimeIdeas: [
      'Alphabet Hop: Hop across letter cards from A to Z while calling out beginning sounds.',
      'Year-End Picture Bingo: Review favorite nouns from every theme studied so far.',
      'Mini-Book Reading: Fold a 4-page CVC mini-book to celebrate independent reading.',
    ],
    yearFit: 'May serves as an encouraging review and celebration month before summer.',
    guideSlug: 'dolch-sight-words-list-preschool-kindergarten',
    guideLabel: 'Dolch Sight Words Guide',
  },
  june: {
    whatChildrenLearn:
      'June transitions into summer vocabulary—sunshine, water, outdoor play, and light review games for camp and home practice.',
    vocabularyList: ['sun', 'hat', 'water', 'beach', 'sand', 'fish', 'boat', 'ball', 'apple', 'ice'],
    circleTimeIdeas: [
      'Beach Bag Memory: Hide five summer objects under a towel and recall each in English.',
      'Sink or Float Guess: Test small plastic toys in a water tub.',
      'Summer Sound Board: Listen to five nature and beach words in 0.75x slow mode.',
    ],
    yearFit: 'June supports end-of-term classrooms and early summer camps.',
    guideSlug: '15-free-esl-games-for-preschool-circle-time',
    guideLabel: '15 Free ESL Circle Time Games',
  },
  july: {
    whatChildrenLearn:
      'July keeps English fresh over summer break with playful animal, food, and outdoor activities that require minimal prep.',
    vocabularyList: ['sun', 'melon', 'ice', 'crab', 'fish', 'swim', 'park', 'kite', 'cup', 'hat'],
    circleTimeIdeas: [
      'Picnic Basket Sort: Sort summer fruits and snacks by color.',
      'Water Dropper Fine Motor: Transfer drops onto laminated number mats.',
      'Listen & Find Game: Play quick 2-minute audio rounds at home or camp.',
    ],
    yearFit: 'July works great for homeschool summer packets and ESL camps.',
    guideSlug: '15-free-esl-games-for-preschool-circle-time',
    guideLabel: '15 Free ESL Circle Time Games',
  },
  august: {
    whatChildrenLearn:
      'August prepares preschoolers for back-to-school routines—pencil grip warm-ups, name recognition, colors, and classroom objects.',
    vocabularyList: ['bag', 'book', 'pencil', 'crayon', 'scissors', 'glue', 'chair', 'table', 'red', 'blue'],
    circleTimeIdeas: [
      'Name Card Hunt: Find your own name card on the circle-time rug.',
      'Supply Show & Tell: Hold up crayons, pencils, and books while repeating each word.',
      'Crayon Grip Check: Warm up fingers with playdough before tracing lines.',
    ],
    yearFit: 'August bridges summer into back-to-school readiness.',
    guideSlug: 'how-to-teach-name-writing-preschool',
    guideLabel: 'How to Teach Name Writing in Preschool',
  },
  september: {
    whatChildrenLearn:
      'September establishes foundational ESL classroom routines, greetings, body parts, basic colors, and starting-dot letter tracing.',
    vocabularyList: ['hello', 'book', 'pencil', 'hand', 'eyes', 'nose', 'apple', 'leaf', 'circle', 'square'],
    circleTimeIdeas: [
      'Greeting Ball Roll: Roll a soft ball and say "Hello! My name is ___."',
      'Teacher Says Body Parts: Point to head, ears, nose, and hands with zero pressure to speak.',
      'Line Tracing Warm-Up: Trace vertical raindrop lines before trying letters.',
    ],
    yearFit: 'September sets the tone for the entire preschool year.',
    guideSlug: 'esl-circle-time-routines-preschool',
    guideLabel: 'Preschool ESL Circle Time Routines',
  },
  october: {
    whatChildrenLearn:
      'October combines autumn harvest vocabulary (pumpkins, leaves, acorns) and friendly Halloween words with counting, shapes, and visual discrimination.',
    vocabularyList: ['pumpkin', 'leaf', 'acorn', 'owl', 'bat', 'ghost', 'cat', 'orange', 'black', 'triangle'],
    circleTimeIdeas: [
      'Pumpkin Shape Face: Use paper circles and triangles to build a friendly pumpkin.',
      'Leaf Color Sort: Match red, yellow, and orange leaves on the rug.',
      'Friendly Ghost Whisper: Repeat October words in soft whisper voices.',
    ],
    yearFit: 'October is one of the highest-engagement thematic months in preschool ESL.',
    guideSlug: 'seasonal-preschool-esl-lesson-plans-fall-halloween-spring',
    guideLabel: 'Seasonal Preschool ESL Lesson Plans',
  },
  november: {
    whatChildrenLearn:
      'November focuses on farm animals, harvest foods, gratitude, and late-autumn clothing as temperatures drop.',
    vocabularyList: ['cow', 'pig', 'duck', 'barn', 'apple', 'carrot', 'coat', 'hat', 'thank you', 'brown'],
    circleTimeIdeas: [
      'Farm Sound Match: Pair barn animal toys with spoken animal names.',
      'Harvest Table Sort: Group fruits and vegetables into "red", "orange", and "green" baskets.',
      'Gratitude Circle: Practice saying "Thank you!" when passing classroom supplies.',
    ],
    yearFit: 'November ties together fall harvest, food, and farm vocabulary.',
    guideSlug: 'teaching-farm-animals-esl-preschool',
    guideLabel: 'Teaching Farm Animals ESL Guide',
  },
  december: {
    whatChildrenLearn:
      'December brings festive Christmas shapes, winter snow vocabulary, pattern matching, and 1–10 counting review.',
    vocabularyList: ['tree', 'star', 'bell', 'gift', 'snow', 'hat', 'mittens', 'red', 'green', 'gold'],
    circleTimeIdeas: [
      'Ornament Pattern String: Arrange paper shapes in ABAB order on a classroom tree.',
      'Jingle Bell Syllables: Shake a bell once per syllable in star (1) and ornament (3).',
      'Winter Clothes Check: Match winter hats and coats before outdoor recess.',
    ],
    yearFit: 'December closes the fall semester with joyful, low-prep printable centers.',
    guideSlug: 'preschool-winter-math-and-vocabulary',
    guideLabel: 'Preschool Winter Math & Vocabulary Guide',
  },
};

const SUBJECT_INTROS: Record<string, HubLongIntro> = {
  alphabet: {
    whatChildrenLearn:
      'Alphabet printables guide three- to six-year-olds from recognizing uppercase and lowercase shapes to tracing with consistent top-to-bottom starting dots and connecting each letter to a clear beginning sound.',
    vocabularyList: ['apple', 'ball', 'cat', 'dog', 'egg', 'fish', 'goat', 'hat', 'igloo', 'sun'],
    circleTimeIdeas: [
      'Air-Write First: Draw giant letters in the sky before touching pencil to paper.',
      'SATPIN Order: Introduce high-utility letters (S, A, T, P, I, N) so children blend real words quickly.',
      'Sound Bag: Pull three small toys starting with the target letter out of a mystery bag.',
    ],
    yearFit: 'Alphabet recognition and tracing run continuously from September through spring.',
    guideSlug: 'how-to-teach-alphabet-tracing-preschool',
    guideLabel: 'How to Teach Alphabet Tracing Guide',
  },
  phonics: {
    whatChildrenLearn:
      'Phonics worksheets move beyond letter names to spoken sounds—practicing beginning sounds, rhyming pairs, short-vowel CVC words, and phoneme segmentation with Elkonin sound boxes.',
    vocabularyList: ['cat', 'hat', 'bat', 'pen', 'net', 'pig', 'wig', 'dog', 'pot', 'sun'],
    circleTimeIdeas: [
      'Say It, Tap It: Tap three fingers for each sound in /k/ - /æ/ - /t/ before reading "cat".',
      'Rhyme Freeze: Clap when two spoken words rhyme (cat/hat) and freeze when they do not.',
      'Clip Card Centers: Use clothespins on beginning-sound cards for fine-motor phonics practice.',
    ],
    yearFit: 'Begins orally in preschool (3–4) and expands into CVC blending in Pre-K and kindergarten (4–6).',
    guideSlug: 'cvc-words-list-kindergarten-phonics-guide',
    guideLabel: 'CVC Words & Kindergarten Phonics Guide',
  },
  'numbers-counting': {
    whatChildrenLearn:
      'Numbers and counting worksheets build one-to-one correspondence, cardinality (knowing the last number counted is the total), ten-frame number sense, and clean numeral formation from 0 to 10.',
    vocabularyList: ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'],
    circleTimeIdeas: [
      'Touch & Count: Place counters in a line and touch each one while counting aloud.',
      'Ten-Frame Flash: Show a ten-frame for two seconds and ask how many dots are filled.',
      'Finger Show: Hold up matching fingers without counting one by one.',
    ],
    yearFit: 'Starts with 1–5 in early fall and builds steadily to 6–10 and teen numbers by spring.',
    guideSlug: 'ten-frame-counting-activities-preschool-kindergarten',
    guideLabel: 'Ten-Frame Counting Activities Guide',
  },
  'shapes-colors': {
    whatChildrenLearn:
      'Shapes and colors printables help young ESL learners describe the world around them using concrete nouns and adjectives ("red circle", "blue triangle") while practicing sorting and visual tracing.',
    vocabularyList: ['circle', 'square', 'triangle', 'rectangle', 'star', 'heart', 'red', 'blue', 'yellow', 'green'],
    circleTimeIdeas: [
      'Classroom Shape Hunt: Point to clocks (circles), doors (rectangles), and windows.',
      'Color Stand-Up: Stand up if you are wearing yellow or holding a blue crayon.',
      'Playdough Shapes: Roll snakes and bend them into triangles and squares.',
    ],
    yearFit: 'Taught heavily in the first two months of preschool and reinforced in seasonal art.',
    guideSlug: 'esl-circle-time-routines-preschool',
    guideLabel: 'Preschool ESL Circle Time Routines',
  },
  vocabulary: {
    whatChildrenLearn:
      'ESL vocabulary packs introduce themed everyday words—animals, food, weather, clothes, classroom supplies, and feelings—using unambiguous illustrations paired with our Picture Sound Library.',
    vocabularyList: ['cow', 'apple', 'sunny', 'hat', 'pencil', 'happy', 'car', 'tree', 'book', 'house'],
    circleTimeIdeas: [
      'Tap & Echo: Play 4–6 words on the Sound Library at 0.75x speed and echo as a group.',
      'Point & Show: Let silent-period learners point to the matching picture card without pressure.',
      'Sentence Frame Swap: Practice "I see a ___" or "I like ___" with rotating flashcards.',
    ],
    yearFit: 'Rotates monthly across seasonal and everyday preschool topics all year.',
    guideSlug: '15-free-esl-games-for-preschool-circle-time',
    guideLabel: '15 Free ESL Circle Time Games',
  },
  'thinking-skills': {
    whatChildrenLearn:
      'Thinking skills worksheets develop early logic, visual discrimination, pattern recognition (ABAB, AABB), shadow matching, and "odd one out" categorization—essential pre-reading and pre-math habits.',
    vocabularyList: ['same', 'different', 'big', 'small', 'pattern', 'next', 'match', 'sort', 'first', 'last'],
    circleTimeIdeas: [
      'Human Pattern Line: Line up students in "stand, sit, stand, sit" or "boy, girl" patterns.',
      'What Doesn’t Belong?: Place three fruits and one shoe on the rug and ask why the shoe is different.',
      'Shadow Guess: Shine a flashlight behind a toy animal so kids guess its silhouette.',
    ],
    yearFit: 'Used year-round in morning table tubs and quiet independent centers.',
    guideSlug: 'esl-circle-time-routines-preschool',
    guideLabel: 'Preschool ESL Circle Time Routines',
  },
};

const ACTIVITY_INTROS: Record<string, HubLongIntro> = {
  tracing: {
    whatChildrenLearn:
      'Tracing activities strengthen tripod pencil grip, wrist stability, and directional stroke habits across pre-writing lines, A–Z letters, and 0–10 numbers.',
    vocabularyList: ['top', 'bottom', 'dot', 'line', 'curve', 'trace', 'pencil', 'crayon', 'start', 'stop'],
    circleTimeIdeas: [
      'Air-Tracing First: Practice the big arm motion before using small finger muscles on paper.',
      'Rainbow Tracing: Trace one large letter three times with three different crayon colors.',
      'Short-Crayon Trick: Use broken or half-size crayons to naturally encourage a tripod grip.',
    ],
    yearFit: 'Used daily from the first week of preschool through kindergarten.',
    guideSlug: 'how-to-teach-alphabet-tracing-preschool',
    guideLabel: 'How to Teach Alphabet Tracing Guide',
  },
  coloring: {
    whatChildrenLearn:
      'Purposeful coloring pages build hand endurance, color vocabulary, and fine-motor control inside clear black outlines without distracting clutter.',
    vocabularyList: ['red', 'blue', 'yellow', 'green', 'orange', 'purple', 'pink', 'brown', 'color', 'crayon'],
    circleTimeIdeas: [
      'Color Dictation: Say "Color the apple red!" to turn coloring into listening comprehension.',
      'Two-Color Choice: Offer just two crayons for 3-year-olds to build focus and naming.',
      'Fast-Finisher Bonus: Let early finishers color the black-and-white line art after tracing.',
    ],
    yearFit: 'Ideal year-round as calm morning work or listening reinforcement.',
    guideSlug: 'esl-circle-time-routines-preschool',
    guideLabel: 'Preschool ESL Circle Time Routines',
  },
  'cut-and-paste': {
    whatChildrenLearn:
      'Cut-and-paste sheets combine bilateral hand coordination (holding paper with one hand while cutting with the other) with phonics sorting, sequencing, and counting.',
    vocabularyList: ['cut', 'scissors', 'glue', 'paste', 'strip', 'line', 'open', 'close', 'stick', 'match'],
    circleTimeIdeas: [
      'Thumbs Up Scissors: Remind learners "thumb on top, elbow tucked in" before cutting.',
      'Dot-Dot-Not-A-Lot: Practice placing one tiny glue dot rather than squeezing puddles.',
      'Cut First, Check, Then Glue: Have kids lay pieces in place before gluing permanently.',
    ],
    yearFit: 'Introduced with straight strips in fall and expanded to shapes and word sorts by spring.',
    guideSlug: 'how-to-teach-name-writing-preschool',
    guideLabel: 'How to Teach Name Writing in Preschool',
  },
  matching: {
    whatChildrenLearn:
      'Matching worksheets build visual scanning, left-to-right eye tracking, and vocabulary connections without requiring students to write full words yet.',
    vocabularyList: ['match', 'same', 'pair', 'line', 'look', 'find', 'picture', 'word', 'sound', 'draw'],
    circleTimeIdeas: [
      'Finger Trace Before Pencil: Have children connect two matching pictures with a finger first.',
      'Say the Pair Aloud: Name both matched pictures ("Cow! Milk!") to reinforce oral English.',
      'Laminated Dry-Erase: Slip matching sheets into page protectors for reusable literacy centers.',
    ],
    yearFit: 'A staple activity across every preschool ESL unit all year.',
    guideSlug: '15-free-esl-games-for-preschool-circle-time',
    guideLabel: '15 Free ESL Circle Time Games',
  },
  counting: {
    whatChildrenLearn:
      'Counting worksheets reinforce one-to-one correspondence, ten-frame organization, and matching spoken English number words to written numerals.',
    vocabularyList: ['count', 'how many', 'one', 'two', 'three', 'four', 'five', 'ten', 'more', 'less'],
    circleTimeIdeas: [
      'Cross-Out Strategy: Teach kids to make one neat pencil mark on each picture as they count.',
      'Counter Match: Place real plastic counters on top of printed pictures before writing the number.',
      'Choral Check: Count together as a class to verify answers.',
    ],
    yearFit: 'Practiced weekly from September through May.',
    guideSlug: 'ten-frame-counting-activities-preschool-kindergarten',
    guideLabel: 'Ten-Frame Counting Activities Guide',
  },
  'odd-one-out': {
    whatChildrenLearn:
      'Odd-one-out sheets sharpen categorization, visual attention, and early reasoning as children explain why three pictures belong together and one does not.',
    vocabularyList: ['same', 'different', 'group', 'circle', 'cross', 'why', 'animal', 'food', 'shape', 'size'],
    circleTimeIdeas: [
      'Three-Plus-One Tray: Place three crayons and one spoon on a tray and ask which is different.',
      'Simple Why Frame: Model "These are animals; this is a hat!" in plain English.',
      'Quick Warm-Up: Use one row as a two-minute morning brain teaser.',
    ],
    yearFit: 'Great for small-group thinking stations and early finishers.',
    guideSlug: 'esl-circle-time-routines-preschool',
    guideLabel: 'Preschool ESL Circle Time Routines',
  },
  flashcards: {
    whatChildrenLearn:
      'Printable flashcards support fast-paced speaking games, memory pairs, wall pocket charts, and take-home vocabulary review.',
    vocabularyList: ['card', 'show', 'say', 'find', 'flip', 'pair', 'listen', 'repeat', 'point', 'game'],
    circleTimeIdeas: [
      'Flash & Whisper: Reveal a card quickly and have the class whisper the word.',
      'Four Corners: Tape four flashcards in room corners and walk to the word called.',
      'QR Audio Pair: Print flashcards with QR codes so parents can play native audio at home.',
    ],
    yearFit: 'Used in every single ESL unit across the year.',
    guideSlug: '15-free-esl-games-for-preschool-circle-time',
    guideLabel: '15 Free ESL Circle Time Games',
  },
  'dot-to-dot': {
    whatChildrenLearn:
      'Connect-the-dots worksheets unite number sequencing (1–10 and 1–20), fine-motor pencil control, and spoken English counting as children reveal and color each hidden picture.',
    vocabularyList: ['one', 'two', 'three', 'five', 'ten', 'twenty', 'dot', 'connect', 'star', 'cat'],
    circleTimeIdeas: [
      'Count Together First: Point and chant 1–10 or 1–20 in English before handing out pencils.',
      'Guess the Picture: Pause halfway at number 5 or 10 and ask students to guess the hidden shape or animal.',
      'Color & Name It: Finish with crayons and a quick partner show-and-tell using the English noun.',
    ],
    yearFit: 'Ideal for number warm-ups, morning tubs, and seasonal units like Christmas and Pets.',
    guideSlug: 'esl-circle-time-routines-preschool',
    guideLabel: 'Preschool ESL Circle Time Routines',
  },
};

const AGE_INTROS: Record<string, HubLongIntro> = {
  '3-4': {
    whatChildrenLearn:
      'Materials for ages 3–4 prioritize large targets, simple 1-step instructions, pre-writing paths, basic counting 1–5, and joyful exposure to core English nouns.',
    vocabularyList: ['apple', 'ball', 'cat', 'dog', 'sun', 'red', 'blue', 'circle', 'one', 'three'],
    circleTimeIdeas: [
      'Keep Sit-Down Short: Pair 3–5 minutes of paper tracing with movement songs.',
      'Dabber & Sticker Friendly: Let 3-year-olds stamp dot markers or peel stickers onto targets.',
      'Point Before Speaking: Honor silent-period comprehension with pointing games.',
    ],
    yearFit: 'Designed for first-year nursery and preschool classrooms.',
    guideSlug: 'esl-circle-time-routines-preschool',
    guideLabel: 'Preschool ESL Circle Time Routines',
  },
  '4-5': {
    whatChildrenLearn:
      'Ages 4–5 Pre-K resources bridge into A–Z letter formation, beginning phonics sounds, scissor cutting strips, ten-frame counting to 10, and simple sentence frames.',
    vocabularyList: ['hat', 'pig', 'rain', 'snow', 'cow', 'square', 'triangle', 'five', 'eight', 'ten'],
    circleTimeIdeas: [
      'Independent Centers: Rotate 4-year-olds through tracing, cutting, and matching tubs.',
      'Beginning Sound Sort: Sort picture cards by initial /s/, /a/, /t/, /p/ sounds.',
      'Name Strip Daily Sign-In: Trace their own name upon arriving each morning.',
    ],
    yearFit: 'Core Pre-K progression preparing learners for kindergarten.',
    guideSlug: 'how-to-teach-alphabet-tracing-preschool',
    guideLabel: 'How to Teach Alphabet Tracing Guide',
  },
  '5-6': {
    whatChildrenLearn:
      'Ages 5–6 kindergarten printables focus on independent handwriting on standard lines, CVC word blending, Elkonin sound boxes, sight-word reading, and numbers to 10–20.',
    vocabularyList: ['cat', 'bed', 'pig', 'dog', 'bug', 'fish', 'ship', 'ten', 'read', 'write'],
    circleTimeIdeas: [
      'Tap & Map CVC Words: Segment 3-sound words in Elkonin boxes before writing.',
      'Read & Illustrate: Decode short CVC phrases and draw matching pictures.',
      'Make-10 Partner Games: Use ten-frames to spot number pairs that add up to 10.',
    ],
    yearFit: 'Supports full kindergarten literacy and early math milestones.',
    guideSlug: 'cvc-words-list-kindergarten-phonics-guide',
    guideLabel: 'CVC Words & Kindergarten Phonics Guide',
  },
};

export function getHubLongIntro(
  kind: 'topic' | 'month' | 'subject' | 'activity' | 'age',
  slug: string
): HubLongIntro | undefined {
  const key = slug.toLowerCase();
  if (kind === 'topic') return TOPIC_INTROS[key];
  if (kind === 'month') return MONTH_INTROS[key];
  if (kind === 'subject') return SUBJECT_INTROS[key];
  if (kind === 'activity') return ACTIVITY_INTROS[key];
  if (kind === 'age') return AGE_INTROS[key];
  return undefined;
}

export function rankRelatedWorksheets(
  currentList: Worksheet[],
  allWorksheets: Worksheet[],
  limit = 4
): Worksheet[] {
  const excludedSlugs = new Set(currentList.map((w) => w.slug));
  const topicCounts = new Map<string, number>();
  const subjectCounts = new Map<string, number>();
  const activityCounts = new Map<string, number>();

  for (const ws of currentList) {
    subjectCounts.set(ws.subject, (subjectCounts.get(ws.subject) || 0) + 1);
    for (const t of ws.topics || []) {
      topicCounts.set(t, (topicCounts.get(t) || 0) + 1);
    }
    for (const a of ws.activityTypes || []) {
      activityCounts.set(a, (activityCounts.get(a) || 0) + 1);
    }
  }

  const scored = allWorksheets
    .filter((w) => !excludedSlugs.has(w.slug))
    .map((w) => {
      let score = 0;
      score += (subjectCounts.get(w.subject) || 0) * 3;
      for (const t of w.topics || []) {
        score += (topicCounts.get(t) || 0) * 4;
      }
      for (const a of w.activityTypes || []) {
        score += (activityCounts.get(a) || 0) * 2;
      }
      return { ws: w, score };
    });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.ws);
}
