import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Loader from './Loader';
export default function ProtectedRoute() { const { user, initializing } = useAuth(); const location = useLocation(); if (initializing) return <Loader label="Checking your session..." />; return user ? <Outlet /> : <Navigate to="/login" replace state={{ from: location }} />; }
