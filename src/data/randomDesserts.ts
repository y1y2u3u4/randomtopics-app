export const DESSERT_CATEGORIES = [
  "Cakes & Cheesecakes",
  "Cookies & Bars",
  "Frozen & Chilled",
  "Pastries & Tarts",
  "Puddings & Custards",
  "Global Classics",
] as const;

export type DessertCategory = (typeof DESSERT_CATEGORIES)[number];

export const DESSERT_FLAVORS = [
  "Chocolate",
  "Fruity",
  "Creamy & Vanilla",
  "Nutty & Spiced",
  "Caramel & Coffee",
  "Citrus & Tart",
] as const;

export type DessertFlavor = (typeof DESSERT_FLAVORS)[number];

export const DESSERT_EFFORTS = [
  "No-Bake",
  "Quick (<30 min)",
  "Bake Project",
] as const;

export type DessertEffort = (typeof DESSERT_EFFORTS)[number];

export const DESSERT_DIETS = [
  "Vegetarian",
  "Gluten-Free",
  "Vegan-Friendly",
  "Nut-Free",
] as const;

export type DessertDiet = (typeof DESSERT_DIETS)[number];

export type ServingTemp = "Warm" | "Chilled" | "Room Temp";

export type DessertEntry = {
  id: string;
  name: string;
  origin: string;
  category: DessertCategory;
  flavor: DessertFlavor;
  effort: DessertEffort;
  servingTemp: ServingTemp;
  dietTags: readonly DessertDiet[];
  description: string;
  pairWith: string;
};

export type DessertFilters = {
  category: DessertCategory | "all";
  flavor: DessertFlavor | "all";
  effort: DessertEffort | "all";
  diet: DessertDiet | "all";
};

function dessert(
  id: string,
  name: string,
  origin: string,
  category: DessertCategory,
  flavor: DessertFlavor,
  effort: DessertEffort,
  servingTemp: ServingTemp,
  dietTags: readonly DessertDiet[],
  description: string,
  pairWith: string,
): DessertEntry {
  return {
    id,
    name,
    origin,
    category,
    flavor,
    effort,
    servingTemp,
    dietTags,
    description,
    pairWith,
  };
}

