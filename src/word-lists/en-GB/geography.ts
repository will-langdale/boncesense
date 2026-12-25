import type { DeckId } from '../decks.ts'
import type { DeckContent } from '../types.ts'

export const geography = {
  'famous-cities': {
    name: 'Famous Cities',
    words: {
      Easy: [
        'London', 'Paris', 'New York', 'Rome', 'Tokyo', 'Sydney', 'Dubai', 'Los Angeles', 'Las Vegas', 'Toronto',
        'Berlin', 'Madrid', 'Barcelona', 'Amsterdam', 'Athens', 'Venice', 'Dublin', 'Edinburgh', 'Manchester', 'Liverpool',
        'Chicago', 'Miami', 'San Francisco', 'Boston', 'Washington, DC', 'Seattle', 'Vancouver', 'Montreal', 'Mexico City', 'Rio de Janeiro',
        'Beijing', 'Shanghai', 'Hong Kong', 'Singapore', 'Bangkok', 'Seoul', 'Mumbai', 'Delhi', 'Istanbul', 'Jerusalem',
        'Cairo', 'Cape Town', 'Moscow', 'Lisbon', 'Vienna', 'Prague', 'Copenhagen', 'Stockholm', 'Florence', 'Melbourne',
      ],
      Medium: [
        'Glasgow', 'Cardiff', 'Belfast', 'Oxford', 'Bath', 'Brighton', 'Bristol', 'Cambridge', 'Newcastle upon Tyne', 'York',
        'Milan', 'Naples', 'Munich', 'Hamburg', 'Marseille', 'Lyon', 'Brussels', 'Zurich', 'Geneva', 'Budapest',
        'Warsaw', 'Helsinki', 'Oslo', 'Reykjavík', 'Bruges', 'Porto', 'Seville', 'Valencia', 'Dubrovnik', 'Kraków',
        'New Orleans', 'Philadelphia', 'Houston', 'Denver', 'Nashville', 'Detroit', 'Ottawa', 'Quebec City', 'Havana', 'Buenos Aires',
        'São Paulo', 'Lima', 'Bogotá', 'Santiago', 'Marrakesh', 'Nairobi', 'Johannesburg', 'Kyoto', 'Kuala Lumpur', 'Auckland',
      ],
      Hard: [
        'Tallinn', 'Riga', 'Vilnius', 'Ljubljana', 'Bratislava', 'Sarajevo', 'Skopje', 'Tirana', 'Bucharest', 'Sofia',
        'Tbilisi', 'Yerevan', 'Baku', 'Tashkent', 'Samarkand', 'Bishkek', 'Dushanbe', 'Ashgabat', 'Almaty', 'Ulaanbaatar',
        'Chiang Mai', 'Luang Prabang', 'Siem Reap', 'Yogyakarta', 'Surabaya', 'Da Nang', 'Kanazawa', 'Fukuoka', 'Busan', 'Chengdu',
        'Fez', 'Essaouira', 'Timbuktu', 'Dakar', 'Accra', 'Kigali', 'Maputo', 'Windhoek', 'Lusaka', 'Antananarivo',
        'Valparaíso', 'Cartagena', 'Medellín', 'Oaxaca City', 'Guanajuato', 'Cusco', 'Arequipa', 'Montevideo', 'Asunción', 'Paramaribo',
      ],
    },
  },
  'geography': {
    name: 'Geography',
    words: {
      Easy: [
        'Mountain', 'Hill', 'Valley', 'River', 'Lake', 'Pond', 'Waterfall', 'Ocean', 'Beach', 'Island',
        'Desert', 'Rainforest', 'Jungle', 'Volcano', 'Glacier', 'Cave', 'Cliff', 'Canyon', 'Coastline', 'Coral Reef',
        'North Pole', 'South Pole', 'Equator', 'Continent', 'Map', 'Compass', 'Globe', 'Earthquake', 'Tsunami', 'Dune',
        'Africa', 'Asia', 'Europe', 'Antarctica', 'North America', 'South America', 'Pacific Ocean', 'Atlantic Ocean', 'Indian Ocean', 'Arctic Ocean',
        'Mount Everest', 'Grand Canyon', 'Niagara Falls', 'Sahara Desert', 'Amazon Rainforest', 'River Nile', 'Great Barrier Reef', 'River Thames', 'Himalayas', 'Alps',
      ],
      Medium: [
        'Peninsula', 'Archipelago', 'Delta', 'Estuary', 'Plateau', 'Fjord', 'Savanna', 'Tundra', 'Oasis', 'Wetland',
        'Marsh', 'Mangrove', 'Lagoon', 'Bay', 'Gulf', 'Strait', 'Tributary', 'Iceberg', 'Geyser', 'Sandbar',
        'Latitude', 'Longitude', 'Prime Meridian', 'Tropic of Cancer', 'Tropic of Capricorn', 'Arctic Circle', 'Time Zone', 'Hemisphere', 'Tectonic Plate', 'Erosion',
        'Andes', 'Rocky Mountains', 'Pyrenees', 'Mount Kilimanjaro', 'Mount Fuji', 'Ben Nevis', 'Gobi Desert', 'Kalahari Desert', 'Dead Sea', 'Lake Victoria',
        'Mediterranean Sea', 'Red Sea', 'Black Sea', 'English Channel', 'Panama Canal', 'Suez Canal', 'Danube', 'Mississippi River', 'Galápagos Islands', 'Victoria Falls',
      ],
      Hard: [
        'Alluvial Fan', 'Oxbow Lake', 'Drainage Basin', 'Floodplain', 'River Meander', 'Braided River', 'Endorheic Basin', 'Karst', 'Sinkhole', 'Limestone Pavement',
        'Drumlin', 'Moraine', 'Glacial Erratic', 'Esker', 'Cirque', 'Permafrost', 'Caldera', 'Lava Tube', 'Subduction Zone', 'Transform Fault',
        'Continental Shelf', 'Abyssal Plain', 'Seamount', 'Ocean Trench', 'Mid-Ocean Ridge', 'Rift Valley', 'Rain Shadow', 'Loess', 'Salt Flat', 'Butte',
        'Atacama Desert', 'Namib Desert', 'Taklamakan Desert', 'Lake Baikal', 'Lake Titicaca', 'Lake Tanganyika', 'Okavango Delta', 'Sundarbans', 'Pamir Mountains', 'Karakoram',
        'Mariana Trench', 'Great Rift Valley', 'Strait of Hormuz', 'Bering Strait', 'Drake Passage', 'Bay of Bengal', 'Tierra del Fuego', 'Socotra', 'Svalbard', 'Kerguelen Islands',
      ],
    },
  },
  'countries': {
    name: 'Countries',
    words: {
      Easy: [
        'United Kingdom', 'Ireland', 'France', 'Germany', 'Italy', 'Spain', 'Portugal', 'Greece', 'Netherlands', 'Belgium',
        'Switzerland', 'Austria', 'Sweden', 'Norway', 'Finland', 'Denmark', 'Iceland', 'Poland', 'Ukraine', 'Russia',
        'United States', 'Canada', 'Mexico', 'Brazil', 'Argentina', 'Chile', 'Peru', 'Cuba', 'Jamaica', 'Colombia',
        'China', 'Japan', 'South Korea', 'North Korea', 'India', 'Pakistan', 'Bangladesh', 'Thailand', 'Vietnam', 'Philippines',
        'Australia', 'New Zealand', 'Egypt', 'South Africa', 'Kenya', 'Morocco', 'Saudi Arabia', 'Turkey', 'Nigeria', 'Indonesia',
      ],
      Medium: [
        'Czechia', 'Slovakia', 'Hungary', 'Romania', 'Bulgaria', 'Croatia', 'Serbia', 'Albania', 'Estonia', 'Latvia',
        'Lithuania', 'Luxembourg', 'Malta', 'Cyprus', 'Slovenia', 'Georgia', 'Armenia', 'Kazakhstan', 'Mongolia', 'Nepal',
        'Sri Lanka', 'Cambodia', 'Laos', 'Myanmar', 'Malaysia', 'Singapore', 'United Arab Emirates', 'Qatar', 'Jordan', 'Lebanon',
        'Israel', 'Iran', 'Iraq', 'Oman', 'Ethiopia', 'Tanzania', 'Uganda', 'Ghana', 'Senegal', 'Tunisia',
        'Algeria', 'Madagascar', 'Costa Rica', 'Panama', 'Dominican Republic', 'Haiti', 'Guatemala', 'Ecuador', 'Bolivia', 'Uruguay',
      ],
      Hard: [
        'Andorra', 'Liechtenstein', 'San Marino', 'Monaco', 'Montenegro', 'North Macedonia', 'Bosnia and Herzegovina', 'Moldova', 'Azerbaijan', 'Uzbekistan',
        'Kyrgyzstan', 'Tajikistan', 'Turkmenistan', 'Bhutan', 'Brunei', 'Timor-Leste', 'Comoros', 'Seychelles', 'Cabo Verde', 'São Tomé and Príncipe',
        'Equatorial Guinea', 'Gabon', 'Djibouti', 'Eritrea', 'Burundi', 'Lesotho', 'Eswatini', 'Benin', 'Togo', 'Guinea-Bissau',
        'Sierra Leone', 'Burkina Faso', 'Mauritania', 'Central African Republic', 'Suriname', 'Guyana', 'Belize', 'Saint Kitts and Nevis', 'Saint Lucia', 'Saint Vincent and the Grenadines',
        'Antigua and Barbuda', 'Dominica', 'Grenada', 'Kiribati', 'Tuvalu', 'Nauru', 'Palau', 'Marshall Islands', 'Federated States of Micronesia', 'Vanuatu',
      ],
    },
  },
  'british-geography': {
    name: 'British Geography',
    words: {
      Easy: [
        'England', 'Scotland', 'Wales', 'London', 'Edinburgh',
        'Cardiff', 'Glasgow', 'Manchester', 'Liverpool', 'Birmingham',
        'Leeds', 'Bristol', 'Newcastle upon Tyne', 'Oxford', 'Cambridge',
        'York', 'Bath', 'Brighton', 'Blackpool', 'Nottingham',
        'Sheffield', 'Leicester', 'Coventry', 'Southampton', 'Portsmouth',
        'Plymouth', 'Aberdeen', 'Dundee', 'Swansea', 'River Thames',
        'River Severn', 'Ben Nevis', 'Snowdon (Yr Wyddfa)', 'Lake District', 'Peak District',
        'Scottish Highlands', 'Cornwall', 'Devon', 'Kent', 'Essex',
        'Dorset', 'Norfolk', 'Isle of Wight', 'Loch Ness', 'English Channel',
        'North Sea', 'White Cliffs of Dover', 'Stonehenge', 'Land’s End', 'Hadrian’s Wall',
      ],
      Medium: [
        'Cotswolds', 'Yorkshire Dales', 'North York Moors', 'South Downs', 'New Forest',
        'Dartmoor', 'Exmoor', 'Bannau Brycheiniog (Brecon Beacons)', 'Eryri (Snowdonia)', 'Cairngorms',
        'Pennines', 'Cheviot Hills', 'Malvern Hills', 'Chiltern Hills', 'Mendip Hills',
        'Jurassic Coast', 'Lyme Bay', 'Wash', 'Solent', 'Bristol Channel',
        'Menai Strait', 'Strait of Dover', 'Morecambe Bay', 'Firth of Forth', 'Firth of Clyde',
        'River Tyne', 'River Mersey', 'River Trent', 'River Wye', 'River Tay',
        'River Clyde', 'Loch Lomond', 'Windermere', 'Rutland Water', 'Isle of Skye',
        'Isle of Anglesey', 'Outer Hebrides', 'Orkney', 'Shetland', 'Isles of Scilly',
        'Isle of Arran', 'Pembrokeshire Coast', 'Gower Peninsula', 'Lizard Point', 'John o’ Groats',
        'The Needles', 'Durdle Door', 'Cheddar Gorge', 'Scafell Pike', 'Arthur’s Seat',
      ],
      Hard: [
        'An Teallach', 'Suilven', 'Liathach', 'Beinn Eighe', 'Schiehallion',
        'Ben Lawers', 'Buachaille Etive Mòr', 'Blà Bheinn', 'Braeriach', 'Glyder Fawr',
        'Cadair Idris', 'Pen y Fan', 'Pumlumon', 'Cross Fell', 'Great Gable',
        'High Willhays', 'Brown Willy', 'Roseberry Topping', 'Loch Maree', 'Loch Awe',
        'Loch Shiel', 'Loch Morar', 'Loch Katrine', 'Wast Water', 'Ennerdale Water',
        'Haweswater', 'Ullswater', 'Llyn Tegid', 'Kielder Water', 'Ribblehead Viaduct',
        'Rannoch Moor', 'Flow Country', 'Salisbury Plain', 'Forest of Bowland', 'Kintyre',
        'Mull of Galloway', 'Duncansby Head', 'Cape Wrath', 'Ardnamurchan Point', 'St Abb’s Head',
        'Flamborough Head', 'Spurn Point', 'Skomer', 'Lundy', 'Bardsey Island',
        'St Kilda', 'Staffa', 'Fair Isle', 'Sound of Mull', 'Pentland Firth',
      ],
    },
  },
} satisfies Partial<Record<DeckId, DeckContent>>
