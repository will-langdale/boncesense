import type { DeckId } from '../decks.ts'
import type { DeckContent } from '../types.ts'

export const language = {
  'british-sayings-and-slang': {
    name: 'British Sayings & Slang',
    words: {
      Easy: [
        'Chuffed to Bits', 'Taking the Mick', 'A Storm in a Teacup', 'Piece of Cake', 'Break a Leg',
        'Raining Cats and Dogs', 'On Cloud Nine', 'Spill the Beans', 'Let the Cat Out of the Bag', 'Once in a Blue Moon',
        'Under the Weather', 'Feeling Peckish', 'Knackered', 'Gutted', 'Gobsmacked',
        'Fancy a Cuppa?', 'Cheers', 'Telly', 'Brolly', 'Loo',
        'Sarnie', 'Biccy', 'Fizzy Pop', 'Quid', 'Fiver',
        'Tenner', 'Mate', 'Natter', 'Numpty', 'Sod’s Law',
        'A Bit Fishy', 'Full of Beans', 'In a Pickle', 'Pull Your Socks Up', 'Mind Your P’s and Q’s',
        'Hold Your Horses', 'Get a Move On', 'Fit as a Fiddle', 'The Bees’ Knees', 'Spick and Span',
        'Bite Off More Than You Can Chew', 'Hit the Nail on the Head', 'Cost an Arm and a Leg', 'Every Cloud Has a Silver Lining', 'Keep Your Chin Up',
        'Like Two Peas in a Pod', 'The Last Straw', 'Up at the Crack of Dawn', 'Butterfingers', 'A Fine Kettle of Fish',
      ],
      Medium: [
        'All Mouth and No Trousers', 'Ants in Your Pants', 'Barking Up the Wrong Tree', 'Beating Around the Bush', 'Bob’s Your Uncle',
        'Brass Monkeys', 'Bright-Eyed and Bushy-Tailed', 'Can’t Be Bothered', 'Cheesed Off', 'Cheap as Chips',
        'Chinwag', 'Clutching at Straws', 'Come a Cropper', 'Cream Crackered', 'Damp Squib',
        'Dead Ringer', 'Donkey’s Years', 'Do One', 'Dodgy', 'Gone Pear-Shaped',
        'Having a Giraffe', 'Higgledy-Piggledy', 'How’s Your Father?', 'Keep Schtum', 'Leg It',
        'Load of Tosh', 'Lost the Plot', 'Miffed', 'Muggins Here', 'Mum’s the Word',
        'Nit-picking', 'Not My Cup of Tea', 'Off Your Trolley', 'On the Pull', 'One Sandwich Short of a Picnic',
        'Porkies', 'Put a Sock in It', 'Scatty', 'Six of One and Half a Dozen of the Other', 'Skint',
        'Spanner in the Works', 'Spend a Penny', 'Squeaky Bum Time', 'Stiff Upper Lip', 'Straight From the Horse’s Mouth',
        'Taking the Biscuit', 'That’s Your Lot', 'Throw a Wobbly', 'Up the Duff', 'Warts and All',
      ],
      Hard: [
        'A Month of Sundays', 'As Mad as a Box of Frogs', 'Bent as a Nine-Bob Note', 'Bring Home the Bacon', 'By Hook or by Crook',
        'Carry Coals to Newcastle', 'Cold Hands, Warm Heart', 'Cut Your Coat According to Your Cloth', 'Doolally', 'Faff About',
        'Fettle', 'Fur Coat and No Knickers', 'Get Your Skates On', 'Give Over', 'Go Off on One',
        'Gordon Bennett', 'Have Your Guts for Garters', 'Hobson’s Choice', 'Horses for Courses', 'If the Cap Fits',
        'It’s All Gone Pete Tong', 'Jam Tomorrow', 'Keep Your Powder Dry', 'Knee-High to a Grasshopper', 'Like It or Lump It',
        'Mardy', 'Mint (Excellent)', 'Mither', 'My Old China', 'Nowt',
        'Owt', 'Put Wood in t’ Hole', 'Rattle Your Dags', 'Reet', 'Rob Peter to Pay Paul',
        'Sassenach', 'Shanks’s Pony', 'Shufti', 'Skive', 'Slap and Tickle',
        'Snookered', 'Softly, Softly, Catchee Monkey', 'Take the King’s Shilling', 'Tell That to the Marines', 'The Full Monty',
        'The Game’s Up', 'Make a Rod for Your Own Back', 'Tickety-Boo', 'Up the Wooden Hill', 'Well I Never',
      ],
    },
  },
} satisfies Partial<Record<DeckId, DeckContent>>
