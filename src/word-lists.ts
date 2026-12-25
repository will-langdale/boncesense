import { actItLists } from './act-it-word-lists.ts'
import { britishIndieLists } from './british-indie-word-lists.ts'
import { britishHistory } from './british-history.ts'
import { geographyCategories } from './geography-word-lists.ts'
import { musicCategories } from './music-word-lists.ts'
import { popCultureCategories } from './pop-culture-word-lists.ts'
import { singItLists } from './sing-it-word-lists.ts'
import { videoGameLists } from './video-game-word-lists.ts'

export const difficulties = ['Easy', 'Medium', 'Hard'] as const
export type Difficulty = typeof difficulties[number]

type Category = {
  name: string
  topic: string
  words: Record<Difficulty, readonly string[]>
}

export const clueInstructions: Partial<Record<string, string>> = {
  'Act It!': 'Act out each prompt silently.',
  'Sing It!': 'Sing the song for your team to guess.',
  'Guitar Riffs': 'Hum or sing the guitar riff for your team to guess.',
}

export const categories: readonly Category[] = [
  {
    name: 'Animals',
    topic: 'Nature',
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
  {
    name: 'Movies',
    topic: 'Entertainment',
    words: {
      Easy: [
        'Frozen', 'Toy Story', 'Finding Nemo', 'The Lion King', 'Shrek', 'Moana', 'Cars', 'Inside Out', 'Despicable Me', 'Kung Fu Panda',
        'Encanto', 'Lilo & Stitch', 'The Incredibles', 'Monsters, Inc.', 'Up', 'Ratatouille', 'Coco', 'WALL-E', 'The Little Mermaid', 'Beauty and the Beast',
        'Aladdin', 'Mulan', 'Hercules', 'Tarzan', 'Dumbo', 'Bambi', 'Pinocchio', 'Peter Pan', 'Cinderella', 'Sleeping Beauty',
        'Snow White and the Seven Dwarfs', 'The Jungle Book', 'Alice in Wonderland', 'Mary Poppins', 'The Wizard of Oz', 'Willy Wonka & the Chocolate Factory', 'Paddington', 'Matilda', 'Home Alone', 'The Grinch',
        'How to Train Your Dragon', 'Madagascar', 'Ice Age', 'The Lego Movie', 'The Super Mario Bros. Movie', 'Sonic the Hedgehog', 'A Minecraft Movie', 'The Angry Birds Movie', 'Pokémon Detective Pikachu', 'Trolls',
        'Sing', 'The Secret Life of Pets', 'Zootopia', 'Tangled', 'Brave', 'Turning Red', 'Luca', 'Elemental', 'Soul', 'Onward',
        'Big Hero 6', 'Bolt', 'Chicken Little', 'Meet the Robinsons', 'Wreck-It Ralph', 'Wish', 'Raya and the Last Dragon', 'The Princess and the Frog', 'The Emperor’s New Groove', 'Brother Bear',
        'Puss in Boots', 'The Bad Guys', 'The Wild Robot', 'Migration', 'The Croods', 'Megamind', 'Cloudy with a Chance of Meatballs', 'Hotel Transylvania', 'Rio', 'Happy Feet',
        'Surf’s Up', 'Bee Movie', 'Over the Hedge', 'Flushed Away', 'Chicken Run', 'A Bug’s Life', 'A Shaun the Sheep Movie', 'The Peanuts Movie', 'Horton Hears a Who!', 'The Lorax',
        'Stuart Little', 'Benji', 'Babe', 'Free Willy', 'Space Jam', 'Spy Kids', 'Nanny McPhee', 'Night at the Museum', 'The Polar Express', 'The Muppet Christmas Carol',
      ],
      Medium: [
        'Jurassic Park', 'Titanic', 'Jaws', 'Rocky', 'Top Gun', 'The Matrix', 'Ghostbusters', 'Back to the Future', 'E.T. the Extra-Terrestrial', 'Forrest Gump',
        'The Truman Show', 'Groundhog Day', 'Mrs. Doubtfire', 'School of Rock', 'Mean Girls', 'Clueless', 'Legally Blonde', 'The Devil Wears Prada', 'Barbie', 'Mamma Mia!',
        'Grease', 'The Sound of Music', 'West Side Story', 'Dirty Dancing', 'Footloose', 'Hairspray', 'Chicago', 'La La Land', 'Moulin Rouge!', 'The Greatest Showman',
        'Pirates of the Caribbean: The Curse of the Black Pearl', 'The Lord of the Rings: The Fellowship of the Ring', 'Harry Potter and the Philosopher’s Stone', 'Star Wars: A New Hope', 'Raiders of the Lost Ark', 'The Mummy', 'The Princess Bride', 'The NeverEnding Story', 'Jumanji', 'Hook',
        'The Hunger Games', 'Twilight', 'Divergent', 'The Maze Runner', 'Ready Player One', 'Avatar', 'Dune', 'Interstellar', 'Inception', 'Gravity',
        'The Martian', 'Apollo 13', 'Armageddon', 'Independence Day', 'Men in Black', 'The Fifth Element', 'Terminator 2: Judgment Day', 'Alien', 'Predator', 'RoboCop',
        'Speed', 'Die Hard', 'Mission: Impossible', 'Casino Royale', 'The Bourne Identity', 'The Italian Job', 'Ocean’s Eleven', 'Catch Me If You Can', 'Now You See Me', 'The Fast and the Furious',
        'John Wick', 'Taken', 'Gladiator', 'Braveheart', 'The Last Samurai', 'Saving Private Ryan', 'Dunkirk', '1917', 'Oppenheimer', 'A Beautiful Mind',
        'The Social Network', 'The Imitation Game', 'The King’s Speech', 'Hidden Figures', 'The Blind Side', 'Moneyball', 'Cool Runnings', 'Bend It Like Beckham', 'Remember the Titans', 'Coach Carter',
        'Notting Hill', 'Love Actually', 'Pretty Woman', 'When Harry Met Sally...', 'You’ve Got Mail', 'The Notebook', 'Crazy Rich Asians', 'Wedding Crashers', 'Bridesmaids', 'My Big Fat Greek Wedding',
      ],
      Hard: [
        'The Third Man', 'Brief Encounter', 'The Red Shoes', 'The 39 Steps', 'The Lady Vanishes', 'Black Narcissus', 'A Matter of Life and Death', 'The Lavender Hill Mob', 'Kind Hearts and Coronets', 'The Bridge on the River Kwai',
        'Double Indemnity', 'Sunset Boulevard', 'The Maltese Falcon', 'Touch of Evil', 'The Big Sleep', 'Laura (1944)', 'Out of the Past', 'The Killing', 'Sweet Smell of Success', 'In a Lonely Place',
        '12 Angry Men', 'On the Waterfront', 'A Streetcar Named Desire', 'The Night of the Hunter', 'All About Eve', 'Some Like It Hot', 'The Apartment', 'Roman Holiday', 'Sabrina (1954)', 'Harvey',
        'Seven Samurai', 'Rashomon', 'Yojimbo', 'Ikiru', 'Tokyo Story', 'Ugetsu', 'Harakiri', 'Godzilla Minus One', 'Tampopo', 'Shoplifters',
        'Bicycle Thieves', 'Cinema Paradiso', 'La Dolce Vita', '8½', 'The Conformist', 'Life Is Beautiful', 'The Great Beauty', 'The Battle of Algiers', 'The Leopard', 'A Fistful of Dollars',
        'The 400 Blows', 'Breathless', 'Cléo from 5 to 7', 'The Umbrellas of Cherbourg', 'Playtime', 'The Wages of Fear', 'Diabolique', 'The Discreet Charm of the Bourgeoisie', 'Amélie', 'Portrait of a Lady on Fire',
        'Metropolis', 'Nosferatu', 'M (1931)', 'The Cabinet of Dr. Caligari', 'Wings of Desire', 'Run Lola Run', 'Downfall', 'The Lives of Others', 'Good Bye, Lenin!', 'Das Boot',
        'The Seventh Seal', 'Persona', 'Wild Strawberries', 'Let the Right One In', 'Babette’s Feast', 'The Hunt (2012)', 'Another Round', 'The Worst Person in the World', 'Rare Exports', 'Force Majeure',
        'In the Mood for Love', 'Chungking Express', 'Farewell My Concubine', 'Raise the Red Lantern', 'A Separation', 'Close-Up', 'Taste of Cherry', 'The Lunchbox', 'Pather Panchali', 'Lagaan',
        'Paris, Texas', 'Waking Life', 'Blood Simple', 'Raising Arizona', 'Barton Fink', 'The Straight Story', 'The Conversation', 'The Last Picture Show', 'Being There', 'The Verdict',
      ],
    },
  },
  {
    name: 'Food',
    topic: 'Food & drink',
    words: {
      Easy: [
        'Apple', 'Banana', 'Orange', 'Pear', 'Peach', 'Plum', 'Pineapple', 'Mango', 'Watermelon', 'Grapes',
        'Strawberry', 'Raspberry', 'Blueberry', 'Blackberry', 'Cherry', 'Kiwi Fruit', 'Lemon', 'Lime', 'Coconut', 'Avocado',
        'Carrot', 'Potato', 'Tomato', 'Cucumber', 'Broccoli', 'Cauliflower', 'Sweetcorn', 'Peas', 'Green Beans', 'Cabbage',
        'Lettuce', 'Spinach', 'Onion', 'Garlic', 'Pumpkin', 'Mushroom', 'Beetroot', 'Radish', 'Celery', 'Aubergine',
        'Bread', 'Toast', 'Crumpet', 'Bagel', 'Croissant', 'Cracker', 'Pancake', 'Waffle', 'Porridge', 'Cereal',
        'Pizza', 'Hamburger', 'Hot Dog', 'Fish Fingers', 'Chicken Nuggets', 'Macaroni Cheese', 'Spaghetti', 'Lasagne', 'Taco', 'Burrito',
        'French Fries', 'Mashed Potato', 'Baked Beans', 'Scrambled Eggs', 'Omelette', 'Bacon', 'Sausage', 'Meatballs', 'Roast Chicken', 'Steak',
        'Ham', 'Salami', 'Tuna Sandwich', 'Fried Egg', 'Sushi', 'Rice', 'Noodle Soup', 'Tomato Soup', 'Grilled Cheese', 'Garlic Bread',
        'Milk', 'Yoghurt', 'Butter', 'Cream Cheese', 'Cheddar', 'Peanut Butter', 'Strawberry Jam', 'Honey', 'Ketchup', 'Mayonnaise',
        'Chocolate', 'Vanilla Ice Cream', 'Cupcake', 'Doughnut', 'Brownie', 'Chocolate Chip Cookie', 'Jelly Beans', 'Marshmallow', 'Popcorn', 'Fruit Salad',
      ],
      Medium: [
        'Paella', 'Risotto', 'Gnocchi', 'Ravioli', 'Carbonara', 'Cannelloni', 'Fettuccine Alfredo', 'Pesto', 'Focaccia', 'Ciabatta',
        'Bruschetta', 'Caprese Salad', 'Minestrone', 'Tiramisu', 'Panna Cotta', 'Cannoli', 'Gelato', 'Calzone', 'Polenta', 'Biscotti',
        'Coq au Vin', 'Ratatouille', 'Quiche Lorraine', 'French Onion Soup', 'Beef Bourguignon', 'Croque Monsieur', 'Steak Tartare', 'Crêpes', 'Éclair', 'Crème Brûlée',
        'Shepherd’s Pie', 'Bangers and Mash', 'Toad in the Hole', 'Cornish Pasty', 'Scotch Egg', 'Yorkshire Pudding', 'Sticky Toffee Pudding', 'Victoria Sponge', 'Scones', 'Shortbread',
        'Falafel', 'Hummus', 'Tabbouleh', 'Baba Ganoush', 'Shawarma', 'Kebab', 'Couscous', 'Shakshuka', 'Halloumi', 'Baklava',
        'Pad Thai', 'Green Curry', 'Pho', 'Spring Rolls', 'Satay', 'Kimchi', 'Bibimbap', 'Tempura', 'Ramen', 'Miso Soup',
        'Samosa', 'Onion Bhaji', 'Tandoori Chicken', 'Chicken Tikka Masala', 'Biryani', 'Dal', 'Naan', 'Poppadom', 'Saag Paneer', 'Gulab Jamun',
        'Guacamole', 'Quesadilla', 'Enchiladas', 'Nachos', 'Churros', 'Ceviche', 'Empanadas', 'Jambalaya', 'Gumbo', 'Pulled Pork',
        'Eggs Benedict', 'Hash Browns', 'Clam Chowder', 'Caesar Salad', 'Coleslaw', 'Surf and Turf', 'Banana Split', 'Key Lime Pie', 'Pecan Pie', 'New York Cheesecake',
        'Camembert', 'Feta', 'Gorgonzola', 'Manchego', 'Mozzarella', 'Ricotta', 'Gruyère', 'Prosciutto', 'Chorizo', 'Black Pudding',
      ],
      Hard: [
        'Okonomiyaki', 'Takoyaki', 'Chawanmushi', 'Katsudon', 'Unagi', 'Nattō', 'Onigiri', 'Yakisoba', 'Karaage', 'Tamagoyaki',
        'Mapo Tofu', 'Xiaolongbao', 'Dan Dan Noodles', 'Congee', 'Char Siu', 'Century Egg', 'Mooncake', 'Scallion Pancake', 'Lion’s Head Meatballs', 'Egg Tart',
        'Bún Chả', 'Bánh Xèo', 'Cơm Tấm', 'Cao Lầu', 'Khao Soi', 'Som Tam', 'Tom Yum', 'Larb', 'Massaman Curry', 'Mango Sticky Rice',
        'Laksa', 'Nasi Lemak', 'Beef Rendang', 'Roti Canai', 'Gado-Gado', 'Bubur Cha Cha', 'Bak Kut Teh', 'Char Kway Teow', 'Ayam Penyet', 'Otak-Otak',
        'Pani Puri', 'Dosa', 'Idli', 'Vada Pav', 'Pav Bhaji', 'Pesarattu', 'Rasgulla', 'Jalebi', 'Shrikhand', 'Puttu',
        'Fesenjan', 'Ghormeh Sabzi', 'Tahdig', 'Kashk-e Bademjan', 'Kibbeh', 'Fattoush', 'Muhammara', 'Mansaf', 'Musakhan', 'Mujaddara',
        'Injera', 'Doro Wat', 'Egusi Soup', 'Jollof Rice', 'Suya', 'Bunny Chow', 'Bobotie', 'Biltong', 'Chakalaka', 'Malva Pudding',
        'Khachapuri', 'Khinkali', 'Lobio', 'Satsivi', 'Šaltibarščiai', 'Pierogi', 'Cepelinai', 'Bigos', 'Papanasi', 'Banitsa',
        'Arepa', 'Pupusa', 'Sopaipilla', 'Feijoada', 'Pão de Queijo', 'Moqueca', 'Brigadeiro', 'Lomo Saltado', 'Ají de Gallina', 'Chiles en Nogada',
        'Bouillabaisse', 'Cassoulet', 'Pissaladière', 'Socca', 'Gougères', 'Tarte Tatin', 'Kouign-Amann', 'Île Flottante', 'Mont Blanc Dessert', 'Canelé',
      ],
    },
  },
  {
    name: 'Celebrities',
    topic: 'Entertainment',
    words: {
      Easy: [
        'Taylor Swift', 'Ariana Grande', 'Billie Eilish', 'Olivia Rodrigo', 'Sabrina Carpenter', 'Dua Lipa', 'Ed Sheeran', 'Harry Styles', 'Justin Bieber', 'Selena Gomez',
        'Miley Cyrus', 'Demi Lovato', 'Katy Perry', 'Lady Gaga', 'Rihanna', 'Beyoncé', 'Shakira', 'Adele', 'Bruno Mars', 'Michael Jackson',
        'JoJo Siwa', 'Meghan Trainor', 'Sia', 'P!nk', 'Nick Jonas', 'Kelly Clarkson', 'Dolly Parton', 'Stevie Wonder', 'Elton John', 'Pharrell Williams',
        'Dwayne Johnson', 'John Cena', 'Jack Black', 'Kevin Hart', 'Chris Pratt', 'Chris Hemsworth', 'Tom Holland', 'Zendaya', 'Ryan Reynolds', 'Hugh Jackman',
        'Emma Watson', 'Daniel Radcliffe', 'Rupert Grint', 'Emma Stone', 'Anne Hathaway', 'Julie Andrews', 'Idina Menzel', 'Kristen Bell', 'Steve Carell', 'Ben Stiller',
        'Jim Carrey', 'Eddie Murphy', 'Mike Myers', 'Tom Hanks', 'Tim Allen', 'Will Smith', 'Robin Williams', 'Rowan Atkinson', 'Jackie Chan', 'Adam Sandler',
        'Margot Robbie', 'Ryan Gosling', 'Millie Bobby Brown', 'Jenna Ortega', 'Awkwafina', 'Miranda Cosgrove', 'Dove Cameron', 'Sofia Carson', 'Auliʻi Cravalho', 'Lin-Manuel Miranda',
        'Cristiano Ronaldo', 'Lionel Messi', 'Kylian Mbappé', 'Neymar', 'Erling Haaland', 'Mohamed Salah', 'David Beckham', 'Alex Morgan', 'Marta', 'Sam Kerr',
        'LeBron James', 'Stephen Curry', 'Michael Jordan', 'Kobe Bryant', 'Shaquille O’Neal', 'Simone Biles', 'Serena Williams', 'Usain Bolt', 'Lewis Hamilton', 'Max Verstappen',
        'MrBeast', 'Mark Rober', 'DanTDM', 'Ryan Kaji', 'Ninja (Fortnite streamer)', 'Preston Arsement', 'Jordan Matter', 'Markiplier', 'David Attenborough', 'Steve Irwin',
      ],
      Medium: [
        'Leonardo DiCaprio', 'Brad Pitt', 'Angelina Jolie', 'George Clooney', 'Julia Roberts', 'Sandra Bullock', 'Meryl Streep', 'Nicole Kidman', 'Cate Blanchett', 'Kate Winslet',
        'Denzel Washington', 'Morgan Freeman', 'Samuel L. Jackson', 'Halle Berry', 'Viola Davis', 'Angela Bassett', 'Regina King', 'Octavia Spencer', 'Whoopi Goldberg', 'Forest Whitaker',
        'Robert De Niro', 'Al Pacino', 'Joe Pesci', 'Dustin Hoffman', 'Robert Redford', 'Clint Eastwood', 'Harrison Ford', 'Mel Gibson', 'Sylvester Stallone', 'Arnold Schwarzenegger',
        'Keanu Reeves', 'Jason Statham', 'Liam Neeson', 'Tom Cruise', 'Matt Damon', 'Ben Affleck', 'Christian Bale', 'Joaquin Phoenix', 'Gary Oldman', 'Russell Crowe',
        'Jennifer Aniston', 'Courteney Cox', 'Lisa Kudrow', 'Matthew Perry', 'Matt LeBlanc', 'David Schwimmer', 'Jason Sudeikis', 'Tina Fey', 'Amy Poehler', 'Aubrey Plaza',
        'Gordon Ramsay', 'Jamie Oliver', 'Nigella Lawson', 'Mary Berry', 'Paul Hollywood', 'Anthony Bourdain', 'Martha Stewart', 'Oprah Winfrey', 'David Letterman', 'Conan O’Brien',
        'Madonna', 'Prince', 'Freddie Mercury', 'David Bowie', 'Tina Turner', 'Whitney Houston', 'Cher', 'Céline Dion', 'Mariah Carey', 'Janet Jackson',
        'Britney Spears', 'Christina Aguilera', 'Jennifer Lopez', 'Justin Timberlake', 'Eminem', 'Snoop Dogg', 'Jay-Z', 'Missy Elliott', 'Nicki Minaj', 'Cardi B',
        'Roger Federer', 'Rafael Nadal', 'Novak Djokovic', 'Andy Murray', 'Venus Williams', 'Naomi Osaka', 'Tiger Woods', 'Rory McIlroy', 'Michael Phelps', 'Katie Ledecky',
        'Tom Brady', 'Patrick Mahomes', 'Travis Kelce', 'Wayne Gretzky', 'Michael Schumacher', 'Fernando Alonso', 'Valentino Rossi', 'Tony Hawk', 'Muhammad Ali', 'Mike Tyson',
      ],
      Hard: [
        'Toshiro Mifune', 'Setsuko Hara', 'Takashi Shimura', 'Hideko Takamine', 'Isuzu Yamada', 'Machiko Kyō', 'Kinuyo Tanaka', 'Chishū Ryū', 'Kōji Yakusho', 'Hideo Kojima',
        'Tony Leung Chiu-wai', 'Maggie Cheung', 'Gong Li', 'Zhang Ziyi', 'Leslie Cheung', 'Chow Yun-fat', 'Brigitte Lin', 'Andy Lau', 'Carina Lau', 'Sammo Hung',
        'Irrfan Khan', 'Naseeruddin Shah', 'Shabana Azmi', 'Smita Patil', 'Om Puri', 'Waheeda Rehman', 'Soumitra Chatterjee', 'Konkona Sen Sharma', 'Tabu', 'Manoj Bajpayee',
        'Marcello Mastroianni', 'Giulietta Masina', 'Anna Magnani', 'Monica Vitti', 'Claudia Cardinale', 'Ennio Morricone', 'Giorgio Armani', 'Federico Fellini', 'Gino Bartali', 'Roberto Benigni',
        'Jeanne Moreau', 'Anna Karina', 'Jean-Paul Belmondo', 'Jean Gabin', 'Anouk Aimée', 'Jean-Louis Trintignant', 'Delphine Seyrig', 'Isabelle Huppert', 'Sandrine Bonnaire', 'Juliette Binoche',
        'Max von Sydow', 'Liv Ullmann', 'Bibi Andersson', 'Ingmar Bergman', 'Agnetha Fältskog', 'Stellan Skarsgård', 'Mads Mikkelsen', 'Sidse Babett Knudsen', 'Caroline Wozniacki', 'Jan-Ove Waldner',
        'Thelma Ritter', 'Billy Wilder', 'Barbara Stanwyck', 'Robert Mitchum', 'Ida Lupino', 'Orson Welles', 'Peter Lorre', 'Edward G. Robinson', 'Hedy Lamarr', 'Veronica Lake',
        'Sister Rosetta Tharpe', 'Big Mama Thornton', 'Ma Rainey', 'Bessie Smith', 'Memphis Minnie', 'Elizabeth Cotten', 'Odetta', 'Mavis Staples', 'Etta James', 'Nina Simone',
        'Fela Kuti', 'Miriam Makeba', 'Hugh Masekela', 'Youssou N’Dour', 'Angélique Kidjo', 'Ali Farka Touré', 'Cesária Évora', 'Salif Keita', 'Manu Dibango', 'King Sunny Adé',
        'Björn Borg', 'Martina Navratilova', 'Chris Evert', 'Arthur Ashe', 'Evonne Goolagong Cawley', 'Rod Laver', 'Althea Gibson', 'Steffi Graf', 'Monica Seles', 'Ivan Lendl',
      ],
    },
  },
  {
    name: 'Maths',
    topic: 'Maths',
    words: {
      Easy: [
        'Counting', 'Zero', 'Addition', 'Subtraction', 'Multiplication',
        'Division', 'Doubles', 'Half', 'Quarter', 'Third',
        'Odd Number', 'Even Number', 'Times Table', 'Equals Sign', 'Plus Sign',
        'Minus Sign', 'Decimal Point', 'Percentage', 'One Hundred', 'One Thousand',
        'Number Line', 'Circle', 'Triangle', 'Square', 'Rectangle',
        'Pentagon', 'Hexagon', 'Cube', 'Sphere', 'Cone',
        'Cylinder', 'Pyramid', 'Right Angle', 'Corner', 'Straight Line',
        'Parallel Lines', 'Perimeter', 'Area', 'Symmetry', 'Pattern',
        'Bar Chart', 'Pie Chart', 'Ruler', 'Calculator', 'Metre',
        'Centimetre', 'Kilogram', 'Litre', 'Dozen', 'Tally Marks',
      ],
      Medium: [
        'Pythagoras', 'Isaac Newton', 'Ada Lovelace', 'Alan Turing', 'Archimedes',
        'Euclid', 'Fibonacci', 'Florence Nightingale', 'Pythagoras’ Theorem', 'Fibonacci Sequence',
        'Pi', 'Prime Number', 'Square Root', 'Cube Root', 'Negative Number',
        'Improper Fraction', 'Recurring Decimal', 'Ratio', 'Mean', 'Median',
        'Mode', 'Range', 'Probability', 'Algebra', 'Equation',
        'Inequality', 'Coordinates', 'Gradient', 'Venn Diagram', 'Scatter Graph',
        'Line Graph', 'Histogram', 'Tessellation', 'Scale Factor', 'Reflection',
        'Rotation', 'Translation', 'Acute Angle', 'Obtuse Angle', 'Circumference',
        'Diameter', 'Radius', 'Volume', 'Trapezium', 'Rhombus',
        'Roman Numerals', 'Factor', 'Common Multiple', 'Rounding', 'Long Division',
      ],
      Hard: [
        'Leonhard Euler', 'Srinivasa Ramanujan', 'Carl Friedrich Gauss', 'Emmy Noether', 'Katherine Johnson',
        'Maryam Mirzakhani', 'Sophie Germain', 'Blaise Pascal', 'René Descartes', 'Bernhard Riemann',
        'Georg Cantor', 'Fermat’s Last Theorem', 'Four Colour Theorem', 'Bayes’ Theorem', 'Gödel’s Incompleteness Theorems',
        'Fundamental Theorem of Calculus', 'Central Limit Theorem', 'Law of Large Numbers', 'Banach–Tarski Paradox', 'Monty Hall Problem',
        'Birthday Paradox', 'Möbius Strip', 'Klein Bottle', 'Fractal', 'Mandelbrot Set',
        'Infinity', 'Imaginary Number', 'Complex Number', 'Logarithm', 'Matrix',
        'Determinant', 'Eigenvector', 'Derivative', 'Integral', 'Differential Equation',
        'Taylor Series', 'Fourier Series', 'Binomial Theorem', 'Pascal’s Triangle', 'Normal Distribution',
        'Standard Deviation', 'Confidence Interval', 'Conditional Probability', 'Game Theory', 'Nash Equilibrium',
        'Graph Theory', 'Knot Theory', 'Topology', 'Set Theory', 'Golden Ratio',
      ],
    },
  },
  ...musicCategories.map(list => ({ ...list, topic: 'Music' })),
  { ...britishHistory, topic: 'History' },
  ...geographyCategories.map(list => ({ ...list, topic: 'Geography' })),
  ...popCultureCategories,
  ...britishIndieLists.map(list => ({ ...list, topic: 'Music' })),
  ...videoGameLists.map(list => ({ ...list, topic: 'Entertainment' })),
  ...actItLists.map(list => ({ ...list, topic: 'Act It!' })),
  ...singItLists.map(list => ({ ...list, topic: 'Sing It!' })),
]
