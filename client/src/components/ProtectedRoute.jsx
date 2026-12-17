import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute() {
  const { token, loading } = useAuth();
  if (loading) return <div className="loading-screen">Loading your Socially account...</div>;
  return token ? <Outlet /> : <Navigate to="/login" replace />;
}
