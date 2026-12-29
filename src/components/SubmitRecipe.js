import React from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { api } from '../utils/api';
import analytics from '../utils/analytics';
import SEO from './SEO';
import RecipeForm, { EMPTY_RECIPE } from './RecipeForm';

function SubmitRecipe() {
  const navigate = useNavigate();

  const handleSubmit = async (recipe) => {
    await api('/recipes/submit', { method: 'POST', body: recipe });
    analytics.trackRecipeSubmission(recipe.title);
    toast.success("Sent. We'll check it before it goes on the site.");
    navigate('/profile');
  };

  return (
    <>
      <SEO title="Submit a recipe" description="Share your own Greek recipe with the Zorbas' Kitchen community." />
      <RecipeForm heading="Submit a recipe" intro="We check every recipe before it goes on the site." initial={EMPTY_RECIPE} action="Send for approval" busyAction="Sending…" onSubmit={handleSubmit} />
    </>
  );
}

export default SubmitRecipe;
