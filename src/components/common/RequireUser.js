import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Notice } from './index';

// Pages for members or administrators. The server checks both again.
function RequireUser({ admin = false, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (admin && !user.isAdmin) {
    return <div className="wrap section"><Notice title="This page is for administrators" to="/" action="Back to the kitchen" /></div>;
  }
  return children;
}

export default RequireUser;
