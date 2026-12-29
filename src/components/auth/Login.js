import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import analytics from '../../utils/analytics';
import AuthLayout from './AuthLayout';
import { Field, PasswordField } from '../common';

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
    setError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      await login(form);
      analytics.trackUserLogin('email');
      navigate('/profile');
    } catch (problem) {
      setError(problem.status === 401 ? "That email and password don't match. Check both and try again." : problem.message);
      setBusy(false);
    }
  };

  return (
    <AuthLayout page="Log in" title="Welcome back to the table" text="Your saved recipes are right where you left them.">
      <h2>Log in</h2>
      <form onSubmit={handleSubmit}>
        <Field id="email" label="Email" type="email" autoComplete="email" value={form.email} onChange={handleChange} required />
        <PasswordField autoComplete="current-password" value={form.password} onChange={handleChange} />
        <Link className="auth__forgot" to="/forgot-password">Forgot your password?</Link>
        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" className="button button--wide" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
      </form>
      <p>New here? <Link to="/register">Create an account</Link></p>
    </AuthLayout>
  );
}

export default Login;
