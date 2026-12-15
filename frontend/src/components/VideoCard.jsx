import { Link } from 'react-router-dom';
import { getDaysAgo } from '../utils/daysOfUploads';
import { formatDuration } from '../utils/formatDuration';
import Avatar from './Avatar';

export const videoGridClass = 'grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4';

export const SkeletonCard = () => (
  <div className="animate-pulse">
    <div className="aspect-video rounded-2xl bg-slate-200" />
    <div className="mt-4 flex gap-3">
      <div className="h-9 w-9 shrink-0 rounded-full bg-slate-200" />
      <div className="flex-1 space-y-2">
        <div className="h-4 w-11/12 rounded bg-slate-200" />
        <div className="h-3 w-1/2 rounded bg-slate-200" />
      </div>
    </div>
  </div>
);

const VideoCard = ({ video }) => {
  const owner = video.owner;
  return (
    <Link to={`/watch/${video._id}`} className="group block">
      <div className="relative aspect-video overflow-hidden rounded-2xl bg-slate-200 ring-1 ring-slate-900/5">
        <img
          src={video.thumbnail}
          alt={video.title}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
        />
        <span className="absolute bottom-2.5 right-2.5 rounded-md bg-slate-900/85 px-2 py-0.5 text-xs font-medium tabular-nums text-white">
          {formatDuration(video.duration)}
        </span>
      </div>
      <div className="mt-4 flex gap-3">
        <Avatar src={owner?.avatar} name={owner?.username || 'v'} className="h-9 w-9 text-xs" />
        <div className="min-w-0">
          <h2 className="line-clamp-2 text-[15px] font-semibold leading-snug text-slate-900 transition-colors group-hover:text-[#2272a6]">
            {video.title}
          </h2>
          {owner?.username && <p className="mt-1 text-sm text-slate-600">{owner.username}</p>}
          <p className="text-sm text-slate-500">
            {video.views} {video.views === 1 ? 'view' : 'views'} · {getDaysAgo(video.createdAt)}
          </p>
        </div>
      </div>
    </Link>
  );
};

export default VideoCard;