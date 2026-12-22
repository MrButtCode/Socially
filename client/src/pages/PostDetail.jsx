import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api';
import PostCard from '../components/PostCard';
import { PostSkeleton } from '../components/Skeleton';

export default function PostDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setPost(null);
    setError('');
    api.get(`/posts/${id}`)
      .then(({ data }) => { if (active) setPost(data.post); })
      .catch((err) => {
        if (active) setError(err.response?.status === 404 ? 'This post no longer exists.' : 'Could not load this post. Try again.');
      });
    return () => { active = false; };
  }, [id]);

  const goBack = () => (window.history.length > 1 ? navigate(-1) : navigate('/'));

  return (
    <>
      <button className="back-btn" onClick={goBack}>← Back</button>
      {!post && !error && <PostSkeleton />}
      {error && <div className="empty"><b>{error}</b></div>}
      {post && <PostCard key={post._id} post={post} startOpen onDeleted={() => navigate('/', { replace: true })} />}
    </>
  );
}
