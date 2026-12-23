export const RECIPE_MEAL_TYPES = [
  "Breakfast",
  "Lunch",
  "Dinner",
  "Dessert",
  "Snack",
  "Baking",
] as const;

export type RecipeMealType = (typeof RECIPE_MEAL_TYPES)[number];

export const RECIPE_CUISINES = [
  "American",
  "Italian",
  "Mexican",
  "Mediterranean",
  "Asian",
  "French",
  "Middle Eastern",
  "Indian",
] as const;

export type RecipeCuisine = (typeof RECIPE_CUISINES)[number];

export const RECIPE_PREP_TIMES = [
  "Under 15 min",
  "15–30 min",
  "30–60 min",
  "60+ min",
] as const;

export type RecipePrepTime = (typeof RECIPE_PREP_TIMES)[number];

export const RECIPE_DIETARY_TAGS = [
  "Vegetarian",
  "Vegan",
  "Gluten-Free",
  "Dairy-Free",
] as const;

export type RecipeDietaryTag = (typeof RECIPE_DIETARY_TAGS)[number];

export const RECIPE_DIFFICULTIES = [
  "Easy",
  "Medium",
  "Weekend Project",
] as const;

export type RecipeDifficulty = (typeof RECIPE_DIFFICULTIES)[number];

export type RecipeEntry = {
  id: string;
  name: string;
  mealType: RecipeMealType;
  cuisine: RecipeCuisine;
  ingredients: readonly string[];
  prepTime: RecipePrepTime;
  dietaryTags: readonly RecipeDietaryTag[];
  difficulty: RecipeDifficulty;
  cookingIdea: string;
};

export type RecipeFilters = {
  query: string;
  mealType: RecipeMealType | "all";
  cuisine: RecipeCuisine | "all";
  dietary: RecipeDietaryTag | "all";
  prepTime: RecipePrepTime | "all";
};

function recipe(
  id: string,
  name: string,
  mealType: RecipeMealType,
  cuisine: RecipeCuisine,
  ingredients: readonly string[],
  prepTime: RecipePrepTime,
  dietaryTags: readonly RecipeDietaryTag[],
  difficulty: RecipeDifficulty,
  cookingIdea: string,
): RecipeEntry {
  return {
    id,
    name,
    mealType,
    cuisine,
    ingredients,
    prepTime,
    dietaryTags,
    difficulty,
    cookingIdea,
  };
}

