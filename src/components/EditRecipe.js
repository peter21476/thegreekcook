import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';
import { fixLineBreaks } from '../utils/recipes';
import SEO from './SEO';
import RecipeForm from './RecipeForm';
import { Loading, Notice } from './common';

function EditRecipe() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [recipe, setRecipe] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    api(`/recipes/${id}`).then(setRecipe).catch(() => setFailed(true));
  }, [id]);

  if (failed) return <div className="wrap section"><Notice title="We can't find that recipe" to="/profile" action="Back to my profile" /></div>;
  if (!recipe) return <div className="wrap section"><Loading>Getting the recipe…</Loading></div>;
  if (!user.isAdmin && recipe.submittedBy?.id !== user.id) {
    return <div className="wrap section"><Notice title="You can only edit your own recipes" to="/profile" action="Back to my profile" /></div>;
  }

  const initial = {
    title: recipe.title,
    description: fixLineBreaks(recipe.description),
    servings: recipe.servings,
    prepTime: recipe.prepTime,
    cookTime: recipe.cookTime,
    image: recipe.image,
    ingredients: recipe.ingredients.map(({ amount, name }) => ({ amount, name })),
    steps: recipe.instructions.map(({ description }) => fixLineBreaks(description)),
  };

  const handleSubmit = async (changes) => {
    await api(`/recipes/${id}`, { method: 'PUT', body: changes });
    toast.success('Changes saved.');
    navigate('/profile');
  };

  return (
    <>
      <SEO title="Edit recipe" noindex />
      <RecipeForm heading="Edit recipe" initial={initial} action="Save changes" busyAction="Saving…" onSubmit={handleSubmit} />
    </>
  );
}

export default EditRecipe;
