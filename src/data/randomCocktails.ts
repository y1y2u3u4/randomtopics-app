export const COCKTAIL_CATEGORIES = [
  "Classic Spirits",
  "Refreshing & Highball",
  "Tropical & Tiki",
  "Sour & Citrus",
  "Creamy & Dessert",
  "Zero-Proof Mocktails",
] as const;

export type CocktailCategory = (typeof COCKTAIL_CATEGORIES)[number];

export const COCKTAIL_BASES = [
  "Gin",
  "Vodka",
  "Rum",
  "Tequila & Mezcal",
  "Whiskey & Bourbon",
  "Wine & Bubbly",
  "Liqueur",
  "Zero-Proof",
] as const;

export type CocktailBase = (typeof COCKTAIL_BASES)[number];

export const COCKTAIL_FLAVORS = [
  "Crisp & Citrus",
  "Sweet & Fruity",
  "Bitter & Herbal",
  "Smoky & Spicy",
  "Creamy & Rich",
  "Fizzy & Light",
] as const;

export type CocktailFlavor = (typeof COCKTAIL_FLAVORS)[number];

export const COCKTAIL_METHODS = [
  "Build in Glass",
  "Shaken",
  "Stirred",
] as const;

export type CocktailMethod = (typeof COCKTAIL_METHODS)[number];

export type CocktailEntry = {
  id: string;
  name: string;
  category: CocktailCategory;
  base: CocktailBase;
  flavor: CocktailFlavor;
  method: CocktailMethod;
  glassware: string;
  keyIngredients: string;
  garnish: string;
  note: string;
};

export type CocktailFilters = {
  category: CocktailCategory | "all";
  base: CocktailBase | "all";
  flavor: CocktailFlavor | "all";
  method: CocktailMethod | "all";
};

function cocktail(
  id: string,
  name: string,
  category: CocktailCategory,
  base: CocktailBase,
  flavor: CocktailFlavor,
  method: CocktailMethod,
  glassware: string,
  keyIngredients: string,
  garnish: string,
  note: string,
): CocktailEntry {
  return {
    id,
    name,
    category,
    base,
    flavor,
    method,
    glassware,
    keyIngredients,
    garnish,
    note,
  };
}