export const RECIPE_ENTRIES: readonly RecipeEntry[] = [
  // Breakfast (20)
  recipe("bf-01", "Lemon Ricotta Pancakes", "Breakfast", "American", ["ricotta", "lemon", "eggs", "flour", "maple syrup"], "15–30 min", ["Vegetarian"], "Easy", "Fold whipped egg whites into lemon-zested ricotta batter and griddle until golden and airy."),
  recipe("bf-02", "Shakshuka with Feta", "Breakfast", "Middle Eastern", ["eggs", "tomatoes", "bell pepper", "cumin", "feta"], "15–30 min", ["Vegetarian", "Gluten-Free"], "Easy", "Simmer spiced crushed tomatoes with roasted peppers, crack in eggs to poach, and scatter with feta."),
  recipe("bf-03", "Huevos Rancheros", "Breakfast", "Mexican", ["eggs", "corn tortillas", "black beans", "salsa", "avocado"], "15–30 min", ["Vegetarian", "Gluten-Free", "Dairy-Free"], "Easy", "Crisp corn tortillas in a skillet, layer warm black beans and fried eggs, then spoon charred salsa over top."),
  recipe("bf-04", "Savory Oatmeal with Soft Egg", "Breakfast", "Asian", ["oats", "egg", "scallions", "soy sauce", "sesame oil"], "Under 15 min", ["Vegetarian", "Dairy-Free"], "Easy", "Cook rolled oats in savory broth, top with a jammy egg, sliced scallions, and toasted sesame drizzle."),
  recipe("bf-05", "Spinach & Mushroom Frittata", "Breakfast", "Italian", ["eggs", "spinach", "mushrooms", "parmesan", "garlic"], "30–60 min", ["Vegetarian", "Gluten-Free"], "Easy", "Sauté garlicky mushrooms and spinach in a cast-iron pan, pour in beaten eggs, and bake until puffed."),
  recipe("bf-06", "Brioche French Toast", "Breakfast", "French", ["brioche", "eggs", "milk", "vanilla", "cinnamon"], "15–30 min", ["Vegetarian"], "Easy", "Soak thick brioche slices in vanilla-cinnamon custard and pan-sear in butter until edges caramelize."),
  recipe("bf-07", "Masala Chai Overnight Oats", "Breakfast", "Indian", ["oats", "milk", "cardamom", "cinnamon", "mango"], "Under 15 min", ["Vegetarian", "Gluten-Free"], "Easy", "Steep oats overnight with ground cardamom, ginger, and milk, then finish with diced ripe mango."),
  recipe("bf-08", "Greek Yogurt Berry Bowl", "Breakfast", "Mediterranean", ["greek yogurt", "berries", "honey", "walnuts", "mint"], "Under 15 min", ["Vegetarian", "Gluten-Free"], "Easy", "Swirl thick yogurt into a wide bowl and pile on seasonal berries, toasted walnuts, honey, and fresh mint."),
  recipe("bf-09", "Crispy Potato Breakfast Hash", "Breakfast", "American", ["potatoes", "onion", "bell pepper", "paprika", "eggs"], "30–60 min", ["Vegetarian", "Gluten-Free", "Dairy-Free"], "Medium", "Roast or skillet-crisp diced potatoes with smoked paprika and sweet peppers, finishing with sunny eggs."),
  recipe("bf-10", "Tofu Scramble Breakfast Tacos", "Breakfast", "Mexican", ["tofu", "turmeric", "tomatoes", "cilantro", "tortillas"], "15–30 min", ["Vegetarian", "Vegan", "Dairy-Free"], "Easy", "Crumble firm tofu with turmeric, cumin, and salsa, then tuck into warm tortillas with fresh cilantro."),
  recipe("bf-11", "Congee with Ginger & Scallion", "Breakfast", "Asian", ["rice", "ginger", "scallions", "soy sauce", "sesame seeds"], "60+ min", ["Vegetarian", "Vegan", "Gluten-Free", "Dairy-Free"], "Easy", "Simmer jasmine rice gently in extra water until silky, then garnish with ginger strips and crispy shallots."),
  recipe("bf-12", "Herbed Goat Cheese Omelette", "Breakfast", "French", ["eggs", "goat cheese", "chives", "tarragon", "butter"], "Under 15 min", ["Vegetarian", "Gluten-Free"], "Medium", "Whisk eggs smoothly and cook over gentle heat, folding creamy goat cheese and fresh herbs inside."),
  recipe("bf-13", "Peanut Butter Banana Toast", "Breakfast", "American", ["sourdough", "peanut butter", "banana", "cinnamon", "chia seeds"], "Under 15 min", ["Vegetarian", "Vegan", "Dairy-Free"], "Easy", "Spread roasted peanut butter over hot toasted sourdough and crown with banana coins and cinnamon."),
  recipe("bf-14", "Labneh & Za'atar Flatbread", "Breakfast", "Middle Eastern", ["labneh", "za'atar", "olive oil", "cucumber", "mint"], "Under 15 min", ["Vegetarian"], "Easy", "Swipe tangy labneh over warm flatbread, sprinkle with za'atar and olive oil, and scatter cucumber ribbons."),
  recipe("bf-15", "Besan Chilla Savory Pancakes", "Breakfast", "Indian", ["chickpea flour", "onion", "tomato", "turmeric", "cilantro"], "15–30 min", ["Vegetarian", "Vegan", "Gluten-Free", "Dairy-Free"], "Easy", "Whisk chickpea flour with minced veggies and warm spices, then ladle thin onto a hot greased griddle."),
  recipe("bf-16", "Smoked Salmon Toast", "Breakfast", "Mediterranean", ["rye bread", "smoked salmon", "cream cheese", "capers", "dill"], "Under 15 min", [], "Easy", "Layer whipped cream cheese on toasted bread with smoked salmon folds, lemon zest, capers, and dill."),
  recipe("bf-17", "Baked Eggs in Marinara", "Breakfast", "Italian", ["eggs", "marinara", "basil", "parmesan", "olive oil"], "15–30 min", ["Vegetarian", "Gluten-Free"], "Easy", "Warm garlic marinara in individual ramekins, nestle in eggs, and bake until whites just set."),
  recipe("bf-18", "Chilaquiles Verdes", "Breakfast", "Mexican", ["tortilla chips", "tomatillo salsa", "eggs", "cilantro", "lime"], "15–30 min", ["Vegetarian", "Gluten-Free"], "Easy", "Toss crisp tortilla chips briefly in warm green salsa so edges stay crunchy, then top with fried eggs."),
  recipe("bf-19", "Miso Butter Mushrooms on Toast", "Breakfast", "Asian", ["mushrooms", "miso", "butter", "garlic", "sourdough"], "15–30 min", ["Vegetarian"], "Easy", "Brown mixed mushrooms hard in a skillet and glaze with a spoonful of white miso butter before piling on toast."),
  recipe("bf-20", "Chia Mango Coconut Pudding", "Breakfast", "Mediterranean", ["chia seeds", "coconut milk", "mango", "lime", "vanilla"], "Under 15 min", ["Vegetarian", "Vegan", "Gluten-Free", "Dairy-Free"], "Easy", "Whisk chia seeds into coconut milk with vanilla and chill until thick, topping with lime-kissed mango."),

  // Lunch (20)
  recipe("ln-01", "Caprese Pesto Panino", "Lunch", "Italian", ["ciabatta", "mozzarella", "tomato", "basil pesto", "balsamic"], "Under 15 min", ["Vegetarian"], "Easy", "Press fresh mozzarella, thick tomato slices, and bright basil pesto between ciabatta until melty."),
  recipe("ln-02", "Mediterranean Chickpea Salad", "Lunch", "Mediterranean", ["chickpeas", "cucumber", "tomato", "olives", "lemon"], "Under 15 min", ["Vegetarian", "Vegan", "Gluten-Free", "Dairy-Free"], "Easy", "Toss rinsed chickpeas with diced cucumber, Kalamata olives, herbs, and lemon-oregano vinaigrette."),
  recipe("ln-03", "Crispy Black Bean Quesadilla", "Lunch", "Mexican", ["tortillas", "black beans", "cheddar", "corn", "cumin"], "Under 15 min", ["Vegetarian"], "Easy", "Mash seasoned black beans with roasted corn and cheese, then toast until blistered and crisp."),
  recipe("ln-04", "Sesame Soba Noodle Bowl", "Lunch", "Asian", ["soba noodles", "edamame", "cucumber", "sesame oil", "scallions"], "15–30 min", ["Vegetarian", "Vegan", "Dairy-Free"], "Easy", "Rinse chilled buckwheat noodles and toss with nutty sesame dressing, crisp cucumber, and edamame."),
  recipe("ln-05", "Classic Niçoise-Style Salad", "Lunch", "French", ["green beans", "potatoes", "olives", "egg", "vinaigrette"], "15–30 min", ["Vegetarian", "Gluten-Free", "Dairy-Free"], "Easy", "Arrange blanched green beans, warm baby potatoes, olives, and quartered egg with Dijon shallot dressing."),
  recipe("ln-06", "Falafel Pita Pocket", "Lunch", "Middle Eastern", ["falafel", "pita", "tahini", "cucumber", "pickles"], "30–60 min", ["Vegetarian", "Vegan", "Dairy-Free"], "Medium", "Stuff warm pita pockets with crispy herb falafel, chopped salad, tangy pickles, and drizzled tahini."),
  recipe("ln-07", "Chana Masala Rice Bowl", "Lunch", "Indian", ["chickpeas", "tomatoes", "ginger", "garam masala", "rice"], "30–60 min", ["Vegetarian", "Vegan", "Gluten-Free", "Dairy-Free"], "Easy", "Simmer chickpeas in fragrant ginger-tomato gravy and ladle over fluffy steamed basmati rice."),
  recipe("ln-08", "BLT Avocado Wrap", "Lunch", "American", ["tortilla", "bacon", "lettuce", "tomato", "avocado"], "Under 15 min", ["Dairy-Free"], "Easy", "Roll crispy bacon strips, juicy tomatoes, shredded lettuce, and smashed avocado inside a toasted wrap."),
  recipe("ln-09", "White Bean Rosemary Soup", "Lunch", "Italian", ["cannellini beans", "rosemary", "garlic", "carrots", "olive oil"], "30–60 min", ["Vegetarian", "Vegan", "Gluten-Free", "Dairy-Free"], "Easy", "Simmer creamy cannellini beans with rosemary and soffritto, mashing a ladleful to thicken the broth."),
  recipe("ln-10", "Roasted Veggie Farro Bowl", "Lunch", "Mediterranean", ["farro", "zucchini", "bell pepper", "feta", "lemon"], "30–60 min", ["Vegetarian"], "Easy", "Pair chewy warm farro with sheet-pan roasted vegetables, lemon zest, toasted pine nuts, and feta."),
  recipe("ln-11", "Chicken Shawarma Flatbread", "Lunch", "Middle Eastern", ["chicken", "flatbread", "garlic sauce", "tomato", "sumac"], "30–60 min", [], "Medium", "Sear spice-rubbed chicken strips until charred at the edges and roll in flatbread with sumac onions."),
  recipe("ln-12", "Spicy Cucumber Tuna Bowl", "Lunch", "Asian", ["tuna", "rice", "cucumber", "sriracha", "nori"], "Under 15 min", ["Gluten-Free", "Dairy-Free"], "Easy", "Flake canned tuna over warm rice with crunchy cucumber coins, toasted nori strips, and chili mayo."),
  recipe("ln-13", "French Lentil Herb Salad", "Lunch", "French", ["green lentils", "shallot", "dijon mustard", "parsley", "carrots"], "30–60 min", ["Vegetarian", "Vegan", "Gluten-Free", "Dairy-Free"], "Easy", "Cook firm French lentils until tender and dress while warm with tangy Dijon vinaigrette and parsley."),
  recipe("ln-14", "Crispy Paneer Kathi Roll", "Lunch", "Indian", ["paneer", "paratha", "bell pepper", "mint chutney", "onion"], "15–30 min", ["Vegetarian"], "Medium", "Sear spiced paneer strips with crunchy peppers and tuck into warm flatbread with bright mint chutney."),
  recipe("ln-15", "Southwest Corn & Quinoa Salad", "Lunch", "Mexican", ["quinoa", "corn", "black beans", "lime", "cilantro"], "15–30 min", ["Vegetarian", "Vegan", "Gluten-Free", "Dairy-Free"], "Easy", "Toss cooled quinoa with charred corn, black beans, jalapeno, and plenty of fresh lime juice."),
  recipe("ln-16", "Grilled Cheese & Tomato Soup", "Lunch", "American", ["sourdough", "cheddar", "tomatoes", "garlic", "basil"], "30–60 min", ["Vegetarian"], "Easy", "Blend roasted garlic-tomato soup smooth and serve beside deeply browned buttered sourdough grilled cheese."),
  recipe("ln-17", "Orzo Lemon Herb Salad", "Lunch", "Mediterranean", ["orzo", "lemon", "dill", "feta", "cucumber"], "15–30 min", ["Vegetarian"], "Easy", "Fold tender orzo with bright lemon juice, chopped dill, crisp cucumber, and crumbled feta."),
  recipe("ln-18", "Banh Mi Inspired Veggie Sub", "Lunch", "Asian", ["baguette", "tofu", "carrots", "cilantro", "jalapeno"], "15–30 min", ["Vegetarian", "Vegan", "Dairy-Free"], "Easy", "Layer glazed crispy tofu inside a crusty baguette with quick-pickled carrots, cucumber, and cilantro."),
  recipe("ln-19", "Roasted Red Pepper Hummus Wrap", "Lunch", "Middle Eastern", ["hummus", "roasted pepper", "spinach", "cucumber", "tortilla"], "Under 15 min", ["Vegetarian", "Vegan", "Dairy-Free"], "Easy", "Spread smoky red pepper hummus edge-to-edge on a tortilla, pack crisp greens, and slice on the bias."),
  recipe("ln-20", "Croque Monsieur Skillet Toast", "Lunch", "French", ["bread", "ham", "gruyere", "dijon mustard", "milk"], "15–30 min", [], "Medium", "Layer Dijon and savory ham between bread slices, crown with melted gruyere, and broil until bubbly."),

  // Dinner (20)
  recipe("dn-01", "Garlic Butter Tuscan Chicken", "Dinner", "Italian", ["chicken", "spinach", "sun-dried tomatoes", "garlic", "cream"], "30–60 min", ["Gluten-Free"], "Medium", "Pan-sear chicken thighs and simmer in a garlicky cream sauce with sun-dried tomatoes and wilted spinach."),
  recipe("dn-02", "Weeknight Mushroom Risotto", "Dinner", "Italian", ["arborio rice", "mushrooms", "shallot", "parmesan", "thyme"], "30–60 min", ["Vegetarian", "Gluten-Free"], "Medium", "Toast arborio rice with browned mushrooms and ladle warm broth slowly until glossy and creamy."),
  recipe("dn-03", "Sheet-Pan Fajita Bowls", "Dinner", "Mexican", ["bell pepper", "onion", "black beans", "lime", "rice"], "30–60 min", ["Vegetarian", "Vegan", "Gluten-Free", "Dairy-Free"], "Easy", "Roast smoky spiced peppers and onions at high heat, then serve over cilantro-lime rice with salsa."),
  recipe("dn-04", "Teriyaki Salmon & Broccoli", "Dinner", "Asian", ["salmon", "broccoli", "soy sauce", "ginger", "rice"], "15–30 min", ["Dairy-Free"], "Easy", "Glaze crisp-skinned salmon fillets with sweet ginger-soy sauce alongside charred broccoli florets."),
  recipe("dn-05", "Red Lentil Coconut Dal", "Dinner", "Indian", ["red lentils", "coconut milk", "tomato", "turmeric", "garlic"], "30–60 min", ["Vegetarian", "Vegan", "Gluten-Free", "Dairy-Free"], "Easy", "Simmer red lentils gently with turmeric and coconut milk, finishing with sizzling garlic-cumin oil."),
  recipe("dn-06", "Lemon Herb Roast Chicken", "Dinner", "Mediterranean", ["chicken", "lemon", "garlic", "potatoes", "oregano"], "60+ min", ["Gluten-Free", "Dairy-Free"], "Medium", "Roast bone-in chicken over wedged potatoes drenched in lemon juice, olive oil, garlic, and oregano."),
  recipe("dn-07", "Ratatouille Tian", "Dinner", "French", ["zucchini", "eggplant", "tomato", "bell pepper", "thyme"], "60+ min", ["Vegetarian", "Vegan", "Gluten-Free", "Dairy-Free"], "Medium", "Shingle thin slices of eggplant, zucchini, and tomato over herbed sauce and roast until edges blister."),
  recipe("dn-08", "Spiced Chickpea Tagine", "Dinner", "Middle Eastern", ["chickpeas", "sweet potato", "cinnamon", "tomato", "couscous"], "30–60 min", ["Vegetarian", "Vegan", "Dairy-Free"], "Easy", "Braise sweet potato cubes and chickpeas with warm cinnamon, cumin, and dried apricots over couscous."),
  recipe("dn-09", "Smash Burgers with Onions", "Dinner", "American", ["ground beef", "onion", "cheddar", "pickles", "buns"], "15–30 min", [], "Easy", "Press beef thinly into a roaring hot skillet with shaved onions until lacy, then melt cheese immediately."),
  recipe("dn-10", "Cacio e Pepe", "Dinner", "Italian", ["spaghetti", "pecorino", "black pepper", "pasta water"], "15–30 min", ["Vegetarian"], "Medium", "Emulsify starchy pasta water with toasted cracked black pepper and finely grated pecorino for silky coating."),
  recipe("dn-11", "Vegetable Pad Thai", "Dinner", "Asian", ["rice noodles", "tofu", "bean sprouts", "peanuts", "lime"], "30–60 min", ["Vegetarian", "Vegan", "Gluten-Free", "Dairy-Free"], "Medium", "Flash-fry rice noodles with tangy tamarind sauce, golden tofu cubes, crunchy sprouts, and crushed peanuts."),
  recipe("dn-12", "Black Bean Enchilada Skillet", "Dinner", "Mexican", ["corn tortillas", "black beans", "enchilada sauce", "cheddar", "cilantro"], "30–60 min", ["Vegetarian", "Gluten-Free"], "Easy", "Layer torn tortillas, seasoned black beans, and red sauce in one skillet, topping with bubbly cheese."),
  recipe("dn-13", "Palak Paneer", "Dinner", "Indian", ["spinach", "paneer", "garlic", "ginger", "garam masala"], "30–60 min", ["Vegetarian", "Gluten-Free"], "Medium", "Blend blanched spinach with aromatics into a velvety green sauce and simmer golden paneer cubes inside."),
  recipe("dn-14", "Baked Honey Mustard Salmon", "Dinner", "American", ["salmon", "dijon mustard", "honey", "asparagus", "lemon"], "15–30 min", ["Gluten-Free", "Dairy-Free"], "Easy", "Brush salmon fillets with tangy honey-Dijon glaze and bake on one tray beside tender asparagus."),
  recipe("dn-15", "Herb-Crusted Baked Cod", "Dinner", "Mediterranean", ["cod", "lemon", "parsley", "garlic", "olive oil"], "15–30 min", ["Gluten-Free", "Dairy-Free"], "Easy", "Top flaky cod fillets with lemon zest, minced parsley, and olive oil, roasting until pearly white."),
  recipe("dn-16", "French Onion White Beans", "Dinner", "French", ["onions", "cannellini beans", "thyme", "gruyere", "garlic"], "60+ min", ["Vegetarian"], "Medium", "Caramelize sliced onions slowly with fresh thyme, fold in creamy beans, and broil under melted gruyere."),
  recipe("dn-17", "Za'atar Roasted Cauliflower", "Dinner", "Middle Eastern", ["cauliflower", "za'atar", "tahini", "pomegranate", "parsley"], "30–60 min", ["Vegetarian", "Vegan", "Gluten-Free", "Dairy-Free"], "Easy", "Roast za'atar-dusted cauliflower florets until deeply charred and spoon lemon tahini sauce underneath."),
  recipe("dn-18", "Spicy Garlic Noodle Stir-Fry", "Dinner", "Asian", ["noodles", "garlic", "bok choy", "soy sauce", "chili flakes"], "15–30 min", ["Vegetarian", "Vegan", "Dairy-Free"], "Easy", "Toss springy noodles over blazing heat with sizzling garlic oil, crisp bok choy, and toasted chili flakes."),
  recipe("dn-19", "Crispy Potato & Pea Tacos", "Dinner", "Mexican", ["potatoes", "peas", "corn tortillas", "cabbage", "lime"], "30–60 min", ["Vegetarian", "Vegan", "Gluten-Free", "Dairy-Free"], "Easy", "Fill corn tortillas with spiced smashed potatoes and sweet peas, then pan-fry golden until crisp."),
  recipe("dn-20", "Creamy Pesto Gnocchi", "Dinner", "Italian", ["gnocchi", "basil pesto", "cherry tomatoes", "parmesan", "garlic"], "Under 15 min", ["Vegetarian"], "Easy", "Pan-sear pillowy gnocchi until lightly crisped on one side, then toss with blistered tomatoes and pesto."),

  // Dessert (20)
  recipe("ds-01", "Dark Chocolate Avocado Mousse", "Dessert", "American", ["avocado", "cocoa powder", "maple syrup", "vanilla", "sea salt"], "Under 15 min", ["Vegetarian", "Vegan", "Gluten-Free", "Dairy-Free"], "Easy", "Blend ripe avocado with rich cocoa, maple syrup, and sea salt until glossy, fluffy, and spoonable."),
  recipe("ds-02", "Classic Vanilla Crème Brûlée", "Dessert", "French", ["cream", "egg yolks", "sugar", "vanilla bean"], "60+ min", ["Vegetarian", "Gluten-Free"], "Medium", "Bake gentle vanilla custard in a water bath, chill completely, and torch sugar to a glass-like crack."),
  recipe("ds-03", "Espresso Tiramisu", "Dessert", "Italian", ["mascarpone", "espresso", "ladyfingers", "cocoa powder", "sugar"], "30–60 min", ["Vegetarian"], "Medium", "Dip crisp ladyfingers briefly in cooled espresso, layer with airy mascarpone cream, and chill overnight."),
  recipe("ds-04", "Cinnamon Sugar Churros", "Dessert", "Mexican", ["flour", "butter", "cinnamon", "sugar", "dark chocolate"], "30–60 min", ["Vegetarian"], "Medium", "Pipe warm choux dough into ridged strips, fry golden, roll in cinnamon sugar, and serve with cocoa dip."),
  recipe("ds-05", "Mango Sticky Rice", "Dessert", "Asian", ["glutinous rice", "coconut milk", "mango", "sugar", "sesame seeds"], "30–60 min", ["Vegetarian", "Vegan", "Gluten-Free", "Dairy-Free"], "Easy", "Steam sticky rice until tender, bathe in salted-sweet coconut sauce, and plate beside golden mango slices."),
  recipe("ds-06", "Cardamom Rice Kheer", "Dessert", "Indian", ["rice", "milk", "cardamom", "saffron", "pistachios"], "60+ min", ["Vegetarian", "Gluten-Free"], "Easy", "Simmer fragrant rice gently in milk until creamy and reduced, perfumed with saffron and crushed cardamom."),
  recipe("ds-07", "Honey Baklava Bites", "Dessert", "Middle Eastern", ["phyllo dough", "pistachios", "honey", "butter", "cinnamon"], "60+ min", ["Vegetarian"], "Weekend Project", "Brush crisp phyllo layers with melted butter around spiced pistachios, bake golden, and pour cool syrup."),
  recipe("ds-08", "Lemon Olive Oil Posset", "Dessert", "Mediterranean", ["cream", "lemon", "sugar", "thyme", "berries"], "Under 15 min", ["Vegetarian", "Gluten-Free"], "Easy", "Boil cream and sugar briefly, whisk in fresh lemon juice, and chill into a silky tart custard."),
  recipe("ds-09", "Skillet S'mores Dip", "Dessert", "American", ["chocolate chips", "marshmallows", "graham crackers", "butter"], "Under 15 min", ["Vegetarian"], "Easy", "Melt dark chocolate under a crown of toasted golden marshmallows in a small skillet for instant dipping."),
  recipe("ds-10", "Poached Pears in Red Wine", "Dessert", "French", ["pears", "red wine", "cinnamon", "orange peel", "vanilla"], "30–60 min", ["Vegetarian", "Vegan", "Gluten-Free", "Dairy-Free"], "Medium", "Simmer firm peeled pears in spiced citrus syrup until jewel-toned and fork-tender, reducing the glaze."),
  recipe("ds-11", "Affogato al Caffè", "Dessert", "Italian", ["espresso", "vanilla gelato", "amaretti"], "Under 15 min", ["Vegetarian", "Gluten-Free"], "Easy", "Scoop deeply chilled vanilla gelato into a glass and pour a hot shot of rich espresso straight over."),
  recipe("ds-12", "Matcha Panna Cotta", "Dessert", "Asian", ["cream", "matcha", "sugar", "vanilla", "gelatin"], "15–30 min", ["Gluten-Free"], "Easy", "Whisk ceremonial matcha into warm sweetened cream and chill softly set for a delicate jade wobble."),
  recipe("ds-13", "Saffron Pistachio Kulfi", "Dessert", "Indian", ["milk", "condensed milk", "saffron", "pistachios", "cardamom"], "30–60 min", ["Vegetarian", "Gluten-Free"], "Easy", "Freeze slow-reduced spiced milk studded with crunchy pistachios in popsicle molds until velvety dense."),
  recipe("ds-14", "Orange Blossom Fruit Salad", "Dessert", "Middle Eastern", ["oranges", "pomegranate", "mint", "orange blossom water", "pistachios"], "Under 15 min", ["Vegetarian", "Vegan", "Gluten-Free", "Dairy-Free"], "Easy", "Segment sweet citrus over a chilled platter and perfume lightly with orange blossom water and mint."),
  recipe("ds-15", "Baked Cinnamon Apples", "Dessert", "American", ["apples", "cinnamon", "oats", "maple syrup", "walnuts"], "30–60 min", ["Vegetarian", "Vegan", "Gluten-Free", "Dairy-Free"], "Easy", "Core crisp apples, pack with maple-spiced oats and chopped walnuts, and bake until bubbling tender."),
  recipe("ds-16", "Arroz con Leche", "Dessert", "Mexican", ["rice", "milk", "cinnamon stick", "vanilla", "orange zest"], "30–60 min", ["Vegetarian", "Gluten-Free"], "Easy", "Cook short-grain rice slowly with a cinnamon stick and orange peel until luxuriously thick and creamy."),
  recipe("ds-17", "Yogurt Panna with Honey Figs", "Dessert", "Mediterranean", ["greek yogurt", "figs", "honey", "walnuts", "lemon zest"], "Under 15 min", ["Vegetarian", "Gluten-Free"], "Easy", "Halve fresh figs over cold sweetened yogurt, drizzle warm wildflower honey, and scatter toasted walnuts."),
  recipe("ds-18", "Black Sesame Ice Cream", "Dessert", "Asian", ["black sesame", "cream", "milk", "sugar", "vanilla"], "30–60 min", ["Vegetarian", "Gluten-Free"], "Medium", "Swirl toasted black sesame paste into sweet custard base for a deeply nutty, charcoal-gray scoop."),
  recipe("ds-19", "Strawberry Balsamic Sundae", "Dessert", "Italian", ["strawberries", "balsamic vinegar", "vanilla ice cream", "black pepper"], "Under 15 min", ["Vegetarian", "Gluten-Free"], "Easy", "Macerate ripe strawberries with aged balsamic and a whisper of black pepper over cold vanilla scoops."),
  recipe("ds-20", "Whipped Chocolate Ganache Cups", "Dessert", "French", ["dark chocolate", "cream", "vanilla", "sea salt"], "15–30 min", ["Vegetarian", "Gluten-Free"], "Easy", "Chill dark chocolate ganache and whip lightly into cloud-soft truffle cups dusted with flaky sea salt."),

  // Snack (20)
  recipe("sn-01", "Crispy Roasted Chickpeas", "Snack", "Mediterranean", ["chickpeas", "olive oil", "paprika", "garlic powder", "sea salt"], "30–60 min", ["Vegetarian", "Vegan", "Gluten-Free", "Dairy-Free"], "Easy", "Pat chickpeas bone-dry, toss with smoked paprika and olive oil, and roast until snackably crunchy."),
  recipe("sn-02", "Classic Guacamole & Chips", "Snack", "Mexican", ["avocado", "lime", "cilantro", "red onion", "jalapeno"], "Under 15 min", ["Vegetarian", "Vegan", "Gluten-Free", "Dairy-Free"], "Easy", "Mash chunky ripe avocados with lime juice, minced onion, jalapeno, and sea salt right before dipping."),
  recipe("sn-03", "Edamame with Chili Garlic", "Snack", "Asian", ["edamame", "garlic", "chili flakes", "sesame oil", "sea salt"], "Under 15 min", ["Vegetarian", "Vegan", "Gluten-Free", "Dairy-Free"], "Easy", "Steam whole edamame pods and tumble hot in a skillet with sizzled garlic, chili flakes, and flaky salt."),
  recipe("sn-04", "Whipped Lemon Hummus", "Snack", "Middle Eastern", ["chickpeas", "tahini", "lemon", "garlic", "olive oil"], "Under 15 min", ["Vegetarian", "Vegan", "Gluten-Free", "Dairy-Free"], "Easy", "Blend warm chickpeas with tahini, lemon, and an ice cube for impossibly fluffy, pale dipping hummus."),
  recipe("sn-05", "Bruschetta al Pomodoro", "Snack", "Italian", ["baguette", "tomatoes", "garlic", "basil", "olive oil"], "Under 15 min", ["Vegetarian", "Vegan", "Dairy-Free"], "Easy", "Rub charred baguette slices with raw garlic and pile high with salted diced tomatoes and torn basil."),
  recipe("sn-06", "Spiced Masala Peanuts", "Snack", "Indian", ["peanuts", "lemon", "red onion", "cilantro", "chaat masala"], "Under 15 min", ["Vegetarian", "Vegan", "Gluten-Free", "Dairy-Free"], "Easy", "Toss roasted peanuts with crisp onion, cilantro, tangy chaat masala, and fresh squeezed lemon juice."),
  recipe("sn-07", "Apple Nachos with Almond Butter", "Snack", "American", ["apples", "almond butter", "dark chocolate", "cinnamon", "seeds"], "Under 15 min", ["Vegetarian", "Vegan", "Gluten-Free", "Dairy-Free"], "Easy", "Fan crisp apple wedges on a plate and drizzle warm almond butter, melted chocolate, and toasted seeds."),
  recipe("sn-08", "Gougères Cheese Puffs", "Snack", "French", ["gruyere", "butter", "flour", "eggs", "nutmeg"], "30–60 min", ["Vegetarian"], "Medium", "Fold nutty grated gruyere into warm choux dough and bake hollow golden bite-sized party puffs."),
  recipe("sn-09", "Garlic Rosemary Popcorn", "Snack", "American", ["popcorn", "olive oil", "rosemary", "garlic powder", "parmesan"], "Under 15 min", ["Vegetarian", "Gluten-Free"], "Easy", "Pop kernels stovetop and toss hot with rosemary-infused oil, garlic powder, and finely grated parmesan."),
  recipe("sn-10", "Caprese Skewers", "Snack", "Italian", ["cherry tomatoes", "mozzarella", "basil", "balsamic glaze", "olive oil"], "Under 15 min", ["Vegetarian", "Gluten-Free"], "Easy", "Thread sweet tomatoes, mini mozzarella pearls, and basil leaves onto skewers with a light balsamic drizzle."),
  recipe("sn-11", "Elote Street Corn Cups", "Snack", "Mexican", ["corn", "lime", "cotija cheese", "chili powder", "cilantro"], "15–30 min", ["Vegetarian", "Gluten-Free"], "Easy", "Char sweet corn kernels in a hot skillet and toss with lime, tangy cotija, chili powder, and mayo."),
  recipe("sn-12", "Crispy Rice Paper Rolls", "Snack", "Asian", ["rice paper", "carrot", "cucumber", "mint", "peanut sauce"], "15–30 min", ["Vegetarian", "Vegan", "Gluten-Free", "Dairy-Free"], "Easy", "Wrap crunchy rainbow veggies and fresh mint tightly in soaked rice paper for dipping in peanut sauce."),
  recipe("sn-13", "Baba Ghanoush Dip", "Snack", "Middle Eastern", ["eggplant", "tahini", "lemon", "garlic", "olive oil"], "30–60 min", ["Vegetarian", "Vegan", "Gluten-Free", "Dairy-Free"], "Easy", "Char whole eggplant until smoky and collapsed, then mash with tahini, lemon juice, and garlic."),
  recipe("sn-14", "Marinated Warm Olives", "Snack", "Mediterranean", ["olives", "orange peel", "garlic", "rosemary", "chili flakes"], "Under 15 min", ["Vegetarian", "Vegan", "Gluten-Free", "Dairy-Free"], "Easy", "Gently warm mixed olives in olive oil with citrus peel, smashed garlic, and woody rosemary sprigs."),
  recipe("sn-15", "Baked Samosa Pinwheels", "Snack", "Indian", ["puff pastry", "potatoes", "peas", "cumin", "cilantro"], "30–60 min", ["Vegetarian", "Vegan", "Dairy-Free"], "Medium", "Spread spiced potato-pea filling over puff pastry, roll into a log, slice coins, and bake crisp."),
  recipe("sn-16", "Tapenade Crostini", "Snack", "French", ["olives", "capers", "garlic", "baguette", "lemon"], "Under 15 min", ["Vegetarian", "Vegan", "Dairy-Free"], "Easy", "Pulse briny olives and capers with lemon zest and spread over crisp oven-toasted baguette rounds."),
  recipe("sn-17", "Cucumber Lime Tajín Bites", "Snack", "Mexican", ["cucumber", "lime", "chili lime seasoning", "sea salt"], "Under 15 min", ["Vegetarian", "Vegan", "Gluten-Free", "Dairy-Free"], "Easy", "Slice cold English cucumbers thick and dust generously with fresh lime juice and tangy chili seasoning."),
  recipe("sn-18", "Stuffed Dates with Walnuts", "Snack", "Middle Eastern", ["medjool dates", "walnuts", "sea salt", "orange zest"], "Under 15 min", ["Vegetarian", "Vegan", "Gluten-Free", "Dairy-Free"], "Easy", "Split sweet Medjool dates, tuck crunchy toasted walnuts inside, and finish with zest and flaky salt."),
  recipe("sn-19", "Crispy Kale Sea Salt Chips", "Snack", "American", ["kale", "olive oil", "sea salt", "nutritional yeast"], "15–30 min", ["Vegetarian", "Vegan", "Gluten-Free", "Dairy-Free"], "Easy", "Massage dry kale ribbons lightly with oil and bake low until shatteringly crisp and savory."),
  recipe("sn-20", "Miso Sesame Roasted Almonds", "Snack", "Asian", ["almonds", "miso", "maple syrup", "sesame seeds"], "15–30 min", ["Vegetarian", "Vegan", "Gluten-Free", "Dairy-Free"], "Easy", "Coat raw almonds in savory-sweet miso glaze, scatter sesame seeds, and roast until deeply caramelized."),

  // Baking (20)
  recipe("bk-01", "Rosemary Sea Salt Focaccia", "Baking", "Italian", ["flour", "yeast", "olive oil", "rosemary", "sea salt"], "60+ min", ["Vegetarian", "Vegan", "Dairy-Free"], "Medium", "Dimple airy high-hydration dough generously with olive oil, fresh rosemary needles, and flaky salt."),
  recipe("bk-02", "No-Knead Crusty Boule", "Baking", "French", ["flour", "yeast", "water", "salt"], "60+ min", ["Vegetarian", "Vegan", "Dairy-Free"], "Easy", "Rest shaggy dough overnight and bake inside a screaming hot Dutch oven for a crackly artisan crust."),
  recipe("bk-03", "Brown Butter Chocolate Cookies", "Baking", "American", ["butter", "brown sugar", "flour", "chocolate", "sea salt"], "30–60 min", ["Vegetarian"], "Easy", "Brown butter until nutty and golden, fold in chopped dark chocolate, and bake with crinkled edges."),
  recipe("bk-04", "Honey Lavender Scones", "Baking", "French", ["flour", "butter", "cream", "honey", "lavender"], "30–60 min", ["Vegetarian"], "Medium", "Cut icy butter into flour with culinary lavender buds and bake until tall, flaky, and lightly glazed."),
  recipe("bk-05", "Classic Garlic Naan", "Baking", "Indian", ["flour", "yogurt", "garlic", "butter", "cilantro"], "60+ min", ["Vegetarian"], "Medium", "Stretch soft yogurt dough thin and blister in a ripping hot skillet, brushing garlic herb butter on top."),
  recipe("bk-06", "Warm Za'atar Pita Bread", "Baking", "Middle Eastern", ["flour", "yeast", "olive oil", "za'atar", "salt"], "60+ min", ["Vegetarian", "Vegan", "Dairy-Free"], "Medium", "Bake rolled dough rounds on a preheated stone so steam puffs them hollow for stuffing or tearing."),
  recipe("bk-07", "Olive & Thyme Soda Bread", "Baking", "Mediterranean", ["flour", "buttermilk", "baking soda", "olives", "thyme"], "30–60 min", ["Vegetarian"], "Easy", "Stir olives and fresh thyme into tangy buttermilk dough, slash a cross, and bake with zero yeast."),
  recipe("bk-08", "Japanese Milk Bread Rolls", "Baking", "Asian", ["bread flour", "milk", "butter", "sugar", "yeast"], "60+ min", ["Vegetarian"], "Weekend Project", "Use a cooked tangzhong flour paste to bake feather-soft pull-apart rolls that stay plush for days."),
  recipe("bk-09", "Conchas Sweet Bread", "Baking", "Mexican", ["flour", "butter", "eggs", "sugar", "vanilla"], "60+ min", ["Vegetarian"], "Weekend Project", "Top soft brioche-like rolls with scored pastel sugar crust shells for classic bakery texture."),
  recipe("bk-10", "Cinnamon Streusel Banana Bread", "Baking", "American", ["bananas", "flour", "cinnamon", "brown sugar", "butter"], "60+ min", ["Vegetarian"], "Easy", "Bake speckled ripe bananas into a tender loaf buried beneath buttery brown-sugar cinnamon crumbs."),
  recipe("bk-11", "Lemon Almond Biscotti", "Baking", "Italian", ["flour", "almonds", "lemon zest", "sugar", "eggs"], "60+ min", ["Vegetarian"], "Medium", "Bake a citrusy almond log, slice diagonally while warm, and toast twice until snappy for coffee dipping."),
  recipe("bk-12", "Classic Buttermilk Biscuits", "Baking", "American", ["flour", "butter", "buttermilk", "baking powder", "salt"], "30–60 min", ["Vegetarian"], "Easy", "Fold cold butter slabs gently into dough layers and cut cleanly so biscuits skyrocket in the oven."),
  recipe("bk-13", "Cardamom Morning Buns", "Baking", "Mediterranean", ["flour", "butter", "cardamom", "brown sugar", "orange zest"], "60+ min", ["Vegetarian"], "Weekend Project", "Swirl aromatic freshly ground cardamom sugar into enriched dough and bake twisted knots golden."),
  recipe("bk-14", "Tahini Sesame Cookies", "Baking", "Middle Eastern", ["tahini", "flour", "sugar", "sesame seeds", "vanilla"], "30–60 min", ["Vegetarian", "Vegan", "Dairy-Free"], "Easy", "Scoop nutty tahini dough, roll thoroughly in toasted sesame seeds, and bake until edges set softly."),
  recipe("bk-15", "Scallion Pancake Swirls", "Baking", "Asian", ["flour", "scallions", "sesame oil", "water", "salt"], "30–60 min", ["Vegetarian", "Vegan", "Dairy-Free"], "Medium", "Coil minced scallions with sesame oil into flaky spirals and pan-fry crisp on both sides."),
  recipe("bk-16", "Rustic Apple Galette", "Baking", "French", ["apples", "butter", "flour", "cinnamon", "sugar"], "60+ min", ["Vegetarian"], "Medium", "Fold flaky pie dough freeform over shingled cinnamon apples, no tart pan required, and brush egg wash."),
  recipe("bk-17", "Savory Cheddar Jalapeño Cornbread", "Baking", "Mexican", ["cornmeal", "cheddar", "jalapeno", "buttermilk", "honey"], "30–60 min", ["Vegetarian"], "Easy", "Pour cornmeal batter studded with cheddar and jalapeño into a sizzling buttered skillet for crisp edges."),
  recipe("bk-18", "Turmeric Coconut Tea Cake", "Baking", "Indian", ["flour", "coconut milk", "turmeric", "cardamom", "sugar"], "60+ min", ["Vegetarian", "Vegan", "Dairy-Free"], "Easy", "Bake a sunny golden loaf fragrant with toasted coconut and cardamom for afternoon chai breaks."),
  recipe("bk-19", "Brownie Crinkle Loaf", "Baking", "American", ["cocoa powder", "dark chocolate", "sugar", "eggs", "butter"], "30–60 min", ["Vegetarian"], "Easy", "Whisk sugar and eggs until shiny and ribbony to guarantee a tissue-thin crackled top over fudgy crumb."),
  recipe("bk-20", "Fig & Walnut Country Loaf", "Baking", "Mediterranean", ["whole wheat flour", "figs", "walnuts", "yeast", "honey"], "60+ min", ["Vegetarian", "Dairy-Free"], "Weekend Project", "Fold honeyed dried figs and toasted walnuts into nutty country dough for a stunning cheese-board loaf."),
];

