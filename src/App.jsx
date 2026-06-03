import { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Landing from './pages/Landing';

const MapPage = lazy(() => import('./pages/MapPage'));
const AddSpot = lazy(() => import('./pages/AddSpot'));

// A simple loading fallback that matches the app's dark theme
const PageLoader = () => (
  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: 'var(--bg)', color: 'var(--cream)' }}>
    <span style={{ fontFamily: 'Sora', fontWeight: 600, animation: 'pulse 1.5s infinite' }}>loading map...</span>
  </div>
);

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Landing />} />
        <Route path="/map" element={
          <Suspense fallback={<PageLoader />}>
            <MapPage />
          </Suspense>
        } />
        <Route path="/add" element={
          <Suspense fallback={<PageLoader />}>
            <AddSpot />
          </Suspense>
        } />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Navbar />
        <AnimatedRoutes />
        <Toaster
          position="bottom-center"
          toastOptions={{
            style: {
              background: '#1A1035',
              color: '#FFF8E7',
              border: '2px solid #2D1B69',
              borderRadius: '99px',
              fontFamily: "'Sora', sans-serif",
              fontWeight: 600,
              fontSize: '0.85rem',
              padding: '10px 20px',
            },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  );
}
