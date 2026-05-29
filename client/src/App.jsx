import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

import HomePage             from './pages/HomePage';
import PassItDownPage       from './pages/PassItDownPage';
import MyListingsPage       from './pages/MyListingsPage';
import InventoryPage        from './pages/InventoryPage';
import AsksPage             from './pages/AsksPage';
import ProfilePage          from './pages/ProfilePage';
import LoginPage            from './pages/LoginPage';
import RegisterPage         from './pages/RegisterPage';
import NotFoundPage         from './pages/NotFoundPage';
import ItemDetailPage       from './pages/ItemDetailPage';
import AdminDashboardPage   from './pages/AdminDashboardPage';

/**
 * Guards routes that require login.
 */
const AuthGuard = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();
  if (loading) return (
    <div className="flex flex-1 items-center justify-center">
      <div className="h-10 w-10 rounded-full border-2 border-brand-500 border-t-transparent animate-spin" />
    </div>
  );
  return isAuthenticated
    ? children
    : <Navigate to="/login" state={{ from: location }} replace />;
};

/**
 * Guards the /admin route — only isAdmin users may enter.
 */
const AdminGuard = ({ children }) => {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  const location = useLocation();
  if (loading) return (
    <div className="flex flex-1 items-center justify-center">
      <div className="h-10 w-10 rounded-full border-2 border-brand-500 border-t-transparent animate-spin" />
    </div>
  );
  if (!isAuthenticated) return <Navigate to="/login" state={{ from: location }} replace />;
  if (!isAdmin)         return <Navigate to="/" replace />;
  return children;
};

function AppRoutes() {
  const { isAdmin } = useAuth();

  // Admin gets a full-screen layout with no navbar
  if (isAdmin) {
    return (
      <Routes>
        <Route path="/admin" element={<AdminGuard><AdminDashboardPage /></AdminGuard>} />
        {/* Redirect everything else to the admin dashboard */}
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    );
  }

  return (
    <>
      <Navbar />
      <main className="flex-1 flex flex-col">
        <Routes>
          {/* Public landing page */}
          <Route path="/"         element={<HomePage />} />
          {/* /home → redirect to / */}
          <Route path="/home"     element={<Navigate to="/" replace />} />

          {/* Public auth pages */}
          <Route path="/login"    element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* PassItDown: public route with auth guard inside */}
          <Route
            path="/passitdown"
            element={
              <AuthGuard>
                <PassItDownPage />
              </AuthGuard>
            }
          />

          {/* Item detail */}
          <Route
            path="/passitdown/:id"
            element={
              <AuthGuard>
                <ItemDetailPage />
              </AuthGuard>
            }
          />

          {/* Fully protected routes */}
          <Route element={<ProtectedRoute />}>
            <Route path="/my-listings"  element={<MyListingsPage />} />
            <Route path="/inventory"    element={<InventoryPage />} />
            <Route path="/asks"         element={<AsksPage />} />
            <Route path="/profile"      element={<ProfilePage />} />
          </Route>

          {/* 404 */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