export const INITIAL_RANDOM_RECIPES: readonly RecipeEntry[] = [
  RECIPE_ENTRIES[0],   // Lemon Ricotta Pancakes (Breakfast)
  RECIPE_ENTRIES[21],  // Mediterranean Chickpea Salad (Lunch)
  RECIPE_ENTRIES[40],  // Garlic Butter Tuscan Chicken (Dinner)
  RECIPE_ENTRIES[62],  // Espresso Tiramisu (Dessert)
  RECIPE_ENTRIES[80],  // Crispy Roasted Chickpeas (Snack)
  RECIPE_ENTRIES[100], // Rosemary Sea Salt Focaccia (Baking)
];

export function getRandomRecipeTotalCount(): number {
  return RECIPE_ENTRIES.length;
}

export function getMatchingRecipes(filters: RecipeFilters): RecipeEntry[] {
  const q = filters.query.trim().toLowerCase();
  return RECIPE_ENTRIES.filter((entry) => {
    const matchMeal = filters.mealType === "all" || entry.mealType === filters.mealType;
    const matchCuisine = filters.cuisine === "all" || entry.cuisine === filters.cuisine;
    const matchDietary = filters.dietary === "all" || entry.dietaryTags.includes(filters.dietary);
    const matchPrep = filters.prepTime === "all" || entry.prepTime === filters.prepTime;
    const matchQuery =
      q.length === 0 ||
      entry.name.toLowerCase().includes(q) ||
      entry.cuisine.toLowerCase().includes(q) ||
      entry.mealType.toLowerCase().includes(q) ||
      entry.cookingIdea.toLowerCase().includes(q) ||
      entry.ingredients.some((ing) => ing.toLowerCase().includes(q));
    return matchMeal && matchCuisine && matchDietary && matchPrep && matchQuery;
  });
}

