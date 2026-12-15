import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import AuthCard, { Field, ErrorMessage, inputClass, buttonClass, linkClass } from '../components/AuthCard';

const Login = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setUser((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await axios.post('/api/v1/users/login', user, { withCredentials: true });
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Check your email and password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title="Welcome back"
      subtitle="Log in to watch and upload videos."
      footer={<>New to Video Hub? <Link to="/register" className={linkClass}>Create an account</Link></>}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <Field label="Email" id="email">
          <input id="email" type="email" name="email" autoComplete="email" placeholder="you@example.com"
            value={user.email} onChange={handleChange} className={inputClass} required />
        </Field>
        <Field label="Password" id="password">
          <input id="password" type="password" name="password" autoComplete="current-password"
            value={user.password} onChange={handleChange} className={inputClass} required />
        </Field>
        <ErrorMessage>{error}</ErrorMessage>
        <button type="submit" disabled={loading} className={buttonClass}>
          {loading ? 'Logging in…' : 'Log in'}
        </button>
      </form>
    </AuthCard>
  );
};

export default Login;