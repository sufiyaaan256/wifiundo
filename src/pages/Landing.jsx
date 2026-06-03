import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, MapPin, Zap, Wifi, Map, Star, Heart, X } from 'lucide-react';

const UPI_ID = 'SUFIYANSALAM2006@OKSBI';
const QR_URL = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent('upi://pay?pa=' + UPI_ID + '&pn=Sufiyan Salam&cu=INR')}`;

const vibes = [
  { icon: <Wifi size={22} />, title: "crowdsourced, not corporate", desc: "real spots pinned by real people who've actually connected there. no fake listings, no sponsored placements." },
  { icon: <Map size={22} />, title: 'the whole map, one tap', desc: "full kerala map with every wifi spot marked. tap a pin, see speed, crowd, vibe — all of it." },
  { icon: <Star size={22} />, title: 'know before you go', desc: "speed rated 1 to 5 by the community. never walk into \"connected, no internet\" again." },
];

const steps = [
  { title: "open the map", desc: "explore wifi spots across kerala. zoom in on your area, or search for a city." },
  { title: "check the vibes", desc: "each spot shows speed, crowd, free/paid, password — the stuff that actually matters." },
  { title: "pin your own", desc: "found wifi somewhere? sign in and pin it for everyone else." },
];

export default function Landing() {
  const [search, setSearch] = useState('');
  const [showSupport, setShowSupport] = useState(false);
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(search.trim() ? `/map?q=${encodeURIComponent(search.trim())}` : '/map');
  };

  return (
    <>
      <motion.section
        className="hero"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
      >
        {/* glowing orbs background */}
        <div className="hero-orbs" aria-hidden="true">
          <div className="orb orb-1" />
          <div className="orb orb-2" />
          <div className="orb orb-3" />
          <div className="orb orb-4" />
          {/* curved streak */}
          <svg className="hero-streak" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M -100 200 C 300 700, 500 150, 900 800 C 1100 1000, 1300 300, 1600 400" stroke="url(#streakGrad)" strokeWidth="2.5" opacity="0.18" />
            <path d="M -100 300 C 300 800, 500 250, 900 900 C 1100 1100, 1300 400, 1600 500" stroke="url(#streakGrad2)" strokeWidth="1.5" opacity="0.12" />
            <defs>
              <linearGradient id="streakGrad" x1="0" y1="0" x2="1440" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#a855f7" />
                <stop offset="40%" stopColor="#d946ef" />
                <stop offset="70%" stopColor="#fbbf24" />
                <stop offset="100%" stopColor="#a855f7" />
              </linearGradient>
              <linearGradient id="streakGrad2" x1="0" y1="0" x2="1440" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#fbbf24" />
                <stop offset="50%" stopColor="#c026d3" />
                <stop offset="100%" stopColor="#fbbf24" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        <motion.div
          className="hero-heading"
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.15, duration: 0.6, ease: 'easeOut' }}
        >
          <h1>
            <span className="hero-wifi">WIFI</span><span className="hero-undo"><span className="hero-undo-text">ഉണ്ടോ</span></span><span className="hero-qmark">?</span>
          </h1>
        </motion.div>

        <motion.p
          className="hero-sub"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.35, duration: 0.5 }}
        >
          the one question every keralite asks.<br />
          now there's actually an <strong>answer</strong>.
        </motion.p>

        <motion.form
          className="search-bar"
          onSubmit={handleSearch}
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.5 }}
        >
          <Search size={18} style={{ marginLeft: 14, opacity: 0.35, color: '#FDE68A' }} />
          <input
            type="text"
            placeholder="kochi, kozhikode, trivandrum..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="submit" className="search-btn">search</button>
        </motion.form>

        <motion.div
          className="hero-cta-row"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.65, duration: 0.5 }}
        >
          <Link to="/map">
            <button type="button" className="cta-btn cta-primary">
              <MapPin size={17} /> explore map
            </button>
          </Link>
          <Link to="/add">
            <button type="button" className="cta-btn cta-ghost">
              <Zap size={17} /> pin a spot
            </button>
          </Link>
        </motion.div>
      </motion.section>

      {/* vibes section */}
      <section className="vibes">
        <h2>why this exists <span>tho?</span></h2>
        <p className="vibes-subtitle">
          you walk into a cafe. you sit down. you ask "wifi undo?" — this app answers that before you even walk in.
        </p>
        <div className="vibes-grid">
          {vibes.map((v, i) => (
            <div key={i} className="vibe-card">
              <span className="vibe-icon">{v.icon}</span>
              <h3>{v.title}</h3>
              <p>{v.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* how it works */}
      <section className="how-section">
        <h2>how it works</h2>
        <p className="how-subtitle">
          no logins, no manuals. just three quick steps to check or report speed.
        </p>
        <div className="how-steps">
          {steps.map((s, i) => (
            <div key={i} className="how-step">
              <div className="how-step-num">{i + 1}</div>
              <div className="how-step-text">
                <h4>{s.title}</h4>
                <p>{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <footer className="site-footer">
        <div className="footer-content">
          <div className="footer-text">
            <p>
              designed & built by <a href="https://sufiyansalaam.com" target="_blank" rel="noopener noreferrer" className="footer-link">Sufiyan Salam</a>
            </p>
            <p className="footer-sub">
              for the love of free wifi • {new Date().getFullYear()}
            </p>
          </div>
          <button className="support-btn" onClick={() => setShowSupport(true)}>
            <Heart size={15} /> support me
          </button>
        </div>
      </footer>

      {/* Support Me modal */}
      <AnimatePresence>
        {showSupport && (
          <motion.div
            className="support-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowSupport(false)}
          >
            <motion.div
              className="support-modal"
              initial={{ scale: 0.85, opacity: 0, y: 30 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.85, opacity: 0, y: 30 }}
              transition={{ type: 'spring', damping: 22, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button className="support-close" onClick={() => setShowSupport(false)}>
                <X size={20} />
              </button>

              <div className="support-header">
                <Heart size={20} className="support-heart" />
                <div>
                  <h3>Support Me</h3>
                  <p>keep wifiundo running</p>
                </div>
              </div>

              <div className="support-qr">
                <img src={QR_URL} alt="UPI QR Code" width={200} height={200} />
              </div>

              <p className="support-desc">
                scan and pay with any BHIM UPI app to support this project.
              </p>

              <div className="support-upi-id">
                {UPI_ID}
              </div>

              <p className="support-apps">
                BHIM UPI • GPay • PhonePe
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
