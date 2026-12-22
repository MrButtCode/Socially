import { useEffect, useRef, useState } from 'react';
import api from '../api';
import { CATEGORIES } from '../lib/format';
import Modal from './Modal';

const MAX_IMAGE = 10 * 1024 * 1024;
const MAX_VIDEO = 50 * 1024 * 1024;

export default function Composer({ onClose, onCreated }) {
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [caption, setCaption] = useState('');
  const [category, setCategory] = useState('lifestyle');
  const [error, setError] = useState('');
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  function pick(e) {
    const chosen = e.target.files?.[0];
    if (!chosen) return;
    const isVideo = chosen.type.startsWith('video/');
    const isImage = chosen.type.startsWith('image/');
    if (!isVideo && !isImage) return setError('Choose an image (JPG, PNG, WEBP, GIF) or a video (MP4, MOV, WEBM).');
    if (isVideo && chosen.size > MAX_VIDEO) return setError('Videos must be under 50 MB and 90 seconds.');
    if (isImage && chosen.size > MAX_IMAGE) return setError('Images must be under 10 MB.');
    setError('');
    setFile(chosen);
    setPreview(URL.createObjectURL(chosen));
  }

  async function submit(e) {
    e.preventDefault();
    if (!file || uploading) return;
    setUploading(true);
    setError('');
    setProgress(0);
    const form = new FormData();
    form.append('media', file); // the field name must be "media"
    form.append('caption', caption);
    form.append('category', category);
    try {
      const { data } = await api.post('/posts', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (event) => {
          if (event.total) setProgress(Math.round((event.loaded * 100) / event.total));
        },
      });
      onCreated(data.post);
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed. Check your connection and try again.');
      setUploading(false);
    }
  }

  const isVideo = file?.type.startsWith('video/');

  return (
    <Modal title="Create post" onClose={uploading ? () => {} : onClose} wide>
      <form onSubmit={submit}>
        <input ref={inputRef} type="file" accept="image/*,video/*" onChange={pick} hidden />
        {!file ? (
          <button type="button" className="drop" onClick={() => inputRef.current.click()}>
            <b>Choose a photo or video</b>
            <small>Images up to 10 MB. Videos up to 50 MB and 90 seconds become Reels.</small>
          </button>
        ) : (
          <div className="preview-wrap">
            {isVideo ? <video className="preview" src={preview} controls playsInline /> : <img className="preview" src={preview} alt="Preview" />}
            {!uploading && <button type="button" className="secondary" onClick={() => { setFile(null); setPreview(''); }}>Choose another</button>}
          </div>
        )}

        <label className="field-label" htmlFor="composer-caption">Caption</label>
        <textarea
          id="composer-caption"
          value={caption}
          maxLength={500}
          placeholder="Write a caption. Add #hashtags so people can find it."
          onChange={(e) => setCaption(e.target.value)}
        />
        <div className="char-count">{caption.length}/500</div>

        <label className="field-label" htmlFor="composer-category">Category</label>
        <select id="composer-category" value={category} onChange={(e) => setCategory(e.target.value)}>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>

        {error && <div className="auth-error" role="alert">{error}</div>}

        {uploading && (
          <div className="progress-wrap">
            <div className="progress"><div style={{ width: `${progress}%` }} /></div>
            <small>{progress < 100 ? `Uploading ${progress}%` : 'Processing your media...'}</small>
          </div>
        )}

        <div className="modal-actions">
          <button type="button" className="secondary" onClick={onClose} disabled={uploading}>Cancel</button>
          <button type="submit" className="primary" disabled={!file || uploading}>{uploading ? 'Posting...' : 'Post'}</button>
        </div>
      </form>
    </Modal>
  );
}
