import type { DeckId } from '../decks.ts'
import type { DeckContent } from '../types.ts'

export const sport = {
  'sports-and-games': {
    name: 'Sports & Games',
    words: {
      Easy: [
        'Football', 'Cricket', 'Rugby', 'Tennis', 'Darts',
        'Snooker', 'Golf', 'Swimming', 'Cycling', 'Athletics',
        'Netball', 'Basketball', 'Badminton', 'Table Tennis', 'Gymnastics',
        'Boxing', 'Hockey', 'Volleyball', 'Skateboarding', 'Ice Skating',
        'Skiing', 'Snowboarding', 'Surfing', 'Rowing', 'Sailing',
        'Horse Racing', 'Formula 1', 'Wimbledon', 'The Olympics', 'FA Cup',
        'Premier League', 'World Cup', 'Penalty Shoot-out', 'Red Card', 'Yellow Card',
        'Own Goal', 'Hat-trick', 'Goalkeeper', 'Referee', 'Cricket Bat',
        'Tennis Racket', 'Shuttlecock', 'Golf Club', 'Shin Pads', 'Starting Blocks',
        'Relay Baton', 'Swimming Goggles', 'Finish Line', 'Gold Medal', 'Corner Kick',
      ],
      Medium: [
        'The Ashes', 'Six Nations', 'Ryder Cup', 'Grand National', 'Cheltenham Festival',
        'The Open Championship', 'London Marathon', 'British Grand Prix', 'The Boat Race', 'Commonwealth Games',
        'Paralympic Games', 'Tour de France', 'Wembley Stadium', 'Lord’s Cricket Ground', 'Murrayfield',
        'Twickenham', 'Principality Stadium', 'Crucible Theatre', 'Centre Court', 'Offside Rule',
        'Free Kick', 'Extra Time', 'Video Assistant Referee', 'Drop Goal', 'Conversion',
        'Line-out', 'Scrum', 'Try', 'Wicketkeeper', 'Leg Before Wicket',
        'Googly', 'Yorker', 'Golden Duck', 'Maiden Over', 'Tie-break',
        'Double Fault', 'Ace (Tennis)', 'Deuce', 'Hole in One', 'Birdie',
        'Bunker', 'Break (Snooker)', 'Bullseye', 'Photo Finish', 'False Start',
        'Pole Position', 'Pit Stop', 'Clean Sheet', 'Rounders', 'Squash',
      ],
      Hard: [
        'Duckworth–Lewis–Stern Method', 'Follow-on', 'Nightwatchman (Cricket)', 'Reverse Swing', 'Silly Point',
        'Deep Midwicket', 'Leg Slip', 'Carrom Ball', 'Doosra', 'Dead Ball',
        'Declaration', 'Innings Victory', 'Penalty Try', 'Garryowen (Rugby)', 'Ruck',
        'Maul', 'Knock-on', 'Gatland’s Law', 'Decathlon', 'Heptathlon',
        'Steeplechase', 'Triple Jump', 'Hammer Throw', 'Fosbury Flop', 'Negative Split',
        'Keirin', 'Derny', 'Madison (Cycling)', 'Omnium', 'Points Race',
        'Slipstream', 'Drag Reduction System', 'Understeer', 'Parc Fermé', 'Gravel Trap',
        'Apex (Motor Racing)', 'Stableford Scoring', 'Albatross (Golf)', 'Mulligan', 'Pot Bunker',
        'Gimme Putt', 'Maximum Break (Snooker)', 'Free Ball (Snooker)', 'Double In (Darts)', 'Shanghai (Darts)',
        'Nine-Dart Finish', 'King of the Mountains Jersey', 'Net Run Rate', 'Scrum-Half', 'Holding Midfielder',
      ],
    },
  },
} satisfies Partial<Record<DeckId, DeckContent>>
