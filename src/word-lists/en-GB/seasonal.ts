import type { DeckId } from '../decks.ts'
import type { DeckContent } from '../types.ts'

export const seasonal = {
  'halloween-monsters': {
    name: 'Halloween Monsters',
    words: {
      Easy: [
        'Ghost', 'Zombie', 'Vampire', 'Werewolf', 'Mummy', 'Witch', 'Skeleton', 'Frankenstein’s Monster', 'Count Dracula', 'Grim Reaper',
        'Giant Spider', 'Bat Monster', 'Haunted Scarecrow', 'Evil Clown', 'Haunted Doll', 'Pumpkin Monster', 'Swamp Monster', 'Sea Monster', 'Snow Monster', 'Shadow Monster',
        'Troll', 'Goblin', 'Ogre', 'Dragon', 'Gargoyle', 'Cyclops', 'Medusa', 'Minotaur', 'Bigfoot', 'Loch Ness Monster',
        'Boogeyman', 'Hellhound', 'Monster Under the Bed', 'Alien Invader', 'Evil Robot', 'Mutant Rat', 'Giant Snake', 'Giant Octopus', 'Giant Slug', 'Giant Ant',
        'Giant Scorpion', 'Giant Mosquito', 'Giant Leech', 'Man-Eating Plant', 'Killer Mushroom', 'Walking Suit of Armour', 'Living Statue', 'Evil Genie', 'Sandworm', 'Fire Demon',
      ],
      Medium: [
        'Banshee', 'Poltergeist', 'Ghoul', 'Wraith', 'Headless Horseman', 'Will-o’-the-Wisp', 'Phantom of the Opera', 'The Invisible Man', 'Bride of Frankenstein', 'Mr Hyde',
        'Creature from the Black Lagoon', 'The Blob', 'The Fly', 'King Kong', 'Godzilla', 'Mothman', 'Chupacabra', 'Kraken', 'Sirens', 'Hydra',
        'Cerberus', 'Chimera', 'Basilisk', 'Harpy', 'Sphinx', 'Scylla', 'Golem', 'Gremlin', 'Imp', 'Revenant',
        'Slender Man', 'Pennywise', 'Chucky', 'Freddy Krueger', 'Jason Voorhees', 'Michael Myers', 'Ghostface', 'Samara Morgan', 'Beetlejuice', 'Jack Skellington',
        'Oogie Boogie', 'The Grinch', 'Audrey II', 'Predator', 'Xenomorph', 'Demogorgon', 'Weeping Angel', 'Dalek', 'Cyberman', 'Slimer',
      ],
      Hard: [
        'Black Shuck', 'Barghest', 'Redcap', 'Dullahan', 'Kelpie', 'Tatzelwurm', 'Nuckelavee', 'Lambton Worm', 'Jenny Greenteeth', 'Spring-Heeled Jack',
        'Baba Yaga', 'Koschei the Deathless', 'Rusalka', 'Leshy', 'Kikimora', 'Krasue', 'Upiór', 'Vrykolakas', 'Jiangshi', 'Pontianak',
        'Manananggal', 'Penanggalan', 'Aswang', 'Oni', 'Jorōgumo', 'Rokurokubi', 'Kuchisake-onna', 'Yuki-onna', 'Kappa', 'Gashadokuro',
        'Jersey Devil', 'Flatwoods Monster', 'Fresno Nightcrawler', 'Mokele-mbembe', 'Ahuizotl', 'La Llorona', 'El Silbón', 'Grootslang', 'Tokoloshe', 'Nian',
        'Grendel', 'Ammit', 'Apep', 'Typhon', 'Charybdis', 'Cthulhu', 'Shoggoth', 'Pazuzu', 'Candyman', 'Pumpkinhead',
      ],
    },
  },
  'christmas-concepts': {
    name: 'Christmas Concepts',
    words: {
      Easy: [
        'Father Christmas', 'Rudolph', 'Santa’s Sleigh', 'Santa’s Workshop', 'North Pole',
        'Christmas Tree', 'Bauble', 'Tinsel', 'Fairy Lights', 'Christmas Stocking',
        'Christmas Present', 'Wrapping Paper', 'Gift Tag', 'Christmas Card', 'Christmas Cracker',
        'Paper Crown', 'Candy Cane', 'Chocolate Coins', 'Advent Calendar', 'Gingerbread Man',
        'Snowman', 'Snow Angel', 'Snowball Fight', 'Sledge', 'Ice Skating',
        'Christmas Eve', 'Christmas Morning', 'Christmas Jumper', 'Christmas Pyjamas', 'Gingerbread House',
        'Roast Turkey', 'Mince Pie', 'Christmas Pudding', 'Brussels Sprouts', 'Roast Potatoes',
        'Pigs in Blankets', 'Hot Chocolate', 'The Grinch', 'Home Alone', 'Elf on the Shelf',
        'Nativity Play', 'Baby Jesus', 'The Three Wise Men', 'Christmas Carol', 'Jingle Bells',
        'Christmas List', 'Naughty List', 'Chimney', 'Toy Train', 'Snow Globe',
      ],
      Medium: [
        'Boxing Day', 'Secret Santa', 'Midnight Mass', 'Christmas Eve Box', 'The King’s Christmas Broadcast',
        'Christmas Market', 'Christmas Lights Switch-On', 'Christmas Jumper Day', 'Carols by Candlelight', 'Christmas Number One',
        'Mistletoe', 'Holly', 'Christmas Wreath', 'Poinsettia', 'Paper Chain',
        'Tree Skirt', 'Christmas Sack', 'Nutcracker Soldier', 'Satsuma in a Stocking', 'Yule Log Cake',
        'Bread Sauce', 'Brandy Butter', 'Mulled Wine', 'Eggnog', 'Stollen',
        'Panettone', 'Chocolate Orange', 'Selection Box', 'Quality Street Tin', 'Prawn Cocktail Starter',
        'Turkey Curry', 'Chestnuts Roasting', 'Christmas Leftovers Sandwich', 'Flaming Christmas Pudding', 'Snowball Cocktail',
        'Christmas Pantomime', 'Pantomime Dame', 'The Snowman (film)', 'The Muppet Christmas Carol', 'The Polar Express',
        'Love Actually', 'Ebenezer Scrooge', 'Tiny Tim', 'Last Christmas (Wham!)', 'Fairytale of New York',
        'The Twelve Days of Christmas', 'Silent Night', 'Away in a Manger', 'Star of Bethlehem', 'Donkey in the Nativity',
      ],
      Hard: [
        'Stir-up Sunday', 'Christingle', 'Nine Lessons and Carols', 'Advent Wreath', 'Jesse Tree',
        'Twelfth Night', 'Epiphany', 'Feast of St Stephen', 'Feast of the Holy Innocents', 'Posada Procession',
        'Wassailing', 'Mummers’ Play', 'Mari Lwyd', 'Guernsey Christmas Swim', 'Yule Goat',
        'Krampus', 'Sinterklaas', 'La Befana', 'Jólabókaflóð', 'Icelandic Yule Lads',
        'Caga Tió', 'Saint Lucia Day', 'Bûche de Noël', 'Lebkuchen', 'Speculaas',
        'Risalamande', 'Joulutorttu', 'Saffron Buns', 'Feast of the Seven Fishes', 'Christmas KFC in Japan',
        'Bread Sauce Studded Onion', 'Christmas Pudding Sixpence', 'Mincemeat with Suet', 'Smoking Bishop', 'Tom and Jerry Punch',
        'Norway’s Trafalgar Square Tree', 'The Christmas Truce', 'First Commercial Christmas Card', 'Operation Christmas Drop', 'NORAD Tracks Santa',
        'Ghost of Christmas Yet to Come', 'Jacob Marley’s Chains', 'The Snow Queen', 'The Snowman and the Snowdog', 'Dance of the Sugar Plum Fairy',
        'In the Bleak Midwinter', 'Gaudete', 'Coventry Carol', 'Sussex Carol', 'I Saw Three Ships',
      ],
    },
  },
} satisfies Partial<Record<DeckId, DeckContent>>
