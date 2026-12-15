import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import api, { ENDPOINTS, errorMessage, toggleSubscription } from '../api';
import { useAuth } from '../context/AuthContext';
import Avatar from '../components/Avatar';
import VideoCard, { SkeletonCard, videoGridClass } from '../components/VideoCard';

const Stat = ({ value, label }) => (
  <div>
    <p className="text-xl font-semibold tabular-nums text-slate-900">{value}</p>
    <p className="text-sm text-slate-500">{label}</p>
  </div>
);

const OwnedVideo = ({ video, onDeleted }) => {
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState(null);

  const handleDelete = async () => {
    setDeleting(true);
    setError(null);
    try {
      await axios.delete(`/api/v1/videos/${video._id}`, { withCredentials: true });
      onDeleted(video._id);
    } catch (err) {
      setError(errorMessage(err, "Couldn't delete this video."));
      setDeleting(false);
      setConfirming(false);
    }
  };

  return (
    <div className="relative">
      <VideoCard video={video} />

      {confirming ? (
        <div className="absolute inset-x-0 top-0 flex aspect-video flex-col items-center justify-center gap-3 rounded-2xl bg-slate-900/85 p-4 text-center">
          <p className="text-sm font-medium text-white">Delete this video?</p>
          <div className="flex gap-2">
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="rounded-full bg-red-600 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
            >
              {deleting ? 'Deleting…' : 'Delete'}
            </button>
            <button
              onClick={() => setConfirming(false)}
              disabled={deleting}
              className="rounded-full bg-white/15 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-white/25"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setConfirming(true)}
          aria-label="Delete video"
          className="absolute right-2.5 top-2.5 rounded-full bg-white/90 p-2 text-slate-700 shadow transition hover:bg-red-600 hover:text-white"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 6h18" />
            <path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" />
            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
            <path d="M10 11v6M14 11v6" />
          </svg>
        </button>
      )}

      {error && <p role="alert" className="mt-2 text-xs text-red-700">{error}</p>}
    </div>
  );
};

