// The words for Garden Catch, and what each plant needs to grow.
// needs: how many of each to catch in each of the three growing stages.
// view: the place it grows in (see Art.garden in js/art-garden.js).

const GARDEN_MISSIONS = [
  {
    id: 'sunflower',
    art: 'sunflower',
    name: 'Sunflower',
    title: 'Grow a giant sunflower',
    story: 'Your little seed is waiting! Catch water, sunlight and air to help it grow tall.',
    goal: 'Lots of sunlight',
    needs: { water: 3, sun: 4, air: 2 },
    view: 'garden',
    facts: [
      'A seed needs water to wake up and start to grow.',
      'Leaves use sunlight, water and air to make food for the plant.',
      'Young sunflowers turn to follow the Sun across the sky!',
    ],
    bonus: 'One big sunflower can have more than 1,000 seeds!',
    tip: 'Try it: put a seed in a pot of soil by a window, and give it a little water each day.',
    quiz: {
      little: {
        q: 'What does a sunflower grow from?',
        yes: 'Yes! A sunflower grows from a little seed.',
        options: [['seed', 'A seed'], ['egg', 'An egg'], ['stone', 'A stone']],
      },
      captain: {
        q: 'What do leaves use to make food?',
        yes: 'Yes! Leaves use sunlight, water and air.',
        options: [['needs', 'Sunlight, water and air'], ['sweet', 'Sweets'], ['ketchup', 'Ketchup']],
      },
    },
  },
  {
    id: 'carrot',
    art: 'carrot',
    name: 'Carrot',
    title: 'Grow a crunchy carrot',
    story: 'Carrots hide under the ground. Look through the glass pot and watch yours grow!',
    goal: 'Water and good soil',
    needs: { water: 4, sun: 3, worm: 2 },
    view: 'garden',
    facts: [
      'A carrot is a root. It grows under the ground!',
      'Roots drink water from the soil, and help to hold the plant in place.',
      'Carrots can be orange, purple, yellow, red or white.',
    ],
    bonus: 'Worms are a gardener’s friends. Their tunnels let air and water into the soil.',
    quiz: {
      little: {
        q: 'Where does a carrot grow?',
        yes: 'Yes! A carrot grows under the ground.',
        options: [['soil', 'Under the ground'], ['tree', 'On a tree'], ['water', 'In the sea']],
      },
      captain: {
        q: 'What do roots do?',
        yes: 'Yes! Roots drink water from the soil.',
        options: [['roots', 'Drink water from soil'], ['butterfly', 'Help the plant fly'], ['bulb', 'Light up at night']],
      },
    },
  },
  {
    id: 'strawberry',
    art: 'strawberry',
    name: 'Strawberry',
    title: 'Grow sweet strawberries',
    story: 'First come the flowers, then the fruit! Catch what your strawberry plant needs.',
    goal: 'Sunlight for sweet fruit',
    needs: { water: 3, sun: 4, air: 2 },
    view: 'garden',
    facts: [
      'A strawberry plant makes white flowers first. Then they turn into fruit.',
      'Bees visit the flowers. That helps the strawberries to grow.',
      'Each tiny dot on the outside of a strawberry holds a seed!',
    ],
    bonus: 'One strawberry has about 200 of those tiny dots!',
    quiz: {
      little: {
        q: 'Who helps strawberry flowers turn into fruit?',
        yes: 'Yes! Busy bees help the flowers.',
        options: [['bee', 'A bee'], ['elephant', 'An elephant'], ['penguin', 'A penguin']],
      },
      captain: {
        q: 'What grows on the plant before the strawberry?',
        yes: 'Yes! First a flower, then a strawberry.',
        options: [['blossom', 'A flower'], ['carrot', 'A carrot'], ['egg', 'An egg']],
      },
    },
  },
  {
    id: 'cactus',
    art: 'cactus',
    name: 'Cactus',
    title: 'Grow a desert cactus',
    story: 'It is hot and dry here! A cactus loves sunlight, and needs only a little water.',
    goal: 'Lots of sunlight, little water',
    needs: { water: 1, sun: 6, air: 2 },
    view: 'desert',
    facts: [
      'Most cactuses live in dry places. They need only a little water.',
      'A cactus keeps water inside its thick stem.',
      'The spines on a cactus are special leaves. They keep hungry animals away!',
    ],
    bonus: 'A giant saguaro cactus can live for more than 150 years!',
    quiz: {
      little: {
        q: 'Where do many cactuses live?',
        yes: 'Yes! Many cactuses live in the dry desert.',
        options: [['desert', 'In the desert'], ['water', 'In the sea'], ['planet:moon', 'On the Moon']],
      },
      captain: {
        q: 'Where does a cactus keep its water?',
        yes: 'Yes! A cactus keeps water in its thick stem.',
        options: [['cactus', 'In its stem'], ['bucket', 'In a bucket'], ['cloud', 'In a cloud']],
      },
    },
  },
  {
    id: 'rice',
    art: 'rice',
    name: 'Rice',
    title: 'Grow a bowl of rice',
    story: 'Splash! Rice loves wet feet. Catch lots and lots of water for your rice plant.',
    goal: 'Lots and lots of water',
    needs: { water: 6, sun: 2, air: 1 },
    view: 'paddy',
    facts: [
      'Rice loves water. It often grows in flooded fields called paddies.',
      'Every grain of rice is a seed.',
      'About half of all the people in the world eat rice as a main food!',
    ],
    bonus: 'One rice plant can grow hundreds of grains of rice.',
    quiz: {
      little: {
        q: 'Where does rice often grow?',
        yes: 'Yes! Rice often grows in wet fields.',
        options: [['paddy', 'In a wet field'], ['desert', 'In the desert'], ['planet:moon', 'On the Moon']],
      },
      captain: {
        q: 'What is a grain of rice?',
        yes: 'Yes! Every grain of rice is a seed.',
        options: [['seed', 'A seed'], ['stone', 'A tiny stone'], ['egg', 'An egg']],
      },
    },
  },
  {
    id: 'apple',
    art: 'apple',
    name: 'Apple tree',
    title: 'Grow an apple tree',
    story: 'A big tree starts very small! Your apple tree needs a bit of everything.',
    goal: 'A bit of everything',
    needs: { water: 3, sun: 3, air: 2, worm: 2 },
    view: 'garden',
    facts: [
      'An apple tree starts as a tiny seed called a pip.',
      'Trees help to clean the air, and give homes to birds and insects.',
      'Most trees grow a new ring inside their trunk every year.',
    ],
    bonus: 'An apple tree grown from a pip can take 6 to 10 years to give its first apples!',
    tip: 'Look inside an apple with a grown-up. How many pips can you find?',
    quiz: {
      little: {
        q: 'What can you find inside an apple?',
        yes: 'Yes! Apples have little seeds inside, called pips.',
        options: [['seed', 'Seeds'], ['sweet', 'Sweets'], ['stone', 'Stones']],
      },
      captain: {
        q: 'What can the rings inside a tree trunk tell us?',
        yes: 'Yes! We can count the rings to find out how old the tree is.',
        options: [['rings', 'How old it is'], ['house', 'Where it lives'], ['icecream', 'What it likes to eat']],
      },
    },
  },
];
