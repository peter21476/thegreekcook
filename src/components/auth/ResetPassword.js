import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { api } from '../../utils/api';
import AuthLayout from './AuthLayout';
import { PasswordField } from '../common';

function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      await api('/auth/reset-password', { method: 'POST', body: { token, password } });
      toast.success('Your password is changed. Log in with the new one.');
      navigate('/login');
    } catch (problem) {
      setError(problem.status === 400 ? 'This link has expired or was already used.' : problem.message);
      setBusy(false);
    }
  };

  return (
    <AuthLayout page="New password" title="Almost back at the table" text="Choose something you'll remember next time.">
      <h2>Choose a new password</h2>
      <form onSubmit={handleSubmit}>
        <PasswordField label="New password" hint="At least 6 characters." autoComplete="new-password" minLength={6} value={password} onChange={(event) => setPassword(event.target.value)} />
        {error && <p className="error" role="alert">{error} <Link to="/forgot-password">Send a new link</Link></p>}
        <button type="submit" className="button button--wide" disabled={busy}>{busy ? 'Saving…' : 'Save new password'}</button>
      </form>
    </AuthLayout>
  );
}

export default ResetPassword;
