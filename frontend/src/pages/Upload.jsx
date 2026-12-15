import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { errorMessage } from '../api';
import { Field, ErrorMessage, inputClass, buttonClass, fileClass } from '../components/AuthCard';

const formatSize = (bytes) => `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

const Upload = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', description: '' });
  const [video, setVideo] = useState(null);
  const [thumbnail, setThumbnail] = useState(null);
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const thumbPreview = useMemo(() => (thumbnail ? URL.createObjectURL(thumbnail) : null), [thumbnail]);
  useEffect(() => () => thumbPreview && URL.revokeObjectURL(thumbPreview), [thumbPreview]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setProgress(0);

    try {
      const data = new FormData();
      data.append('title', form.title);
      data.append('description', form.description);
      data.append('videoFile', video);
      data.append('thumbnail', thumbnail);

      await axios.post('/api/v1/videos', data, {
        withCredentials: true,
        onUploadProgress: (ev) => ev.total && setProgress(Math.round((ev.loaded * 100) / ev.total)),
      });
      navigate('/');
    } catch (err) {
      setError(errorMessage(err, 'Upload failed. Please try again.'));
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Upload video</h1>
      <p className="mt-2 text-sm text-slate-500">Add a video, a thumbnail and a few details.</p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <Field label="Title" id="title">
          <input id="title" name="title" value={form.title} onChange={handleChange}
            className={inputClass} placeholder="Give your video a title" required />
        </Field>

        <Field label="Description" id="description">
          <textarea id="description" name="description" rows={4} value={form.description}
            onChange={handleChange} className={`${inputClass} resize-y`}
            placeholder="What is this video about?" required />
        </Field>

        <Field label="Video file" id="videoFile">
          <input id="videoFile" type="file" accept="video/*" className={fileClass}
            onChange={(e) => setVideo(e.target.files[0] || null)} required />
          {video && <p className="mt-2 text-xs text-slate-500">{video.name} · {formatSize(video.size)}</p>}
        </Field>

        <Field label="Thumbnail" id="thumbnail">
          <div className="flex items-center gap-4">
            <div className="aspect-video w-36 shrink-0 overflow-hidden rounded-xl bg-slate-100 ring-1 ring-slate-200">
              {thumbPreview && <img src={thumbPreview} alt="Thumbnail preview" className="h-full w-full object-cover" />}
            </div>
            <input id="thumbnail" type="file" accept="image/*" className={fileClass}
              onChange={(e) => setThumbnail(e.target.files[0] || null)} required />
          </div>
        </Field>

        {loading && (
          <div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full rounded-full bg-[#3498db] transition-all" style={{ width: `${progress}%` }} />
            </div>
            <p className="mt-2 text-xs text-slate-500">
              {progress < 100 ? `Uploading… ${progress}%` : 'Processing on the server, this can take a minute…'}
            </p>
          </div>
        )}

        <ErrorMessage>{error}</ErrorMessage>
        <button type="submit" disabled={loading} className={buttonClass}>
          {loading ? 'Uploading…' : 'Publish video'}
        </button>
      </form>
    </div>
  );
};

export default Upload;