const Channel = () => {
  const { username } = useParams();
  const { user } = useAuth();
  const [channel, setChannel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [subBusy, setSubBusy] = useState(false);
  const [subError, setSubError] = useState(null);
  const [videos, setVideos] = useState([]);
  const [videosLoading, setVideosLoading] = useState(true);
  const [videosError, setVideosError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    setError(null);
    api
      .get(ENDPOINTS.channel(username))
      .then((res) => setChannel(res.data.data))
      .catch((err) => setError(errorMessage(err, "We couldn't find that channel.")))
      .finally(() => setLoading(false));
  }, [username]);

  const channelId = channel?._id;
  useEffect(() => {
    if (!channelId) return;
    setVideosLoading(true);
    setVideosError(null);
    axios
      .get('/api/v1/videos', { params: { userId: channelId, limit: 50 }, withCredentials: true })
      .then((res) => setVideos(res.data.data.videos || []))
      .catch((err) => setVideosError(errorMessage(err, "Couldn't load this channel's videos.")))
      .finally(() => setVideosLoading(false));
  }, [channelId]);

  const handleSubscribe = async () => {
    if (!user) return navigate('/login', { state: { from: { pathname: `/c/${username}` } } });
    setSubBusy(true);
    setSubError(null);
    try {
      await toggleSubscription(channel._id);
      setChannel((c) => ({
        ...c,
        isSuscribed: !c.isSuscribed,
        suscribersCount: (c.suscribersCount ?? 0) + (c.isSuscribed ? -1 : 1),
      }));
    } catch (err) {
      setSubError(errorMessage(err, "Couldn't update your subscription."));
    } finally {
      setSubBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-5xl animate-pulse px-4 py-8 sm:px-6">
        <div className="h-40 rounded-2xl bg-slate-200 sm:h-56" />
        <div className="-mt-12 ml-6 h-24 w-24 rounded-full bg-slate-300 ring-4 ring-slate-50" />
      </div>
    );
  }

  if (error || !channel) {
    return (
      <div className="mx-auto my-24 max-w-md text-center">
        <h1 className="text-xl font-semibold text-slate-900">Channel not found</h1>
        <p className="mt-2 text-sm text-slate-500">{error}</p>
        <Link to="/" className="mt-6 inline-block text-sm font-semibold text-[#2272a6] hover:underline">Back to home</Link>
      </div>
    );
  }

  const isOwner = user?.username === channel.username;

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
      <div className="h-40 overflow-hidden rounded-2xl bg-slate-200 ring-1 ring-slate-900/5 sm:h-56">
        {channel.coverImage && <img src={channel.coverImage} alt="" className="h-full w-full object-cover" />}
      </div>

      <div className="flex flex-col gap-6 px-2 sm:flex-row sm:items-end sm:justify-between sm:px-6">
        <div className="-mt-12 flex items-end gap-5">
          <Avatar src={channel.avatar} name={channel.fullName} className="h-24 w-24 text-3xl ring-4 ring-slate-50" />
          <div className="pb-1">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{channel.fullName}</h1>
            <p className="text-sm text-slate-500">@{channel.username}</p>
          </div>
        </div>

        {isOwner ? (
          <div className="flex flex-wrap gap-3 self-start sm:self-auto">
            <Link to="/upload" className="rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#3498db]">
              Upload video
            </Link>
            <Link to="/settings" className="rounded-full border border-slate-300 bg-white px-5 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-400">
              Edit profile
            </Link>
          </div>
        ) : (
          channel._id && (
            <div className="self-start sm:self-auto">
              <button
                onClick={handleSubscribe}
                disabled={subBusy}
                className={`rounded-full px-6 py-2 text-sm font-semibold transition disabled:opacity-60 ${
                  channel.isSuscribed
                    ? 'border border-slate-300 bg-white text-slate-700 hover:border-red-300 hover:text-red-600'
                    : 'bg-slate-900 text-white hover:bg-[#3498db]'
                }`}
              >
                {channel.isSuscribed ? 'Subscribed' : 'Subscribe'}
              </button>
              {subError && <p role="alert" className="mt-2 text-xs text-red-700">{subError}</p>}
            </div>
          )
        )}
      </div>

      <div className="mt-8 flex gap-10 border-t border-slate-200 px-2 pt-6 sm:px-6">
        <Stat value={channel.suscribersCount ?? 0} label="Subscribers" />
        <Stat value={channel.chanelSuscribedToCount ?? 0} label="Subscribed to" />
      </div>

      <section className="mt-10 px-2 sm:px-6" aria-label="Videos">
        <h2 className="mb-6 text-lg font-semibold text-slate-900">
          Videos{!videosLoading && !videosError && <span className="ml-2 text-sm font-normal text-slate-500">{videos.length}</span>}
        </h2>

        {videosError ? (
          <p className="text-sm text-red-700">{videosError}</p>
        ) : videosLoading ? (
          <div className={videoGridClass}>{[0, 1, 2].map((i) => <SkeletonCard key={i} />)}</div>
        ) : videos.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
            <p className="text-sm text-slate-500">
              {isOwner ? "You haven't uploaded any videos yet." : 'No videos on this channel yet.'}
            </p>
            {isOwner && (
              <Link to="/upload" className="mt-3 inline-block text-sm font-semibold text-[#2272a6] hover:underline">
                Upload your first video
              </Link>
            )}
          </div>
        ) : (
          <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {videos.map((v) =>
              isOwner ? (
                <OwnedVideo key={v._id} video={v} onDeleted={(id) => setVideos((list) => list.filter((x) => x._id !== id))} />
              ) : (
                <VideoCard key={v._id} video={v} />
              )
            )}
          </div>
        )}
      </section>
    </div>
  );
};

export default Channel;