function pickIndex(len: number, rng: () => number): number {
  return Math.floor(rng() * len);
}

export function generateRandomRecipeBatch(
  filters: RecipeFilters,
  count: number,
  usedKeys: readonly string[] = [],
  noRepeat = true,
  rng: () => number = Math.random,
): { drawn: RecipeEntry[]; nextUsed: string[]; usedFallback: boolean } {
  const pool = getMatchingRecipes(filters);
  const usedFallback = pool.length === 0;
  const safePool = usedFallback ? [...RECIPE_ENTRIES] : pool;
  const target = Math.max(1, Math.min(12, Math.floor(count)));

  const usedSet = new Set(usedKeys.map((k) => k.toLowerCase()));
  const drawn: RecipeEntry[] = [];
  const nextUsed = [...usedKeys];

  for (let i = 0; i < target; i++) {
    let candidates = noRepeat
      ? safePool.filter((r) => !usedSet.has(r.name.toLowerCase()))
      : safePool;

    if (candidates.length === 0) {
      usedSet.clear();
      candidates = safePool.filter((r) => !drawn.some((item) => item.id === r.id));
      if (candidates.length === 0) candidates = safePool;
    }

    const picked = candidates[pickIndex(candidates.length, rng)];
    drawn.push(picked);
    const key = picked.name.toLowerCase();
    usedSet.add(key);
    nextUsed.push(key);
  }

  return { drawn, nextUsed, usedFallback };
}

export function formatRandomRecipeCopyText(recipes: readonly RecipeEntry[]): string {
  return recipes
    .map((r) => {
      const tags = r.dietaryTags.length > 0 ? ` · ${r.dietaryTags.join(", ")}` : "";
      return `${r.name} — ${r.mealType} · ${r.cuisine} · ${r.prepTime} · ${r.difficulty}${tags} | Key ingredients: ${r.ingredients.join(", ")} | Idea: ${r.cookingIdea}`;
    })
    .join("\n");
}
