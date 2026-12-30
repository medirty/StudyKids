import type { ToyMeta } from '../core/types';

// What the menus need to know about each toy, without loading its code (src/content/toyCode.ts loads that on open).
// Toys are listed here explicitly. The order is the order kids see: easiest first (Cambridge progression), left to right, then down.
export const META = {
  count20: {
    id: 'count20', subject: 'math', strand: 'number', stages: [1, 2, 3], title: 'Counting Jar', icon: '🍎',
    objective: {
      1: 'Count, recognise and estimate up to 20.',
      2: 'Count and estimate up to 100, and recognise small groups without counting.',
      3: 'Build numbers up to 1000 from hundreds, tens and ones, and estimate amounts using a jar of 100.',
    },
  },
  placeValue: {
    id: 'placeValue', subject: 'math', strand: 'number', stages: [1, 2, 3, 4, 5, 6], title: 'Place Value Blocks', icon: '🧱',
    objective: {
      1: 'Build teen numbers from a ten and ones, compare and order numbers to 20 and use ordinal numbers.',
      2: 'Understand tens and ones, regroup, compare, order and round 2-digit numbers to the nearest 10.',
      3: 'Understand hundreds, tens and ones in numbers up to 1000, and compare, multiply by 10 and round them.',
      4: 'Work with thousands and negative numbers, multiply and divide by 10 and 100, and round big numbers.',
      5: 'Understand tenths and hundredths, and multiply and divide by 10, 100 and 1000.',
      6: 'Understand thousandths, shift digits when multiplying and dividing, and round decimals.',
    },
  },
  numberLine: {
    id: 'numberLine', subject: 'math', strand: 'number', stages: [1, 2, 3, 4, 5, 6], title: 'Number Line Hops', icon: '🐸',
    objective: {
      1: 'Add and subtract small numbers by hopping forwards and backwards along a number line up to 20.',
      2: 'Find the difference between two 2-digit numbers by building a bridge in tens and ones.',
      3: 'Add and subtract with 3-digit numbers by planning jumps of 100, 10 and 1 to reach a number.',
      4: 'Hop in thousands, cross zero on the number line and estimate sums by rounding first.',
      5: 'Add and subtract with negative numbers and estimate with thousands on a number line.',
      6: 'Hop in decimal steps, cross zero and estimate with big numbers on a number line.',
    },
  },
  moneyShop: {
    id: 'moneyShop', subject: 'math', strand: 'number', stages: [1, 2, 3], title: 'Money Shop', icon: '🪙',
    objective: {
      1: 'Recognise coins and notes and say how much each is worth.',
      2: 'Count coins and notes, compare amounts, and pay an exact price.',
      3: 'Add prices, work out change, and write money with a decimal point.',
    },
  },
  patterns: {
    id: 'patterns', subject: 'math', strand: 'number', stages: [1, 2, 3], title: 'Patterns & Sequences', icon: '🔢',
    objective: {
      1: 'Tell odd from even numbers by making pairs, and say what comes next in a repeating picture pattern.',
      2: 'Know odd and even numbers, and extend and describe number patterns that count on or back in 2s, 5s and 10s.',
      3: 'Sort even and odd numbers, use a picture for an unknown number, and find the rule of a pattern that grows or shrinks by the same amount.',
    },
  },
  fractions: {
    id: 'fractions', subject: 'math', strand: 'number', stages: [1, 2, 3, 4, 5, 6], title: 'Fraction Pizza', icon: '🍕',
    objective: {
      1: 'Cut shapes into equal parts, find halves and half of a number, and see that two halves make a whole.',
      2: 'Understand halves and quarters, find a half, a quarter and three quarters of a number, and compare them.',
      3: 'Understand fractions of a whole and of a group, find equal fractions, and add, take away and compare fractions.',
      4: 'See that more parts means smaller parts, find equal fractions and unit fractions of numbers, and add, take away and compare fractions.',
      5: 'Share into fractions, find fractions of numbers, use mixed numbers, and add and take away fractions with different bottom numbers.',
      6: 'Use improper fractions, write fractions in simplest form, and add, take away, multiply and divide fractions.',
    },
  },
  multiply: {
    id: 'multiply', subject: 'math', strand: 'number', stages: [2, 3, 4], title: 'Times Tables', icon: '✖️',
    objective: 'See multiplication as repeated addition and arrays, learn the times tables, swap and split factors, and multiply three numbers.',
  },
  shareGroup: {
    id: 'shareGroup', subject: 'math', strand: 'number', stages: [2, 3], title: 'Share & Group', icon: '🍪',
    objective: 'See division as sharing into equal groups and as grouping, link it to multiplication, and divide numbers up to 100 by 2 to 5.',
  },
  bigMultiply: {
    id: 'bigMultiply', subject: 'math', strand: 'number', stages: [3], title: 'Big Multiply', icon: '🧮',
    objective: 'Multiply numbers up to 100 by 2, 3, 4 or 5 by splitting them into tens and ones.',
  },
  shapes: {
    id: 'shapes', subject: 'math', strand: 'geometry', stages: [1, 2, 3, 4, 5, 6], title: 'Shape Spotter', icon: '🔺',
    objective: {
      1: 'Recognise and name flat and solid shapes, and say simple things about their sides, corners and faces.',
      2: 'Count the sides and corners of flat shapes, the parts of a circle, and the faces, edges and corners of solids.',
      3: 'Tell regular from irregular polygons, and name and describe solid shapes from their pictures.',
      4: 'Join shapes to make new ones, tile a surface, find the flat faces of solids and match nets to solids.',
      5: 'Sort triangles by their sides, picture solids in different positions and spot nets of a cube.',
      6: 'Classify quadrilaterals, name the parts of a circle, build compound solids and match nets to solids.',
    },
  },
  clock: {
    id: 'clock', subject: 'math', strand: 'geometry', stages: [1, 2, 3, 4], title: 'Tick-Tock Time', icon: '🕒',
    objective: {
      1: "Read and show o'clock and half past.",
      2: 'Read and show time to five minutes on analogue and digital clocks.',
      3: 'Read and show time to five minutes, past and to, on analogue and 12-hour digital clocks.',
      4: 'Read and show time on 12-hour and 24-hour clocks.',
    },
  },
  timeTrip: {
    id: 'timeTrip', subject: 'math', strand: 'geometry', stages: [1, 2, 3], title: 'Time Trip', icon: '📅',
    objective: {
      1: 'Use the language of time (before, after, quicker, longer) and say the days of the week and the months in order.',
      2: 'Put units of time in order, know how many make the next unit, and read a calendar.',
      3: 'Choose the best unit of time, tell a time from a length of time, find an end time, and read a timetable.',
    },
  },
  measureIt: {
    id: 'measureIt', subject: 'math', strand: 'geometry', stages: [1, 2, 3], title: 'Measure It', icon: '📏',
    objective: {
      1: 'Use the words for length, mass and capacity (longer, heavier, holds more) and pick the tool to measure each.',
      2: 'Measure and draw lines with a ruler, read a scale, and know that mass is how much stuff and capacity is the most a container holds.',
      3: 'Estimate and measure in cm, m, km, g, kg, ml and l, choose the best unit and tool, and read scales.',
    },
  },
  areaPerimeter: {
    id: 'areaPerimeter', subject: 'math', strand: 'geometry', stages: [3], title: 'Area & Perimeter', icon: '📐',
    objective: 'Know that perimeter is the distance around a shape and area is the space inside it, and find both for rectangles and squares on a grid.',
  },
  treasureMap: {
    id: 'treasureMap', subject: 'math', strand: 'geometry', stages: [1, 2, 3], title: 'Treasure Map', icon: '🗺️',
    objective: {
      1: 'Use words like above, below, left, right and between to say where things are on a map.',
      2: 'Describe a move on a map with how many squares and which way, and follow it to see where you land.',
      3: 'Use the compass points north, south, east and west to say where things are and to follow a path.',
    },
  },
  mirrorMove: {
    id: 'mirrorMove', subject: 'math', strand: 'geometry', stages: [1, 2, 3], title: 'Mirror & Move', icon: '🪞',
    objective: 'Spot turned shapes, find lines of symmetry, count repeats in a turn and reflect a point in a mirror line.',
  },
  angles: {
    id: 'angles', subject: 'math', strand: 'geometry', stages: [2, 3], title: 'Angles & Turns', icon: '🔄',
    objective: 'Describe turns as whole, half and quarter, clockwise and anticlockwise, and compare an angle with a right angle.',
  },
  graphBuilder: {
    id: 'graphBuilder', subject: 'math', strand: 'statistics', stages: [1, 2, 3], title: 'Graph Builder', icon: '📊',
    objective: 'Sort and count things, show them in graphs, tables, tally charts and Venn diagrams, and answer questions about the data.',
  },
  chanceSpinner: {
    id: 'chanceSpinner', subject: 'math', strand: 'statistics', stages: [2, 3], title: 'Chance Spinner', icon: '🎡',
    objective: 'Spin, count and talk about chance: regular and random patterns, what can happen, and the words will, will not and might.',
  },
  sentenceFixer: {
    id: 'sentenceFixer', subject: 'english', stages: [1], title: 'Sentence Fixer', icon: '✏️',
    objective: 'Fix a sentence by adding a capital letter at the start and a full stop at the end.',
  },
  soundBuilder: {
    id: 'soundBuilder', subject: 'english', stages: [1], title: 'Sound Builder', icon: '🔤',
    objective: 'Hear the sounds in a short word and join letters together to build it.',
  },
  trickyWords: {
    id: 'trickyWords', subject: 'english', stages: [1], title: 'Tricky Word Pop', icon: '🎈',
    objective: 'Listen to a common tricky word and pick it out from other words.',
  },
  wordSorter: {
    id: 'wordSorter', subject: 'english', stages: [3], title: 'Word Sorter', icon: '🧺',
    objective: 'Sort words into nouns, verbs and adjectives, and spot each one in a sentence.',
  },
  pastTense: {
    id: 'pastTense', subject: 'english', stages: [3], title: 'Past Tense Machine', icon: '⚙️',
    objective: 'Change verbs into the past tense: add -ed, double the last letter, add -d, change y to i, and learn the irregular ones.',
  },
  affixLab: {
    id: 'affixLab', subject: 'english', stages: [3], title: 'Prefix & Suffix Lab', icon: '🧪',
    objective: 'Add prefixes (un-, re-, dis-, pre-) and suffixes (-ful, -less, -ly, -ness, -er) to root words, and see what the new word means.',
  },
  storyTime: {
    id: 'storyTime', subject: 'english', stages: [3], title: 'Story Time', icon: '📖',
    objective: 'Read short stories and answer who, what, why and order questions, finding the sentence in the story that proves the answer.',
  },
  bodySenses: {
    id: 'bodySenses', subject: 'science', stages: [1], title: 'My Body & Senses', icon: '🧍',
    objective: 'Name the main parts of the body and say which part we use for each of the five senses.',
  },
  aliveOrNot: {
    id: 'aliveOrNot', subject: 'science', stages: [1], title: 'Alive or Not?', icon: '🌱',
    objective: 'Sort things into living and non-living, and say what living things do.',
  },
  materials: {
    id: 'materials', subject: 'science', stages: [1], title: 'Material Sorter', icon: '🧶',
    objective: 'Sort everyday objects by the material they are made of, and describe it as hard, soft, bendy or see-through.',
  },
  pushPull: {
    id: 'pushPull', subject: 'science', stages: [1], title: 'Push or Pull?', icon: '🛒',
    objective: 'Tell pushes from pulls: a push moves something away, a pull brings it towards you, and a bigger force moves it further.',
  },
  growPlant: {
    id: 'growPlant', subject: 'science', stages: [3], title: 'Grow a Plant', icon: '🌻',
    objective: 'Say what the root, stem, leaf and flower do, and what a plant needs to grow well: water, light, warmth and air.',
  },
  magnets: {
    id: 'magnets', subject: 'science', stages: [3], title: 'Magnet Test', icon: '🧲',
    objective: 'Test everyday things with a magnet and find that magnets pull things made of iron or steel, but not wood, plastic, glass, paper, rubber, copper, gold or aluminium.',
  },
  shadows: {
    id: 'shadows', subject: 'science', stages: [3], title: 'Light & Shadows', icon: '🔦',
    objective: 'Explore how shadows form when an object blocks light, how moving the torch changes the size of a shadow, and why opaque, translucent and transparent things make dark, faint or hardly any shadows.',
  },
  skeleton: {
    id: 'skeleton', subject: 'science', stages: [3], title: 'Skeleton Builder', icon: '💀',
    objective: 'Name the main bones of the skeleton and say how they protect, support and help us move.',
  },
  questionQuest: {
    id: 'questionQuest', subject: 'gp', stages: [1, 2, 3], title: 'Question Quest', icon: '❓',
    objective: {
      1: 'Ask simple questions about a topic and tell a question from a statement.',
      2: 'Pick the question that fits a topic.',
      3: 'Ask open questions that need more than yes or no.',
    },
  },
  sourceSleuth: {
    id: 'sourceSleuth', subject: 'gp', stages: [1, 2, 3], title: 'Source Sleuth', icon: '🔎',
    objective: {
      1: 'Say where to find an answer: a book, a person or the internet.',
      2: 'Tell a trusted source from a doubtful one.',
      3: 'Collect facts from two sources and judge which gives better proof.',
    },
  },
  whoseView: {
    id: 'whoseView', subject: 'gp', stages: [1, 2, 3], title: 'Whose View?', icon: '👀',
    objective: {
      1: 'Notice that people see things differently, match a view to a person and say what is fair.',
      2: 'Sort facts and opinions, and spot a view that is missing from a story.',
      3: 'Compare two places or ways of life: what is the same and what is different.',
    },
  },
  causeChain: {
    id: 'causeChain', subject: 'gp', stages: [1, 2, 3], title: 'Cause Chain', icon: '⛓️',
    objective: {
      1: 'Choose a good reason for a choice.',
      2: 'Link a cause to its effect and weigh two choices with a reason.',
      3: 'Follow a chain of local and global effects and say which choice helps more people.',
    },
  },
  myPlanet: {
    id: 'myPlanet', subject: 'gp', stages: [1, 2, 3], title: 'My Planet', icon: '🌏',
    objective: {
      1: 'Say what I learned and how I felt, and what I would do differently.',
      2: 'Name what I learned from others and link it to my own life.',
      3: 'Say how my view changed and choose one action to care for my world.',
    },
  },
  teamUp: {
    id: 'teamUp', subject: 'gp', stages: [1, 2, 3], title: 'Team Up', icon: '🤝',
    objective: {
      1: 'Take turns, share jobs, and tell friends in a few words.',
      2: 'Say why listening helps, fix problems kindly, and match my words to the listener.',
      3: 'Agree on a plan, share ideas politely, and use facts in a short summary.',
    },
  },
  colorLab: {
    id: 'colorLab', subject: 'art', stages: [1, 2], title: 'Color Lab', icon: '🎨',
    objective: {
      1: 'Mix two colours to make a new colour.',
      2: 'Tell light tones from dark tones, and make a colour lighter or darker.',
    },
  },
  lineTexture: {
    id: 'lineTexture', subject: 'art', stages: [1, 2], title: 'Line Texture', icon: '🖍️',
    objective: {
      1: 'Know different kinds of lines: straight, curved, wavy, zigzag, dotted and dashed.',
      2: 'Use marks like dots, lines, points and humps to show a texture.',
    },
  },
  patternMaker: {
    id: 'patternMaker', subject: 'art', stages: [2, 3], title: 'Pattern Maker', icon: '🔷',
    objective: {
      2: 'Link a pattern to the place and culture it comes from.',
      3: 'Build a picture from shapes, and print a block again and again to make a pattern.',
    },
  },
  moodBoard: {
    id: 'moodBoard', subject: 'art', stages: [1, 2, 3], title: 'Mood Board', icon: '🖼️',
    objective: {
      1: 'Choose colours to show a feeling, and choose a subject for my own art.',
      2: 'Plan a picture before making it, and try one idea in more than one way.',
      3: 'Combine two ideas into one design, and improve a design from a sketch.',
    },
  },
  artDetective: {
    id: 'artDetective', subject: 'art', stages: [1, 2, 3], title: 'Art Detective', icon: '🕵️',
    objective: {
      1: 'Say what I like in art, know why people make art, and spot art around me.',
      2: 'Name colours, lines and shapes, say what I would change, and know kinds of art.',
      3: 'Compare artworks, give kind feedback, and see the time and story in art.',
    },
  },
} satisfies Record<string, ToyMeta>;
