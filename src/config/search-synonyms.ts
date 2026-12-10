/**
 * Expandable synonym and spelling-variant dictionary for KinderESL search.
 * Each group contains phrases or words treated as semantically equivalent.
 * Multi-word phrases are normalized and matched across spaces/hyphens.
 */
export const SYNONYM_GROUPS: string[][] = [
  ['connecting dots', 'connect the dots', 'dot to dot', 'dots', 'dot', 'dot marker', 'do a dot'],
  ['finding letters', 'letter hunt', 'find the letter', 'letter recognition', 'alphabet hunt'],
  ['name tracing', 'name writing', 'trace my name', 'custom name'],
  ['pets', 'pet', 'animals', 'animal', 'dog', 'cat', 'puppy', 'kitten', 'farm animals'],
  ['christmas', 'xmas', 'holiday', 'holidays', 'winter', 'santa', 'snowman', 'reindeer'],
  ['games', 'game', 'activities', 'activity', 'interactive', 'smartboard', 'play'],
  ['coloring', 'colouring', 'color', 'colour'],
  ['tracing', 'trace', 'handwriting', 'writing', 'dotted'],
  ['cvc', 'cvc words', 'phonics', 'sound boxes', 'elkonin', 'blending', 'short vowel'],
  ['cut and paste', 'cutting', 'scissors', 'fine motor'],
  ['matching', 'match', 'memory'],
  ['counting', 'count', 'numbers', 'number', 'math', '123', 'numeral', 'numerals'],
  ['letter', 'letters', 'alphabet', 'abc', 'phonics'],
  ['shape', 'shapes', 'geometry'],
  ['flashcards', 'flashcard', 'flash cards', 'picture cards'],
  ['listen', 'listening', 'audio', 'sound', 'pronunciation', 'speaking', 'voice'],
  ['i spy', 'ispy', 'hidden picture', 'visual search'],
  ['odd one out', 'sorting', 'different', 'same or different'],
  ['weather', 'sunny', 'rainy', 'cloudy', 'seasons'],
  ['food', 'fruits', 'vegetables', 'snacks', 'drinks'],
  ['bugs', 'insects', 'ladybug', 'butterfly', 'bee'],
];

/**
 * Words ignored during query tokenization unless they are the only words in the query.
 */
export const STOP_WORDS = new Set([
  'the',
  'a',
  'an',
  'for',
  'of',
  'in',
  'on',
  'to',
  'and',
  'or',
  'with',
  'by',
  'kids',
  'kid',
  'children',
  'child',
  'preschool',
  'kindergarten',
  'worksheet',
  'worksheets',
  'printable',
  'printables',
  'free',
  'pdf',
  'esl',
  'page',
  'pages',
  'sheet',
  'sheets',
]);