export const DESSERT_ENTRIES: readonly DessertEntry[] = [
  // Cakes & Cheesecakes (20)
  dessert("ck-01", "New York Cheesecake", "United States", "Cakes & Cheesecakes", "Creamy & Vanilla", "Bake Project", "Chilled", ["Vegetarian", "Nut-Free"], "Dense, velvety cream cheese cake on a buttery graham cracker crust.", "Fresh strawberries or dark roast coffee"),
  dessert("ck-02", "Basque Burnt Cheesecake", "Spain", "Cakes & Cheesecakes", "Caramel & Coffee", "Bake Project", "Room Temp", ["Vegetarian", "Gluten-Free", "Nut-Free"], "Crustless cheesecake baked hot for a deeply caramelized top and creamy center.", "Sherry or sliced ripe figs"),
  dessert("ck-03", "Red Velvet Cake", "United States", "Cakes & Cheesecakes", "Chocolate", "Bake Project", "Room Temp", ["Vegetarian", "Nut-Free"], "Tender cocoa-tinted buttermilk sponge layered with tangy cream cheese frosting.", "Iced latte or black tea"),
  dessert("ck-04", "Carrot Cake", "United Kingdom / US", "Cakes & Cheesecakes", "Nutty & Spiced", "Bake Project", "Room Temp", ["Vegetarian"], "Moist cinnamon-spiced cake studded with grated carrots and walnuts.", "Chai tea or cold milk"),
  dessert("ck-05", "Tres Leches Cake", "Mexico / Latin America", "Cakes & Cheesecakes", "Creamy & Vanilla", "Bake Project", "Chilled", ["Vegetarian", "Nut-Free"], "Airy sponge soaked in evaporated, condensed, and heavy milk with whipped cream.", "Espresso or sliced mango"),
  dessert("ck-06", "Devil's Food Cake", "United States", "Cakes & Cheesecakes", "Chocolate", "Bake Project", "Room Temp", ["Vegetarian", "Nut-Free"], "Rich, dark, extra-moist chocolate layer cake finished with glossy fudge frosting.", "Cold milk or raspberry coulis"),
  dessert("ck-07", "Lemon Olive Oil Cake", "Mediterranean", "Cakes & Cheesecakes", "Citrus & Tart", "Bake Project", "Room Temp", ["Vegetarian", "Nut-Free"], "Fragrant single-layer crumb made tender with olive oil and bright lemon zest.", "Earl Grey tea or Greek yogurt"),
  dessert("ck-08", "Black Forest Gateau", "Germany", "Cakes & Cheesecakes", "Chocolate", "Bake Project", "Chilled", ["Vegetarian", "Nut-Free"], "Chocolate sponge layered with tart cherries, kirsch syrup, and whipped cream.", "Hot espresso or cherry soda"),
  dessert("ck-09", "Japanese Soufflé Cheesecake", "Japan", "Cakes & Cheesecakes", "Creamy & Vanilla", "Bake Project", "Room Temp", ["Vegetarian", "Nut-Free"], "Feather-light, jiggly cheesecake lifted with folded meringue.", "Matcha latte or yuzu tea"),
  dessert("ck-10", "Pineapple Upside-Down Cake", "United States", "Cakes & Cheesecakes", "Fruity", "Bake Project", "Warm", ["Vegetarian", "Nut-Free"], "Buttery yellow cake baked over caramelized pineapple rings and cherries.", "Vanilla ice cream or iced tea"),
  dessert("ck-11", "Opera Cake", "France", "Cakes & Cheesecakes", "Caramel & Coffee", "Bake Project", "Chilled", ["Vegetarian"], "Precision layers of almond sponge, espresso buttercream, and dark chocolate ganache.", "Double espresso or champagne"),
  dessert("ck-12", "Victoria Sponge", "United Kingdom", "Cakes & Cheesecakes", "Fruity", "Bake Project", "Room Temp", ["Vegetarian", "Nut-Free"], "Classic golden sponge sandwiched with raspberry jam and lightly sweetened cream.", "English breakfast tea"),
  dessert("ck-13", "German Chocolate Cake", "United States", "Cakes & Cheesecakes", "Nutty & Spiced", "Bake Project", "Room Temp", ["Vegetarian"], "Tender chocolate layers topped with gooey coconut-pecan caramel frosting.", "Cold brew coffee"),
  dessert("ck-14", "Funfetti Layer Cake", "United States", "Cakes & Cheesecakes", "Creamy & Vanilla", "Bake Project", "Room Temp", ["Vegetarian", "Nut-Free"], "Fluffy vanilla birthday cake flecked with rainbow sprinkles and sweet buttercream.", "Sparkling cider or milk"),
  dessert("ck-15", "No-Bake Strawberry Cheesecake", "International", "Cakes & Cheesecakes", "Fruity", "No-Bake", "Chilled", ["Vegetarian", "Nut-Free"], "Whipped cream cheese filling chilled over biscuit crumbs with glossy berry topping.", "Iced hibiscus tea"),
  dessert("ck-16", "Pistachio Rose Cake", "Middle East", "Cakes & Cheesecakes", "Nutty & Spiced", "Bake Project", "Room Temp", ["Vegetarian"], "Emerald-green ground pistachio crumb scented with cardamom and rosewater.", "Mint tea or Turkish coffee"),
  dessert("ck-17", "Sticky Toffee Pudding Cake", "United Kingdom", "Cakes & Cheesecakes", "Caramel & Coffee", "Bake Project", "Warm", ["Vegetarian", "Nut-Free"], "Warm date sponge drenched in bubbling brown sugar butterscotch sauce.", "Vanilla bean ice cream or custard"),
  dessert("ck-18", "Flourless Chocolate Cake", "France / International", "Cakes & Cheesecakes", "Chocolate", "Bake Project", "Room Temp", ["Vegetarian", "Gluten-Free", "Nut-Free"], "Fudgy, truffle-like dark chocolate torte with a crisp crackled top.", "Whipped cream and fresh raspberries"),
  dessert("ck-19", "Coffee Walnut Cake", "United Kingdom", "Cakes & Cheesecakes", "Caramel & Coffee", "Bake Project", "Room Temp", ["Vegetarian"], "Soft espresso-flavored sponge filled with mocha buttercream and toasted walnuts.", "Afternoon flat white"),
  dessert("ck-20", "Key Lime Cheesecake", "United States", "Cakes & Cheesecakes", "Citrus & Tart", "No-Bake", "Chilled", ["Vegetarian", "Nut-Free"], "Zesty lime juice folded into chilled cheesecake over a crisp graham base.", "Coconut water or lime seltzer"),

  // Cookies & Bars (20)
  dessert("cb-01", "Brown Butter Chocolate Chip Cookies", "United States", "Cookies & Bars", "Chocolate", "Quick (<30 min)", "Warm", ["Vegetarian", "Nut-Free"], "Chewy-edged, gooey-centered cookies enriched with nutty toasted butter and dark chunks.", "Cold whole milk or espresso"),
  dessert("cb-02", "Fudgy Espresso Brownies", "United States", "Cookies & Bars", "Chocolate", "Bake Project", "Room Temp", ["Vegetarian", "Nut-Free"], "Glossy-topped, crackled-crust brownies deepened with a pinch of espresso powder.", "Vanilla ice cream or hot coffee"),
  dessert("cb-03", "Lemon Bars", "United States", "Cookies & Bars", "Citrus & Tart", "Bake Project", "Chilled", ["Vegetarian", "Nut-Free"], "Bright, silky lemon curd baked onto tender shortbread and dusted with powdered sugar.", "Iced green tea"),
  dessert("cb-04", "Snickerdoodles", "United States", "Cookies & Bars", "Nutty & Spiced", "Quick (<30 min)", "Warm", ["Vegetarian", "Nut-Free"], "Soft, tangy cream-of-tartar cookies rolled generously in cinnamon sugar.", "Hot apple cider or milk"),
  dessert("cb-05", "Scottish Shortbread", "Scotland", "Cookies & Bars", "Creamy & Vanilla", "Bake Project", "Room Temp", ["Vegetarian", "Nut-Free"], "Crumbly, melt-in-your-mouth three-ingredient butter biscuits with a delicate snap.", "Black tea or hot chocolate"),
  dessert("cb-06", "Peanut Butter Blossoms", "United States", "Cookies & Bars", "Nutty & Spiced", "Quick (<30 min)", "Room Temp", ["Vegetarian"], "Sugar-rolled peanut butter cookies crowned with a soft chocolate kiss.", "Cold milk"),
  dessert("cb-07", "Matcha White Chocolate Cookies", "Japan / International", "Cookies & Bars", "Creamy & Vanilla", "Quick (<30 min)", "Room Temp", ["Vegetarian", "Nut-Free"], "Earthy green tea cookies balanced with creamy caramelized white chocolate chips.", "Iced oat latte"),
  dessert("cb-08", "Nanaimo Bars", "Canada", "Cookies & Bars", "Chocolate", "No-Bake", "Chilled", ["Vegetarian"], "Three-layer bar of cocoa-coconut crumb, custard buttercream, and crisp chocolate.", "Black coffee"),
  dessert("cb-09", "Oatmeal Raisin Cookies", "United States", "Cookies & Bars", "Nutty & Spiced", "Quick (<30 min)", "Warm", ["Vegetarian", "Nut-Free"], "Hearty rolled-oat cookies scented with cinnamon, brown sugar, and plump raisins.", "Spiced chai or milk"),
  dessert("cb-10", "French Macarons", "France", "Cookies & Bars", "Fruity", "Bake Project", "Room Temp", ["Vegetarian", "Gluten-Free"], "Crisp-shelled almond meringue sandwiches filled with ganache, jam, or buttercream.", "Champagne or rose tea"),
  dessert("cb-11", "Salted Caramel Blondies", "United States", "Cookies & Bars", "Caramel & Coffee", "Bake Project", "Room Temp", ["Vegetarian", "Nut-Free"], "Chewy brown-sugar bars swirled with ribboned caramel and flaky sea salt.", "Cold brew or spiced cider"),
  dessert("cb-12", "Italian Biscotti", "Italy", "Cookies & Bars", "Nutty & Spiced", "Bake Project", "Room Temp", ["Vegetarian"], "Twice-baked crisp almond cookies built for dipping into coffee or dessert wine.", "Cappuccino or vin santo"),
  dessert("cb-13", "No-Bake Chocolate Oat Cookies", "United States", "Cookies & Bars", "Chocolate", "No-Bake", "Room Temp", ["Vegetarian", "Gluten-Free"], "Quick stovetop fudge drops packed with oats and creamy peanut butter.", "Cold milk or iced coffee"),
  dessert("cb-14", "Millionaire's Shortbread", "Scotland", "Cookies & Bars", "Caramel & Coffee", "Bake Project", "Room Temp", ["Vegetarian", "Nut-Free"], "Crisp shortbread layered with thick cooked caramel and glossy dark chocolate.", "Strong black tea"),
  dessert("cb-15", "Raspberry Almond Linzer Cookies", "Austria", "Cookies & Bars", "Fruity", "Bake Project", "Room Temp", ["Vegetarian"], "Powdered-sugar almond cut-outs peeking onto tart ruby raspberry jam.", "Hot Earl Grey"),
  dessert("cb-16", "Ginger Molasses Cookies", "United States / Europe", "Cookies & Bars", "Nutty & Spiced", "Quick (<30 min)", "Room Temp", ["Vegetarian", "Nut-Free"], "Chewy, crackled cookies spiced with ginger, cloves, and rich dark molasses.", "Hot cocoa or spiced rum cider"),
  dessert("cb-17", "Rice Krispie Treats", "United States", "Cookies & Bars", "Creamy & Vanilla", "No-Bake", "Room Temp", ["Vegetarian", "Nut-Free"], "Gooey melted marshmallow and browned butter pressed with crispy puffed rice.", "Cold milk or lemonade"),
  dessert("cb-18", "Biscoff Cheesecake Bars", "Belgium / US", "Cookies & Bars", "Caramel & Coffee", "Bake Project", "Chilled", ["Vegetarian", "Nut-Free"], "Spiced speculoos cookie crust and swirl baked into creamy vanilla cheesecake squares.", "Iced caramel latte"),
  dessert("cb-19", "Tahini Sesame Cookies", "Middle East", "Cookies & Bars", "Nutty & Spiced", "Quick (<30 min)", "Room Temp", ["Vegetarian", "Nut-Free"], "Tender, sandy-crumbed sesame paste cookies coated in toasted white sesame seeds.", "Cardamom coffee or mint tea"),
  dessert("cb-20", "Date & Walnut Energy Bars", "International", "Cookies & Bars", "Fruity", "No-Bake", "Chilled", ["Vegetarian", "Gluten-Free", "Vegan-Friendly"], "Naturally sweetened no-bake bars pulsed from Medjool dates, cocoa, and walnuts.", "Green tea or espresso"),

  // Frozen & Chilled (20)
  dessert("fz-01", "Vanilla Bean Gelato", "Italy", "Frozen & Chilled", "Creamy & Vanilla", "No-Bake", "Chilled", ["Vegetarian", "Gluten-Free", "Nut-Free"], "Slow-churned, ultra-dense Italian milk custard speckled with real vanilla seeds.", "Fresh berries or espresso shot"),
  dessert("fz-02", "Affogato", "Italy", "Frozen & Chilled", "Caramel & Coffee", "Quick (<30 min)", "Chilled", ["Vegetarian", "Gluten-Free", "Nut-Free"], "A scoop of cold vanilla gelato drowned in a piping-hot shot of espresso.", "Amaretti cookie on the side"),
  dessert("fz-03", "Mango Sorbet", "International", "Frozen & Chilled", "Fruity", "No-Bake", "Chilled", ["Vegetarian", "Gluten-Free", "Vegan-Friendly", "Nut-Free"], "Silky dairy-free frozen purée bursting with sun-ripened Alphonso mango flavor.", "Lime zest and fresh mint"),
  dessert("fz-04", "Strawberry Shortcake Ice Cream Bar", "United States", "Frozen & Chilled", "Fruity", "No-Bake", "Chilled", ["Vegetarian", "Nut-Free"], "Vanilla and strawberry ice cream wrapped in nostalgic pink cake-crumb crunch.", "Sparkling lemonade"),
  dessert("fz-05", "Dark Chocolate Mousse", "France", "Frozen & Chilled", "Chocolate", "Quick (<30 min)", "Chilled", ["Vegetarian", "Gluten-Free", "Nut-Free"], "Airy, rich whipped chocolate clouds topped with lightly sweetened cream.", "Fresh raspberries or sea salt"),
  dessert("fz-06", "Pistachio Gelato", "Italy", "Frozen & Chilled", "Nutty & Spiced", "No-Bake", "Chilled", ["Vegetarian", "Gluten-Free"], "Naturally green roasted Sicilian pistachio gelato with savory-sweet depth.", "Dark chocolate shavings"),
  dessert("fz-07", "Banana Split", "United States", "Frozen & Chilled", "Fruity", "Quick (<30 min)", "Chilled", ["Vegetarian", "Gluten-Free"], "Halved banana cradling vanilla, chocolate, and strawberry scoops with classic toppings.", "Root beer or soda water"),
  dessert("fz-08", "Lemon Granita", "Sicily, Italy", "Frozen & Chilled", "Citrus & Tart", "No-Bake", "Chilled", ["Vegetarian", "Gluten-Free", "Vegan-Friendly", "Nut-Free"], "Sparkling flaky ice crystals scraped from tart lemon juice, water, and sugar.", "Warm brioche bun"),
  dessert("fz-09", "Cookies & Cream Ice Cream", "United States", "Frozen & Chilled", "Chocolate", "No-Bake", "Chilled", ["Vegetarian", "Nut-Free"], "Sweet cream base generously folded with crunchy dark chocolate sandwich cookies.", "Waffle cone or hot fudge"),
  dessert("fz-10", "Matcha Soft Serve", "Japan", "Frozen & Chilled", "Creamy & Vanilla", "No-Bake", "Chilled", ["Vegetarian", "Gluten-Free", "Nut-Free"], "Velvety swirled ice cream with vibrant grassy bitterness from ceremonial matcha.", "Sweet red bean or mochi"),
  dessert("fz-11", "Coconut Chia Pudding", "International", "Frozen & Chilled", "Creamy & Vanilla", "No-Bake", "Chilled", ["Vegetarian", "Gluten-Free", "Vegan-Friendly", "Nut-Free"], "Chilled coconut milk set with chia seeds and crowned with tropical fruit.", "Toasted coconut flakes"),
  dessert("fz-12", "Raspberry Panna Cotta", "Italy", "Frozen & Chilled", "Fruity", "No-Bake", "Chilled", ["Vegetarian", "Gluten-Free", "Nut-Free"], "Wobbly, silky boiled-cream pudding topped with jewel-toned raspberry sauce.", "Prosecco or herbal tea"),
  dessert("fz-13", "Mint Chocolate Chip Ice Cream", "United States", "Frozen & Chilled", "Chocolate", "No-Bake", "Chilled", ["Vegetarian", "Gluten-Free", "Nut-Free"], "Cooling fresh mint cream studded with snappy bittersweet chocolate flecks.", "Chocolate waffle cone"),
  dessert("fz-14", "Salted Caramel Gelato", "Italy", "Frozen & Chilled", "Caramel & Coffee", "No-Bake", "Chilled", ["Vegetarian", "Gluten-Free", "Nut-Free"], "Burnt-sugar caramel spun smooth with a bright finish of flaky sea salt.", "Warm apple tart"),
  dessert("fz-15", "Frozen Chocolate-Dipped Bananas", "United States", "Frozen & Chilled", "Chocolate", "No-Bake", "Chilled", ["Vegetarian", "Gluten-Free", "Vegan-Friendly"], "Cold banana halves dipped in snappy dark chocolate and rolled in crushed peanuts.", "Iced coffee"),
  dessert("fz-16", "Peach Melba Sundae", "France / UK", "Frozen & Chilled", "Fruity", "Quick (<30 min)", "Chilled", ["Vegetarian", "Gluten-Free", "Nut-Free"], "Poached ripe peaches over vanilla ice cream drizzled with bright raspberry sauce.", "Crisp wafer cookie"),
  dessert("fz-17", "Coffee Ice Cream", "United States / Europe", "Frozen & Chilled", "Caramel & Coffee", "No-Bake", "Chilled", ["Vegetarian", "Gluten-Free", "Nut-Free"], "Roasted whole-bean steeped cream churned into silky late-night coffee scoop.", "Dark chocolate brownie"),
  dessert("fz-18", "Watermelon Lime Granita", "Mediterranean", "Frozen & Chilled", "Citrus & Tart", "No-Bake", "Chilled", ["Vegetarian", "Gluten-Free", "Vegan-Friendly", "Nut-Free"], "Ultra-refreshing ruby ice flakes brightened with fresh lime juice and mint.", "Spritz or sparkling water"),
  dessert("fz-19", "Ice Cream Sandwich", "United States", "Frozen & Chilled", "Creamy & Vanilla", "No-Bake", "Chilled", ["Vegetarian", "Nut-Free"], "Thick slab of cold vanilla ice cream tucked between soft chocolate wafer cookies.", "Iced milk or cola"),
  dessert("fz-20", "Blackberry Sorbet", "International", "Frozen & Chilled", "Fruity", "No-Bake", "Chilled", ["Vegetarian", "Gluten-Free", "Vegan-Friendly", "Nut-Free"], "Deep violet berry sorbet with crisp sweet-tart snap and zero dairy.", "Shortbread cookie or ginger ale"),

  // Pastries & Tarts (20)
  dessert("pt-01", "Classic Apple Pie", "United States", "Pastries & Tarts", "Fruity", "Bake Project", "Warm", ["Vegetarian", "Nut-Free"], "Flaky double-crust pie packed with cinnamon-tossed tart apples and bubbling juices.", "Sharp cheddar or vanilla ice cream"),
  dessert("pt-02", "Key Lime Pie", "United States", "Pastries & Tarts", "Citrus & Tart", "Bake Project", "Chilled", ["Vegetarian", "Nut-Free"], "Tangy sweetened lime custard set in graham crust under cloud-like whipped cream.", "Iced black tea"),
  dessert("pt-03", "Chocolate Croissant (Pain au Chocolat)", "France", "Pastries & Tarts", "Chocolate", "Bake Project", "Warm", ["Vegetarian", "Nut-Free"], "Shatteringly flaky laminated butter pastry wrapped around two batons of dark chocolate.", "Café au lait or cappuccino"),
  dessert("pt-04", "Pastel de Nata", "Portugal", "Pastries & Tarts", "Creamy & Vanilla", "Bake Project", "Warm", ["Vegetarian", "Nut-Free"], "Crisp puff pastry cups filled with blistered, cinnamon-dusted egg custard.", "Portuguese espresso (bica)"),
  dessert("pt-05", "Lemon Meringue Pie", "United States / Europe", "Pastries & Tarts", "Citrus & Tart", "Bake Project", "Chilled", ["Vegetarian", "Nut-Free"], "Zingy lemon filling crowned with lofty, torch-toasted Swiss meringue peaks.", "Chamomile tea"),
  dessert("pt-06", "Pecan Pie", "United States", "Pastries & Tarts", "Nutty & Spiced", "Bake Project", "Room Temp", ["Vegetarian"], "Toasted pecan halves suspended in rich, caramelized brown-sugar custard.", "Unsweetened whipped cream or bourbon"),
  dessert("pt-07", "Fresh Fruit Tart", "France", "Pastries & Tarts", "Fruity", "Bake Project", "Chilled", ["Vegetarian", "Nut-Free"], "Sweet pastry shell filled with silky pastry cream and glazed seasonal berries.", "Champagne or iced white tea"),
  dessert("pt-08", "Cinnamon Rolls", "Sweden / US", "Pastries & Tarts", "Nutty & Spiced", "Bake Project", "Warm", ["Vegetarian", "Nut-Free"], "Pillow-soft swirled yeast dough filled with cinnamon butter and tangy glaze.", "Freshly brewed drip coffee"),
  dessert("pt-09", "Berry Galette", "France", "Pastries & Tarts", "Fruity", "Bake Project", "Warm", ["Vegetarian", "Nut-Free"], "Free-form rustic folded pastry bubbling with jammy summer berries and sugar crust.", "Scoop of vanilla ice cream"),
  dessert("pt-10", "Cream Puffs (Profiteroles)", "France", "Pastries & Tarts", "Creamy & Vanilla", "Bake Project", "Chilled", ["Vegetarian", "Nut-Free"], "Hollow choux pastry puffs piped full of cool vanilla cream and chocolate glaze.", "Espresso or iced coffee"),
  dessert("pt-11", "Chocolate Éclair", "France", "Pastries & Tarts", "Chocolate", "Bake Project", "Chilled", ["Vegetarian", "Nut-Free"], "Oblong choux pastry stuffed with vanilla pastry cream and dipped in dark fondant.", "Black tea or cortado"),
  dessert("pt-12", "Almond Croissant", "France", "Pastries & Tarts", "Nutty & Spiced", "Bake Project", "Room Temp", ["Vegetarian"], "Twice-baked croissant filled with sweet frangipane cream and toasted sliced almonds.", "Flat white or latte"),
  dessert("pt-13", "Cherry Hand Pies", "United States", "Pastries & Tarts", "Fruity", "Bake Project", "Warm", ["Vegetarian", "Nut-Free"], "Portable flaky pastry turnovers oozing sweet-tart cherry filling with coarse sugar.", "Iced tea or lemonade"),
  dessert("pt-14", "Kouign-Amann", "Brittany, France", "Pastries & Tarts", "Caramel & Coffee", "Bake Project", "Warm", ["Vegetarian", "Nut-Free"], "Caramelized layered butter-and-sugar pastry with crisp candied edges and tender heart.", "Strong espresso"),
  dessert("pt-15", "Pumpkin Pie", "United States", "Pastries & Tarts", "Nutty & Spiced", "Bake Project", "Room Temp", ["Vegetarian", "Nut-Free"], "Silky nutmeg, ginger, and clove pumpkin custard baked in a golden flaky shell.", "Whipped cream and spiced cider"),
  dessert("pt-16", "Pear Frangipane Tart", "France", "Pastries & Tarts", "Fruity", "Bake Project", "Room Temp", ["Vegetarian"], "Poached spiced pears nestled into rich baked almond cream inside crisp pastry.", "Late-harvest Riesling or tea"),
  dessert("pt-17", "Salted Caramel Chocolate Tart", "France / Modern", "Pastries & Tarts", "Chocolate", "No-Bake", "Chilled", ["Vegetarian", "Nut-Free"], "Dark cocoa crust layered with chewy sea-salt caramel and glossy ganache.", "Espresso martini or black coffee"),
  dessert("pt-18", "Palmiers (Elephant Ears)", "France", "Pastries & Tarts", "Caramel & Coffee", "Quick (<30 min)", "Room Temp", ["Vegetarian", "Vegan-Friendly", "Nut-Free"], "Crisp heart-shaped puff pastry swirls caramelized on both sides with sparkling sugar.", "Hot tea or coffee"),
  dessert("pt-19", "Peach Cobbler", "United States", "Pastries & Tarts", "Fruity", "Bake Project", "Warm", ["Vegetarian", "Nut-Free"], "Bubbling syrupy peaches baked beneath golden, sugar-crusted biscuit dumplings.", "Cold vanilla ice cream"),
  dessert("pt-20", "Cardamom Buns", "Scandinavia", "Pastries & Tarts", "Nutty & Spiced", "Bake Project", "Warm", ["Vegetarian", "Nut-Free"], "Twisted Nordic brioche knots glistening with sugar syrup and freshly crushed cardamom.", "Filter coffee (fika style)"),

  // Puddings & Custards (20)
  dessert("pc-01", "Crème Brûlée", "France", "Puddings & Custards", "Creamy & Vanilla", "Bake Project", "Chilled", ["Vegetarian", "Gluten-Free", "Nut-Free"], "Silky baked vanilla custard concealed beneath a shattering pane of torched sugar.", "Sauternes or black espresso"),
  dessert("pc-02", "Tiramisu", "Italy", "Puddings & Custards", "Caramel & Coffee", "No-Bake", "Chilled", ["Vegetarian", "Nut-Free"], "Espresso-soaked ladyfingers layered with airy mascarpone cream and bitter cocoa dust.", "Amaro or cappuccino"),
  dessert("pc-03", "Caramel Flan", "Spain / Latin America", "Puddings & Custards", "Caramel & Coffee", "Bake Project", "Chilled", ["Vegetarian", "Gluten-Free", "Nut-Free"], "Trembling smooth egg custard bathed in amber bittersweet caramel syrup.", "Dark coffee or fresh orange slices"),
  dessert("pc-04", "Banana Pudding", "United States", "Puddings & Custards", "Creamy & Vanilla", "No-Bake", "Chilled", ["Vegetarian", "Nut-Free"], "Layered Southern favorite of vanilla wafers, ripe bananas, pudding, and whipped cream.", "Sweet iced tea"),
  dessert("pc-05", "Rice Pudding (Arroz con Leche)", "Spain / Global", "Puddings & Custards", "Nutty & Spiced", "Quick (<30 min)", "Warm", ["Vegetarian", "Gluten-Free", "Nut-Free"], "Comforting slow-simmered milk rice perfumed with cinnamon stick and lemon peel.", "Hot herbal tea"),
  dessert("pc-06", "Bread & Butter Pudding", "United Kingdom", "Puddings & Custards", "Caramel & Coffee", "Bake Project", "Warm", ["Vegetarian", "Nut-Free"], "Golden buttered brioche baked in vanilla egg custard with plump rum-soaked raisins.", "Warm pouring cream"),
  dessert("pc-07", "Pavlova", "Australia / New Zealand", "Puddings & Custards", "Fruity", "Bake Project", "Room Temp", ["Vegetarian", "Gluten-Free", "Nut-Free"], "Crisp meringue cloud with a marshmallow heart topped with passionfruit and berries.", "Prosecco or sparkling berry water"),
  dessert("pc-08", "Chocolate Pot de Crème", "France", "Puddings & Custards", "Chocolate", "Bake Project", "Chilled", ["Vegetarian", "Gluten-Free", "Nut-Free"], "Ultra-rich baked dark chocolate custard served in dainty individual ramekins.", "Flaky salt and whipped cream"),
  dessert("pc-09", "Mango Tapioca Pudding", "Southeast Asia", "Puddings & Custards", "Fruity", "No-Bake", "Chilled", ["Vegetarian", "Gluten-Free", "Vegan-Friendly", "Nut-Free"], "Chewy mini tapioca pearls suspended in chilled coconut milk and fresh mango cubes.", "Jasmine green tea"),
  dessert("pc-10", "Vanilla Panna Cotta", "Italy", "Puddings & Custards", "Creamy & Vanilla", "No-Bake", "Chilled", ["Vegetarian", "Gluten-Free", "Nut-Free"], "Minimalist cream custard lightly set with vanilla bean and served with berry compote.", "Espresso or citrus tea"),
  dessert("pc-11", "Chocolate Lava Cake", "France / US", "Puddings & Custards", "Chocolate", "Quick (<30 min)", "Warm", ["Vegetarian", "Nut-Free"], "Personal warm chocolate cake that releases a river of molten ganache on the first bite.", "Cold vanilla ice cream"),
  dessert("pc-12", "Eton Mess", "United Kingdom", "Puddings & Custards", "Fruity", "Quick (<30 min)", "Chilled", ["Vegetarian", "Gluten-Free", "Nut-Free"], "Joyful tumble of crushed meringue, macerated strawberries, and billowing whipped cream.", "Pimm's or sparkling lemonade"),
  dessert("pc-13", "Lemon Posset", "United Kingdom", "Puddings & Custards", "Citrus & Tart", "No-Bake", "Chilled", ["Vegetarian", "Gluten-Free", "Nut-Free"], "Three-ingredient velvet cream naturally set with bright fresh lemon juice.", "Crisp shortbread fingers"),
  dessert("pc-14", "Baked Custard Tart", "United Kingdom", "Puddings & Custards", "Nutty & Spiced", "Bake Project", "Room Temp", ["Vegetarian", "Nut-Free"], "Gentle vanilla milk custard dusted with freshly grated nutmeg in shortcrust pastry.", "Afternoon tea"),
  dessert("pc-15", "Coffee Panna Cotta", "Italy", "Puddings & Custards", "Caramel & Coffee", "No-Bake", "Chilled", ["Vegetarian", "Gluten-Free", "Nut-Free"], "Silky chilled espresso cream topped with crisp cocoa nibs or caramel drizzle.", "Amaretti cookies"),
  dessert("pc-16", "Apple Crisp", "United States", "Puddings & Custards", "Nutty & Spiced", "Bake Project", "Warm", ["Vegetarian", "Nut-Free"], "Tender spiced apples baked under a crunchy cinnamon-oat brown-sugar streusel.", "Vanilla ice cream or caramel"),
  dessert("pc-17", "Berry Trifle", "United Kingdom", "Puddings & Custards", "Fruity", "No-Bake", "Chilled", ["Vegetarian", "Nut-Free"], "Show-stopping glass bowl layered with sponge, jam, berries, custard, and cream.", "Sparkling wine or tea"),
  dessert("pc-18", "Coconut Milk Flan", "Caribbean / Asia", "Puddings & Custards", "Creamy & Vanilla", "Bake Project", "Chilled", ["Vegetarian", "Gluten-Free", "Nut-Free"], "Tropical silky custard made rich with coconut cream under dark golden caramel.", "Iced lime tea"),
  dessert("pc-19", "Peanut Butter Chocolate Pudding", "United States", "Puddings & Custards", "Nutty & Spiced", "Quick (<30 min)", "Chilled", ["Vegetarian", "Gluten-Free"], "Spoonable silky cocoa pudding layered with whipped peanut butter cream.", "Crushed pretzel garnish"),
  dessert("pc-20", "Poached Pears in Red Wine", "France", "Puddings & Custards", "Fruity", "Quick (<30 min)", "Warm", ["Vegetarian", "Gluten-Free", "Vegan-Friendly", "Nut-Free"], "Whole pears simmered ruby-red with cinnamon, orange peel, and spiced syrup.", "Mascarpone or dark chocolate"),

  // Global Classics (20)
  dessert("gl-01", "Churros con Chocolate", "Spain", "Global Classics", "Chocolate", "Quick (<30 min)", "Warm", ["Vegetarian", "Nut-Free"], "Crisp ridged cinnamon-sugar fried dough sticks served with thick dipping chocolate.", "Hot spiced drinking chocolate"),
  dessert("gl-02", "Baklava", "Turkey / Middle East", "Global Classics", "Nutty & Spiced", "Bake Project", "Room Temp", ["Vegetarian"], "Dozens of paper-thin buttered phyllo sheets layered with pistachios and honey syrup.", "Turkish coffee or mint tea"),
  dessert("gl-03", "Cannoli", "Sicily, Italy", "Global Classics", "Creamy & Vanilla", "Quick (<30 min)", "Room Temp", ["Vegetarian"], "Crisp wine-fried pastry tubes piped with sweet ricotta, citrus peel, and pistachios.", "Italian espresso"),
  dessert("gl-04", "Gulab Jamun", "India", "Global Classics", "Nutty & Spiced", "Quick (<30 min)", "Warm", ["Vegetarian", "Nut-Free"], "Melt-in-mouth milk dumplings soaked in warm cardamom, saffron, and rose syrup.", "Masala chai"),
  dessert("gl-05", "Strawberry Daifuku Mochi", "Japan", "Global Classics", "Fruity", "Quick (<30 min)", "Room Temp", ["Vegetarian", "Gluten-Free", "Vegan-Friendly", "Nut-Free"], "Soft chewy glutinous rice cake wrapped around sweet bean paste and a fresh strawberry.", "Roasted hojicha tea"),
  dessert("gl-06", "Crêpes Suzette", "France", "Global Classics", "Citrus & Tart", "Quick (<30 min)", "Warm", ["Vegetarian", "Nut-Free"], "Paper-thin tender crêpes glazed in buttery caramelized orange zest sauce.", "Hot coffee or sparkling wine"),
  dessert("gl-07", "Alfajores", "Argentina / Peru", "Global Classics", "Caramel & Coffee", "Bake Project", "Room Temp", ["Vegetarian", "Nut-Free"], "Delicate melt-away cookies sandwiched with thick dulce de leche and coconut edges.", "Mate or cortado"),
  dessert("gl-08", "Mango Sticky Rice", "Thailand", "Global Classics", "Fruity", "Quick (<30 min)", "Warm", ["Vegetarian", "Gluten-Free", "Vegan-Friendly", "Nut-Free"], "Sweet coconut-soaked glutinous rice served with golden ripe mango and sesame seeds.", "Thai iced tea"),
  dessert("gl-09", "Kunafa (Knafeh)", "Levant / Middle East", "Global Classics", "Creamy & Vanilla", "Bake Project", "Warm", ["Vegetarian"], "Crispy golden shredded phyllo baked over warm stretchy cheese and orange-blossom syrup.", "Black cardamom coffee"),
  dessert("gl-10", "Brigadeiro", "Brazil", "Global Classics", "Chocolate", "Quick (<30 min)", "Room Temp", ["Vegetarian", "Gluten-Free", "Nut-Free"], "Glossy fudgy cocoa-milk truffles rolled tightly in chocolate sprinkles.", "Strong espresso"),
  dessert("gl-11", "Halo-Halo", "Philippines", "Global Classics", "Fruity", "No-Bake", "Chilled", ["Vegetarian", "Gluten-Free", "Nut-Free"], "Colorful shaved-ice parfait layered with sweet beans, jellies, ube ice cream, and milk.", "Crisp wafer stick"),
  dessert("gl-12", "Beignets", "New Orleans, US", "Global Classics", "Creamy & Vanilla", "Quick (<30 min)", "Warm", ["Vegetarian", "Nut-Free"], "Pillowy square French doughnuts buried beneath a snowdrift of powdered sugar.", "Chicory café au lait"),
  dessert("gl-13", "Saffron Kulfi", "India", "Global Classics", "Nutty & Spiced", "No-Bake", "Chilled", ["Vegetarian", "Gluten-Free"], "Dense, slow-reduced milk popsicle perfumed with saffron strands, cardamom, and almonds.", "Rose milk or ginger tea"),
  dessert("gl-14", "Dorayaki", "Japan", "Global Classics", "Caramel & Coffee", "Quick (<30 min)", "Room Temp", ["Vegetarian", "Nut-Free"], "Fluffy honey-tinted Japanese pancake rounds sandwiching sweet azuki red bean paste.", "Warm green tea"),
  dessert("gl-15", "Kaiserschmarrn", "Austria", "Global Classics", "Fruity", "Quick (<30 min)", "Warm", ["Vegetarian", "Nut-Free"], "Torn caramelized fluffy pancake pieces dusted with powdered sugar and plum compote.", "Hot alpine chocolate"),
  dessert("gl-16", "Black Sesame Tangyuan", "China", "Global Classics", "Nutty & Spiced", "Quick (<30 min)", "Warm", ["Vegetarian", "Gluten-Free", "Vegan-Friendly", "Nut-Free"], "Silky glutinous rice balls oozing toasted black sesame paste in warm ginger syrup.", "Oolong tea"),
  dessert("gl-17", "Ube Halaya Tart", "Philippines", "Global Classics", "Creamy & Vanilla", "Bake Project", "Chilled", ["Vegetarian", "Nut-Free"], "Vibrant purple yam jam baked silky inside a crisp buttery shortbread shell.", "Iced pandan or vanilla latte"),
  dessert("gl-18", "Lokma", "Greece / Turkey", "Global Classics", "Caramel & Coffee", "Quick (<30 min)", "Warm", ["Vegetarian", "Nut-Free"], "Bite-sized golden fried dough puffs drizzled with warm honey, cinnamon, and walnuts.", "Greek coffee"),
  dessert("gl-19", "Panettone Bread Pudding", "Italy", "Global Classics", "Citrus & Tart", "Bake Project", "Warm", ["Vegetarian", "Nut-Free"], "Citrus-peel holiday sweet bread soaked in vanilla custard and baked golden.", "Vin santo or cappuccino"),
  dessert("gl-20", "Matcha Tiramisu", "Japan / Italy", "Global Classics", "Creamy & Vanilla", "No-Bake", "Chilled", ["Vegetarian", "Nut-Free"], "Modern fusion of matcha-dipped sponge fingers, mascarpone cream, and green tea dusting.", "Cold sparkling water or sencha"),
];

