import { API_CONFIG } from '../config';

// Greek names for dishes whose stored title starts with one of these.
const GREEK_NAMES = [
  ['kotosoupa', 'Κοτόσουπα αυγολέμονο'],
  ['youvarlakia', 'Γιουβαρλάκια αυγολέμονο'],
  ['fasolada', 'Φασολάδα'],
  ['greek lemon chicken', 'Κοτόπουλο λεμονάτο με πατάτες'],
  ['giouvetsi', 'Γιουβέτσι'],
  ['briam', 'Μπριάμ'],
  ['chicken souvlaki', 'Σουβλάκι κοτόπουλο'],
  ['lahanodolmades', 'Λαχανοντολμάδες αυγολέμονο'],
  ['greek loukoumades', 'Λουκουμάδες'],
  ['loukoumades', 'Λουκουμάδες'],
  ['moussaka', 'Μουσακάς'],
  ['pastitsio', 'Παστίτσιο'],
  ['spanakopita', 'Σπανακόπιτα'],
  ['tzatziki', 'Τζατζίκι'],
  ['dolmades', 'Ντολμάδες'],
];

// Older recipes have the two characters "\n" saved in their text.
export const fixLineBreaks = (text) => (text || '').replace(/\\n/g, '\n');

// "Fasolada (Greek White Bean Soup)" -> { name: "Fasolada", subtitle: "Greek White Bean Soup" }
export const splitTitle = (title = '') => {
  const parts = title.match(/^(.+?)\s*\((.+)\)\s*$/);
  return parts ? { name: parts[1], subtitle: parts[2] } : { name: title, subtitle: '' };
};

export const greekName = (title = '') => {
  const found = GREEK_NAMES.find(([start]) => title.toLowerCase().startsWith(start));
  return found ? found[1] : '';
};

export const totalMinutes = (recipe) =>
  recipe.readyInMinutes || (Number(recipe.prepTime) || 0) + (Number(recipe.cookTime) || 0);

// Sorts the house recipes into menu headings from their own text.
export const menuSection = (recipe) => {
  const names = (recipe.ingredients || []).map(({ name }) => name.toLowerCase()).join(' ');
  const method = (recipe.instructions || []).map(({ description }) => description.toLowerCase()).join(' ');
  if (/\bsoup\b/i.test(recipe.title)) return 'Soups';
  if (/\b(honey|chocolate|vanilla|powdered sugar)\b/.test(names)) return 'Something sweet';
  if (/\b(oven|bake|baked|baking|roast)\b/.test(method)) return 'From the oven';
  return 'Grill and stovetop';
};

const MENU_ORDER = ['Soups', 'From the oven', 'Grill and stovetop', 'Something sweet'];

export const buildMenu = (recipes, perSection = 6) =>
  MENU_ORDER
    .map((name) => ({ name, items: recipes.filter((recipe) => menuSection(recipe) === name).slice(0, perSection) }))
    .filter(({ items }) => items.length > 0);

export const isHouseRecipe = (id) => /^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(String(id));

// Recipes from Spoonacular. One term keeps the plain search; several ask for
// dishes that use all of them.
export const searchWeb = async (terms) => {
  if (terms.length === 0) return [];
  const params = new URLSearchParams({
    cuisine: 'greek',
    number: '24',
    addRecipeInformation: 'true',
    apiKey: API_CONFIG.APP_KEY,
    [terms.length === 1 ? 'query' : 'includeIngredients']: terms.join(','),
  });
  const response = await fetch(`${API_CONFIG.API_BASE_URL}/complexSearch?${params}`);
  if (!response.ok) throw new Error(`Spoonacular answered ${response.status}`);
  return (await response.json()).results || [];
};

export const fetchWebRecipe = async (id) => {
  const params = new URLSearchParams({ apiKey: API_CONFIG.APP_KEY });
  const response = await fetch(`${API_CONFIG.API_BASE_URL}/${encodeURIComponent(id)}/information?${params}`);
  if (!response.ok) throw new Error(`Spoonacular answered ${response.status}`);
  return response.json();
};
