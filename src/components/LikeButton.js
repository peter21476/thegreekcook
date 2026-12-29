import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';
import analytics from '../utils/analytics';

function LikeButton({ recipeId, recipeTitle }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [status, setStatus] = useState({ isLiked: false, likeCount: 0 });
  const [busy, setBusy] = useState(false);
  const userId = user?.id;

  useEffect(() => {
    let current = true;
    setStatus({ isLiked: false, likeCount: 0 });
    if (userId) {
      api(`/recipes/${recipeId}/like-status`).then((data) => current && setStatus(data)).catch(() => {});
    }
    return () => { current = false; };
  }, [recipeId, userId]);

  const handleClick = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    setBusy(true);
    try {
      const data = await api(`/recipes/${recipeId}/like`, { method: 'POST' });
      setStatus(data);
      analytics.trackRecipeLike(recipeTitle || 'Recipe', recipeId, data.isLiked ? 'like' : 'unlike');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <button type="button" className="button button--outline" onClick={handleClick} disabled={busy} aria-pressed={status.isLiked}>
      {status.isLiked ? 'Liked' : 'Like'}{status.likeCount > 0 && ` (${status.likeCount})`}
    </button>
  );
}

export default LikeButton;
