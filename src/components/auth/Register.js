import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../utils/api';
import analytics from '../../utils/analytics';
import AuthLayout from './AuthLayout';
import { Field, PasswordField } from '../common';

const explain = ({ data, message }) => {
  if (data?.field) return `That ${data.field} is already taken. Try another, or log in.`;
  if (data?.errors) return `Check your ${[...new Set(data.errors.map(({ path }) => path))].join(' and ')}, then try again.`;
  return message;
};

function Register() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ username: '', email: '', password: '' });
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
      await api('/auth/register', { method: 'POST', body: form });
      analytics.trackUserRegistration('email');
      await login({ email: form.email, password: form.password });
      toast.success('Your account is ready. Welcome!');
      navigate('/profile');
    } catch (problem) {
      setError(explain(problem));
      setBusy(false);
    }
  };

  return (
    <AuthLayout page="Create account" title="Pull up a chair" text="An account keeps your favorite recipes in one place and lets you share your own.">
      <h2>Create your account</h2>
      <form onSubmit={handleSubmit}>
        <Field id="username" label="Username" hint="Shown next to recipes you share." autoComplete="username" value={form.username} onChange={handleChange} minLength={3} required />
        <Field id="email" label="Email" type="email" autoComplete="email" value={form.email} onChange={handleChange} required />
        <PasswordField hint="At least 6 characters." autoComplete="new-password" value={form.password} onChange={handleChange} minLength={6} />
        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" className="button button--wide" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</button>
      </form>
      <p>Already have an account? <Link to="/login">Log in</Link></p>
    </AuthLayout>
  );
}

export default Register;
