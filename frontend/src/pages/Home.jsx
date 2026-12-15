import axios from 'axios';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../Context/AuthContext';
import VideoCard, { SkeletonCard, videoGridClass } from '../components/VideoCard';

const icons = {
  channel: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </>
  ),
  history: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
    </>
  ),
};

const QuickLink = ({ to, icon, children }) => (
  <Link
    to={to}
    className="flex items-center gap-2 rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-[#3498db] hover:text-[#2272a6]"
  >
    <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {icons[icon]}
    </svg>
    {children}
  </Link>
);

const Home = () => {
  const { user } = useAuth();
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadVideos = useCallback(() => {
    setLoading(true);
    setError(null);
    axios
      .get('/api/v1/videos')
      .then((res) => setVideos(res.data.data.videos))
      .catch((err) =>
        setError(err.response?.data?.message || "Couldn't load videos. Check your connection and try again.")
      )
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadVideos();
  }, [loadVideos]);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Latest videos</h1>
          {!loading && !error && videos.length > 0 && (
            <p className="mt-1 text-sm text-slate-500">{videos.length} videos</p>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {user && <QuickLink to={`/c/${user.username}`} icon="channel">Your channel</QuickLink>}
          <QuickLink to="/history" icon="history">Watch history</QuickLink>
          <QuickLink to="/settings" icon="settings">Settings</QuickLink>
        </div>
      </div>

      {error ? (
        <div className="mx-auto max-w-md rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
          <p className="text-sm text-red-700">{error}</p>
          <button
            onClick={loadVideos}
            className="mt-5 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#3498db]"
          >
            Try again
          </button>
        </div>
      ) : loading ? (
        <div className={videoGridClass}>{Array.from({ length: 8 }, (_, i) => <SkeletonCard key={i} />)}</div>
      ) : videos.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-24 text-center">
          <h2 className="text-lg font-semibold text-slate-900">No videos yet</h2>
          <p className="mt-1 text-sm text-slate-500">Uploaded videos will show up here.</p>
        </div>
      ) : (
        <div className={videoGridClass}>{videos.map((v) => <VideoCard key={v._id} video={v} />)}</div>
      )}
    </div>
  );
};

export default Home;