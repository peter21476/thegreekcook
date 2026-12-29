import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../utils/api';
import SEO from './SEO';
import RecipeCard from './RecipeCard';
import { Avatar, Loading, Notice } from './common';

function PublicProfile() {
  const { username } = useParams();
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let current = true;
    const name = encodeURIComponent(username);
    setProfile(null);
    setError(null);
    Promise.all([api(`/user/public/${name}`), api(`/recipes/user/${name}`)])
      .then(([user, recipes]) => current && setProfile({ user, recipes }))
      .catch((problem) => current && setError(problem));
    return () => { current = false; };
  }, [username]);

  if (error) {
    return (
      <div className="wrap section">
        <Notice title={error.status === 404 ? 'Nobody here by that name' : "We couldn't load this profile"} to="/" action="Back to the kitchen">
          {error.status === 404 ? 'Check the spelling, or look for them on one of their recipes.' : error.message}
        </Notice>
      </div>
    );
  }
  if (!profile) return <div className="wrap section"><Loading>Loading profile…</Loading></div>;

  const { user, recipes } = profile;
  return (
    <div className="wrap section section--compact">
      <SEO title={user.username} description={`Greek recipes by ${user.username} on Zorbas' Kitchen.`} image={user.profilePicture} />
      <header className="profile-head">
        <Avatar user={user} size={128} />
        <div>
          <h1 className="page-title">{user.username}</h1>
          <p className="muted">Cooking here since {new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</p>
          {user.about && <p>{user.about}</p>}
        </div>
      </header>
      <h2 className="ruled">{recipes.length} {recipes.length === 1 ? 'recipe' : 'recipes'}</h2>
      {recipes.length === 0
        ? <p>{user.username} hasn't shared a recipe yet.</p>
        : <div className="card-grid">{recipes.map((recipe) => <RecipeCard key={recipe._id} recipe={recipe} />)}</div>}
    </div>
  );
}

export default PublicProfile;
