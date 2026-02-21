import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useStore } from '../store/index';
import api from '../utils/api';
import { Form } from '../components/Form';
import './AuthPage.css';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { setAuth, setError, error, loading, setLoading } = useStore();
  const [formData, setFormData] = useState({ email: '', password: '', fullName: '' });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await api.post('/auth/register', formData);
      const { user, token } = response.data.data;
      setAuth(user, token);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <h1>Personnel Pro</h1>
        <p className="subtitle">Create Account</p>

        {error && <div className="alert alert-error">{error}</div>}

        <Form
          fields={[
            {
              name: 'fullName',
              label: 'Full Name',
              value: formData.fullName,
              onChange: handleChange,
              required: true,
            },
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
          submitText="Register"
          isLoading={loading}
        />

        <p className="auth-link">
          Already have an account? <Link to="/login">Login here</Link>
        </p>
      </div>
    </div>
  );
}
