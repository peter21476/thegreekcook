import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { api } from '../../utils/api';
import { fixLineBreaks, splitTitle, totalMinutes } from '../../utils/recipes';
import AdminLayout from './AdminLayout';
import { Field, Loading, Notice, Photo } from '../common';

function Submission({ recipe, onDone }) {
  const [declining, setDeclining] = useState(false);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const { name, subtitle } = splitTitle(recipe.title);

  const send = async (path, body, message) => {
    setBusy(true);
    try {
      await api(`/recipes/${path}/${recipe._id}`, { method: 'PUT', body });
      toast.success(message);
      onDone(recipe._id);
    } catch (error) {
      toast.error(error.message);
      setBusy(false);
    }
  };

  return (
    <article className="submission">
      <Photo src={recipe.image} alt={name} />
      <div>
        <h2>{name}</h2>
        <p className="muted">{subtitle && `${subtitle}. `}{totalMinutes(recipe)} min, serves {recipe.servings}. From {recipe.submittedBy?.username}.</p>
        <p>{fixLineBreaks(recipe.description)}</p>
        <h3>Ingredients</h3>
        <ul>{recipe.ingredients.map((item) => <li key={item.id}>{item.amount} {item.name}</li>)}</ul>
        <h3>Method</h3>
        <ol>{recipe.instructions.map((step) => <li key={step.id}>{fixLineBreaks(step.description)}</li>)}</ol>
      </div>
      <div className="submission__actions">
        {declining ? (
          <form onSubmit={(event) => { event.preventDefault(); send('reject', { rejectionReason: reason.trim() }, `${name} was not published.`); }}>
            <Field id={`reason-${recipe._id}`} label="Why isn't it ready?" hint="The cook sees this on their profile, and can edit the recipe.">
              <textarea id={`reason-${recipe._id}`} rows="3" value={reason} onChange={(event) => setReason(event.target.value)} required />
            </Field>
            <div className="actions">
              <button type="submit" className="button" disabled={busy || !reason.trim()}>Decline recipe</button>
              <button type="button" className="button button--outline" onClick={() => setDeclining(false)}>Go back</button>
            </div>
          </form>
        ) : (
          <div className="actions">
            <button type="button" className="button" disabled={busy} onClick={() => send('approve', undefined, `${name} is published.`)}>Publish</button>
            <button type="button" className="button button--outline" disabled={busy} onClick={() => setDeclining(true)}>Decline</button>
          </div>
        )}
      </div>
    </article>
  );
}

function RecipeApproval() {
  const [recipes, setRecipes] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/recipes/pending').then(setRecipes).catch((problem) => setError(problem.message));
  }, []);

  return (
    <AdminLayout title="Recipe approval" text={recipes?.length ? `${recipes.length} waiting` : ''}>
      {error && <p className="error">{error}</p>}
      {!recipes && !error && <Loading>Loading submissions…</Loading>}
      {recipes?.length === 0 && <Notice title="Nothing is waiting">New submissions appear here before they go on the site.</Notice>}
      {recipes?.map((recipe) => (
        <Submission key={recipe._id} recipe={recipe} onDone={(id) => setRecipes((list) => list.filter((other) => other._id !== id))} />
      ))}
    </AdminLayout>
  );
}

export default RecipeApproval;
