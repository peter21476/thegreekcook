import React from 'react';
import { NavLink } from 'react-router-dom';
import SEO from '../SEO';

const PAGES = [
  ['/admin/recipes', 'Recipe approval'],
  ['/admin/users', 'People'],
  ['/admin/seo', 'Search engines'],
  ['/admin/analytics', 'Statistics'],
];

function AdminLayout({ title, text, children }) {
  return (
    <div className="wrap section section--compact admin">
      <SEO title={title} noindex />
      <nav className="admin__nav" aria-label="Admin">
        {PAGES.map(([to, label]) => <NavLink key={to} to={to}>{label}</NavLink>)}
      </nav>
      <div className="admin__page">
        <h1 className="page-title">{title}</h1>
        {text && <p className="muted">{text}</p>}
        {children}
      </div>
    </div>
  );
}

export function Stat({ value, label }) {
  return <div className="stat"><strong>{value}</strong><span>{label}</span></div>;
}

export default AdminLayout;
