import type { DeckId } from '../decks.ts'
import type { DeckContent } from '../types.ts'

export const games = {
  'board-games-and-playground-games': {
    name: 'Board Games & Playground Games',
    words: {
      Easy: [
        'Snap', 'Conkers', 'Hopscotch', 'British Bulldog', 'Cluedo',
        'Monopoly', 'Scrabble', 'Guess Who?', 'Connect 4', 'Jenga',
        'Twister', 'Boggle', 'Battleships', 'Snakes and Ladders', 'Ludo',
        'Chess', 'Draughts', 'Noughts and Crosses', 'Hangman', 'Hide and Seek',
        'Tag', 'What’s the Time, Mr Wolf?', 'Simon Says', 'I Spy', 'Musical Chairs',
        'Musical Statues', 'Pass the Parcel', 'Pin the Tail on the Donkey', 'Sleeping Lions', 'Rock, Paper, Scissors',
        'Duck, Duck, Goose', 'Blind Man’s Buff', 'Marbles', 'Skipping', 'Hula Hoop',
        'Cat’s Cradle', 'Leapfrog', 'Follow the Leader', 'Stuck in the Mud', 'Grandmother’s Footsteps',
        'Tiddlywinks', 'Beetle Drive', 'Dominoes', 'Uno', 'Top Trumps',
        'Pairs (Memory Game)', 'Go Fish', 'Old Maid', 'KerPlunk', 'Hungry Hungry Hippos',
      ],
      Medium: [
        'Operation', 'Mouse Trap', 'Frustration', 'Buckaroo', 'Pop-Up Pirate',
        'Crocodile Dentist', 'Don’t Break the Ice', 'Mr Pop!', 'Gooey Louie', 'Perfection',
        'Labyrinth', 'Mastermind', 'Othello', 'Backgammon', 'Risk',
        'Stratego', 'Trivial Pursuit', 'Pictionary', 'Articulate!', 'Taboo',
        'Cranium', 'Scattergories', 'The Game of Life', 'Pay Day', 'Game of the Goose',
        'The London Game', 'Scotland Yard', 'Ticket to Ride', 'Catan', 'Carcassonne',
        'Dobble', 'Bananagrams', 'Rummikub', 'Qwirkle', 'Sequence',
        'Yahtzee', 'Pass the Pigs', 'Bop It', 'Simon (Electronic Game)', 'Magic: The Gathering',
        'Pokémon Trading Card Game', 'Four Square', 'Elastics', 'French Cricket', 'Sardines',
        'Polo (Playground Game)', 'King of the Castle', 'Capture the Flag', 'Kick the Can', 'Oranges and Lemons',
      ],
      Hard: [
        'Go', 'Xiangqi', 'Shogi', 'Hnefatafl', 'Nine Men’s Morris',
        'Bao (East African Board Game)', 'Oware', 'Pachisi', 'Senet', 'Royal Game of Ur',
        'Fox and Geese', 'Halma', 'Agon', 'Fanorona', 'Alquerque',
        'Surakarta', 'Yut Nori', 'Crokinole', 'Carrom', 'PitchCar',
        'Tâb', 'Mahjong', 'Cribbage', 'Whist', 'Euchre',
        'Piquet', 'Bezique', 'Bar Billiards', 'Shove Ha’penny', 'Shut the Box',
        'Crown and Anchor', 'Ring the Bull', 'Quoits', 'Halli Galli', 'Cockroach Poker',
        'Codenames', 'Dixit', 'Azul', 'Mysterium', 'Pandemic',
        'Forbidden Island', 'Kingdomino', 'Wingspan', 'Patchwork', 'Hive',
        'Onitama', 'Santorini', 'Bohnanza', '6 Nimmt!', 'Haggis',
      ],
    },
  },
} satisfies Partial<Record<DeckId, DeckContent>>
