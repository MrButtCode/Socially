import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function GuestRoute() {
  const { token, loading } = useAuth();
  if (loading) return <div className="loading-screen">Loading...</div>;
  return token ? <Navigate to="/" replace /> : <Outlet />;
}
