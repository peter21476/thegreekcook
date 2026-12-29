import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../utils/api';
import AuthLayout from './AuthLayout';
import { Field } from '../common';

function ForgotPassword() {
  const { user } = useAuth();
  const [email, setEmail] = useState(user?.email || '');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      await api('/auth/forgot-password', { method: 'POST', body: { email } });
      setSent(true);
    } catch (problem) {
      setError(problem.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout page="Reset password" title="It happens to every cook" text="A new password takes a minute.">
      {sent ? (
        <>
          <h2>Check your email</h2>
          <p>If {email} has an account, a reset link is on its way. It works for one hour.</p>
          <button type="button" className="button button--outline" onClick={() => setSent(false)}>Use another email</button>
        </>
      ) : (
        <>
          <h2>Reset your password</h2>
          <p>Enter your email and we'll send you a link to choose a new one.</p>
          <form onSubmit={handleSubmit}>
            <Field id="email" label="Email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
            {error && <p className="error" role="alert">{error}</p>}
            <button type="submit" className="button button--wide" disabled={busy}>{busy ? 'Sending…' : 'Send reset link'}</button>
          </form>
        </>
      )}
      <p><Link to="/login">Back to log in</Link></p>
    </AuthLayout>
  );
}

export default ForgotPassword;
