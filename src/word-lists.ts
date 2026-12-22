export const difficulties = ['Easy', 'Medium', 'Hard'] as const
export type Difficulty = typeof difficulties[number]

type Category = {
  name: string
  words: Record<Difficulty, readonly string[]>
}

export const categories: readonly Category[] = [
  {
    name: 'Animals',
    words: {
      Easy: [
        'Dog', 'Cat', 'Cow', 'Horse', 'Pig', 'Sheep', 'Goat', 'Chicken', 'Duck', 'Rabbit',
        'Hamster', 'Guinea Pig', 'Mouse', 'Rat', 'Donkey', 'Reindeer', 'Goose', 'Turkey', 'Rooster', 'Goldfish',
        'Lion', 'Tiger', 'Elephant', 'Giraffe', 'Zebra', 'Monkey', 'Gorilla', 'Chimpanzee', 'Bear', 'Panda',
        'Polar Bear', 'Kangaroo', 'Koala', 'Praying Mantis', 'Cockroach', 'Hippopotamus', 'Rhinoceros', 'Crocodile', 'Alligator', 'Camel',
        'Wolf', 'Fox', 'Deer', 'Squirrel', 'Hedgehog', 'Raccoon', 'Skunk', 'Bat', 'Sloth', 'Meerkat',
        'Dolphin', 'Whale', 'Shark', 'Octopus', 'Jellyfish', 'Crab', 'Lobster', 'Seahorse', 'Starfish', 'Seal',
        'Penguin', 'Flamingo', 'Peacock', 'Parrot', 'Owl', 'Eagle', 'Swan', 'Pigeon', 'Crow', 'Woodpecker',
        'Frog', 'Toad', 'Turtle', 'Tortoise', 'Snake', 'Lizard', 'Chameleon', 'Iguana', 'Gecko', 'Cobra',
        'Butterfly', 'Moth', 'Bee', 'Wasp', 'Ant', 'Ladybird', 'Dragonfly', 'Grasshopper', 'Cricket', 'Mosquito',
        'Fly', 'Spider', 'Scorpion', 'Snail', 'Slug', 'Earthworm', 'Caterpillar', 'Otter', 'Beaver', 'Walrus',
      ],
      Medium: [
        'Ox', 'Alpaca', 'Llama', 'Bison', 'Buffalo', 'Yak', 'Moose', 'Elk', 'Impala', 'Antelope',
        'Gazelle', 'Wildebeest', 'Warthog', 'Wild Boar', 'Hyena', 'Cheetah', 'Leopard', 'Jaguar', 'Cougar', 'Lynx',
        'Bobcat', 'Coyote', 'Dingo', 'Jackal', 'Wolverine', 'Badger', 'Ferret', 'Weasel', 'Mink', 'Mongoose',
        'Armadillo', 'Anteater', 'Aardvark', 'Opossum', 'Capybara', 'Chinchilla', 'Gerbil', 'Mole', 'Shrew', 'Porcupine',
        'Orangutan', 'Baboon', 'Mandrill', 'Lemur', 'Gibbon', 'Wallaby', 'Wombat', 'Platypus', 'Tasmanian Devil', 'Flying Squirrel',
        'Narwhal', 'Orca', 'Manatee', 'Sea Lion', 'Humpback Whale', 'Hammerhead Shark', 'Great White Shark', 'Stingray', 'Manta Ray', 'Swordfish',
        'Pufferfish', 'Clownfish', 'Anglerfish', 'Salmon', 'Trout', 'Tuna', 'Cod', 'Sardine', 'Eel', 'Barracuda',
        'Squid', 'Cuttlefish', 'Nautilus', 'Sea Urchin', 'Sea Cucumber', 'Mussel', 'Oyster', 'Clam', 'Scallop', 'Shrimp',
        'Ostrich', 'Emu', 'Kiwi', 'Toucan', 'Pelican', 'Heron', 'Stork', 'Kingfisher', 'Kookaburra', 'Hummingbird',
        'Falcon', 'Vulture', 'Albatross', 'Quail', 'Pheasant', 'Komodo Dragon', 'Boa Constrictor', 'Rattlesnake', 'Axolotl', 'Salamander',
      ],
      Hard: [
        'Ibex', 'Saiga', 'Okapi', 'Kudu', 'Eland', 'Oryx', 'Markhor', 'Musk Ox', 'Takin', 'Addax',
        'Pangolin', 'Aardwolf', 'Fossa', 'Binturong', 'Civet', 'Genet', 'Coati', 'Kinkajou', 'Quoll', 'Numbat',
        'Echidna', 'Bandicoot', 'Bilby', 'Quokka', 'Dugong', 'Beluga', 'Vaquita', 'Leopard Seal', 'Elephant Seal', 'Harp Seal',
        'Musk Deer', 'Water Deer', 'Muntjac', 'Pudu', 'Rock Hyrax', 'Agouti', 'Jerboa', 'Pika', 'Degu', 'Gundi',
        'Slow Loris', 'Aye-Aye', 'Tarsier', 'Sifaka', 'Uakari', 'Marmoset', 'Golden Lion Tamarin', 'Proboscis Monkey', 'Howler Monkey', 'Gelada',
        'Shoebill', 'Secretary Bird', 'Cassowary', 'Kakapo', 'Kea', 'Hoatzin', 'Lyrebird', 'Takahe', 'Kagu', 'Kori Bustard',
        'Frigatebird', 'Gannet', 'Cormorant', 'Blue-Footed Booby', 'Spoonbill', 'Avocet', 'Oystercatcher', 'Godwit', 'Curlew', 'Redshank',
        'Tuatara', 'Gharial', 'Caiman', 'Gila Monster', 'Thorny Devil', 'Glass Lizard', 'Basilisk Lizard', 'Green Anole', 'Flying Gecko', 'Matamata',
        'Caecilian', 'Mudpuppy', 'Olm', 'Surinam Toad', 'Glass Frog', 'Fire Salamander', 'Hellbender', 'Darwin’s Frog', 'Purple Frog', 'Tomato Frog',
        'Coelacanth', 'Lungfish', 'Hagfish', 'Lamprey', 'Gar', 'Arapaima', 'Oarfish', 'Barreleye', 'Dumbo Octopus', 'Vampire Squid',
      ],
    },
  },
]
