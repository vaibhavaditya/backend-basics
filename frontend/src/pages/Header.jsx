import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../Context/AuthContext';
import Avatar from '../components/Avatar';

const navLink = ({ isActive }) =>
  `relative px-3 py-2 text-sm font-medium transition-colors ${
    isActive ? 'text-slate-900' : 'text-slate-500 hover:text-slate-900'
  }`;

const Underline = ({ show }) =>
  show ? <span className="absolute inset-x-3 -bottom-[17px] h-0.5 rounded-full bg-[#3498db]" /> : null;

const itemClass = 'block w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50';

const UserMenu = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const close = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const handleLogout = async () => {
    setOpen(false);
    await logout();
    navigate('/login');
  };

  return (
    <div ref={ref} className="relative ml-1">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="rounded-full ring-2 ring-transparent transition hover:ring-slate-200 focus-visible:ring-[#3498db] focus:outline-none"
      >
        <Avatar src={user.avatar} name={user.fullName} className="h-9 w-9 text-sm" />
      </button>

      {open && (
        <div role="menu" className="absolute right-0 mt-3 w-60 overflow-hidden rounded-2xl border border-slate-200 bg-white py-1 shadow-lg">
          <div className="border-b border-slate-100 px-4 py-3">
            <p className="truncate text-sm font-semibold text-slate-900">{user.fullName}</p>
            <p className="truncate text-xs text-slate-500">@{user.username}</p>
          </div>
          <Link to={`/c/${user.username}`} onClick={() => setOpen(false)} className={itemClass}>Your channel</Link>
          <Link to="/history" onClick={() => setOpen(false)} className={itemClass}>Watch history</Link>
          <Link to="/liked" onClick={() => setOpen(false)} className={itemClass}>Liked videos</Link>
          <Link to="/settings" onClick={() => setOpen(false)} className={itemClass}>Settings</Link>
          <button onClick={handleLogout} className={`${itemClass} border-t border-slate-100`}>Log out</button>
        </div>
      )}
    </div>
  );
};

const Header = () => {
  const { user, loading } = useAuth();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="group flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white transition-colors group-hover:bg-[#3498db]">
            <svg viewBox="0 0 24 24" className="ml-0.5 h-4 w-4 fill-current" aria-hidden="true">
              <path d="M8 5v14l11-7z" />
            </svg>
          </span>
          <span className="text-lg font-semibold tracking-tight text-slate-900">Video Hub</span>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2" aria-label="Main">
          <NavLink to="/" end className={navLink}>
            {({ isActive }) => <>Home<Underline show={isActive} /></>}
          </NavLink>

          {!loading && (user ? (
            <>
              <NavLink to="/upload" className={navLink}>
                {({ isActive }) => <>Upload<Underline show={isActive} /></>}
              </NavLink>
              <NavLink to="/history" className={navLink}>
                {({ isActive }) => <>History<Underline show={isActive} /></>}
              </NavLink>
              <UserMenu />
            </>
          ) : (
            <>
              <NavLink to="/login" className={navLink}>
                {({ isActive }) => <>Log in<Underline show={isActive} /></>}
              </NavLink>
              <NavLink
                to="/register"
                className={({ isActive }) =>
                  `ml-1 rounded-full px-4 py-2 text-sm font-semibold text-white transition-colors ${
                    isActive ? 'bg-[#2c80b4]' : 'bg-slate-900 hover:bg-[#3498db]'
                  }`
                }
              >
                Sign up
              </NavLink>
            </>
          ))}
        </nav>
      </div>
    </header>
  );
};

export default Header;