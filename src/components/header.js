import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { resultsPath, useFridge } from '../context/FridgeContext';
import { Avatar } from './common';
import Chef from '../img/chef.webp';
import Wordmark from '../img/wordmark.webp';

function Header() {
  const { user } = useAuth();
  const { items } = useFridge();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className={`site-header ${open ? 'is-open' : ''}`}>
      <div className="wrap site-header__row">
        <Link to="/" className="site-header__logo">
          <img src={Chef} alt="" width="86" height="62" />
          <img src={Wordmark} alt="Zorbas' Kitchen" width="104" height="39" />
        </Link>
        <button type="button" className="site-header__menu" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="site-nav">
          {open ? 'Close' : 'Menu'}
        </button>
        <nav id="site-nav" className="site-header__nav" aria-label="Main">
          <NavLink to={items.length ? resultsPath(items) : '/'}>Find a recipe</NavLink>
          <NavLink to="/submit-recipe">Submit a recipe</NavLink>
          {user?.isAdmin && <NavLink to="/admin/recipes" className={pathname.startsWith('/admin') ? 'active' : ''}>Admin</NavLink>}
          <span className="site-header__spacer" />
          {user ? (
            <Link to="/profile" className="site-header__user"><Avatar user={user} />{user.username}</Link>
          ) : (
            <>
              <NavLink to="/login">Log in</NavLink>
              <Link to="/register" className="button button--small">Create account</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Header;
