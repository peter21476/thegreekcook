import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { resultsPath, useFridge } from '../context/FridgeContext';
import { api } from '../utils/api';
import { scaleAmount } from '../utils/amounts';
import { hasIngredient, ingredientKey, isPantry } from '../utils/ingredients';
import { fetchWebRecipe, fixLineBreaks, greekName, isHouseRecipe, splitTitle, totalMinutes } from '../utils/recipes';
import analytics from '../utils/analytics';
import SEO from './SEO';
import LikeButton from './LikeButton';
import RecipeCard from './RecipeCard';
import { Avatar, GreekKey, Loading, Notice, Photo } from './common';

const fromHouse = (recipe) => ({
  ...recipe,
  id: recipe._id,
  isHouse: true,
  description: fixLineBreaks(recipe.description),
  author: recipe.submittedBy,
  steps: recipe.instructions.map(({ description }) => fixLineBreaks(description)),
});

// Spoonacular's own summaries are filler ("this dish is very bad"), so they are left out.
const fromWeb = (recipe) => ({
  ...recipe,
  isHouse: false,
  description: '',
  ingredients: (recipe.extendedIngredients || []).map(({ original }) => ({ amount: '', name: original })),
  steps: (recipe.analyzedInstructions || []).flatMap(({ steps }) => steps.map(({ step }) => step)),
});

const recipeSchema = (recipe) => ({
  '@context': 'https://schema.org',
  '@type': 'Recipe',
  name: recipe.title,
  description: recipe.description || `Learn how to make ${recipe.title}.`,
  image: recipe.image || undefined,
  author: recipe.isHouse
    ? { '@type': 'Person', name: recipe.author?.username || 'Community member' }
    : { '@type': 'Organization', name: recipe.sourceName || 'Spoonacular' },
  datePublished: recipe.createdAt,
  prepTime: recipe.prepTime ? `PT${recipe.prepTime}M` : undefined,
  cookTime: recipe.cookTime ? `PT${recipe.cookTime}M` : undefined,
  totalTime: totalMinutes(recipe) ? `PT${totalMinutes(recipe)}M` : undefined,
  recipeYield: recipe.servings ? `${recipe.servings} servings` : undefined,
  recipeCuisine: 'Greek',
  recipeIngredient: recipe.ingredients.map(({ amount, name }) => `${amount} ${name}`.trim()),
  recipeInstructions: recipe.steps.map((text, i) => ({ '@type': 'HowToStep', position: i + 1, text })),
});

function Ingredient({ ingredient, factor, checked, onChange }) {
  // House recipes keep the amount apart; web recipes have it in the text.
  const whole = ingredientKey(ingredient.name) === 'eggs';
  const amount = scaleAmount(ingredient.amount, factor, whole);
  const measured = /[\d¼½¾⅓⅔⅛]/.test(amount);
  return (
    <label className="check">
      <input type="checkbox" checked={checked} onChange={onChange} />
      <span>
        {measured && <strong>{amount} </strong>}
        {ingredient.amount ? ingredient.name : scaleAmount(ingredient.name, factor, whole)}
        {ingredient.amount && !measured && `, ${amount.toLowerCase()}`}
      </span>
    </label>
  );
}

function Step({ text }) {
  // "Prepare the Marinade\nIn a large bowl…" has a heading on its first line.
  const [first, ...rest] = text.split('\n');
  return rest.length ? <div><h3>{first}</h3><p>{rest.join('\n')}</p></div> : <p>{text}</p>;
}

function RecipeDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, favorites, toggleFavorite } = useAuth();
  const { items } = useFridge();
  const [recipe, setRecipe] = useState(null);
  const [failed, setFailed] = useState(false);
  const [servings, setServings] = useState(1);
  const [ticked, setTicked] = useState({});
  const [related, setRelated] = useState([]);

  useEffect(() => {
    let current = true;
    setRecipe(null);
    setFailed(false);
    setRelated([]);
    window.scrollTo(0, 0);

    (isHouseRecipe(id) ? api(`/recipes/${id}`).then(fromHouse) : fetchWebRecipe(id).then(fromWeb))
      .then((loaded) => {
        if (!current) return;
        setRecipe(loaded);
        setServings(loaded.servings || 1);
        setTicked(Object.fromEntries(loaded.ingredients.map(({ name }, i) =>
          [i, !isPantry(name) && hasIngredient(items, ingredientKey(name))])));
        analytics.trackRecipeView(loaded.title, loaded.id, loaded.isHouse);
        analytics.trackPageView(`${loaded.title} | Zorbas' Kitchen`, window.location.href);
      })
      .catch((error) => {
        console.error('Error loading recipe:', error);
        if (current) setFailed(true);
      });

    api('/recipes/approved')
      .then((list) => current && setRelated(list.filter((other) => other._id !== id).slice(0, 3)))
      .catch(() => {});
    return () => { current = false; };
    // The fridge only sets the starting ticks.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (failed) {
    return (
      <div className="wrap section">
        <Notice title="We can't find that recipe" to="/" action="Back to the kitchen">It may have been removed, or the link may be incomplete.</Notice>
      </div>
    );
  }
  if (!recipe) return <div className="wrap section"><Loading>Getting the recipe…</Loading></div>;

  const { name, subtitle } = splitTitle(recipe.title);
  const greek = greekName(recipe.title);
  const saved = favorites.some((favorite) => favorite.recipeId === String(id));
  const canEdit = recipe.isHouse && user && (user.isAdmin || user.id === recipe.author?.id);
  const factor = servings / (recipe.servings || 1);
  const toGet = new Set(recipe.ingredients
    .filter(({ name: item }, i) => !isPantry(item) && !ticked[i])
    .map(({ name: item }) => ingredientKey(item))).size;

  const handleSave = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      await toggleFavorite({ id, title: recipe.title, image: recipe.image });
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <article>
      <SEO
        title={recipe.title}
        description={recipe.description.slice(0, 155) || `Learn how to make ${recipe.title}, with ingredients and step-by-step instructions.`}
        image={recipe.image}
        type="article"
        structuredData={recipeSchema(recipe)}
      />
      <section className="recipe-top">
        <div className="wrap recipe-top__row">
          <div className="recipe-top__text">
            <Link className="no-print" to={items.length ? resultsPath(items) : '/'}>{items.length ? 'Back to results' : 'Back to the kitchen'}</Link>
            <h1>{name}</h1>
            {greek && <p className="recipe-top__greek" lang="el">{greek}</p>}
            {subtitle && <p className="recipe-top__subtitle">{subtitle}</p>}
            {recipe.description && <p className="recipe-top__intro">{recipe.description}</p>}
            <div className="actions no-print">
              <button type="button" className="button" onClick={handleSave} aria-pressed={saved}>{saved ? 'Saved' : 'Save recipe'}</button>
              <LikeButton recipeId={id} recipeTitle={recipe.title} />
              <button type="button" className="button button--outline" onClick={() => window.print()}>Print</button>
              {canEdit && <Link className="button button--outline" to={`/edit-recipe/${id}`}>Edit</Link>}
            </div>
          </div>
          <Photo src={recipe.image} alt={name} />
        </div>
        <GreekKey />
      </section>

      <div className="wrap recipe-facts">
        <span>Ready in {totalMinutes(recipe)} min</span>
        <span>Serves {recipe.servings}</span>
        {recipe.author?.username && (
          <Link to={`/profile/${encodeURIComponent(recipe.author.username)}`}><Avatar user={recipe.author} size={36} />Recipe by {recipe.author.username}</Link>
        )}
        {recipe.sourceUrl && <a href={recipe.sourceUrl} target="_blank" rel="noopener noreferrer">Recipe from {recipe.sourceName || 'the original site'}</a>}
      </div>

      <div className="wrap recipe-body">
        <section className="ingredients">
          <div className="ingredients__head">
            <h2>Ingredients</h2>
            <div className="stepper">
              <button type="button" onClick={() => setServings(Math.max(1, servings - 1))} aria-label="Fewer servings">−</button>
              <span aria-live="polite">Serves {servings}</span>
              <button type="button" onClick={() => setServings(Math.min(50, servings + 1))} aria-label="More servings">+</button>
            </div>
          </div>
          <p className="muted no-print">Tick off what you have.</p>
          {recipe.ingredients.map((ingredient, i) => (
            <Ingredient
              key={i}
              ingredient={ingredient}
              factor={factor}
              checked={!!ticked[i]}
              onChange={() => setTicked({ ...ticked, [i]: !ticked[i] })}
            />
          ))}
          <p className="ingredients__left no-print" aria-live="polite">
            {toGet ? `${toGet} ${toGet === 1 ? 'thing' : 'things'} left to get` : 'You have everything. Start cooking.'}
          </p>
        </section>

        <section className="method">
          <h2>Method</h2>
          {recipe.steps.length > 0 ? (
            <ol>{recipe.steps.map((text, i) => <li key={i}><Step text={text} /></li>)}</ol>
          ) : (
            <p>The steps are on the original site.</p>
          )}
        </section>
      </div>

      {related.length > 0 && (
        <section className="more-recipes no-print">
          <div className="wrap section">
            <h2>More from the kitchen</h2>
            <div className="card-grid">{related.map((other) => <RecipeCard key={other._id} recipe={other} />)}</div>
          </div>
        </section>
      )}
    </article>
  );
}

export default RecipeDetails;
