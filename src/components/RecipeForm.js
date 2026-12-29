import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { splitTitle } from '../utils/recipes';
import ImagePicker from './common/ImagePicker';
import { CrossIcon, Field, Photo } from './common';

export const EMPTY_RECIPE = {
  title: '', description: '', servings: 4, prepTime: '', cookTime: '', image: '',
  ingredients: Array.from({ length: 4 }, () => ({ amount: '', name: '' })),
  steps: ['', '', ''],
};

// The form behind both "Submit a recipe" and "Edit recipe".
function RecipeForm({ heading, intro, initial, action, busyAction, onSubmit }) {
  const [form, setForm] = useState(initial);
  const [busy, setBusy] = useState(false);

  const set = (changes) => setForm((current) => ({ ...current, ...changes }));
  const handleChange = (event) => set({ [event.target.name]: event.target.value });
  const change = (list, index, value) => list.map((item, i) => (i === index ? value : item));
  const without = (list, index) => list.filter((_, i) => i !== index);

  const { name, subtitle } = splitTitle(form.title);
  const minutes = (Number(form.prepTime) || 0) + (Number(form.cookTime) || 0);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.image) {
      toast.error('Add a photo of the dish first.');
      return;
    }
    const { steps, ...rest } = form;
    setBusy(true);
    try {
      await onSubmit({
        ...rest,
        ingredients: form.ingredients.map(({ amount, name: item }) => ({ amount: amount.trim(), name: item.trim() })),
        instructions: steps.map((description, i) => ({ step: i + 1, description: description.trim() })),
      });
    } catch (error) {
      toast.error(error.message);
      setBusy(false);
    }
  };

  return (
    <form className="wrap section section--compact" onSubmit={handleSubmit}>
      <h1 className="page-title">{heading}</h1>
      {intro && <p className="muted">{intro}</p>}
      <div className="recipe-form">
        <div className="recipe-form__main">
          <Field id="title" label="Name of the dish" hint="Put a plain English name in brackets, such as Fasolada (White bean soup)." value={form.title} onChange={handleChange} maxLength={255} required />
          <Field id="description" label="Description"><textarea id="description" name="description" rows="4" value={form.description} onChange={handleChange} required /></Field>
          <div className="recipe-form__numbers">
            <Field id="servings" label="Serves" type="number" min="1" value={form.servings} onChange={handleChange} required />
            <Field id="prepTime" label="Prep, minutes" type="number" min="0" value={form.prepTime} onChange={handleChange} required />
            <Field id="cookTime" label="Cooking, minutes" type="number" min="0" value={form.cookTime} onChange={handleChange} required />
          </div>

          <h2>Ingredients</h2>
          <p className="muted">One per line, so people can find this dish by what's in their fridge.</p>
          {form.ingredients.map((ingredient, i) => (
            <div className="ingredient-row" key={i}>
              <input aria-label={`Amount ${i + 1}`} placeholder="Amount" value={ingredient.amount} onChange={(event) => set({ ingredients: change(form.ingredients, i, { ...ingredient, amount: event.target.value }) })} required />
              <input aria-label={`Ingredient ${i + 1}`} placeholder="Ingredient" value={ingredient.name} onChange={(event) => set({ ingredients: change(form.ingredients, i, { ...ingredient, name: event.target.value }) })} required />
              <button type="button" className="remove" aria-label={`Remove ingredient ${i + 1}`} disabled={form.ingredients.length === 1} onClick={() => set({ ingredients: without(form.ingredients, i) })}><CrossIcon size={14} /></button>
            </div>
          ))}
          <button type="button" className="button button--outline" onClick={() => set({ ingredients: [...form.ingredients, { amount: '', name: '' }] })}>Add ingredient</button>

          <h2>Method</h2>
          {form.steps.map((step, i) => (
            <div className="step-row" key={i}>
              <span aria-hidden="true">{i + 1}</span>
              <textarea aria-label={`Step ${i + 1}`} rows="2" placeholder="What happens next?" value={step} onChange={(event) => set({ steps: change(form.steps, i, event.target.value) })} required />
              <button type="button" className="remove" aria-label={`Remove step ${i + 1}`} disabled={form.steps.length === 1} onClick={() => set({ steps: without(form.steps, i) })}><CrossIcon size={14} /></button>
            </div>
          ))}
          <button type="button" className="button button--outline step-row__add" onClick={() => set({ steps: [...form.steps, ''] })}>Add step</button>
        </div>

        <aside className="recipe-form__side" aria-label="Photo and publishing">
          <Photo src={form.image} alt={form.image ? 'Your photo of the dish' : ''} />
          <ImagePicker endpoint="/upload/image" onUpload={(image) => set({ image })} className="button button--outline button--wide">{form.image ? 'Replace photo' : 'Add a photo'}</ImagePicker>
          <h2>{name || 'Your dish'}</h2>
          {subtitle && <p>{subtitle}</p>}
          <p className="muted">{minutes ? `${minutes} min, serves ${form.servings}` : `Serves ${form.servings}`}</p>
          <button type="submit" className="button button--wide" disabled={busy}>{busy ? busyAction : action}</button>
          <Link to="/profile">Cancel</Link>
        </aside>
      </div>
    </form>
  );
}

export default RecipeForm;
