// The words for Number Pop. Each mission is one number skill with one animal.
// The number puzzles themselves are made up fresh each time in js/numbers.js.

const NUMBER_MISSIONS = [
  {
    id: 'caterpillar',
    art: 'caterpillar',
    name: 'Caterpillar',
    skill: 'Count in order',
    title: 'Count with the caterpillar',
    story: 'The caterpillar wants to grow! Pop the number that comes next to make it longer.',
    goal: 'Pop the next number',
    sky: ['#54205f', '#b34a78'],
    facts: [
      'A caterpillar hatches from a tiny egg.',
      'Caterpillars eat lots of leaves, so they grow very fast.',
      'A caterpillar turns into a butterfly or a moth!',
    ],
    bonus: 'A caterpillar has six real legs at the front. The others are extra legs to help it hold on!',
    quiz: {
      little: {
        q: 'What can a caterpillar turn into?',
        yes: 'Yes! A caterpillar can turn into a butterfly.',
        options: [['butterfly', 'A butterfly'], ['frog', 'A frog'], ['bee', 'A bee']],
      },
      captain: {
        q: 'Count back: 10, 9, 8. What comes next?',
        yes: 'Yes! 10, 9, 8, 7.',
        options: [['number:7', 'Seven'], ['number:11', 'Eleven'], ['number:6', 'Six']],
      },
    },
  },
  {
    id: 'ladybird',
    art: 'ladybird',
    name: 'Ladybird',
    skill: 'How many?',
    title: 'Count the ladybird’s spots',
    story: 'Every ladybird has different spots. Count them, then pop the right number!',
    goal: 'Count the spots',
    sky: ['#3c2a72', '#a5487f'],
    facts: [
      'A ladybird is a beetle. It has six legs, like all insects.',
      'Some ladybirds have 2 spots, and some have more than 20!',
      'Ladybirds help gardens. They eat tiny greenfly that hurt the plants.',
    ],
    bonus: 'A ladybird’s bright colour tells birds: do not eat me, I taste bad!',
    quiz: {
      little: {
        q: 'How many legs does a ladybird have?',
        yes: 'Yes! A ladybird has six legs.',
        options: [['number:6', 'Six'], ['number:2', 'Two'], ['number:4', 'Four']],
      },
      captain: {
        q: 'One ladybird has 6 legs. How many legs do 2 ladybirds have?',
        yes: 'Yes! 6 and 6 make 12.',
        options: [['number:12', 'Twelve'], ['number:8', 'Eight'], ['number:10', 'Ten']],
      },
    },
  },
  {
    id: 'elephant',
    art: 'elephant',
    name: 'Elephant',
    skill: 'Big and small',
    title: 'Think big with the elephant',
    story: 'Elephants are huge! Look at all the numbers and find the biggest one.',
    goal: 'Find the biggest number',
    sky: ['#2b3272', '#8a4a86'],
    facts: [
      'The African elephant is the biggest animal on land.',
      'An elephant uses its trunk to smell, to drink and to pick things up.',
      'Elephants live in families. The leader is usually the oldest female.',
    ],
    bonus: 'A new baby elephant weighs about 100 kilograms. That is heavier than most grown-ups!',
    quiz: {
      little: {
        q: 'Which number is the biggest?',
        yes: 'Yes! 9 is the biggest.',
        options: [['number:9', 'Nine'], ['number:3', 'Three'], ['number:5', 'Five']],
      },
      captain: {
        q: 'Which number is the smallest?',
        yes: 'Yes! 12 is the smallest.',
        options: [['number:12', 'Twelve'], ['number:21', 'Twenty-one'], ['number:20', 'Twenty']],
      },
    },
  },
  {
    id: 'bee',
    art: 'bee',
    name: 'Bee',
    skill: 'Add',
    title: 'Add flowers with the bee',
    story: 'The busy bee visits lots of flowers. Put the two groups together. How many are there?',
    goal: 'Add the flowers',
    sky: ['#5f2352', '#c2564f'],
    facts: [
      'Bees carry pollen from flower to flower. That helps fruit to grow.',
      'A bee has five eyes: two big ones and three tiny ones!',
      'Honeybees do a wiggly dance to tell their friends where to find flowers.',
    ],
    bonus: 'One honeybee makes only a few drops of honey in its whole life.',
    quiz: {
      little: {
        q: 'What is 2 add 1?',
        yes: 'Yes! 2 add 1 makes 3.',
        options: [['number:3', 'Three'], ['number:2', 'Two'], ['number:5', 'Five']],
      },
      captain: {
        q: 'A bee has 2 big eyes and 3 tiny eyes. How many eyes is that?',
        yes: 'Yes! 2 add 3 makes 5 eyes.',
        options: [['number:5', 'Five'], ['number:4', 'Four'], ['number:6', 'Six']],
      },
    },
  },
  {
    id: 'frog',
    art: 'frog',
    name: 'Frog',
    skill: 'Take away',
    title: 'Take away with the frogs',
    story: 'The frogs are sitting in a row. Some hop away! How many are left?',
    goal: 'Count who is left',
    sky: ['#2c2f6e', '#7a4a93'],
    facts: [
      'Baby frogs are called tadpoles. They live in water and have tails.',
      'A tadpole grows legs, and its tail gets smaller and smaller.',
      'Frogs do not need to sip water. They soak it in through their skin!',
    ],
    bonus: 'Many frogs can jump more than ten times the length of their own body!',
    quiz: {
      little: {
        q: '4 frogs sit in a row. 1 hops away. How many are left?',
        yes: 'Yes! 4 take away 1 leaves 3.',
        options: [['number:3', 'Three'], ['number:4', 'Four'], ['number:1', 'One']],
      },
      captain: {
        q: 'What is 12 take away 5?',
        yes: 'Yes! 12 take away 5 leaves 7.',
        options: [['number:7', 'Seven'], ['number:8', 'Eight'], ['number:6', 'Six']],
      },
    },
  },
  {
    id: 'penguin',
    art: 'penguin',
    name: 'Penguin',
    skill: 'Count in twos',
    title: 'Count penguin feet in twos',
    story: 'Each penguin has two feet. Count them in twos: two, four, six!',
    goal: 'Count in jumps',
    sky: ['#253a7d', '#6f5fa8'],
    facts: [
      'Penguins are birds. They cannot fly, but they are super swimmers.',
      'An emperor penguin dad keeps the egg warm on top of his feet.',
      'Emperor penguins stand close together in a big huddle to keep warm.',
    ],
    bonus: 'Nearly all wild penguins live in the southern half of the world.',
    quiz: {
      little: {
        q: 'How many feet do 2 penguins have?',
        yes: 'Yes! 2 and 2 make 4 feet.',
        options: [['number:4', 'Four'], ['number:2', 'Two'], ['number:3', 'Three']],
      },
      captain: {
        q: 'Count in fives: 5, 10, 15. What comes next?',
        yes: 'Yes! 5, 10, 15, 20.',
        options: [['number:20', 'Twenty'], ['number:16', 'Sixteen'], ['number:25', 'Twenty-five']],
      },
    },
  },
];
