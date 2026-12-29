import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { splitTitle, totalMinutes } from '../utils/recipes';
import { Photo } from './common';

function RecipeCard({ recipe, match }) {
  const navigate = useNavigate();
  const { user, favorites, toggleFavorite } = useAuth();
  const id = recipe._id || recipe.id;
  const { name, subtitle } = splitTitle(recipe.title);
  const saved = favorites.some((favorite) => favorite.recipeId === String(id));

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
    <article className="recipe-card">
      <Link to={`/result-item/${id}`}>
        <Photo src={recipe.image} alt="" />
        <h3>{name}</h3>
        {subtitle && <p>{subtitle}</p>}
        <p className="recipe-card__meta">{totalMinutes(recipe)} min, serves {recipe.servings}</p>
      </Link>
      {match && match.total > 0 && (
        <div className="match">
          <div className="match__bar" aria-hidden="true">
            {Array.from({ length: match.total }, (_, i) => <span key={i} className={i < match.have ? 'is-in' : ''} />)}
          </div>
          <p><strong>You have {match.have} of {match.total}.</strong> {match.needText}</p>
        </div>
      )}
      <button type="button" className="recipe-card__save" onClick={handleSave} aria-pressed={saved} aria-label={`Save ${name}`}>
        <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" strokeWidth="2.4" strokeLinejoin="round">
          <path d="M6 3h12v18l-6-4.6L6 21z" />
        </svg>
      </button>
    </article>
  );
}

export default RecipeCard;
