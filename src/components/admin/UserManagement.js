import React, { useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import { api } from '../../utils/api';
import { looksAutomated } from '../../utils/accounts';
import AdminLayout from './AdminLayout';
import { Avatar, Loading } from '../common';

const PAGE = 50;
const FILTERS = [['all', 'Everyone'], ['automated', 'Looks automated'], ['people', 'People']];
const SORTS = {
  newest: ['Newest first', (a, b) => new Date(b.createdAt) - new Date(a.createdAt)],
  oldest: ['Oldest first', (a, b) => new Date(a.createdAt) - new Date(b.createdAt)],
  name: ['Username', (a, b) => a.username.localeCompare(b.username)],
};

const formatDate = (date) => new Date(date).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });

function UserManagement() {
  const [users, setUsers] = useState(null);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('newest');
  const [selected, setSelected] = useState(new Set());
  const [limit, setLimit] = useState(PAGE);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api('/user/all')
      .then((list) => setUsers(list.map((user) => ({ ...user, automated: looksAutomated(user) }))))
      .catch((problem) => setError(problem.message));
  }, []);

  const automated = useMemo(() => (users || []).filter((user) => user.automated), [users]);
  const shown = useMemo(() => {
    const term = search.trim().toLowerCase();
    return (users || [])
      .filter((user) => filter === 'all' || user.automated === (filter === 'automated'))
      .filter((user) => `${user.username} ${user.email}`.toLowerCase().includes(term))
      .sort(SORTS[sort][1]);
  }, [users, search, filter, sort]);

  const choose = (nextFilter, ids = []) => {
    setFilter(nextFilter);
    setSelected(new Set(ids));
    setLimit(PAGE);
  };
  const toggle = (id) => {
    const next = new Set(selected);
    if (!next.delete(id)) next.add(id);
    setSelected(next);
  };
  const selectable = shown.filter((user) => !user.isAdmin).map((user) => user.id);
  const allSelected = selectable.length > 0 && selectable.every((id) => selected.has(id));

  const handleDelete = async () => {
    const ids = [...selected];
    const label = `${ids.length} ${ids.length === 1 ? 'account' : 'accounts'}`;
    if (!window.confirm(`Delete ${label}? Their saved recipes and likes go too. This can't be undone.`)) return;
    setBusy(true);
    try {
      const { deleted } = await api('/admin/users', { method: 'DELETE', body: { ids } });
      const kept = ids.length - deleted.length;
      setUsers((list) => list.filter((user) => !deleted.includes(user.id)));
      choose('all');
      toast.success(`${deleted.length} deleted.${kept ? ` ${kept} kept, because they have submitted recipes.` : ''}`);
    } catch (problem) {
      toast.error(problem.message);
    } finally {
      setBusy(false);
    }
  };

  const admins = (users || []).filter((user) => user.isAdmin).length;

  return (
    <AdminLayout title="People" text={users ? `${users.length} accounts, ${admins} ${admins === 1 ? 'administrator' : 'administrators'}` : ''}>
      {error && <p className="error">{error}</p>}
      {!users && !error && <Loading>Loading accounts…</Loading>}
      {users && (
        <>
          {automated.length > 0 && filter !== 'automated' && (
            <div className="alert">
              <div>
                <h2>{automated.length} {automated.length === 1 ? 'account looks' : 'accounts look'} automated</h2>
                <p>Scrambled usernames with no picture and no introduction. Check the list before you delete any.</p>
              </div>
              <button type="button" className="button" onClick={() => choose('automated', automated.map((user) => user.id))}>Review them</button>
            </div>
          )}
          <div className="people-tools">
            <input type="search" aria-label="Search people" placeholder="Search by username or email" value={search} onChange={(event) => { setSearch(event.target.value); setSelected(new Set()); }} />
            {FILTERS.map(([id, label]) => <button key={id} type="button" className="toggle" aria-pressed={filter === id} onClick={() => choose(id)}>{label}</button>)}
            <select aria-label="Sort people" value={sort} onChange={(event) => setSort(event.target.value)}>
              {Object.entries(SORTS).map(([id, [label]]) => <option key={id} value={id}>{label}</option>)}
            </select>
          </div>
          <div className="people-count">
            <span aria-live="polite">{selected.size ? `${selected.size} selected` : `${shown.length} shown`}</span>
            {selected.size > 0 && <button type="button" className="button button--danger" onClick={handleDelete} disabled={busy}>{busy ? 'Deleting…' : 'Delete selected'}</button>}
          </div>
          {shown.length === 0 ? <p>No accounts match.</p> : (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th scope="col"><input type="checkbox" aria-label="Select everyone listed" checked={allSelected} onChange={() => setSelected(new Set(allSelected ? [] : selectable))} /></th>
                    <th scope="col">Username</th><th scope="col">Email</th><th scope="col">Joined</th><th scope="col">Account</th>
                  </tr>
                </thead>
                <tbody>
                  {shown.slice(0, limit).map((user) => (
                    <tr key={user.id}>
                      <td><input type="checkbox" aria-label={`Select ${user.username}`} checked={selected.has(user.id)} disabled={user.isAdmin} onChange={() => toggle(user.id)} /></td>
                      <th scope="row"><span className="person"><Avatar user={user} size={32} />{user.username}</span></th>
                      <td>{user.email}</td>
                      <td>{formatDate(user.createdAt)}</td>
                      <td><span className={`tag ${user.automated ? 'tag--warn' : ''}`}>{user.isAdmin ? 'Administrator' : user.automated ? 'Looks automated' : 'Member'}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {shown.length > limit && <button type="button" className="button button--outline" onClick={() => setLimit(limit + PAGE)}>Show more</button>}
        </>
      )}
    </AdminLayout>
  );
}

export default UserManagement;
