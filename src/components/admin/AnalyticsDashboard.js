import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../utils/api';
import { looksAutomated } from '../../utils/accounts';
import AdminLayout, { Stat } from './AdminLayout';
import { Loading } from '../common';

const lastTwelveMonths = (users) => {
  const now = new Date();
  return Array.from({ length: 12 }, (_, i) => {
    const month = new Date(now.getFullYear(), now.getMonth() - 11 + i, 1);
    const total = users.filter(({ createdAt }) => {
      const joined = new Date(createdAt);
      return joined.getFullYear() === month.getFullYear() && joined.getMonth() === month.getMonth();
    }).length;
    return {
      total,
      short: month.toLocaleDateString('en-US', { month: 'short' }),
      full: month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
    };
  });
};

function AnalyticsDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setError('');
    Promise.all([api('/admin/stats'), api('/user/all')])
      .then(([stats, users]) => setData({ stats, users, loadedAt: new Date() }))
      .catch((problem) => setError(problem.message));
  }, []);

  useEffect(load, [load]);

  if (!data) {
    return <AdminLayout title="Statistics">{error ? <p className="error">{error}</p> : <Loading>Counting…</Loading>}</AdminLayout>;
  }

  const { stats, users, loadedAt } = data;
  const months = lastTwelveMonths(users);
  const most = Math.max(1, ...months.map(({ total }) => total));
  const automated = users.filter(looksAutomated).length;

  return (
    <AdminLayout title="Statistics" text={`Last updated ${loadedAt.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`}>
      {error && <p className="error">{error}</p>}
      <div className="stats">
        <Stat value={stats.totalRecipes} label="recipes" />
        <Stat value={stats.totalLikes} label="likes" />
        <Stat value={stats.totalUsers} label="accounts" />
        <Stat value={stats.pendingRecipes} label="waiting for approval" />
      </div>
      <h2>New accounts by month</h2>
      {automated > 0 && <p className="muted">{automated} of {users.length} accounts <Link to="/admin/users">look automated</Link>.</p>}
      <ol className="bars">
        {months.map(({ short, full, total }) => (
          <li key={full} title={`${full}: ${total}`}>
            <span className="bars__value" aria-hidden="true">{total || ''}</span>
            <span className="bars__bar" aria-hidden="true" style={{ height: `${(total / most) * 200}px` }} />
            <span className="bars__label" aria-hidden="true">{short}</span>
            <span className="visually-hidden">{full}: {total}</span>
          </li>
        ))}
      </ol>
      <h2>Searches, views and visitors</h2>
      <p>Google Analytics records what people search for, which recipes they open, and when they register or submit.</p>
      <p className="link-row">
        <a href="https://analytics.google.com" target="_blank" rel="noopener noreferrer">Google Analytics</a>
        <a href="https://search.google.com/search-console" target="_blank" rel="noopener noreferrer">Search Console</a>
      </p>
      <button type="button" className="button button--outline" onClick={load}>Refresh</button>
    </AdminLayout>
  );
}

export default AnalyticsDashboard;
