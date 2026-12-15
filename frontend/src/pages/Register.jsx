import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import AuthCard, { Field, ErrorMessage, inputClass, buttonClass, fileClass, linkClass } from '../components/AuthCard';

const Register = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState({ username: '', fullName: '', email: '', password: '' });
  const [avatar, setAvatar] = useState(null);
  const [coverImage, setCoverImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const avatarPreview = useMemo(() => (avatar ? URL.createObjectURL(avatar) : null), [avatar]);
  useEffect(() => () => avatarPreview && URL.revokeObjectURL(avatarPreview), [avatarPreview]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setUser((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const data = new FormData();
      Object.entries(user).forEach(([key, value]) => data.append(key, value));
      data.append('avatar', avatar);
      if (coverImage) data.append('coverImage', coverImage);
      await axios.post('/api/v1/users/register', data);
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title="Create your account"
      subtitle="It takes less than a minute."
      footer={<>Already have an account? <Link to="/login" className={linkClass}>Log in</Link></>}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Username" id="username">
            <input id="username" name="username" autoComplete="username"
              value={user.username} onChange={handleChange} className={inputClass} required />
          </Field>
          <Field label="Full name" id="fullName">
            <input id="fullName" name="fullName" autoComplete="name"
              value={user.fullName} onChange={handleChange} className={inputClass} required />
          </Field>
        </div>
        <Field label="Email" id="email">
          <input id="email" type="email" name="email" autoComplete="email" placeholder="you@example.com"
            value={user.email} onChange={handleChange} className={inputClass} required />
        </Field>
        <Field label="Password" id="password">
          <input id="password" type="password" name="password" autoComplete="new-password"
            value={user.password} onChange={handleChange} className={inputClass} required />
        </Field>

        <Field label="Avatar" id="avatar">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 shrink-0 overflow-hidden rounded-full bg-slate-100 ring-1 ring-slate-200">
              {avatarPreview && <img src={avatarPreview} alt="Avatar preview" className="h-full w-full object-cover" />}
            </div>
            <input id="avatar" type="file" accept="image/*" className={fileClass}
              onChange={(e) => setAvatar(e.target.files[0] || null)} required />
          </div>
        </Field>
        <Field label="Cover image (optional)" id="coverImage">
          <input id="coverImage" type="file" accept="image/*" className={fileClass}
            onChange={(e) => setCoverImage(e.target.files[0] || null)} />
        </Field>

        <ErrorMessage>{error}</ErrorMessage>
        <button type="submit" disabled={loading} className={buttonClass}>
          {loading ? 'Creating account…' : 'Create account'}
        </button>
      </form>
    </AuthCard>
  );
};

export default Register;