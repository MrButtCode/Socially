import { useEffect, useRef, useState } from 'react';
import { createPost } from '../api/posts';
import { CATEGORIES } from '../lib/format';
import Modal from './Modal';

const MAX_IMAGE = 10 * 1024 * 1024;
const MAX_VIDEO = 50 * 1024 * 1024;
const TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'video/quicktime', 'video/webm'];

export default function Composer({ onClose, onCreated }) {
  const inputRef = useRef(null);
  const submitting = useRef(false);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [caption, setCaption] = useState('');
  const [category, setCategory] = useState('lifestyle');
  const [error, setError] = useState('');
  const [videoError, setVideoError] = useState('');
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  function clearFile() {
    setFile(null);
    setPreview('');
    setVideoError('');
    if (inputRef.current) inputRef.current.value = '';
  }

  function pick(e) {
    const chosen = e.target.files?.[0];
    if (!chosen) return;
    setError('');
    clearFile();
    if (!TYPES.includes(chosen.type)) {
      setError('Choose JPG, PNG, WEBP, GIF, MP4, MOV or WEBM.');
      return;
    }
    const isVideo = chosen.type.startsWith('video/');
    if (chosen.size === 0) return setError('This file is empty. Choose another file.');
    if (chosen.size > (isVideo ? MAX_VIDEO : MAX_IMAGE)) {
      return setError(isVideo ? 'Videos must be up to 50 MB.' : 'Images must be up to 10 MB.');
    }
    setFile(chosen);
    setPreview(URL.createObjectURL(chosen));
  }

  async function submit(e) {
    e.preventDefault();
    if (!file || videoError || submitting.current) return;
    submitting.current = true;
    setUploading(true);
    setError('');
    setProgress(0);
    const form = new FormData();
    form.append('media', file);
    form.append('caption', caption);
    form.append('category', category);
    try {
      const { data } = await createPost(form, {
        onUploadProgress: (event) => {
          if (event.total) setProgress(Math.round((event.loaded * 100) / event.total));
        },
      });
      onCreated(data.post);
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed. Check your connection and try again.');
      setUploading(false);
      submitting.current = false;
    }
  }

  const isVideo = file?.type.startsWith('video/');
  return (
    <Modal title="Create post" onClose={onClose} busy={uploading} wide>
      <form onSubmit={submit}>
        <input ref={inputRef} name="media" type="file" accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/quicktime,video/webm" onChange={pick} hidden />
        {!file ? (
          <button type="button" className="drop" onClick={() => inputRef.current.click()}>
            <b>Choose a photo or video</b>
            <small>Images up to 10 MB. Videos up to 50 MB and 90 seconds become Reels.</small>
          </button>
        ) : (
          <div className="preview-wrap">
            {isVideo ? <video key={preview} className="preview" src={preview} controls playsInline preload="metadata"
              onLoadedMetadata={(e) => setVideoError(Number.isFinite(e.currentTarget.duration) && e.currentTarget.duration > 90 ? 'Videos must be 90 seconds or shorter.' : '')} />
              : <img className="preview" src={preview} alt="Selected image preview" />}
            <small className="selected-file">{file.name}</small>
            {!uploading && <button type="button" className="secondary" onClick={() => { clearFile(); setError(''); }}>Choose another</button>}
          </div>
        )}
        <label className="field-label" htmlFor="composer-caption">Caption</label>
        <textarea id="composer-caption" value={caption} maxLength={500} disabled={uploading} placeholder="Write a caption. Add #hashtags so people can find it." onChange={(e) => setCaption(e.target.value)} />
        <div className="char-count">{caption.length}/500</div>
        <label className="field-label" htmlFor="composer-category">Category</label>
        <select id="composer-category" value={category} disabled={uploading} onChange={(e) => setCategory(e.target.value)}>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        {(videoError || error) && <div className="auth-error" role="alert">{videoError || error}</div>}
        {uploading && <div className="progress-wrap">
          <progress className="upload-progress" value={progress} max="100" aria-label="Upload progress" />
          <small role="status">{progress < 100 ? `Uploading ${progress}%` : 'Processing your media...'}</small>
        </div>}
        <div className="modal-actions">
          <button type="button" className="secondary" onClick={onClose} disabled={uploading}>Cancel</button>
          <button type="submit" className="primary" disabled={!file || !!videoError || uploading}>{uploading ? 'Posting...' : 'Post'}</button>
        </div>
      </form>
    </Modal>
  );
}
