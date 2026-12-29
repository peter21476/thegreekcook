import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { resultsPath, useFridge } from '../context/FridgeContext';
import { api } from '../utils/api';
import { findRecipes } from '../utils/ingredients';
import { buildMenu, greekName, splitTitle, totalMinutes } from '../utils/recipes';
import analytics from '../utils/analytics';
import SEO from './SEO';
import RecipeCard from './RecipeCard';
import FridgeInput from './common/FridgeInput';
import { GreekKey, Loading, Photo } from './common';
import Chef from '../img/chef.webp';

const STAPLES = ['chicken', 'lemon', 'eggs', 'onion', 'garlic', 'oregano', 'rice', 'potatoes', 'tomatoes', 'ground meat'];

function Home() {
  const navigate = useNavigate();
  const { items, add } = useFridge();
  const [recipes, setRecipes] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/recipes/approved').then(setRecipes).catch((problem) => setError(problem.message));
  }, []);

  const search = (list) => {
    if (list.length === 0) return;
    analytics.trackRecipeSearch(list.join(','), 0);
    navigate(resultsPath(list));
  };

  const found = recipes ? findRecipes(recipes, items) : [];
  const cards = found.length > 0
    ? found.slice(0, 3)
    : (recipes || []).slice(0, 3).map((recipe) => ({ recipe }));
  const last = recipes && recipes[recipes.length - 1];

  return (
    <>
      <SEO />
      <section className="hero">
        <div className="wrap hero__row">
          <div className="hero__text">
            <h1>Turn your fridge into a Greek taverna</h1>
            <FridgeInput action="Find recipes" onDone={search} />
            <div className="hero__staples">
              <span>Got any of these?</span>
              {STAPLES.filter((item) => !items.includes(item)).slice(0, 5).map((item) => (
                <button key={item} type="button" className="text-button" onClick={() => add(item)}>{item}</button>
              ))}
            </div>
          </div>
          <img className="hero__chef" src={Chef} alt="Zorba the chef, laughing and stirring a pot with a thumbs up" />
        </div>
        <GreekKey />
      </section>

      <section className="wrap section">
        <div className="section__head">
          <h2>{found.length > 0 ? 'What you can cook tonight' : 'New from the kitchen'}</h2>
          {found.length > 0 && <p>We assume you have salt, pepper and olive oil.</p>}
        </div>
        {error && <p className="error">{error}</p>}
        {!recipes && !error && <Loading>Setting the table…</Loading>}
        <div className="card-grid">
          {cards.map(({ recipe, match }) => <RecipeCard key={recipe._id} recipe={recipe} match={match} />)}
        </div>
      </section>

      {recipes && recipes.length > 0 && (
        <section className="tinted">
          <div className="wrap section">
            <h2>The house menu</h2>
            <div className="menu">
              {buildMenu(recipes).map(({ name, items: dishes }) => (
                <div key={name}>
                  <h3>{name}</h3>
                  {dishes.map((recipe) => {
                    const title = splitTitle(recipe.title);
                    const greek = greekName(recipe.title);
                    return (
                      <Link key={recipe._id} to={`/result-item/${recipe._id}`} className="menu__dish">
                        <Photo src={recipe.image} />
                        <span className="menu__name">
                          <strong>{title.name}</strong>
                          <span lang={greek ? 'el' : undefined}>{greek || title.subtitle}</span>
                        </span>
                        <span className="menu__time">{totalMinutes(recipe)} min</span>
                      </Link>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="wrap section invite">
        {last && <Photo src={last.image} alt={splitTitle(last.title).name} />}
        <div>
          <h2>Does your yiayia make it better?</h2>
          <p>Send us her recipe. We check every one before it goes on the site, and it's published under your name.</p>
          <Link className="button" to="/submit-recipe">Submit a recipe</Link>
        </div>
      </section>
    </>
  );
}

export default Home;
