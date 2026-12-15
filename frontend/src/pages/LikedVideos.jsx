import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { errorMessage, getLikedVideos } from '../api';
import VideoCard, { SkeletonCard, videoGridClass } from '../components/VideoCard';

const LikedVideos = () => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    getLikedVideos()
      .then((res) => {
        const items = Array.isArray(res.data.data) ? res.data.data : res.data.data?.videos || [];
        // Each item may be the video itself or a like document wrapping it
        setVideos(items.map((i) => i.likedVideo ?? i.video ?? i).filter((v) => v && v._id));
      })
      .catch((err) => setError(errorMessage(err, "Couldn't load your liked videos.")))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="mb-8 text-3xl font-semibold tracking-tight text-slate-900">Liked videos</h1>

      {error ? (
        <div className="mx-auto max-w-md rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
          <p className="text-sm text-red-700">{error}</p>
          <button onClick={load} className="mt-5 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#3498db]">
            Try again
          </button>
        </div>
      ) : loading ? (
        <div className={videoGridClass}>{Array.from({ length: 4 }, (_, i) => <SkeletonCard key={i} />)}</div>
      ) : videos.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-24 text-center">
          <h2 className="text-lg font-semibold text-slate-900">No liked videos yet</h2>
          <p className="mt-1 text-sm text-slate-500">Videos you like will show up here.</p>
          <Link to="/" className="mt-5 inline-block text-sm font-semibold text-[#2272a6] hover:underline">Browse videos</Link>
        </div>
      ) : (
        <div className={videoGridClass}>{videos.map((v) => <VideoCard key={v._id} video={v} />)}</div>
      )}
    </div>
  );
};

export default LikedVideos;