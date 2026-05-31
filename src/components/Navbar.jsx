import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { LogOut, Plus, Map } from 'lucide-react';

export default function Navbar() {
  const { user, signInWithGoogle, logout } = useAuth();
  const location = useLocation();

  return (
    <motion.nav
      className="navbar"
      initial={{ y: -70 }}
      animate={{ y: 0 }}
      transition={{ type: 'spring', stiffness: 120, damping: 18, bounce: 0.4 }}
    >
      <Link to="/" className="navbar-logo">
        <span className="hero-wifi">WIFI</span>
        <span className="hero-undo"><span className="hero-undo-text">ഉണ്ടോ</span></span>
        <span className="hero-qmark">?</span>
      </Link>

      <div className="navbar-links">
        {location.pathname !== '/map' && (
          <Link to="/map">
            <button className="nav-btn"><Map size={15} /> <span className="nav-text">map</span></button>
          </Link>
        )}

        {user && (
          <Link to="/add">
            <button className="nav-btn"><Plus size={15} /> <span className="nav-text">add</span></button>
          </Link>
        )}

        {user ? (
          <div className="nav-user">
            <span className="nav-text" style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--cream)' }}>
              {user.displayName?.split(' ')[0]}
            </span>
            <img src={user.photoURL} alt="" className="nav-avatar" referrerPolicy="no-referrer" />
            <button className="nav-btn" onClick={logout} title="sign out">
              <LogOut size={15} />
            </button>
          </div>
        ) : (
          <button className="nav-btn nav-btn-primary" onClick={signInWithGoogle}>
            sign in
          </button>
        )}
      </div>
    </motion.nav>
  );
}
