import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../utils/api';
import { splitTitle } from '../../utils/recipes';
import AdminLayout, { Stat } from './AdminLayout';
import { Loading } from '../common';

const SHORT = 70;
const LINKS = [
  ['Search Console', 'https://search.google.com/search-console'],
  ['Check a page for rich results', 'https://search.google.com/test/rich-results'],
  ['PageSpeed Insights', 'https://pagespeed.web.dev'],
  ['Google Analytics', 'https://analytics.google.com'],
];

const count = (number, one, many) => `${number} ${number === 1 ? one : many}`;

function SEOTools() {
  const [recipes, setRecipes] = useState(null);
  const [sitemap, setSitemap] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api('/recipes/approved').then(setRecipes).catch((problem) => setError(problem.message));
    fetch('/sitemap.xml').then((response) => response.text()).then(setSitemap).catch(() => {});
  }, []);

  if (!recipes) {
    return <AdminLayout title="Search engines">{error ? <p className="error">{error}</p> : <Loading>Checking your recipes…</Loading>}</AdminLayout>;
  }

  const unlisted = recipes.filter((recipe) => !sitemap.includes(recipe._id));
  const short = recipes.filter((recipe) => recipe.description.length < SHORT);
  const noPhoto = recipes.filter((recipe) => !recipe.image);
  const checks = [
    {
      problems: unlisted,
      good: 'Every recipe is in your sitemap', bad: `${count(unlisted.length, 'recipe is', 'recipes are')} missing from your sitemap`,
      text: 'The sitemap updates itself when you publish a recipe.',
    },
    {
      problems: short,
      good: 'Every recipe has a full description', bad: `${count(short.length, 'recipe has', 'recipes have')} a very short description`,
      text: `Google often shows the description under the link. Aim for more than ${SHORT} characters.`,
    },
    {
      problems: noPhoto,
      good: 'Every recipe has a photo', bad: `${count(noPhoto.length, 'recipe has', 'recipes have')} no photo`,
      text: 'Google needs a photo to show a recipe card in search results.',
    },
  ];

  return (
    <AdminLayout title="Search engines" text="How ready your recipes are for Google">
      <div className="stats">
        <Stat value={recipes.length} label="published recipes" />
        <Stat value={recipes.length - unlisted.length} label="listed in your sitemap" />
        <Stat value={checks.filter(({ problems }) => problems.length === 0).length + ' of ' + checks.length} label="checks passed" />
      </div>
      <h2 className="ruled">Checks</h2>
      <ul className="checks">
        {checks.map(({ problems, good, bad, text }) => (
          <li key={good}>
            <span className={`tag ${problems.length ? 'tag--warn' : ''}`}>{problems.length ? 'Fix' : 'Good'}</span>
            <div>
              <h3>{problems.length ? bad : good}</h3>
              <p className="muted">{text}</p>
              {problems.map((recipe) => <Link key={recipe._id} to={`/edit-recipe/${recipe._id}`}>{splitTitle(recipe.title).name}</Link>)}
            </div>
          </li>
        ))}
      </ul>
      <h2>Files search engines read</h2>
      <p className="link-row">
        <a href="/sitemap.xml" target="_blank" rel="noopener noreferrer">Sitemap</a>
        <a href="/robots.txt" target="_blank" rel="noopener noreferrer">Robots file</a>
      </p>
      <h2>Google's own tools</h2>
      <p className="muted">Only Search Console can say which of your pages Google has indexed.</p>
      <p className="link-row">{LINKS.map(([label, url]) => <a key={url} href={url} target="_blank" rel="noopener noreferrer">{label}</a>)}</p>
    </AdminLayout>
  );
}

export default SEOTools;