export const COCKTAIL_ENTRIES: readonly CocktailEntry[] = [
  // Classic Spirits (20)
  cocktail("cs-01", "Old Fashioned", "Classic Spirits", "Whiskey & Bourbon", "Bitter & Herbal", "Stirred", "Rocks glass", "Bourbon or rye, sugar cube, Angostura bitters", "Expressed orange peel", "Warming oak, gentle sweetness, and aromatic spice over a single large cube."),
  cocktail("cs-02", "Negroni", "Classic Spirits", "Gin", "Bitter & Herbal", "Stirred", "Rocks glass", "London dry gin, Campari, sweet vermouth", "Orange twist", "Equal-parts Italian aperitivo famed for bold citrus bitterness and depth."),
  cocktail("cs-03", "Dry Martini", "Classic Spirits", "Gin", "Bitter & Herbal", "Stirred", "Coupe / Martini glass", "London dry gin, dry vermouth", "Lemon twist or green olive", "Ice-cold, crisp, and botanical—the benchmark spirit-forward classic."),
  cocktail("cs-04", "Manhattan", "Classic Spirits", "Whiskey & Bourbon", "Bitter & Herbal", "Stirred", "Coupe glass", "Rye whiskey, sweet vermouth, Angostura bitters", "Brandied cherry", "Velvety, spiced, and structured with rich dried-fruit aromatics."),
  cocktail("cs-05", "Sazerac", "Classic Spirits", "Whiskey & Bourbon", "Bitter & Herbal", "Stirred", "Rocks glass", "Rye whiskey, absinthe rinse, sugar, Peychaud's bitters", "Lemon peel", "New Orleans legend with delicate anise lift and silky spice."),
  cocktail("cs-06", "Boulevardier", "Classic Spirits", "Whiskey & Bourbon", "Bitter & Herbal", "Stirred", "Rocks glass", "Bourbon, Campari, sweet vermouth", "Orange peel", "A richer, bourbon-led cousin of the Negroni built for cozy evenings."),
  cocktail("cs-07", "Vesper Martini", "Classic Spirits", "Gin", "Crisp & Citrus", "Shaken", "Martini glass", "Gin, vodka, Lillet Blanc", "Large lemon peel", "Clean, floral, and bracingly cold with a silky citrus finish."),
  cocktail("cs-08", "Martinez", "Classic Spirits", "Gin", "Bitter & Herbal", "Stirred", "Coupe glass", "Old Tom gin, sweet vermouth, maraschino liqueur, bitters", "Lemon twist", "Slightly rounder and richer precursor to the modern Martini."),
  cocktail("cs-09", "Rob Roy", "Classic Spirits", "Whiskey & Bourbon", "Bitter & Herbal", "Stirred", "Coupe glass", "Scotch whisky, sweet vermouth, Angostura bitters", "Brandied cherry", "Malted and subtly smoky take on the classic Manhattan template."),
  cocktail("cs-10", "Dirty Martini", "Classic Spirits", "Vodka", "Bitter & Herbal", "Stirred", "Martini glass", "Vodka, dry vermouth, olive brine", "Three castelvetrano olives", "Savory, chilled, and briny with a crisp clean finish."),
  cocktail("cs-11", "Rusty Nail", "Classic Spirits", "Whiskey & Bourbon", "Sweet & Fruity", "Stirred", "Rocks glass", "Blended Scotch, honey-herb Drambuie liqueur", "Lemon twist", "Golden honeyed warmth balanced against smooth whisky backbone."),
  cocktail("cs-12", "Mint Julep", "Classic Spirits", "Whiskey & Bourbon", "Bitter & Herbal", "Build in Glass", "Julep cup", "Bourbon, fresh mint leaves, simple syrup, crushed ice", "Tall mint bouquet", "Frosty Derby classic marrying garden mint with sweet oak."),
  cocktail("cs-13", "Tequila Old Fashioned", "Classic Spirits", "Tequila & Mezcal", "Smoky & Spicy", "Stirred", "Rocks glass", "Añejo tequila, agave nectar, mole or orange bitters", "Flamed orange peel", "Aged agave notes lifted by chocolate-spice bitters."),
  cocktail("cs-14", "Mezcal Negroni", "Classic Spirits", "Tequila & Mezcal", "Smoky & Spicy", "Stirred", "Rocks glass", "Espadín mezcal, Campari, sweet vermouth", "Grapefruit twist", "Campfire smoke gives the classic bitter aperitivo a dramatic edge."),
  cocktail("cs-15", "Gibson", "Classic Spirits", "Gin", "Bitter & Herbal", "Stirred", "Coupe glass", "Gin, dry vermouth", "Pickled cocktail onion", "Bone-dry Martini variation accented with a crisp savory pop."),
  cocktail("cs-16", "Vieux Carré", "Classic Spirits", "Whiskey & Bourbon", "Bitter & Herbal", "Stirred", "Rocks glass", "Rye, cognac, sweet vermouth, Bénédictine, bitters", "Lemon twist", "Layered, herbal New Orleans sipper with lingering warm spice."),
  cocktail("cs-17", "Godfather", "Classic Spirits", "Whiskey & Bourbon", "Creamy & Rich", "Build in Glass", "Rocks glass", "Scotch whisky, amaretto liqueur", "Orange peel (optional)", "Two-ingredient slow sipper uniting toasted almond and whisky."),
  cocktail("cs-18", "El Presidente", "Classic Spirits", "Rum", "Sweet & Fruity", "Stirred", "Coupe glass", "White rum, dry vermouth, orange curaçao, grenadine", "Orange twist", "Silky, ruby-tinted Havana classic that drinks smooth and dry."),
  cocktail("cs-19", "Kir Royale", "Classic Spirits", "Wine & Bubbly", "Fizzy & Light", "Build in Glass", "Champagne flute", "Dry champagne or sparkling wine, crème de cassis", "Fresh blackberry", "Effervescent French aperitif jeweled with tart blackcurrant."),
  cocktail("cs-20", "French Connection", "Classic Spirits", "Whiskey & Bourbon", "Sweet & Fruity", "Build in Glass", "Rocks glass", "Cognac (or aged brandy), amaretto liqueur", "None needed", "Equal parts smooth, nutty, and rich for relaxed after-dinner sipping."),

  // Refreshing & Highball (20)
  cocktail("rh-01", "Gin & Tonic", "Refreshing & Highball", "Gin", "Crisp & Citrus", "Build in Glass", "Highball glass", "London dry gin, chilled tonic water, lime", "Lime wedge & juniper", "Snappy, botanical, and endlessly adaptable with fresh herbs."),
  cocktail("rh-02", "Aperol Spritz", "Refreshing & Highball", "Wine & Bubbly", "Fizzy & Light", "Build in Glass", "Wine glass", "Prosecco, Aperol, splash of soda water", "Orange half-wheel", "Sunlit bittersweet bubbles built for golden-hour patios."),
  cocktail("rh-03", "Moscow Mule", "Refreshing & Highball", "Vodka", "Smoky & Spicy", "Build in Glass", "Copper mug", "Vodka, spicy ginger beer, fresh lime juice", "Lime wheel & mint", "Zingy ginger heat chilled down with bright citrus fizz."),
  cocktail("rh-04", "Paloma", "Refreshing & Highball", "Tequila & Mezcal", "Crisp & Citrus", "Build in Glass", "Highball glass", "Blanco tequila, grapefruit soda, lime juice, pinch of salt", "Grapefruit wedge", "Mexico's crispest thirst-quencher with tangy ruby citrus."),
  cocktail("rh-05", "Mojito", "Refreshing & Highball", "Rum", "Crisp & Citrus", "Build in Glass", "Highball glass", "White rum, fresh mint, lime juice, sugar, soda water", "Mint sprig & lime", "Bright garden mint and zippy lime floating on light rum fizz."),
  cocktail("rh-06", "Hugo Spritz", "Refreshing & Highball", "Wine & Bubbly", "Fizzy & Light", "Build in Glass", "Wine glass", "Prosecco, elderflower liqueur, soda water, mint", "Mint sprig & lime wheel", "Floral, airy alpine spritz that stays effortlessly light."),
  cocktail("rh-07", "Whiskey Highball", "Refreshing & Highball", "Whiskey & Bourbon", "Fizzy & Light", "Build in Glass", "Highball glass", "Japanese whisky, intensely chilled club soda", "Lemon peel", "Crisp, tall, and ultra-refreshing—let the whisky sparkle cleanly."),
  cocktail("rh-08", "Tom Collins", "Refreshing & Highball", "Gin", "Crisp & Citrus", "Build in Glass", "Collins glass", "Gin, fresh lemon juice, simple syrup, club soda", "Lemon slice & cherry", "Sparkling lemonade grown up with crisp botanical gin."),
  cocktail("rh-09", "Cuba Libre", "Refreshing & Highball", "Rum", "Fizzy & Light", "Build in Glass", "Highball glass", "Dark or gold rum, chilled cola, fresh lime juice", "Lime wedge", "Classic rum-and-cola awakened by a generous squeeze of lime."),
  cocktail("rh-10", "Dark 'n Stormy", "Refreshing & Highball", "Rum", "Smoky & Spicy", "Build in Glass", "Highball glass", "Dark rum, ginger beer, fresh lime juice", "Lime wedge", "Bold molasses rum floated over snappy, spicy ginger beer."),
  cocktail("rh-11", "Americano", "Refreshing & Highball", "Wine & Bubbly", "Bitter & Herbal", "Build in Glass", "Highball glass", "Campari, sweet vermouth, club soda", "Orange slice", "Lower-ABV fizzy bitter aperitivo with crisp Italian style."),
  cocktail("rh-12", "Vodka Soda & Citrus", "Refreshing & Highball", "Vodka", "Fizzy & Light", "Build in Glass", "Highball glass", "Vodka, sparkling mineral water, fresh lime or lemon", "Grapefruit or lime twist", "Clean, zero-clutter highball built for crisp citrus refreshment."),
  cocktail("rh-13", "French 75", "Refreshing & Highball", "Wine & Bubbly", "Fizzy & Light", "Shaken", "Champagne flute", "Gin, lemon juice, simple syrup, topped with champagne", "Long lemon twist", "Celebratory sparkling lemon-gin fizz with lively snap."),
  cocktail("rh-14", "Sea Breeze", "Refreshing & Highball", "Vodka", "Sweet & Fruity", "Build in Glass", "Highball glass", "Vodka, cranberry juice, fresh grapefruit juice", "Lime wedge", "Tart ruby-pink beach classic that tastes clean and cooling."),
  cocktail("rh-15", "Campari Spritz", "Refreshing & Highball", "Wine & Bubbly", "Bitter & Herbal", "Build in Glass", "Wine glass", "Prosecco, Campari, splash of soda water", "Green olive or orange", "Bolder, drier cousin of the Aperol Spritz with vibrant zest."),
  cocktail("rh-16", "Kentucky Mule", "Refreshing & Highball", "Whiskey & Bourbon", "Smoky & Spicy", "Build in Glass", "Copper mug", "Bourbon, ginger beer, fresh lime juice", "Mint sprig", "Caramel bourbon depth layered into crisp spicy ginger fizz."),
  cocktail("rh-17", "Mexican Mule", "Refreshing & Highball", "Tequila & Mezcal", "Smoky & Spicy", "Build in Glass", "Copper mug", "Tequila, ginger beer, fresh lime juice", "Jalapeño or lime", "Bright agave bite paired with peppery ginger sparkle."),
  cocktail("rh-18", "Garibaldi", "Refreshing & Highball", "Wine & Bubbly", "Crisp & Citrus", "Build in Glass", "Highball glass", "Campari, freshly blended fluffy orange juice", "Orange wheel", "Aerated citrus sweetness smoothing vivid Italian bitter notes."),
  cocktail("rh-19", "Bellini", "Refreshing & Highball", "Wine & Bubbly", "Sweet & Fruity", "Build in Glass", "Champagne flute", "White peach purée, chilled Prosecco", "Fresh peach slice", "Silky, floral brunch favorite created in sunny Venice."),
  cocktail("rh-20", "Pimm's Cup", "Refreshing & Highball", "Gin", "Sweet & Fruity", "Build in Glass", "Highball glass", "Pimm's No. 1, ginger ale or lemonade, cucumber, berries", "Mint, cucumber & orange", "British garden-party pitcher packed with crisp fruit aromatics."),

  // Tropical & Tiki (20)
  cocktail("tt-01", "Mai Tai", "Tropical & Tiki", "Rum", "Sweet & Fruity", "Shaken", "Rocks glass", "Aged rum, lime juice, orange curaçao, almond orgeat", "Mint crown & spent lime", "Nutty almond syrup and bright lime showcasing layered aged rums."),
  cocktail("tt-02", "Piña Colada", "Tropical & Tiki", "Rum", "Creamy & Rich", "Shaken", "Hurricane glass", "White rum, pineapple juice, cream of coconut", "Pineapple wedge & cherry", "Lush island daydream of sweet pineapple and silky coconut."),
  cocktail("tt-03", "Zombie", "Tropical & Tiki", "Rum", "Sweet & Fruity", "Shaken", "Tiki mug", "Rum blend, lime, grapefruit, cinnamon syrup, passionfruit", "Mint & orange slice", "Complex, spiced multi-rum tiki classic brimming with citrus."),
  cocktail("tt-04", "Painkiller", "Tropical & Tiki", "Rum", "Creamy & Rich", "Shaken", "Highball glass", "Dark rum, pineapple juice, orange juice, cream of coconut", "Freshly grated nutmeg", "Smooth Caribbean cruise in a glass dusted with warm nutmeg."),
  cocktail("tt-05", "Jungle Bird", "Tropical & Tiki", "Rum", "Bitter & Herbal", "Shaken", "Rocks glass", "Dark rum, Campari, pineapple juice, lime, simple syrup", "Pineapple frond", "Tropical pineapple sweetness cut through with striking ruby bitterness."),
  cocktail("tt-06", "Hurricane", "Tropical & Tiki", "Rum", "Sweet & Fruity", "Shaken", "Hurricane glass", "Light and dark rum, passionfruit syrup, fresh lemon", "Orange slice & cherry", "Tart, juicy New Orleans party icon colored deep sunset red."),
  cocktail("tt-07", "Rum Punch", "Tropical & Tiki", "Rum", "Sweet & Fruity", "Build in Glass", "Rocks glass", "Aged rum, lime, pineapple, orange juice, grenadine", "Grated nutmeg", "Crowd-friendly porch sipper built for sunny afternoons."),
  cocktail("tt-08", "Singapore Sling", "Tropical & Tiki", "Gin", "Sweet & Fruity", "Shaken", "Hurricane glass", "Gin, cherry brandy, pineapple, lime, grenadine, bitters", "Pineapple & cherry", "Vibrant, fruity, gently herbal hotel-bar legend from Singapore."),
  cocktail("tt-09", "Blue Hawaiian", "Tropical & Tiki", "Rum", "Sweet & Fruity", "Shaken", "Hurricane glass", "White rum, blue curaçao, pineapple juice, cream of coconut", "Pineapple wedge", "Bright lagoon-blue vacation classic tasting of sweet coconut citrus."),
  cocktail("tt-10", "Bahama Mama", "Tropical & Tiki", "Rum", "Sweet & Fruity", "Shaken", "Highball glass", "Light & coconut rum, pineapple, orange, lime, grenadine", "Cherry & orange slice", "Easygoing poolside favorite bursting with layered tropical juice."),
  cocktail("tt-11", "Saturn", "Tropical & Tiki", "Gin", "Crisp & Citrus", "Shaken", "Coupe glass", "Gin, passionfruit syrup, lemon, falernum, orgeat", "Lemon twist & cherry", "Rare gin-based tiki gem balancing spice, nut, and tart passionfruit."),
  cocktail("tt-12", "Planter's Punch", "Tropical & Tiki", "Rum", "Sweet & Fruity", "Shaken", "Collins glass", "Jamaican dark rum, lime, sugar, bitters, soda splash", "Mint & orange", "Punchy, funky molasses rum smoothed by brisk citrus balance."),
  cocktail("tt-13", "Ti' Punch", "Tropical & Tiki", "Rum", "Crisp & Citrus", "Build in Glass", "Rocks glass", "Rhum agricole, cane syrup, coin of fresh lime peel", "Lime coin", "Minimalist Martinique ritual celebrating grassy cane-juice rum."),
  cocktail("tt-14", "Passionfruit Caipirinha", "Tropical & Tiki", "Rum", "Crisp & Citrus", "Build in Glass", "Rocks glass", "Cachaça, muddled lime, passionfruit pulp, raw sugar", "Lime wheel", "Zippy Brazilian classic sparkling with tart golden passionfruit."),
  cocktail("tt-15", "Mango Margarita", "Tropical & Tiki", "Tequila & Mezcal", "Sweet & Fruity", "Shaken", "Rocks glass", "Blanco tequila, mango purée, lime, triple sec", "Tajín chili-lime rim", "Juicy ripe mango lifted by zesty lime and a salty-spicy rim."),
  cocktail("tt-16", "Spicy Pineapple Mezcalita", "Tropical & Tiki", "Tequila & Mezcal", "Smoky & Spicy", "Shaken", "Rocks glass", "Mezcal, pineapple juice, lime, agave, jalapeño slice", "Charred pineapple wedge", "Sweet roasted pineapple meets smoky agave and clean chili heat."),
  cocktail("tt-17", "Coconut Mojito", "Tropical & Tiki", "Rum", "Creamy & Rich", "Build in Glass", "Highball glass", "White rum, cream of coconut, mint, lime, soda", "Toasted coconut & mint", "Creamy island spin on the crisp garden-mint Mojito."),
  cocktail("tt-18", "Tequila Sunrise", "Tropical & Tiki", "Tequila & Mezcal", "Sweet & Fruity", "Build in Glass", "Highball glass", "Tequila, orange juice, slowly sunk grenadine", "Orange slice & cherry", "Layered sunrise hues delivering effortless bright citrus sweetness."),
  cocktail("tt-19", "Sex on the Beach", "Tropical & Tiki", "Vodka", "Sweet & Fruity", "Build in Glass", "Highball glass", "Vodka, peach schnapps, orange juice, cranberry juice", "Orange wedge", "Retro fruity highball pairing juicy stone fruit and crisp berry."),
  cocktail("tt-20", "Guava Daiquiri", "Tropical & Tiki", "Rum", "Sweet & Fruity", "Shaken", "Coupe glass", "White rum, fresh lime juice, pink guava nectar, syrup", "Lime wheel", "Soft blush-pink daiquiri overflowing with fragrant tropical guava."),

  // Sour & Citrus (20)
  cocktail("sc-01", "Classic Margarita", "Sour & Citrus", "Tequila & Mezcal", "Crisp & Citrus", "Shaken", "Rocks glass", "Blanco tequila, fresh lime juice, Cointreau or triple sec", "Half salt rim & lime", "Bright, crisp, and perfectly tart—the gold standard citrus sour."),
  cocktail("sc-02", "Whiskey Sour", "Sour & Citrus", "Whiskey & Bourbon", "Crisp & Citrus", "Shaken", "Coupe or Rocks", "Bourbon, fresh lemon juice, simple syrup, optional egg white", "Angostura bitters drop", "Silky sweet-tart comfort balancing caramel oak and zippy lemon."),
  cocktail("sc-03", "Daiquiri", "Sour & Citrus", "Rum", "Crisp & Citrus", "Shaken", "Coupe glass", "White rum, fresh lime juice, rich simple syrup", "Thin lime wheel", "Three crisp ingredients creating razor-sharp tropical balance."),
  cocktail("sc-04", "Cosmopolitan", "Sour & Citrus", "Vodka", "Crisp & Citrus", "Shaken", "Martini glass", "Citron vodka, Cointreau, cranberry juice, fresh lime", "Flamed orange peel", "Bright ruby sour with chic citrus snap and dry berry finish."),
  cocktail("sc-05", "Paper Plane", "Sour & Citrus", "Whiskey & Bourbon", "Bitter & Herbal", "Shaken", "Coupe glass", "Bourbon, Aperol, Amaro Nonino, fresh lemon juice", "None needed", "Modern equal-parts classic bursting with bittersweet blood orange."),
  cocktail("sc-06", "Last Word", "Sour & Citrus", "Gin", "Bitter & Herbal", "Shaken", "Coupe glass", "Gin, green Chartreuse, maraschino liqueur, fresh lime", "Brandied cherry", "Electric herbal-lime equal-parts cult favorite from Detroit."),
  cocktail("sc-07", "Naked and Famous", "Sour & Citrus", "Tequila & Mezcal", "Smoky & Spicy", "Shaken", "Coupe glass", "Mezcal, yellow Chartreuse, Aperol, fresh lime juice", "Lime wheel", "Smoky, herbal, tangy modern sour glowing warm sunset orange."),
  cocktail("sc-08", "Amaretto Sour", "Sour & Citrus", "Whiskey & Bourbon", "Sweet & Fruity", "Shaken", "Rocks glass", "Amaretto, splash of bourbon, lemon juice, egg white", "Lemon peel & cherry", "Velvety almond marzipan sharpened with fresh lemon brightness."),
  cocktail("sc-09", "Sidecar", "Sour & Citrus", "Whiskey & Bourbon", "Crisp & Citrus", "Shaken", "Coupe glass", "Cognac, Cointreau, fresh lemon juice", "Sugar rim (half)", "Crisp, sunlit brandy classic with glowing orange aromatics."),
  cocktail("sc-10", "Gimlet", "Sour & Citrus", "Gin", "Crisp & Citrus", "Shaken", "Coupe glass", "Gin, fresh lime juice, simple syrup (or lime cordial)", "Lime wheel", "Laser-clean lime refreshment showcasing aromatic botanical gin."),
  cocktail("sc-11", "Aviation", "Sour & Citrus", "Gin", "Crisp & Citrus", "Shaken", "Coupe glass", "Gin, maraschino liqueur, lemon juice, crème de violette", "Brandied cherry", "Pale lavender pre-Prohibition sour with delicate floral charm."),
  cocktail("sc-12", "Penicillin", "Sour & Citrus", "Whiskey & Bourbon", "Smoky & Spicy", "Shaken", "Rocks glass", "Blended Scotch, honey-ginger syrup, lemon, smoky float", "Candied ginger", "Fiery ginger-honey sour finished with whisper of peated smoke."),
  cocktail("sc-13", "Clover Club", "Sour & Citrus", "Gin", "Sweet & Fruity", "Shaken", "Coupe glass", "Gin, raspberry syrup, lemon juice, egg white", "Three fresh raspberries", "Frothy, jewel-pink gin sour tasting crisp, airy, and berry-bright."),
  cocktail("sc-14", "Bee's Knees", "Sour & Citrus", "Gin", "Crisp & Citrus", "Shaken", "Coupe glass", "Gin, fresh lemon juice, warm honey syrup", "Lemon twist", "Prohibition-era honeyed sour that feels silky, bright, and simple."),
  cocktail("sc-15", "Pisco Sour", "Sour & Citrus", "Whiskey & Bourbon", "Crisp & Citrus", "Shaken", "Coupe glass", "Peruvian pisco, lime juice, simple syrup, egg white", "Three bitters drops", "Velvet citrus cloud fragrant with bright grape brandy aromatics."),
  cocktail("sc-16", "Bramble", "Sour & Citrus", "Gin", "Sweet & Fruity", "Shaken", "Rocks glass", "Gin, lemon juice, syrup, crème de mûre float", "Fresh blackberry & lemon", "Crushed-ice gin sour streaked with jammy dark blackberry liqueur."),
  cocktail("sc-17", "Gold Rush", "Sour & Citrus", "Whiskey & Bourbon", "Crisp & Citrus", "Shaken", "Rocks glass", "Bourbon, fresh lemon juice, honey syrup", "Lemon wheel", "Golden modern sour pairing rounded wildflower honey with crisp oak."),
  cocktail("sc-18", "Tommy's Margarita", "Sour & Citrus", "Tequila & Mezcal", "Crisp & Citrus", "Shaken", "Rocks glass", "100% agave tequila, fresh lime juice, agave nectar", "Lime wheel & salt", "Ultra-pure tequila margarita letting bright agave shine first."),
  cocktail("sc-19", "Corpse Reviver #2", "Sour & Citrus", "Gin", "Crisp & Citrus", "Shaken", "Coupe glass", "Gin, Cointreau, Lillet Blanc, lemon, absinthe rinse", "Brandied cherry", "Bright, zesty, softly anise-kissed brunch pick-me-up."),
  cocktail("sc-20", "Spicy Margarita", "Sour & Citrus", "Tequila & Mezcal", "Smoky & Spicy", "Shaken", "Rocks glass", "Blanco tequila, lime juice, triple sec, fresh jalapeño", "Jalapeño coin & chili rim", "Crisp lime sour sparked by bright garden-pepper heat."),

  // Creamy & Dessert (20)
  cocktail("cd-01", "Espresso Martini", "Creamy & Dessert", "Vodka", "Creamy & Rich", "Shaken", "Coupe glass", "Vodka, fresh espresso, coffee liqueur, simple syrup", "Three coffee beans", "Thick velvety crema crowned over bold roasted late-night caffeine."),
  cocktail("cd-02", "White Russian", "Creamy & Dessert", "Vodka", "Creamy & Rich", "Build in Glass", "Rocks glass", "Vodka, coffee liqueur, chilled heavy cream", "None needed", "Decadent chilled coffee-milk sipper with soft vanilla smoothness."),
  cocktail("cd-03", "Mudslide", "Creamy & Dessert", "Vodka", "Creamy & Rich", "Shaken", "Coupe glass", "Vodka, coffee liqueur, Irish cream, cream", "Chocolate drizzle", "Indulgent milkshake-smooth dessert drink layered in cocoa and coffee."),
  cocktail("cd-04", "Brandy Alexander", "Creamy & Dessert", "Whiskey & Bourbon", "Creamy & Rich", "Shaken", "Coupe glass", "Cognac, dark crème de cacao, heavy cream", "Freshly grated nutmeg", "Classic velvety chocolate-brandy nightcap warmed by spice."),
  cocktail("cd-05", "Irish Coffee", "Creamy & Dessert", "Whiskey & Bourbon", "Creamy & Rich", "Build in Glass", "Heatproof mug", "Irish whiskey, hot brewed coffee, brown sugar, softly whipped cream", "Nutmeg dusting", "Hot aromatic coffee crowned with a cool collar of silky cream."),
  cocktail("cd-06", "Grasshopper", "Creamy & Dessert", "Liqueur", "Creamy & Rich", "Shaken", "Coupe glass", "Crème de menthe, white crème de cacao, heavy cream", "Dark chocolate curl", "Pastel mint-chocolate dessert classic that drinks like melted ice cream."),
  cocktail("cd-07", "Chocolate Martini", "Creamy & Dessert", "Vodka", "Creamy & Rich", "Shaken", "Martini glass", "Vanilla vodka, chocolate liqueur, Irish cream", "Cocoa powder & swirl", "Silky liquid truffle built for sweet celebrations and dessert bars."),
  cocktail("cd-08", "Tiramisu Martini", "Creamy & Dessert", "Vodka", "Creamy & Rich", "Shaken", "Coupe glass", "Vodka, coffee liqueur, Irish cream, mascarpone or cream", "Cocoa dust & ladyfinger", "Italian cafe classic reimagined in a chilled dessert coupe."),
  cocktail("cd-09", "Salted Caramel White Russian", "Creamy & Dessert", "Vodka", "Creamy & Rich", "Build in Glass", "Rocks glass", "Vodka, coffee liqueur, salted caramel syrup, cream", "Caramel rim & sea salt", "Savory-sweet ribboned caramel elevating the cozy creamy classic."),
  cocktail("cd-10", "Lemon Meringue Cocktail", "Creamy & Dessert", "Vodka", "Crisp & Citrus", "Shaken", "Coupe glass", "Vanilla vodka, lemon juice, limoncello, egg white", "Toasted meringue kiss", "Pie-inspired citrus cloud balancing tangy curd and sweet vanilla."),
  cocktail("cd-11", "Affogato Espresso Cocktail", "Creamy & Dessert", "Vodka", "Creamy & Rich", "Build in Glass", "Coupe glass", "Vanilla gelato, hot espresso, splash of amaretto", "Shaved dark chocolate", "Half dessert, half nightcap—silky melting cream meets nutty espresso."),
  cocktail("cd-12", "Black Russian", "Creamy & Dessert", "Vodka", "Bitter & Herbal", "Build in Glass", "Rocks glass", "Vodka, coffee liqueur over large ice", "Coffee beans", "Clean, dairy-free dark coffee nightcap with bold roasted sweetness."),
  cocktail("cd-13", "Pumpkin Spice Espresso Martini", "Creamy & Dessert", "Vodka", "Smoky & Spicy", "Shaken", "Coupe glass", "Vodka, espresso, coffee liqueur, spiced pumpkin syrup", "Cinnamon dusting", "Autumn coffee-house favorite wrapped into velvety cocktail foam."),
  cocktail("cd-14", "Key Lime Pie Martini", "Creamy & Dessert", "Vodka", "Crisp & Citrus", "Shaken", "Martini glass", "Vanilla vodka, fresh lime juice, cream of coconut, pineapple", "Graham cracker rim", "Tangy key-lime custard finish framed by toasted biscuit crunch."),
  cocktail("cd-15", "Carajillo", "Creamy & Dessert", "Rum", "Smoky & Spicy", "Shaken", "Rocks glass", "Fresh hot espresso, vanilla-citrus Licor 43", "Orange peel", "Frothed two-ingredient Spanish-Mexican digestif bursting with vanilla spice."),
  cocktail("cd-16", "Pink Squirrel", "Creamy & Dessert", "Liqueur", "Creamy & Rich", "Shaken", "Coupe glass", "Crème de noyaux (almond), white crème de cacao, cream", "Maraschino cherry", "Vintage blush-pink supper club sipper tasting of cherry almond."),
  cocktail("cd-17", "Hot Buttered Rum", "Creamy & Dessert", "Rum", "Smoky & Spicy", "Build in Glass", "Heatproof mug", "Dark rum, spiced brown-sugar butter batter, hot water", "Cinnamon stick", "Velvety hearthside warmer scented with clove, nutmeg, and caramel."),
  cocktail("cd-18", "Toasted Almond", "Creamy & Dessert", "Vodka", "Creamy & Rich", "Build in Glass", "Rocks glass", "Amaretto, coffee liqueur, chilled milk or cream", "Toasted almond slice", "Nutty marzipan and roasted coffee smoothed into a dessert sip."),
  cocktail("cd-19", "Bananas Foster Cocktail", "Creamy & Dessert", "Rum", "Sweet & Fruity", "Shaken", "Coupe glass", "Aged rum, banana liqueur, brown sugar syrup, cream", "Caramelized banana coin", "Warming spiced banana dessert reimagined chilled in a coupe."),
  cocktail("cd-20", "Coconut Espresso Martini", "Creamy & Dessert", "Rum", "Creamy & Rich", "Shaken", "Coupe glass", "Rum, chilled espresso, coffee liqueur, coconut cream", "Toasted coconut flakes", "Silky island espresso foam with gentle nutty sweetness."),

  // Zero-Proof Mocktails (20)
  cocktail("zp-01", "Virgin Mojito (Nojito)", "Zero-Proof Mocktails", "Zero-Proof", "Crisp & Citrus", "Build in Glass", "Highball glass", "Fresh mint, lime wedges, simple syrup, club soda", "Mint crown & lime", "All the crisp garden-mint zing of a Mojito with zero alcohol."),
  cocktail("zp-02", "Shirley Temple", "Zero-Proof Mocktails", "Zero-Proof", "Sweet & Fruity", "Build in Glass", "Highball glass", "Ginger ale or lemon-lime soda, grenadine, splash of lime", "Maraschino cherry", "Sparkling nostalgic crowd-pleaser beloved by every generation."),
  cocktail("zp-03", "Cucumber Mint Cooler", "Zero-Proof Mocktails", "Zero-Proof", "Crisp & Citrus", "Build in Glass", "Highball glass", "Muddled cucumber, mint leaves, lime juice, soda water", "Cucumber ribbon", "Spa-day refreshment that tastes cool, crisp, and effortlessly clean."),
  cocktail("zp-04", "Grapefruit Rosemary Spritz", "Zero-Proof Mocktails", "Zero-Proof", "Bitter & Herbal", "Build in Glass", "Wine glass", "Fresh grapefruit juice, rosemary syrup, sparkling water", "Charred rosemary sprig", "Grown-up botanical aperitivo sparkle without a drop of booze."),
  cocktail("zp-05", "Hibiscus Ginger Fizz", "Zero-Proof Mocktails", "Zero-Proof", "Smoky & Spicy", "Build in Glass", "Highball glass", "Chilled hibiscus tea, ginger beer, fresh lime squeeze", "Dried hibiscus or lime", "Jewel-red floral refresher sparked with bright ginger warmth."),
  cocktail("zp-06", "Zero-Proof Paloma", "Zero-Proof Mocktails", "Zero-Proof", "Crisp & Citrus", "Build in Glass", "Highball glass", "Grapefruit soda, lime juice, pinch of sea salt, soda splash", "Grapefruit wedge", "Tart ruby citrus highball finished cleanly with savory salt."),
  cocktail("zp-07", "Pineapple Coconut Cooler", "Zero-Proof Mocktails", "Zero-Proof", "Creamy & Rich", "Shaken", "Hurricane glass", "Pineapple juice, coconut cream, fresh lime juice", "Pineapple wedge", "Lush beach-vacation flavor blended icy smooth and alcohol-free."),
  cocktail("zp-08", "Berry Basil Lemonade", "Zero-Proof Mocktails", "Zero-Proof", "Sweet & Fruity", "Shaken", "Collins glass", "Muddled strawberries, fresh basil, lemon juice, soda", "Basil leaf & berry", "Bright garden summer punch mixing peppery basil and sweet berries."),
  cocktail("zp-09", "Spiced Apple Fizz", "Zero-Proof Mocktails", "Zero-Proof", "Smoky & Spicy", "Build in Glass", "Rocks glass", "Pressed apple cider, cinnamon syrup, lemon, ginger ale", "Apple slice & cinnamon", "Crisp autumn orchard sparkle tailored for holiday parties."),
  cocktail("zp-10", "Espresso Tonic (Zero-Proof)", "Zero-Proof Mocktails", "Zero-Proof", "Bitter & Herbal", "Build in Glass", "Highball glass", "Chilled tonic water, fresh espresso shot floated on top", "Orange peel", "Layered cafe cult favorite pairing crisp quinine fizz and citrusy roast."),
  cocktail("zp-11", "Watermelon Lime Agua Fresca", "Zero-Proof Mocktails", "Zero-Proof", "Sweet & Fruity", "Build in Glass", "Highball glass", "Fresh watermelon juice, lime juice, mint, cold water", "Watermelon triangle", "Sun-drenched Mexican refresher served icy cold over crushed ice."),
  cocktail("zp-12", "Yuzu Sparkling Tea", "Zero-Proof Mocktails", "Zero-Proof", "Crisp & Citrus", "Build in Glass", "Coupe glass", "Chilled jasmine or green tea, yuzu juice, sparkling water", "Thin lemon wheel", "Fragrant, dry Japanese-inspired spritz with vibrant citrus aroma."),
  cocktail("zp-13", "Blood Orange Bitter Spritz", "Zero-Proof Mocktails", "Zero-Proof", "Bitter & Herbal", "Build in Glass", "Wine glass", "Blood orange juice, tonic water, bitters-style citrus syrup", "Blood orange slice", "Deep sunset hue delivering crisp dinner-party aperitivo character."),
  cocktail("zp-14", "Lavender Lemon Soda", "Zero-Proof Mocktails", "Zero-Proof", "Fizzy & Light", "Build in Glass", "Collins glass", "Culinary lavender syrup, fresh lemon juice, club soda", "Lavender sprig", "Delicate violet-tinted refresher with gentle floral brightness."),
  cocktail("zp-15", "Mango Chili Mockarita", "Zero-Proof Mocktails", "Zero-Proof", "Smoky & Spicy", "Shaken", "Rocks glass", "Mango nectar, fresh lime juice, agave, splash of soda", "Chili-lime Tajín rim", "Sweet-tart mocktail kicked up with zesty lime and fiery rim."),
  cocktail("zp-16", "Arnold Palmer Spritz", "Zero-Proof Mocktails", "Zero-Proof", "Crisp & Citrus", "Build in Glass", "Highball glass", "Unsweetened black iced tea, lemonade, sparkling water", "Lemon wheel", "Classic half-and-half refreshed with crisp effervescent bubbles."),
  cocktail("zp-17", "Cranberry Ginger Punch", "Zero-Proof Mocktails", "Zero-Proof", "Fizzy & Light", "Build in Glass", "Wine glass", "Tart cranberry juice, ginger ale, fresh orange juice", "Sugared cranberries", "Festive jewel-toned sparkler easy to batch for any party."),
  cocktail("zp-18", "Passionfruit Iced Tea Fizz", "Zero-Proof Mocktails", "Zero-Proof", "Sweet & Fruity", "Shaken", "Collins glass", "Passionfruit purée, chilled black tea, lime, soda water", "Passionfruit seeds", "Tart tropical aromatics lengthened by crisp sparkling iced tea."),
  cocktail("zp-19", "Peach Thyme Smash", "Zero-Proof Mocktails", "Zero-Proof", "Sweet & Fruity", "Shaken", "Rocks glass", "Ripe peach purée, lemon juice, fresh thyme syrup, soda", "Fresh thyme sprig", "Ripe orchard sweetness framed cleanly by savory garden thyme."),
  cocktail("zp-20", "Virgin Piña Colada", "Zero-Proof Mocktails", "Zero-Proof", "Creamy & Rich", "Shaken", "Hurricane glass", "Pineapple juice, cream of coconut, crushed ice, lime squeeze", "Pineapple frond & cherry", "Rich, tropical, and silky smooth with zero proof required."),
];

