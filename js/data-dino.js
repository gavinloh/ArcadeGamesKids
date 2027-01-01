// The words for Dino Dash, and what each animal eats.
// flies: this one flaps its wings instead of jumping.

const DINO_MISSIONS = [
  {
    id: 'triceratops',
    art: 'triceratops',
    name: 'Triceratops',
    title: 'Run with Triceratops',
    story: 'You are Triceratops, with three big horns! Jump over the rocks, munch leaves and find fossils.',
    food: 'leafy',
    foodName: 'Eat leaves',
    sky: ['#4fb3d9', '#ffe9b8'],
    facts: [
      'The name Triceratops means three-horned face.',
      'Triceratops ate plants. It snipped them with a beak, a bit like a parrot!',
      'Triceratops had a big bony frill around its neck.',
    ],
    bonus: 'Triceratops and T. rex lived at the same time, in the same places!',
    quiz: {
      little: {
        q: 'How many horns did Triceratops have?',
        yes: 'Yes! Triceratops had three horns.',
        options: [['number:3', 'Three'], ['number:1', 'One'], ['number:5', 'Five']],
      },
      captain: {
        q: 'What does the name Triceratops mean?',
        yes: 'Yes! Triceratops means three-horned face.',
        options: [['triceratops', 'Three-horned face'], ['footprint', 'Very big foot'], ['egg', 'Giant egg']],
      },
    },
  },
  {
    id: 'trex',
    art: 'trex',
    name: 'T. rex',
    title: 'Stomp with T. rex',
    story: 'You are T. rex, with a huge head and tiny arms! Stomp along, eat meat and find fossils.',
    food: 'meat',
    foodName: 'Eat meat',
    sky: ['#d9694f', '#ffdf9e'],
    facts: [
      'T. rex was a meat eater. Its biggest teeth were as long as bananas!',
      'T. rex had tiny arms, with just two fingers on each hand.',
      'T. rex could smell very well. That helped it to find food.',
    ],
    bonus: 'T. rex lived closer in time to us than to Stegosaurus!',
    tip: 'How do we know? Fossils are very old bones that turned to stone. They teach us about dinosaurs.',
    quiz: {
      little: {
        q: 'What did T. rex eat?',
        yes: 'Yes! T. rex was a meat eater.',
        options: [['meat', 'Meat'], ['leafy', 'Leaves'], ['icecream', 'Ice cream']],
      },
      captain: {
        q: 'How many fingers did T. rex have on each hand?',
        yes: 'Yes! Just two fingers on each tiny hand.',
        options: [['number:2', 'Two'], ['number:5', 'Five'], ['number:4', 'Four']],
      },
    },
  },
  {
    id: 'stegosaurus',
    art: 'stegosaurus',
    name: 'Stegosaurus',
    title: 'Dash with Stegosaurus',
    story: 'You are Stegosaurus, with big plates on your back! Jump, munch leaves and find fossils.',
    food: 'leafy',
    foodName: 'Eat leaves',
    sky: ['#6a8fe0', '#ffd9c9'],
    facts: [
      'Stegosaurus had big bony plates along its back.',
      'Stegosaurus had sharp spikes on its tail to keep itself safe.',
      'Stegosaurus had a big body, but its brain was very small!',
    ],
    bonus: 'Scientists call the spiky tail a thagomizer. What a funny name!',
    quiz: {
      little: {
        q: 'What did Stegosaurus have on its back?',
        yes: 'Yes! Stegosaurus had big plates on its back.',
        options: [['plates', 'Big plates'], ['butterfly', 'Wings'], ['hat', 'A hat']],
      },
      captain: {
        q: 'What were the tail spikes for?',
        yes: 'Yes! The spikes helped to keep Stegosaurus safe.',
        options: [['spikes', 'To keep itself safe'], ['gold', 'To dig for gold'], ['flower', 'To pick flowers']],
      },
    },
  },
  {
    id: 'diplodocus',
    art: 'diplodocus',
    name: 'Diplodocus',
    title: 'Stretch with Diplodocus',
    story: 'You are Diplodocus, with a very, very long neck! Jump, munch leaves and find fossils.',
    food: 'leafy',
    foodName: 'Eat leaves',
    sky: ['#3fa9c4', '#e9f5c4'],
    facts: [
      'Diplodocus was one of the longest dinosaurs. It was as long as two buses!',
      'Its long neck helped it to reach lots and lots of leaves.',
      'Diplodocus did not chew. It swallowed its leaves whole!',
    ],
    bonus: 'Some scientists think Diplodocus could crack its long tail like a whip!',
    quiz: {
      little: {
        q: 'How did a long neck help Diplodocus?',
        yes: 'Yes! It could reach lots of leaves.',
        options: [['leafy', 'To reach leaves'], ['ball', 'To play ball'], ['hat', 'To wear hats']],
      },
      captain: {
        q: 'How long was Diplodocus?',
        yes: 'Yes! Diplodocus was as long as two buses.',
        options: [['bus', 'As long as two buses'], ['banana', 'As long as a banana'], ['elephant', 'As long as an elephant']],
      },
    },
  },
  {
    id: 'velociraptor',
    art: 'velociraptor',
    name: 'Velociraptor',
    title: 'Race with Velociraptor',
    story: 'You are Velociraptor, small, quick and feathery! Race along, eat meat and find fossils.',
    food: 'meat',
    foodName: 'Eat meat',
    sky: ['#e07f5a', '#ffeab0'],
    facts: [
      'Velociraptor was small, about the size of a turkey.',
      'Velociraptor had feathers, just like a bird!',
      'Velociraptor had a big curved claw on each foot.',
    ],
    bonus: 'Birds are living dinosaurs! Look outside. Can you see one?',
    quiz: {
      little: {
        q: 'What did Velociraptor have on its body?',
        yes: 'Yes! Velociraptor had feathers.',
        options: [['feather', 'Feathers'], ['leafy', 'Leaves'], ['flower', 'Flowers']],
      },
      captain: {
        q: 'Which of these is a living dinosaur?',
        yes: 'Yes! Birds are living dinosaurs.',
        options: [['bird', 'A bird'], ['frog', 'A frog'], ['bee', 'A bee']],
      },
    },
  },
  {
    id: 'pteranodon',
    art: 'pteranodon',
    name: 'Pteranodon',
    title: 'Fly with Pteranodon',
    story: 'Surprise! Pteranodon could fly. Tap to flap your wings, catch fish and find fossils.',
    food: 'fish',
    foodName: 'Catch fish',
    hint: 'Tap to flap',
    flies: true,
    sky: ['#3f8fd0', '#d4f2f7'],
    facts: [
      'Pteranodon was not a dinosaur! It was a flying reptile from the time of the dinosaurs.',
      'Its wings could stretch wider than a car is long.',
      'Pteranodon had a long beak and no teeth. It ate fish.',
    ],
    bonus: 'The name Pteranodon means wings and no teeth!',
    quiz: {
      little: {
        q: 'What did Pteranodon eat?',
        yes: 'Yes! Pteranodon ate fish.',
        options: [['fish', 'Fish'], ['leafy', 'Leaves'], ['sweet', 'Sweets']],
      },
      captain: {
        q: 'Pteranodon was not a dinosaur. What was it?',
        yes: 'Yes! Pteranodon was a flying reptile.',
        options: [['pteranodon', 'A flying reptile'], ['bird', 'A bird'], ['bee', 'A giant bee']],
      },
    },
  },
];