export const INITIAL_RANDOM_DESSERTS: readonly DessertEntry[] = [
  DESSERT_ENTRIES[0],   // New York Cheesecake
  DESSERT_ENTRIES[20],  // Brown Butter Chocolate Chip Cookies
  DESSERT_ENTRIES[41],  // Affogato
  DESSERT_ENTRIES[63],  // Pastel de Nata
  DESSERT_ENTRIES[80],  // Crème Brûlée
  DESSERT_ENTRIES[100], // Churros con Chocolate
];

export function getRandomDessertTotalCount(): number {
  return DESSERT_ENTRIES.length;
}

export function getMatchingDesserts(filters: DessertFilters): DessertEntry[] {
  return DESSERT_ENTRIES.filter((entry) => {
    const matchCategory = filters.category === "all" || entry.category === filters.category;
    const matchFlavor = filters.flavor === "all" || entry.flavor === filters.flavor;
    const matchEffort = filters.effort === "all" || entry.effort === filters.effort;
    const matchDiet = filters.diet === "all" || entry.dietTags.includes(filters.diet);
    return matchCategory && matchFlavor && matchEffort && matchDiet;
  });
}

function pickIndex(len: number, rng: () => number): number {
  return Math.floor(rng() * len);
}

export function generateRandomDessertBatch(
  filters: DessertFilters,
  count: number,
  usedKeys: readonly string[] = [],
  noRepeat = true,
  rng: () => number = Math.random,
): { drawn: DessertEntry[]; nextUsed: string[] } {
  const pool = getMatchingDesserts(filters);
  const safePool = pool.length > 0 ? pool : [...DESSERT_ENTRIES];
  const target = Math.max(1, Math.min(12, Math.floor(count)));

  const usedSet = new Set(usedKeys.map((k) => k.toLowerCase()));
  const drawn: DessertEntry[] = [];
  const nextUsed = [...usedKeys];

  for (let i = 0; i < target; i++) {
    let candidates = noRepeat
      ? safePool.filter((d) => !usedSet.has(d.name.toLowerCase()))
      : safePool;

    if (candidates.length === 0) {
      usedSet.clear();
      candidates = safePool.filter((d) => !drawn.some((item) => item.id === d.id));
      if (candidates.length === 0) candidates = safePool;
    }

    const picked = candidates[pickIndex(candidates.length, rng)];
    drawn.push(picked);
    const key = picked.name.toLowerCase();
    usedSet.add(key);
    nextUsed.push(key);
  }

  return { drawn, nextUsed };
}

export function formatRandomDessertCopyText(desserts: readonly DessertEntry[]): string {
  return desserts
    .map(
      (d) =>
        `${d.name} (${d.origin}) — ${d.category} · ${d.flavor} · ${d.effort} · Best ${d.servingTemp} | ${d.description} | Pair with: ${d.pairWith}`,
    )
    .join("\n");
}
