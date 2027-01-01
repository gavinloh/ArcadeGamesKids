// The words for Earth Defenders, and the two levels. Ocean Rescue's words are in data-sea.js.
// "pic" values are names of drawings in js/art.js.

const LEVELS = {
  little: { name: 'Little Explorer', ages: 'Ages 4 to 6' },
  captain: { name: 'Captain', ages: 'Ages 7 to 9' },
};

const MISSIONS = [
  {
    id: 'earth',
    art: 'planet:earth',
    name: 'Earth',
    title: 'Protect our beautiful Earth',
    story: 'Space rocks are flying at our home! Clear them away and send the cheeky aliens home in bubbles.',
    treasure: 'drop',
    treasureName: 'water drops',
    sky: ['#131a6b', '#2b45c4'],
    rock: ['#a58f86', '#7b665f', '#d3c0b6'],
    facts: [
      'Earth is our home. It is the only place we know that has living things.',
      'Most of Earth is covered by water. That is why it looks blue!',
      'Air wraps around Earth like a blanket. We need it to breathe.',
    ],
    bonus: 'Earth takes about 365 days to go around the Sun. That is one year!',
    quiz: {
      little: {
        q: 'Where do we live?',
        yes: 'Yes! Earth is our home. Let’s take care of it.',
        options: [['planet:earth', 'Earth'], ['planet:mars', 'Mars'], ['planet:sun', 'The Sun']],
      },
      captain: {
        q: 'What covers most of Earth?',
        yes: 'Yes! Most of Earth is covered by water.',
        options: [['water', 'Water'], ['sand', 'Sand'], ['icecream', 'Ice cream']],
      },
    },
  },
  {
    id: 'mars',
    art: 'planet:mars',
    name: 'Mars',
    title: 'Visit the Red Planet',
    story: 'Fly through the red dust to Mars. Can you find out why it is red?',
    treasure: 'crystal',
    treasureName: 'red crystals',
    sky: ['#4a1230', '#b8452f'],
    rock: ['#8f4a3c', '#66302c', '#d08a6c'],
    facts: [
      'Mars is called the Red Planet. Its dust is rusty, like an old nail!',
      'The tallest volcano we know is on Mars. It is called Olympus Mons.',
      'Robots called rovers drive on Mars and send us pictures.',
    ],
    bonus: 'A day on Mars is only about 40 minutes longer than a day on Earth.',
    quiz: {
      little: {
        q: 'What colour is Mars?',
        yes: 'Yes! Mars is the Red Planet.',
        options: [['paint:#e2492f', 'Red'], ['paint:#2f7de2', 'Blue'], ['paint:#35a853', 'Green']],
      },
      captain: {
        q: 'Why is Mars red?',
        yes: 'Yes! The dust on Mars is rusty.',
        options: [['dust', 'Rusty dust'], ['flower', 'Red flowers'], ['ketchup', 'Ketchup']],
      },
    },
  },
  {
    id: 'jupiter',
    art: 'planet:jupiter',
    name: 'Jupiter',
    title: 'Meet the biggest planet',
    story: 'Hold on tight! It is windy near giant Jupiter, so the rocks sway from side to side.',
    treasure: 'swirl',
    treasureName: 'wind swirls',
    sky: ['#3a1f3d', '#a8653f'],
    rock: ['#a87b58', '#785339', '#e0bd93'],
    facts: [
      'Jupiter is the biggest planet. All the other planets could fit inside it!',
      'The Great Red Spot on Jupiter is a giant storm. It is wider than Earth!',
      'Jupiter is made mostly of gas. It has no ground to stand on.',
    ],
    bonus: 'More than 1,000 Earths could fit inside Jupiter!',
    quiz: {
      little: {
        q: 'Which planet is the biggest?',
        yes: 'Yes! Jupiter is the biggest planet.',
        options: [['planet:jupiter', 'Jupiter'], ['planet:earth:.5', 'Earth'], ['planet:mars:.36', 'Mars']],
      },
      captain: {
        q: 'What is the Great Red Spot?',
        yes: 'Yes! It is a giant storm, wider than Earth.',
        options: [['storm', 'A giant storm'], ['volcano', 'A volcano'], ['balloon', 'A balloon']],
      },
    },
  },
  {
    id: 'saturn',
    art: 'planet:saturn',
    name: 'Saturn',
    title: 'Fly to the amazing rings',
    story: 'Saturn’s rings are ahead! Blast a path through the rows of ice.',
    treasure: 'ring',
    treasureName: 'little rings',
    sky: ['#22254f', '#8a6a7c'],
    rock: ['#b9d3e6', '#86a6c4', '#ffffff'],
    facts: [
      'Saturn’s rings are made of ice and rock.',
      'Some ring pieces are tiny like sand. Some are as big as a house!',
      'Saturn is very light for its size. It could float in a giant bath!',
    ],
    bonus: 'Saturn has more than 200 moons. That is a lot of moons!',
    quiz: {
      little: {
        q: 'Which planet has big, bright rings?',
        yes: 'Yes! Saturn has big, bright rings.',
        options: [['planet:saturn', 'Saturn'], ['planet:mars', 'Mars'], ['planet:earth', 'Earth']],
      },
      captain: {
        q: 'What are Saturn’s rings made of?',
        yes: 'Yes! The rings are pieces of ice and rock.',
        options: [['icerock', 'Ice and rock'], ['gold', 'Gold'], ['cloud', 'Clouds']],
      },
    },
  },
  {
    id: 'pluto',
    art: 'planet:pluto',
    name: 'Pluto',
    title: 'Explore tiny, icy Pluto',
    story: 'Brrr! Pluto is far, far away. Fly through the snow to find its secret shape.',
    treasure: 'heart',
    treasureName: 'icy hearts',
    sky: ['#0d2b45', '#3c8296'],
    rock: ['#a9c9d6', '#6f97ab', '#f2fbff'],
    facts: [
      'Pluto is a dwarf planet. It is smaller than our Moon!',
      'Pluto is very far from the Sun, so it is freezing cold.',
      'Pluto has a giant heart shape on it, made of ice!',
    ],
    bonus: 'Pluto takes about 248 years to go around the Sun just once!',
    quiz: {
      little: {
        q: 'What shape can you see on Pluto?',
        yes: 'Yes! Pluto has a big icy heart.',
        options: [['shape:heart', 'Heart'], ['shape:star', 'Star'], ['shape:square', 'Square']],
      },
      captain: {
        q: 'Why is Pluto so cold?',
        yes: 'Yes! Pluto is very far from the warm Sun.',
        options: [['farsun', 'Far from the Sun'], ['hat', 'It lost its hat'], ['icecream', 'Too much ice cream']],
      },
    },
  },
  {
    id: 'sun',
    art: 'planet:sun',
    name: 'The Sun',
    title: 'Discover our star, the Sun',
    story: 'Catch the sunbeams to help your little plant grow. Then find out why we need the Sun.',
    treasure: 'beam',
    treasureName: 'sunbeams',
    sky: ['#7a1d3c', '#f0752e'],
    rock: ['#7d4150', '#56283a', '#c98378'],
    facts: [
      'The Sun is a star. It is the closest star to Earth!',
      'Sunlight helps plants grow. Plants give us food and air to breathe.',
      'The Sun keeps Earth warm. Without it, our home would freeze!',
    ],
    bonus: 'Sunlight takes about 8 minutes to travel to Earth!',
    tip: 'Stay safe: never look straight at the Sun. It can hurt your eyes.',
    quiz: {
      little: {
        q: 'What helps plants grow?',
        yes: 'Yes! Plants need sunlight to grow.',
        options: [['planet:sun', 'Sunlight'], ['sweet', 'Sweets'], ['ball', 'A ball']],
      },
      captain: {
        q: 'What is the Sun?',
        yes: 'Yes! The Sun is a star, the closest one to us.',
        options: [['planet:sun', 'A star'], ['planet:earth', 'A planet'], ['planet:moon', 'A moon']],
      },
    },
  },
];

const COMING_NEXT = [
  { pic: 'garden', name: 'Garden Catch', about: 'Grow a plant' },
  { pic: 'numbers', name: 'Number Pop', about: 'Count and add' },
  { pic: 'dino', name: 'Dino Dash', about: 'Meet dinosaurs' },
];
