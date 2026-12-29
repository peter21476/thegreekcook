import { ingredientKey, isPantry, recipeKeys, matchRecipe, findRecipes } from './ingredients';
import { scaleAmount } from './amounts';
import { splitTitle, menuSection, fixLineBreaks } from './recipes';
import { looksAutomated } from './accounts';

const list = (...pairs) => pairs.map(([amount, name]) => ({ amount, name }));

const soup = {
  title: 'Kotosoupa Avgolemono (Greek Chicken Soup with Egg–Lemon Sauce)',
  description: 'Greece’s answer to chicken soup.',
  ingredients: list(
    ['1kg', 'Whole chicken or bone-in chicken pieces'], ['2.5 liters', 'Water'], ['1', 'Carrot, chopped'],
    ['1', 'Celery stalk, chopped'], ['1', 'Onion, peeled and halved'], ['½ cup', 'Rice (short-grain or Arborio)'],
    ['2 large', 'Eggs'], ['2', 'Fresh lemon juice'], ['2 tbsp', 'Olive oil'], ['to taste', 'Salt'],
    ['to taste', 'Freshly ground pepper']
  ),
  instructions: [{ description: 'Bring to a boil.' }],
};

const briam = {
  title: 'Briam (Greek Roasted Vegetables)',
  description: 'Summer vegetables.',
  ingredients: list(['1 Medium', 'eggplant, sliced into rounds'], ['3', 'Ripe tomatoe, chopped'], ['1', 'Salt and pepper to taste'],
    ['1/4 cup', 'chopped fresh parsley (for garnish)'], ['1', 'crumbled feta on top for serving']),
  instructions: [{ description: 'Preheat the oven to 400°F.' }],
};

describe('ingredients', () => {
  test.each([
    ['Onion, finely chopped', 'onion'],
    ['boneless, skinless chicken breasts or thighs', 'chicken'],
    ['Ground beef or pork (or a mix)', 'ground meat'],
    ['Medium eggplant, sliced', 'eggplant'],
    ['Eggs', 'eggs'],
    ['Crushed tomatoes', 'tomatoes'],
    ['Fresh lemon juice', 'lemon'],
    ['Capers, rinsed', 'capers'],
  ])('%s is %s', (text, key) => expect(ingredientKey(text)).toBe(key));

  test('knows the pantry', () => {
    expect(['Olive oil', 'Water or beef stock', 'Freshly ground pepper', 'Salt & pepper'].every(isPantry)).toBe(true);
    expect(['Eggs', 'red bell pepper', 'kalamata olives'].some(isPantry)).toBe(false);
  });

  test('leaves out pantry and optional ingredients', () => {
    expect(recipeKeys(soup.ingredients)).toEqual(['chicken', 'carrot', 'celery', 'onion', 'rice', 'eggs', 'lemon']);
    expect(recipeKeys(briam.ingredients)).toEqual(['eggplant', 'tomatoes']);
  });

  test('says what is missing', () => {
    const match = matchRecipe(soup, ['chicken', 'Lemons', 'egg', 'onions']);
    expect(match).toMatchObject({ have: 4, total: 7, needText: 'Still to get: carrot, celery, rice.' });
  });

  test('sorts by fewest missing and finds dishes by name', () => {
    expect(findRecipes([soup, briam], ['tomato', 'lemon']).map(({ recipe }) => recipe)).toEqual([briam, soup]);
    expect(findRecipes([soup, briam], ['briam'])).toHaveLength(1);
    expect(findRecipes([soup, briam], ['chocolate'])).toHaveLength(0);
    expect(findRecipes([soup], [])).toHaveLength(0);
  });
});

describe('amounts', () => {
  test.each([
    ['1kg', 2, '2kg'],
    ['½ cup', 2, '1 cup'],
    ['2½ lbs', 2, '5 lbs'],
    ['4-5', 2, '8-10'],
    ['1/4 cup', 2, '½ cup'],
    ['2 1/2 tsp', 2, '5 tsp'],
    ['2.5 liters', 1.2, '3 liters'],
    ['1 cup (240 ml)', 2, '2 cup (480 ml)'],
    ['1 can (14 oz / 400 g)', 2, '2 can (14 oz / 400 g)'],
    ['to taste', 2, 'to taste'],
    ['2½ lbs', 1, '2½ lbs'],
  ])('%s times %s is %s', (text, factor, expected) => expect(scaleAmount(text, factor)).toBe(expected));

  test('keeps eggs whole', () => {
    expect(scaleAmount('2 large', 1.2, true)).toBe('2 large');
    expect(scaleAmount('1', 0.2, true)).toBe('1');
  });
});

describe('recipes', () => {
  test('splits the title', () => {
    expect(splitTitle(briam.title)).toEqual({ name: 'Briam', subtitle: 'Greek Roasted Vegetables' });
    expect(splitTitle('Chicken Souvlaki')).toEqual({ name: 'Chicken Souvlaki', subtitle: '' });
  });
  test('files recipes under a menu heading', () => {
    expect([soup, briam].map(menuSection)).toEqual(['Soups', 'From the oven']);
  });
  test('repairs saved line breaks', () => expect(fixLineBreaks('one\\ntwo')).toBe('one\ntwo'));
});

describe('accounts', () => {
  test.each(['qWrTyPsDfGhJkL', 'mXcVbNzLkJhGfD', 'aBxKqTrWpZnMvCu'])('%s looks automated', (username) =>
    expect(looksAutomated({ username })).toBe(true));
  test.each(['petria', 'petros_test', 'Katina', 'Sakispa97', 'GreekCookPeter', 'MariaPapadopoulou', 'christophersmith'])(
    '%s looks like a person', (username) => expect(looksAutomated({ username })).toBe(false));
  test('never flags administrators or filled-in profiles', () => {
    expect(looksAutomated({ username: 'qWrTyPsDfGhJkL', isAdmin: true })).toBe(false);
    expect(looksAutomated({ username: 'qWrTyPsDfGhJkL', about: 'I cook.' })).toBe(false);
  });
});
