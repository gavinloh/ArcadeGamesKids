// The words for Ocean Rescue. "pic" names are drawings in js/art.js and js/art-sea.js.
// floor: what grows on the sea bed. net: these animals arrive tangled and need freeing.

const SEA_MISSIONS = [
  {
    id: 'turtle',
    art: 'turtle',
    name: 'Turtle',
    title: 'Help the sea turtles',
    story: 'Oh no, some turtles are stuck in old nets! Set them free, and pick up the litter on your way.',
    friends: 'Free 3 turtles',
    sky: ['#4fc9e0', '#0f7fa8', '#0b5f8a'],
    sand: ['#ecd08c', '#d3ad62'],
    floor: ['weed', 'starfish', 'rock'],
    net: true,
    facts: [
      'Sea turtles were swimming in the sea when dinosaurs were alive!',
      'A plastic bag in the sea can look like a jellyfish. Turtles may eat it by mistake.',
      'Baby turtles hatch on the beach. Then they crawl down to the sea.',
    ],
    bonus: 'The biggest sea turtle is the leatherback. It can grow as long as a bed!',
    tip: 'Be an ocean hero: put your litter in the bin, so it never reaches the sea.',
    quiz: {
      little: {
        q: 'Where do baby turtles hatch?',
        yes: 'Yes! Baby turtles hatch on the beach.',
        options: [['beach', 'On the beach'], ['tree', 'In a tree'], ['house', 'In a house']],
      },
      captain: {
        q: 'What can a plastic bag look like to a turtle?',
        yes: 'Yes! It can look like a jellyfish, so we keep bags out of the sea.',
        options: [['jelly', 'A jellyfish'], ['starfish', 'A starfish'], ['coral', 'Coral']],
      },
    },
  },
  {
    id: 'clownfish',
    art: 'clownfish',
    name: 'Clownfish',
    title: 'Clean the coral reef',
    story: 'The coral reef is a busy, colourful home. Pick up the litter and meet the clownfish!',
    friends: 'Meet 3 clownfish',
    sky: ['#58d3d6', '#1690a6', '#0d6a8c'],
    sand: ['#f4dcae', '#dcb679'],
    floor: ['coral', 'anemone', 'coral', 'weed'],
    facts: [
      'Clownfish live in sea anemones. The stinging arms keep them safe from bigger fish.',
      'Coral can look like a plant, but it is made by lots of tiny animals!',
      'A coral reef is like a busy city. Thousands of kinds of sea animals live there.',
    ],
    bonus: 'About 1 in every 4 kinds of sea animal spends part of its life on a coral reef.',
    quiz: {
      little: {
        q: 'Where does a clownfish live?',
        yes: 'Yes! A clownfish lives in a sea anemone.',
        options: [['anemone', 'Sea anemone'], ['tree', 'A tree'], ['house', 'A house']],
      },
      captain: {
        q: 'What makes coral?',
        yes: 'Yes! Coral is made by lots of tiny animals.',
        options: [['coral', 'Tiny animals'], ['flower', 'Flowers'], ['sweet', 'Sweets']],
      },
    },
  },
  {
    id: 'octopus',
    art: 'octopus',
    name: 'Octopus',
    title: 'Find the clever octopus',
    story: 'The octopus loves to hide and change colour. Can you find it three times?',
    friends: 'Find 3 octopuses',
    sky: ['#3f9fb8', '#1c5f92', '#173f78'],
    sand: ['#b9a58c', '#927d68'],
    floor: ['rock', 'weed', 'rock', 'starfish'],
    facts: [
      'An octopus has eight arms, with lots of suckers for holding things.',
      'An octopus has three hearts, and its blood is blue!',
      'An octopus can change colour to hide from danger.',
    ],
    bonus: 'An octopus has no bones, so it can squeeze through very small gaps.',
    quiz: {
      little: {
        q: 'How many arms does an octopus have?',
        yes: 'Yes! An octopus has eight arms.',
        options: [['number:8', 'Eight'], ['number:2', 'Two'], ['number:4', 'Four']],
      },
      captain: {
        q: 'How many hearts does an octopus have?',
        yes: 'Yes! An octopus has three hearts.',
        options: [['number:3', 'Three'], ['number:1', 'One'], ['number:8', 'Eight']],
      },
    },
  },
  {
    id: 'dolphin',
    art: 'dolphin',
    name: 'Dolphin',
    title: 'Swim with the dolphins',
    story: 'Some dolphins are tangled in old fishing nets. Set them free so they can play again!',
    friends: 'Free 3 dolphins',
    sky: ['#7fd8f0', '#2a93d1', '#1566a8'],
    sand: ['#dcd0a8', '#bda978'],
    floor: ['weed', 'rock'],
    net: true,
    facts: [
      'Dolphins are not fish. They are mammals, just like us!',
      'Dolphins swim up to the top of the sea to breathe air.',
      'Dolphins talk to each other with whistles and clicks.',
    ],
    bonus: 'Bottlenose dolphins have their own special whistles, a bit like names!',
    quiz: {
      little: {
        q: 'Why do dolphins swim up to the top?',
        yes: 'Yes! Dolphins need to breathe air, just like us.',
        options: [['cloud', 'To breathe air'], ['sweet', 'To buy sweets'], ['hat', 'To get a hat']],
      },
      captain: {
        q: 'Which of these is a mammal, like us?',
        yes: 'Yes! Dolphins are mammals. They breathe air, just like us.',
        options: [['dolphin', 'Dolphin'], ['clownfish', 'Clownfish'], ['octopus', 'Octopus']],
      },
    },
  },
  {
    id: 'whale',
    art: 'whale',
    name: 'Blue whale',
    title: 'Meet the giant blue whale',
    story: 'The biggest animal of all is out here. Clean up the big blue sea and say hello!',
    friends: 'Meet 3 blue whales',
    size: 1.9, // much bigger than the other animals
    sky: ['#3d8fd6', '#1d4fa6', '#15347d'],
    sand: ['#7f93b8', '#647aa3'],
    floor: ['rock', 'weed'],
    facts: [
      'The blue whale is the biggest animal we know of. It is bigger than any dinosaur!',
      'Blue whales eat tiny animals called krill. They look like little shrimps.',
      'Whales sing! Their songs can travel a very long way under the sea.',
    ],
    bonus: 'A blue whale can be about 30 metres long. That is nearly as long as three buses!',
    quiz: {
      little: {
        q: 'Which animal is the biggest?',
        yes: 'Yes! The blue whale is the biggest animal we know of.',
        options: [['whale', 'Blue whale'], ['turtle::.45', 'Turtle'], ['clownfish::.3', 'Clownfish']],
      },
      captain: {
        q: 'What do blue whales eat?',
        yes: 'Yes! Giant whales eat tiny krill.',
        options: [['krill', 'Tiny krill'], ['icecream', 'Ice cream'], ['submarine', 'Submarines']],
      },
    },
  },
  {
    id: 'angler',
    art: 'angler',
    name: 'Anglerfish',
    title: 'Dive into the deep, dark sea',
    story: 'Switch on your lights! It is very dark down here. Who is glowing in the deep?',
    friends: 'Meet 3 anglerfish',
    sky: ['#12306b', '#0a1c48', '#060f2c'],
    sand: ['#2c3b66', '#1f2c52'],
    floor: ['rock', 'rock', 'glow'],
    dark: true,
    facts: [
      'The deep sea is always dark, because sunlight cannot reach it.',
      'An anglerfish has its own little light. It uses it to catch food.',
      'Many animals in the deep sea can glow. They make their own light!',
    ],
    bonus: 'Only female deep-sea anglerfish have the glowing light. The males are tiny!',
    quiz: {
      little: {
        q: 'What does an anglerfish have on its head?',
        yes: 'Yes! It has its own little light.',
        options: [['bulb', 'A light'], ['hat', 'A hat'], ['flower', 'A flower']],
      },
      captain: {
        q: 'Why is the deep sea dark?',
        yes: 'Yes! Sunlight cannot reach the deep sea.',
        options: [['darksea', 'Sunlight cannot reach it'], ['bulb', 'The lamp is broken'], ['planet:moon', 'It is bedtime']],
      },
    },
  },
];
