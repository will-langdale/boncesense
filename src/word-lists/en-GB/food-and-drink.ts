import type { DeckId } from '../decks.ts'
import type { DeckContent } from '../types.ts'

export const foodAndDrink = {
  'food': {
    name: 'Food',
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
} satisfies Partial<Record<DeckId, DeckContent>>
