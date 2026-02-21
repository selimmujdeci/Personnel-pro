import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useStore } from '../store/index';
import api from '../utils/api';
import { Form } from '../components/Form';
import './AuthPage.css';

export default function LoginPage() {
  const navigate = useNavigate();
  const { setAuth, setError, error, loading, setLoading } = useStore();
  const [formData, setFormData] = useState({ email: '', password: '' });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await api.post('/auth/login', formData);
      const { user, token } = response.data.data;
      setAuth(user, token);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <h1>Personnel Pro</h1>
        <p className="subtitle">Management System</p>

        {error && <div className="alert alert-error">{error}</div>}

        <Form
          fields={[
            {
              name: 'email',
              label: 'Email',
              type: 'email',
              value: formData.email,
              onChange: handleChange,
              required: true,
            },
            {
              name: 'password',
              label: 'Password',
              type: 'password',
              value: formData.password,
              onChange: handleChange,
              required: true,
            },
          ]}
          onSubmit={handleSubmit}
          submitText="Login"
          isLoading={loading}
        />

        <p className="auth-link">
          Don't have an account? <Link to="/register">Register here</Link>
        </p>
      </div>
    </div>
  );
}
