import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { errorMessage, toggleCommentLike } from '../api';
import { useAuth } from '../Context/AuthContext';
import Avatar from './Avatar';

const timeAgo = (date) => {
  const seconds = Math.max(1, Math.floor((Date.now() - new Date(date).getTime()) / 1000));
  const units = [['year', 31536000], ['month', 2592000], ['day', 86400], ['hour', 3600], ['minute', 60]];
  for (const [name, secs] of units) {
    const n = Math.floor(seconds / secs);
    if (n >= 1) return `${n} ${name}${n > 1 ? 's' : ''} ago`;
  }
  return 'just now';
};

const Comment = ({ comment, isOwn, onDeleted }) => {
  const [like, setLike] = useState({ liked: !!comment.isLiked, count: comment.likecount ?? 0 });
  const [content, setContent] = useState(comment.content);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(comment.content);
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState(null);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);
  const owner = comment.owner || {};

  const handleLike = async () => {
    const prev = like;
    const optimistic = { liked: !prev.liked, count: prev.count + (prev.liked ? -1 : 1) };
    setLike(optimistic);
    try {
      const res = await toggleCommentLike(comment._id);
      const d = res.data.data;
      if (d && typeof d.isLiked === 'boolean') {
        setLike({ liked: d.isLiked, count: typeof d.likesCount === 'number' ? d.likesCount : optimistic.count });
      }
    } catch {
      setLike(prev);
    }
  };

  const startEdit = () => {
    setDraft(content);
    setEditError(null);
    setConfirming(false);
    setEditing(true);
  };

  const handleSave = async () => {
    const next = draft.trim();
    if (!next) return;
    setSaving(true);
    setEditError(null);
    try {
      const res = await axios.patch(
        `/api/v1/comments/c/${comment._id}`,
        { newContent: next },
        { withCredentials: true }
      );
      setContent(res.data.data?.content ?? next);
      setEditing(false);
    } catch (err) {
      setEditError(errorMessage(err, "Couldn't save your changes."));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    setDeleteError(null);
    try {
      await axios.delete(`/api/v1/comments/c/${comment._id}`, { withCredentials: true });
      onDeleted(comment._id);
    } catch (err) {
      setDeleteError(errorMessage(err, "Couldn't delete this comment."));
      setDeleting(false);
      setConfirming(false);
    }
  };

  const smallBtn = 'rounded-full px-2.5 py-1 text-xs font-medium text-slate-500 transition hover:bg-slate-100';

  return (
    <li className="flex gap-3">
      <Link to={`/c/${owner.username}`}>
        <Avatar src={owner.avatar} name={owner.fullName || owner.username} className="h-9 w-9 text-xs" />
      </Link>
      <div className="min-w-0 flex-1">
        <p className="text-sm">
          <Link to={`/c/${owner.username}`} className="font-semibold text-slate-900 hover:text-[#2272a6]">
            @{owner.username}
          </Link>
          <span className="ml-2 text-xs text-slate-500">{timeAgo(comment.createdAt)}</span>
        </p>

        {editing ? (
          <div className="mt-2">
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={2}
              autoFocus
              className="block w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 transition focus:border-[#3498db] focus:outline-none focus:ring-4 focus:ring-[#3498db]/15"
            />
            {editError && <p role="alert" className="mt-2 text-xs text-red-700">{editError}</p>}
            <div className="mt-2 flex justify-end gap-2">
              <button onClick={() => setEditing(false)} disabled={saving} className={smallBtn}>Cancel</button>
              <button
                onClick={handleSave}
                disabled={saving || !draft.trim() || draft.trim() === content}
                className="rounded-full bg-slate-900 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[#3498db] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-slate-900"
              >
                {saving ? 'Saving…' : 'Save'}
              </button>
            </div>
          </div>
        ) : (
          <>
            <p className="mt-1 whitespace-pre-wrap break-words text-sm text-slate-700">{content}</p>

            <div className="mt-2 flex flex-wrap items-center gap-1">
              <button
                onClick={handleLike}
                aria-pressed={like.liked}
                className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition ${
                  like.liked ? 'bg-[#3498db]/10 text-[#2272a6]' : 'text-slate-500 hover:bg-slate-100'
                }`}
              >
                <svg viewBox="0 0 24 24" className={`h-3.5 w-3.5 stroke-current ${like.liked ? 'fill-current' : 'fill-none'}`} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M7 10v11H3V10h4zm0 0l4-8a2 2 0 0 1 2 2v4h6.5a2 2 0 0 1 2 2.3l-1.3 7a2 2 0 0 1-2 1.7H7" />
                </svg>
                {like.count}
              </button>

              {isOwn && !confirming && (
                <button onClick={startEdit} className={smallBtn}>Edit</button>
              )}

              {isOwn && (confirming ? (
                <span className="flex items-center gap-1 text-xs">
                  <span className="px-1 text-slate-500">Delete this comment?</span>
                  <button
                    onClick={handleDelete}
                    disabled={deleting}
                    className="rounded-full bg-red-600 px-3 py-1 font-medium text-white transition hover:bg-red-700 disabled:opacity-60"
                  >
                    {deleting ? 'Deleting…' : 'Delete'}
                  </button>
                  <button onClick={() => setConfirming(false)} disabled={deleting} className={smallBtn}>Cancel</button>
                </span>
              ) : (
                <button onClick={() => setConfirming(true)} className={`${smallBtn} hover:text-red-600`}>Delete</button>
              ))}
            </div>
            {deleteError && <p role="alert" className="mt-1 text-xs text-red-700">{deleteError}</p>}
          </>
        )}
      </div>
    </li>
  );
};

const Comments = ({ videoId }) => {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [text, setText] = useState('');
  const [posting, setPosting] = useState(false);
  const [postError, setPostError] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    axios
      .get(`/api/v1/comments/${videoId}`, { params: { limit: 50 }, withCredentials: true })
      .then((res) => setComments(res.data.data || []))
      .catch((err) => setError(errorMessage(err, "Couldn't load comments.")))
      .finally(() => setLoading(false));
  }, [videoId]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const content = text.trim();
    if (!content) return;
    setPosting(true);
    setPostError(null);
    try {
      const res = await axios.post(`/api/v1/comments/${videoId}`, { content }, { withCredentials: true });
      const saved = res.data.data;
      setComments((c) => [
        {
          ...saved,
          likecount: 0,
          isLiked: false,
          owner: { _id: user._id, username: user.username, fullName: user.fullName, avatar: user.avatar },
        },
        ...c,
      ]);
      setText('');
    } catch (err) {
      setPostError(errorMessage(err, "Couldn't post your comment."));
    } finally {
      setPosting(false);
    }
  };

  return (
    <section className="mt-10" aria-label="Comments">
      <h2 className="text-lg font-semibold text-slate-900">
        {comments.length} {comments.length === 1 ? 'comment' : 'comments'}
      </h2>

      <form onSubmit={handleSubmit} className="mt-5 flex gap-3">
        <Avatar src={user?.avatar} name={user?.fullName} className="h-9 w-9 text-xs" />
        <div className="flex-1">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={2}
            placeholder="Add a comment…"
            className="block w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-[#3498db] focus:outline-none focus:ring-4 focus:ring-[#3498db]/15"
          />
          {postError && <p role="alert" className="mt-2 text-xs text-red-700">{postError}</p>}
          <div className="mt-2 flex justify-end">
            <button
              type="submit"
              disabled={posting || !text.trim()}
              className="rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#3498db] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-slate-900"
            >
              {posting ? 'Posting…' : 'Comment'}
            </button>
          </div>
        </div>
      </form>

      <div className="mt-6">
        {error ? (
          <p className="text-sm text-red-700">
            {error}{' '}
            <button onClick={load} className="font-semibold underline">Try again</button>
          </p>
        ) : loading ? (
          <div className="animate-pulse space-y-5">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex gap-3">
                <div className="h-9 w-9 rounded-full bg-slate-200" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-1/4 rounded bg-slate-200" />
                  <div className="h-3 w-3/4 rounded bg-slate-200" />
                </div>
              </div>
            ))}
          </div>
        ) : comments.length === 0 ? (
          <p className="text-sm text-slate-500">No comments yet. Be the first to comment.</p>
        ) : (
          <ul className="space-y-6">
            {comments.map((c) => (
              <Comment
                key={c._id}
                comment={c}
                isOwn={!!user && String(c.owner?._id) === String(user._id)}
                onDeleted={(id) => setComments((list) => list.filter((x) => x._id !== id))}
              />
            ))}
          </ul>
        )}
      </div>
    </section>
  );
};

export default Comments;