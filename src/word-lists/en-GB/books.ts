import type { DeckId } from '../decks.ts'
import type { DeckContent } from '../types.ts'

export const books = {
  'books-and-book-characters': {
    name: 'Books & Book Characters',
    words: {
      Easy: [
        'The Gruffalo', 'The Gruffalo’s Child', 'The Very Hungry Caterpillar', 'The Tiger Who Came to Tea', 'We’re Going on a Bear Hunt',
        'The Cat in the Hat', 'Green Eggs and Ham', 'Where the Wild Things Are', 'Guess How Much I Love You', 'Elmer the Patchwork Elephant',
        'Spot the Dog', 'The Tale of Peter Rabbit', 'Mrs Tiggy-Winkle', 'Jemima Puddle-Duck', 'The Snowman (Raymond Briggs)',
        'Father Christmas (Raymond Briggs)', 'Funnybones', 'The Jolly Postman', 'The Rainbow Fish', 'Room on the Broom',
        'Stick Man', 'The Snail and the Whale', 'Zog', 'The Highway Rat', 'What the Ladybird Heard',
        'Dear Zoo', 'Peepo!', 'Dogger', 'Hairy Maclary', 'Kipper the Dog',
        'Mog the Forgetful Cat', 'Winnie-the-Pooh', 'Tigger', 'Eeyore', 'Piglet',
        'Matilda Wormwood', 'Miss Trunchbull', 'Charlie Bucket', 'Willy Wonka', 'The BFG',
        'Fantastic Mr Fox', 'James and the Giant Peach', 'George’s Marvellous Medicine', 'The Twits', 'The Witches (Roald Dahl)',
        'The Enormous Crocodile', 'Charlotte’s Web', 'Alice in Wonderland', 'The Mad Hatter', 'The Queen of Hearts',
      ],
      Medium: [
        'Aslan', 'Lucy Pevensie', 'The White Witch', 'The Lion, the Witch and the Wardrobe', 'Prince Caspian',
        'The Voyage of the Dawn Treader', 'Lyra Belacqua', 'Pantalaimon', 'Iorek Byrnison', 'Northern Lights (Philip Pullman)',
        'Artemis Fowl', 'Skulduggery Pleasant', 'Percy Jackson', 'Tracy Beaker', 'Hetty Feather',
        'Tilly and the Bookwanderers', 'Diary of a Wimpy Kid', 'Greg Heffley', 'Tom Gates', 'The Worst Witch',
        'Mildred Hubble', 'Hiccup Horrendous Haddock III', 'The Borrowers', 'Arrietty Clock', 'Stig of the Dump',
        'The Iron Man (Ted Hughes)', 'Tom’s Midnight Garden', 'The Secret Garden', 'The Railway Children', 'Five Children and It',
        'The Famous Five', 'The Secret Seven', 'Anne of Green Gables', 'Little Women', 'Jo March',
        'Black Beauty', 'Heidi', 'The Jungle Book', 'Mowgli', 'Baloo',
        'Treasure Island', 'Long John Silver', 'Robinson Crusoe', 'Gulliver’s Travels', 'Oliver Twist',
        'The Artful Dodger', 'Ebenezer Scrooge', 'Tiny Tim', 'The Wind in the Willows', 'Mr Toad',
      ],
      Hard: [
        'Pride and Prejudice', 'Elizabeth Bennet', 'Mr Darcy', 'Sense and Sensibility', 'Emma Woodhouse',
        'Persuasion (Jane Austen)', 'Jane Eyre', 'Mr Rochester', 'Wuthering Heights', 'Heathcliff',
        'Cathy Earnshaw', 'Great Expectations', 'Miss Havisham', 'Pip (Great Expectations)', 'Bleak House',
        'Esther Summerson', 'Hard Times (Dickens)', 'A Tale of Two Cities', 'Sydney Carton', 'Tess of the d’Urbervilles',
        'Jude the Obscure', 'Far from the Madding Crowd', 'Bathsheba Everdene', 'Middlemarch', 'Dorothea Brooke',
        'Silas Marner', 'Vanity Fair', 'Becky Sharp', 'Mrs Dalloway', 'To the Lighthouse',
        'Orlando (Virginia Woolf)', 'Howards End', 'A Passage to India', 'Brideshead Revisited', 'Rebecca (Daphne du Maurier)',
        'Mrs Danvers', 'The Go-Between', 'The Remains of the Day', 'Stevens (The Remains of the Day)', 'Never Let Me Go',
        'The Curious Incident of the Dog in the Night-Time', 'White Teeth', 'NW (Zadie Smith)', 'Small Island (Andrea Levy)', 'Hortense Roberts',
        'Wolf Hall', 'The Prime of Miss Jean Brodie', 'Jean Brodie', 'The Secret History (Donna Tartt)', 'The Handmaid’s Tale',
      ],
    },
  },
} satisfies Partial<Record<DeckId, DeckContent>>
