import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { ENDPOINTS, errorMessage } from '../api';
import { useAuth } from '../Context/AuthContext.jsx';
import { Field, inputClass, fileClass } from '../components/AuthCard';

const btn =
  'rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#3498db] ' +
  'disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-slate-900';

const Section = ({ title, description, danger, children }) => (
  <section className={`rounded-2xl border bg-white p-6 sm:p-8 ${danger ? 'border-red-200' : 'border-slate-200'}`}>
    <h2 className={`text-lg font-semibold ${danger ? 'text-red-700' : 'text-slate-900'}`}>{title}</h2>
    <p className="mt-1 text-sm text-slate-500">{description}</p>
    <div className="mt-6">{children}</div>
  </section>
);

const Feedback = ({ msg }) =>
  msg ? (
    <p role="status" className={`text-sm ${msg.ok ? 'text-emerald-700' : 'text-red-700'}`}>{msg.text}</p>
  ) : null;

// Runs an async action and tracks loading + success/error message.
const useSubmit = (action, okText, fallback) => {
  const [state, setState] = useState({ loading: false, msg: null });
  const run = async (e) => {
    e?.preventDefault();
    setState({ loading: true, msg: null });
    try {
      await action();
      setState({ loading: false, msg: { ok: true, text: okText } });
    } catch (err) {
      setState({ loading: false, msg: { ok: false, text: errorMessage(err, fallback) } });
    }
  };
  return [state, run];
};

const ImageUploader = ({ label, current, round, endpoint, field, onDone }) => {
  const [file, setFile] = useState(null);
  const [inputKey, setInputKey] = useState(0);
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  const [state, run] = useSubmit(
    async () => {
      const data = new FormData();
      data.append(field, file);
      await api.patch(endpoint, data);
      await onDone();
      setFile(null);
      setInputKey((k) => k + 1);
    },
    `${label} updated.`,
    `Couldn't update your ${label.toLowerCase()}.`
  );

  const shown = preview || current;
  return (
    <form onSubmit={run} className="space-y-4">
      <p className="text-sm font-medium text-slate-700">{label}</p>
      <div className={`overflow-hidden bg-slate-100 ring-1 ring-slate-200 ${round ? 'h-20 w-20 rounded-full' : 'h-32 w-full rounded-xl'}`}>
        {shown && <img src={shown} alt={`${label} preview`} className="h-full w-full object-cover" />}
      </div>
      <input key={inputKey} type="file" accept="image/*" className={fileClass}
        onChange={(e) => setFile(e.target.files[0] || null)} />
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={!file || state.loading} className={btn}>
          {state.loading ? 'Uploading…' : `Update ${label.toLowerCase()}`}
        </button>
        <Feedback msg={state.msg} />
      </div>
    </form>
  );
};

const Settings = () => {
  const { user, refresh, setUser } = useAuth();
  const navigate = useNavigate();

  const [account, setAccount] = useState({ fullName: user.fullName || '', email: user.email || '', password: '' });
  const [pw, setPw] = useState({ oldPassword: '', newPassword: '', confirm: '' });
  const [confirmName, setConfirmName] = useState('');

  const [accountState, saveAccount] = useSubmit(
    async () => {
      await api.patch(ENDPOINTS.updateAccount, account);
      await refresh();
      setAccount((a) => ({ ...a, password: '' }));
    },
    'Account details updated.',
    "Couldn't update your account details."
  );

  const [pwState, savePassword] = useSubmit(
    async () => {
      if (pw.newPassword !== pw.confirm) throw { response: { data: { message: "New passwords don't match." } } };
      await api.post(ENDPOINTS.changePassword, { oldPassword: pw.oldPassword, newPassword: pw.newPassword });
      setPw({ oldPassword: '', newPassword: '', confirm: '' });
    },
    'Password changed.',
    "Couldn't change your password."
  );

  const [deleteState, deleteAccount] = useSubmit(
    async () => {
      await api.delete(ENDPOINTS.deleteUser);
      setUser(null);
      navigate('/register', { replace: true });
    },
    'Account deleted.',
    "Couldn't delete your account."
  );

  const onChange = (setter) => (e) => setter((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Settings</h1>

      <Section title="Profile images" description="Your avatar and cover appear on your channel and next to your videos.">
        <div className="grid gap-8 sm:grid-cols-2">
          <ImageUploader label="Avatar" round current={user.avatar} endpoint={ENDPOINTS.avatar} field="avatar" onDone={refresh} />
          <ImageUploader label="Cover image" current={user.coverImage} endpoint={ENDPOINTS.coverImage} field="coverImage" onDone={refresh} />
        </div>
      </Section>

      <Section title="Account details" description="Enter your current password to confirm any change.">
        <form onSubmit={saveAccount} className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Full name" id="s-fullName">
              <input id="s-fullName" name="fullName" value={account.fullName} onChange={onChange(setAccount)} className={inputClass} />
            </Field>
            <Field label="Email" id="s-email">
              <input id="s-email" type="email" name="email" value={account.email} onChange={onChange(setAccount)} className={inputClass} />
            </Field>
          </div>
          <Field label="Current password" id="s-password">
            <input id="s-password" type="password" name="password" autoComplete="current-password"
              value={account.password} onChange={onChange(setAccount)} className={inputClass} required />
          </Field>
          <div className="flex flex-wrap items-center gap-4">
            <button type="submit" disabled={accountState.loading} className={btn}>
              {accountState.loading ? 'Saving…' : 'Save changes'}
            </button>
            <Feedback msg={accountState.msg} />
          </div>
        </form>
      </Section>

      <Section title="Password" description="Choose a new password for your account.">
        <form onSubmit={savePassword} className="space-y-5">
          <Field label="Current password" id="p-old">
            <input id="p-old" type="password" name="oldPassword" autoComplete="current-password"
              value={pw.oldPassword} onChange={onChange(setPw)} className={inputClass} required />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="New password" id="p-new">
              <input id="p-new" type="password" name="newPassword" autoComplete="new-password"
                value={pw.newPassword} onChange={onChange(setPw)} className={inputClass} required />
            </Field>
            <Field label="Confirm new password" id="p-confirm">
              <input id="p-confirm" type="password" name="confirm" autoComplete="new-password"
                value={pw.confirm} onChange={onChange(setPw)} className={inputClass} required />
            </Field>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button type="submit" disabled={pwState.loading} className={btn}>
              {pwState.loading ? 'Updating…' : 'Change password'}
            </button>
            <Feedback msg={pwState.msg} />
          </div>
        </form>
      </Section>

      <Section danger title="Delete account" description="This permanently removes your account, videos, playlists, comments, likes and subscriptions. It can't be undone.">
        <form onSubmit={deleteAccount} className="space-y-5">
          <Field label={`Type ${user.username} to confirm`} id="d-confirm">
            <input id="d-confirm" value={confirmName} onChange={(e) => setConfirmName(e.target.value)}
              className={inputClass} autoComplete="off" />
          </Field>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="submit"
              disabled={confirmName !== user.username || deleteState.loading}
              className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-red-600"
            >
              {deleteState.loading ? 'Deleting…' : 'Delete my account'}
            </button>
            <Feedback msg={deleteState.msg} />
          </div>
        </form>
      </Section>
    </div>
  );
};

export default Settings;