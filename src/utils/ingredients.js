// Turns the free text people type for ingredients ("2 cloves garlic, minced")
// into short comparable names ("garlic"), so a recipe can be matched against
// what someone has in the fridge.

// Things we assume everyone has. They never count as missing.
const PANTRY = /^(warm |hot |cold |boiling )?water\b|^(sea |kosher |coarse |table )?salt\b|^(freshly |fresh )?(ground )?(black |white )?pepper\b|\bolive oil\b|\bbroth from\b|\bcooking spray\b/;

const OPTIONAL = /\boptional\b|\bif desired\b|\bfor (garnish|serving|drizzling|sprinkling)\b|\bto serve\b/;

// More specific names first, because the first match wins.
const KNOWN = [
  ['ground meat', /\b(ground|minced) (beef|pork|lamb|veal|meat)\b/],
  ['chicken stock', /\bchicken (stock|broth)\b/],
  ['beef stock', /\bbeef (stock|broth)\b/],
  ['vegetable stock', /\bvegetable (stock|broth)\b/],
  ['bell peppers', /\b(bell|red|green|yellow) peppers?\b/],
  ['sweet potatoes', /\bsweet potato/],
  ['green beans', /\bgreen beans?\b/],
  ['white beans', /\b(white|cannellini|gigantes?|butter) beans?\b/],
  ['chickpeas', /\b(chickpeas?|garbanzo)/],
  ['tomatoes', /\btomato/],
  ['potatoes', /\bpotato/],
  ['orzo', /\b(orzo|kritharaki)\b/],
  ['red wine vinegar', /\bwine vinegar\b/],
  ['red wine', /\bred wine\b/],
  ['white wine', /\bwhite wine\b/],
  ['chicken', /\bchicken\b/], ['beef', /\bbeef\b/], ['lamb', /\blamb\b/], ['pork', /\bpork\b/],
  ['shrimp', /\b(shrimps?|prawns?)\b/], ['octopus', /\boctopus\b/], ['squid', /\b(squid|calamari)\b/],
  ['salmon', /\bsalmon\b/], ['fish', /\b(fish|cod|sea bass|bream)\b/],
  ['eggplant', /\b(eggplants?|aubergines?)\b/], ['zucchini', /\b(zucchinis?|courgettes?)\b/],
  ['eggs', /\beggs?\b/], ['lemon', /\blemons?\b/], ['garlic', /\bgarlic\b/],
  ['onion', /\b(onions?|shallots?|scallions?)\b/], ['carrot', /\bcarrots?\b/], ['celery', /\bcelery\b/],
  ['cabbage', /\bcabbage\b/], ['spinach', /\bspinach\b/], ['lettuce', /\b(lettuce|mixed greens)\b/],
  ['cucumber', /\bcucumbers?\b/], ['olives', /\bolives?\b/], ['mushrooms', /\bmushrooms?\b/],
  ['peas', /\bpeas\b/], ['lentils', /\blentils?\b/], ['okra', /\bokra\b/], ['leek', /\bleeks?\b/],
  ['rice', /\b(rice|arborio)\b/], ['pasta', /\b(pasta|macaroni|spaghetti|penne|noodles)\b/],
  ['phyllo', /\b(phyllo|filo|fillo)\b/], ['pita', /\bpitas?\b/], ['bread', /\b(bread|breadcrumbs)\b/],
  ['feta', /\bfeta\b/], ['halloumi', /\bhalloumi\b/],
  ['cheese', /\b(cheese|parmesan|kefalotyri|graviera|mozzarella)\b/],
  ['yogurt', /\b(yogurt|yoghurt|tzatziki)\b/], ['butter', /\bbutter\b/], ['cream', /\bcream\b/],
  ['parsley', /\bparsley\b/], ['dill', /\bdill\b/], ['mint', /\bmint\b/], ['basil', /\bbasil\b/],
  ['oregano', /\boregano\b/], ['thyme', /\bthyme\b/], ['rosemary', /\brosemary\b/],
  ['paprika', /\bpaprika\b/], ['cinnamon', /\bcinnamon\b/], ['nutmeg', /\bnutmeg\b/],
  ['bay leaf', /\bbay lea(f|ves)\b/], ['cumin', /\bcumin\b/],
  ['flour', /\bflour\b/], ['sugar', /\bsugar\b/], ['honey', /\bhoney\b/], ['yeast', /\byeast\b/],
  ['vanilla', /\bvanilla\b/], ['milk', /\bmilk\b/], ['vinegar', /\bvinegar\b/], ['mustard', /\bmustard\b/],
  ['walnuts', /\bwalnuts?\b/], ['almonds', /\balmonds?\b/], ['pistachios', /\bpistachios?\b/],
  ['frying oil', /\b(sunflower|canola|vegetable|frying) oil\b|^oil\b/],
];

const clean = (text) => (text || '').toLowerCase().replace(/\s+/g, ' ').trim();

// The short name for one ingredient, for example "Onion, finely chopped" -> "onion".
export const ingredientKey = (text) => {
  const name = clean(text);
  const known = KNOWN.find(([, pattern]) => pattern.test(name));
  if (known) return known[0];
  return name.replace(/\(.*?\)/g, '').split(',')[0].trim();
};

export const isPantry = (text) => PANTRY.test(clean(text));

// The shopping-relevant ingredients of a recipe, without repeats.
export const recipeKeys = (ingredients = []) => {
  const keys = ingredients
    .filter(({ name, amount }) => name && !isPantry(name) && !OPTIONAL.test(clean(`${amount} ${name}`)))
    .map(({ name }) => ingredientKey(name));
  return [...new Set(keys)];
};

const stem = (word) => word.replace(/(oes|es|s)$/, '');

const sameIngredient = (a, b) => a === b || stem(a) === stem(b);

export const hasIngredient = (fridge, key) =>
  fridge.some((item) => sameIngredient(ingredientKey(item), key) || sameIngredient(clean(item), key));

const needText = (need) => {
  if (need.length === 0) return 'You can start now.';
  const rest = need.length - 3;
  return `Still to get: ${need.slice(0, 3).join(', ')}${rest > 0 ? ` and ${rest} more` : ''}.`;
};

// How well a recipe fits what someone has.
export const matchRecipe = (recipe, fridge) => {
  const keys = recipeKeys(recipe.ingredients);
  const need = keys.filter((key) => !hasIngredient(fridge, key));
  return { have: keys.length - need.length, total: keys.length, need, needText: needText(need) };
};

// Recipes that use at least one item or mention it by name, fewest missing first.
export const findRecipes = (recipes, fridge) => {
  const items = fridge.map(clean).filter(Boolean);
  return recipes
    .map((recipe) => {
      const text = clean(`${recipe.title} ${recipe.description}`);
      return {
        recipe,
        match: matchRecipe(recipe, items),
        named: items.some((item) => item.length > 2 && text.includes(item)),
      };
    })
    .filter(({ match, named }) => match.have > 0 || named)
    .sort((a, b) => a.match.need.length - b.match.need.length || b.match.have - a.match.have);
};
