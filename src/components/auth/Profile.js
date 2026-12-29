import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../utils/api';
import { splitTitle } from '../../utils/recipes';
import SEO from '../SEO';
import ImagePicker from '../common/ImagePicker';
import { Avatar, Loading, Notice, Photo } from '../common';

const STATUS = { approved: 'Published', pending: 'Waiting for approval', rejected: 'Not published' };

function MyRecipes({ recipes }) {
  if (!recipes) return <Loading>Loading your recipes…</Loading>;
  if (recipes.length === 0) {
    return <Notice title="You haven't shared a recipe yet" to="/submit-recipe" action="Submit a recipe">We check each one, then publish it under your name.</Notice>;
  }
  return recipes.map((recipe) => {
    const { name, subtitle } = splitTitle(recipe.title);
    return (
      <div className="recipe-row" key={recipe._id}>
        <Photo src={recipe.image} />
        <div>
          <h2><Link to={`/result-item/${recipe._id}`}>{name}</Link></h2>
          {subtitle && <p className="muted">{subtitle}</p>}
          {recipe.status === 'rejected' && recipe.rejectionReason && <p>{recipe.rejectionReason}</p>}
        </div>
        <span className="recipe-row__status">{STATUS[recipe.status]}</span>
        <Link className="button button--outline button--small" to={`/edit-recipe/${recipe._id}`} aria-label={`Edit ${name}`}>Edit</Link>
      </div>
    );
  });
}

function Saved() {
  const { favorites, toggleFavorite } = useAuth();
  const remove = (favorite) =>
    toggleFavorite({ id: favorite.recipeId }).catch((error) => toast.error(error.message));

  if (favorites.length === 0) {
    return <Notice title="Nothing saved yet" to="/" action="Find a recipe">Press the bookmark on any recipe to keep it here.</Notice>;
  }
  return (
    <div className="card-grid">
      {favorites.map((favorite) => (
        <article className="recipe-card" key={favorite.recipeId}>
          <Link to={`/result-item/${favorite.recipeId}`}><Photo src={favorite.image} /><h3>{splitTitle(favorite.title || 'Recipe').name}</h3></Link>
          <button type="button" className="text-button" onClick={() => remove(favorite)}>Remove</button>
        </article>
      ))}
    </div>
  );
}

function Account() {
  const navigate = useNavigate();
  const { user, updateUser, logout } = useAuth();
  const [about, setAbout] = useState(user.about || '');
  const [busy, setBusy] = useState(false);

  // The full profile can arrive after this tab opens.
  useEffect(() => setAbout(user.about || ''), [user.about]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      const data = await api('/user/about', { method: 'PUT', body: { about } });
      updateUser({ about: data.about });
      toast.success('Changes saved.');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusy(false);
    }
  };

  const handlePicture = async (url) => {
    await api('/user/profile-picture', { method: 'PUT', body: { profilePicture: url } });
    updateUser({ profilePicture: url });
  };

  return (
    <div className="account">
      <dl><dt>Username</dt><dd>{user.username}</dd><dt>Email</dt><dd>{user.email}</dd></dl>
      <div className="account__picture"><Avatar user={user} size={72} /><ImagePicker endpoint="/upload/profile-picture" onUpload={handlePicture}>{user.profilePicture ? 'Change picture' : 'Add a picture'}</ImagePicker></div>
      <form onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="about">Introduction</label>
          <textarea id="about" rows="4" maxLength={500} value={about} onChange={(event) => setAbout(event.target.value)} placeholder="What do you like to cook?" aria-describedby="about-hint" />
          <p className="field__hint" id="about-hint">Shown on your public profile. {500 - about.length} characters left.</p>
        </div>
        <div className="actions">
          <button type="submit" className="button" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button>
          <Link className="button button--outline" to="/forgot-password">Change password</Link>
        </div>
      </form>
      <button type="button" className="text-button account__logout" onClick={() => { logout(); navigate('/'); }}>Log out</button>
    </div>
  );
}

function Profile() {
  const { user, favorites } = useAuth();
  const [recipes, setRecipes] = useState(null);
  const [tab, setTab] = useState('mine');

  useEffect(() => {
    api('/recipes/my-recipes').then(setRecipes).catch((error) => {
      setRecipes([]);
      toast.error(error.message);
    });
  }, []);

  const tabs = [
    ['mine', recipes ? `My recipes (${recipes.length})` : 'My recipes'],
    ['saved', `Saved (${favorites.length})`],
    ['account', 'Account'],
  ];

  return (
    <div className="wrap section section--compact">
      <SEO title="My profile" noindex />
      <header className="profile-head">
        <Avatar user={user} size={128} />
        <div>
          <h1 className="page-title">{user.username}</h1>
          {user.createdAt && <p className="muted">Cooking here since {new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</p>}
          {user.about && <p>{user.about}</p>}
        </div>
        <div className="actions">
          <button type="button" className="button button--outline" onClick={() => setTab('account')}>Edit profile</button>
          <Link className="button" to="/submit-recipe">Submit a recipe</Link>
        </div>
      </header>
      <div className="tabs">
        {tabs.map(([id, label]) => (
          <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)}>{label}</button>
        ))}
      </div>
      {tab === 'mine' && <MyRecipes recipes={recipes} />}
      {tab === 'saved' && <Saved />}
      {tab === 'account' && <Account />}
    </div>
  );
}

export default Profile;