export const INITIAL_RANDOM_COCKTAILS: readonly CocktailEntry[] = [
  COCKTAIL_ENTRIES[0],   // Old Fashioned
  COCKTAIL_ENTRIES[21],  // Aperol Spritz
  COCKTAIL_ENTRIES[40],  // Mai Tai
  COCKTAIL_ENTRIES[60],  // Classic Margarita
  COCKTAIL_ENTRIES[80],  // Espresso Martini
  COCKTAIL_ENTRIES[100], // Virgin Mojito (Nojito)
];

export function getRandomCocktailTotalCount(): number {
  return COCKTAIL_ENTRIES.length;
}

export function getMatchingCocktails(filters: CocktailFilters): CocktailEntry[] {
  return COCKTAIL_ENTRIES.filter((entry) => {
    const matchCategory = filters.category === "all" || entry.category === filters.category;
    const matchBase = filters.base === "all" || entry.base === filters.base;
    const matchFlavor = filters.flavor === "all" || entry.flavor === filters.flavor;
    const matchMethod = filters.method === "all" || entry.method === filters.method;
    return matchCategory && matchBase && matchFlavor && matchMethod;
  });
}

function pickIndex(len: number, rng: () => number): number {
  return Math.floor(rng() * len);
}

export function generateRandomCocktailBatch(
  filters: CocktailFilters,
  count: number,
  usedKeys: readonly string[] = [],
  noRepeat = true,
  rng: () => number = Math.random,
): { drawn: CocktailEntry[]; nextUsed: string[] } {
  const pool = getMatchingCocktails(filters);
  const safePool = pool.length > 0 ? pool : [...COCKTAIL_ENTRIES];
  const target = Math.max(1, Math.min(12, Math.floor(count)));

  const usedSet = new Set(usedKeys.map((k) => k.toLowerCase()));
  const drawn: CocktailEntry[] = [];
  const nextUsed = [...usedKeys];

  for (let i = 0; i < target; i++) {
    let candidates = noRepeat
      ? safePool.filter((c) => !usedSet.has(c.name.toLowerCase()))
      : safePool;

    if (candidates.length === 0) {
      usedSet.clear();
      candidates = safePool.filter((c) => !drawn.some((item) => item.id === c.id));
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

export function formatRandomCocktailCopyText(cocktails: readonly CocktailEntry[]): string {
  return cocktails
    .map(
      (c) =>
        `${c.name} — ${c.category} · Base: ${c.base} · ${c.flavor} · ${c.method} (${c.glassware}) | Ingredients: ${c.keyIngredients} | Garnish: ${c.garnish} | ${c.note}`,
    )
    .join("\n");
}
