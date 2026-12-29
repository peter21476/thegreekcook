import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { resultsPath, useFridge } from '../context/FridgeContext';
import { api } from '../utils/api';
import { findRecipes } from '../utils/ingredients';
import { searchWeb, totalMinutes } from '../utils/recipes';
import analytics from '../utils/analytics';
import SEO from './SEO';
import RecipeCard from './RecipeCard';
import FridgeInput from './common/FridgeInput';
import { GreekKey, Loading, Notice } from './common';

const TIMES = [[0, 'Any time'], [60, 'Up to 1 hour'], [30, 'Up to 30 min']];

const parse = (value = '') => value.split(',').map((item) => item.trim().toLowerCase()).filter(Boolean);

function Results() {
  const navigate = useNavigate();
  const { value = '' } = useParams();
  const { items, replace } = useFridge();
  const [recipes, setRecipes] = useState(null);
  const [web, setWeb] = useState([]);
  const [error, setError] = useState('');
  const [longest, setLongest] = useState(0);
  const [sort, setSort] = useState('need');

  const inUrl = parse(value).join(',');
  const inFridge = items.join(',');

  // A shared or bookmarked link fills the fridge once; after that the fridge
  // leads and the address follows.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (inUrl) replace(parse(inUrl));
    setReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (ready && inFridge !== inUrl) navigate(inFridge ? resultsPath(items) : '/', { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, inFridge]);

  useEffect(() => {
    api('/recipes/approved').then(setRecipes).catch((problem) => setError(problem.message));
  }, []);

  useEffect(() => {
    let current = true;
    setWeb([]);
    // Wait until someone stops editing, because each search uses Spoonacular quota.
    const timer = setTimeout(() => {
      searchWeb(parse(inUrl))
        .then((list) => {
          if (!current) return;
          setWeb(list);
          analytics.trackRecipeSearch(inUrl, list.length);
        })
        .catch((problem) => console.error('Web recipes are unavailable:', problem));
    }, 700);
    return () => { current = false; clearTimeout(timer); };
  }, [inUrl]);

  const fits = (recipe) => !longest || totalMinutes(recipe) <= longest;
  const found = useMemo(() => findRecipes(recipes || [], items), [recipes, items]);
  const house = found.filter(({ recipe }) => fits(recipe));
  if (sort === 'time') house.sort((a, b) => totalMinutes(a.recipe) - totalMinutes(b.recipe));
  const webFits = web.filter(fits);

  return (
    <>
      <SEO
        title={inUrl ? `Greek recipes with ${parse(inUrl).join(', ')}` : 'Find a recipe'}
        description={`Greek dishes you can cook with ${parse(inUrl).join(', ')}.`}
      />
      <section className="search-bar">
        <div className="wrap"><FridgeInput action="Add" /></div>
        <GreekKey />
      </section>

      <section className="wrap section section--compact">
        <h1 className="page-title">
          {recipes ? `${house.length} ${house.length === 1 ? 'dish' : 'dishes'} from what you have` : 'Looking in the kitchen'}
        </h1>
        <p className="muted">We assume you have salt, pepper and olive oil.</p>

        <div className="filters">
          <div role="group" aria-label="Cooking time">
            {TIMES.map(([minutes, label]) => (
              <button key={minutes} type="button" className="toggle" aria-pressed={longest === minutes} onClick={() => setLongest(minutes)}>{label}</button>
            ))}
          </div>
          <label>Sort by
            <select value={sort} onChange={(event) => setSort(event.target.value)}>
              <option value="need">Fewest to buy</option>
              <option value="time">Quickest</option>
            </select>
          </label>
        </div>

        {error && <p className="error">{error}</p>}
        {!recipes && !error && <Loading>Looking for dishes…</Loading>}
        {recipes && house.length === 0 && (
          <Notice title="Nothing on the house menu uses those" onAction={() => { setLongest(0); replace(['onion', 'lemon', 'rice']); }} action="Try onion, lemon and rice">
            Choose a longer cooking time, or add a staple such as onion, lemon or rice.
          </Notice>
        )}
        <div className="card-grid">
          {house.map(({ recipe, match }) => <RecipeCard key={recipe._id} recipe={recipe} match={match} />)}
        </div>
      </section>

      {webFits.length > 0 && (
        <section className="tinted">
          <div className="wrap section">
            <h2>More Greek recipes from around the web</h2>
            <p className="muted">Each one names and links to the site it came from.</p>
            <div className="web-list">
              {webFits.map((recipe) => (
                <Link key={recipe.id} to={`/result-item/${recipe.id}`}>
                  <strong>{recipe.title}</strong><span>{recipe.readyInMinutes} min</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}

export default Results;
