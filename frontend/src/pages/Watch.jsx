import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import axios from 'axios';
import { errorMessage, toggleVideoLike } from '../api';
import Avatar from '../components/Avatar';
import Comments from '../components/Comments';
import { getDaysAgo } from '../utils/daysOfUploads';

const Watch = () => {
  const { videoId } = useParams();
  const [video, setVideo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expanded, setExpanded] = useState(false);
  const [like, setLike] = useState({ liked: false, count: 0 });

  useEffect(() => {
    setLoading(true);
    setError(null);
    setExpanded(false);
    axios
      .get(`/api/v1/videos/${videoId}`, { withCredentials: true })
      .then((res) => {
        const d = res.data.data;
        const v = Array.isArray(d) ? d[0] : d?.video ?? d;
        setVideo(v);
        setLike({ liked: !!v?.isLiked, count: v?.likesCount ?? 0 });
      })
      .catch((err) => setError(errorMessage(err, "We couldn't load this video.")))
      .finally(() => setLoading(false));
  }, [videoId]);

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-5xl animate-pulse px-4 py-8 sm:px-6">
        <div className="aspect-video rounded-2xl bg-slate-200" />
        <div className="mt-5 h-6 w-2/3 rounded bg-slate-200" />
        <div className="mt-3 h-4 w-1/3 rounded bg-slate-200" />
      </div>
    );
  }

  if (error || !video) {
    return (
      <div className="mx-auto my-24 max-w-md text-center">
        <h1 className="text-xl font-semibold text-slate-900">Video unavailable</h1>
        <p className="mt-2 text-sm text-slate-500">{error}</p>
        <Link to="/" className="mt-6 inline-block text-sm font-semibold text-[#2272a6] hover:underline">Back to home</Link>
      </div>
    );
  }

  const handleLike = async () => {
    const prev = like;
    setLike({ liked: !prev.liked, count: prev.count + (prev.liked ? -1 : 1) });
    try {
      const res = await toggleVideoLike(video._id);
      const d = res.data.data;
      if (d && typeof d.isLiked === 'boolean') setLike({ liked: d.isLiked, count: d.likesCount ?? prev.count });
    } catch {
      setLike(prev);
    }
  };

  const owner = typeof video.owner === 'object' ? video.owner : null;
  const longDescription = (video.description || '').length > 160;

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
      <div className="aspect-video w-full overflow-hidden rounded-2xl bg-black shadow-sm">
        <video
          key={video._id}
          src={video.videoFile}
          poster={video.thumbnail}
          controls
          autoPlay
          playsInline
          className="h-full w-full"
        />
      </div>

      <h1 className="mt-5 text-2xl font-semibold tracking-tight text-slate-900">{video.title}</h1>
      <p className="mt-1 text-sm text-slate-500">
        {video.views} {video.views === 1 ? 'view' : 'views'} · {getDaysAgo(video.createdAt)}
      </p>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
        {owner ? (
          <Link to={`/c/${owner.username}`} className="flex items-center gap-3">
            <Avatar src={owner.avatar} name={owner.fullName || owner.username} className="h-11 w-11 text-sm" />
            <div>
              <p className="text-sm font-semibold text-slate-900 hover:text-[#2272a6]">{owner.fullName || owner.username}</p>
              <p className="text-xs text-slate-500">@{owner.username}</p>
            </div>
          </Link>
        ) : (
          <span />
        )}

        <button
          onClick={handleLike}
          aria-pressed={like.liked}
          className={`flex items-center gap-2 rounded-full border px-5 py-2 text-sm font-semibold transition ${
            like.liked
              ? 'border-[#3498db] bg-[#3498db]/10 text-[#2272a6]'
              : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400'
          }`}
        >
          <svg viewBox="0 0 24 24" className={`h-4 w-4 stroke-current ${like.liked ? 'fill-current' : 'fill-none'}`} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M7 10v11H3V10h4zm0 0l4-8a2 2 0 0 1 2 2v4h6.5a2 2 0 0 1 2 2.3l-1.3 7a2 2 0 0 1-2 1.7H7" />
          </svg>
          {like.liked ? 'Liked' : 'Like'} · {like.count}
        </button>
      </div>

      {video.description && (
        <div className="mt-6 rounded-2xl bg-slate-100 p-4 sm:p-5">
          <p className={`whitespace-pre-wrap text-sm leading-relaxed text-slate-700 ${expanded ? '' : 'line-clamp-3'}`}>
            {video.description}
          </p>
          {longDescription && (
            <button
              onClick={() => setExpanded((e) => !e)}
              className="mt-2 text-sm font-semibold text-slate-900 hover:underline"
            >
              {expanded ? 'Show less' : 'Show more'}
            </button>
          )}
        </div>
      )}

      <Comments videoId={video._id} />
    </div>
  );
};

export default Watch;