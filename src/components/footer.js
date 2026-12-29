import React from 'react';
import { Link } from 'react-router-dom';
import Wordmark from '../img/wordmark-white.webp';

function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap site-footer__row">
        <div className="site-footer__about">
          <img src={Wordmark} alt="Zorbas' Kitchen" width="172" height="64" />
          <p>Authentic Greek recipes, and a community of home cooks to share yours with.</p>
        </div>
        <nav aria-label="Footer">
          <Link to="/">Find a recipe</Link>
          <Link to="/submit-recipe">Submit a recipe</Link>
          <Link to="/profile">My profile</Link>
        </nav>
        <nav aria-label="Social">
          <a href="https://instagram.com" target="_blank" rel="noopener noreferrer">Instagram</a>
          <a href="https://www.pinterest.com/zorbaskitchen/" target="_blank" rel="noopener noreferrer">Pinterest</a>
        </nav>
        <p className="site-footer__legal">© {new Date().getFullYear()} Zorbas' Kitchen. All rights reserved.</p>
      </div>
    </footer>
  );
}

export default Footer;
