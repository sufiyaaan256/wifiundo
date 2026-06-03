import { useState, useCallback, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { collection, addDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { motion } from 'framer-motion';
import { Wifi, Navigation, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';

const KERALA_CENTER = { lat: 10.8505, lng: 76.2711 };

const pickerIcon = L.divIcon({
  className: 'custom-wifi-leaflet-icon',
  html: `
    <div class="leaflet-marker-glow" style="filter: drop-shadow(0 0 6px #FBBF24);">
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#FBBF24" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <path d="M5 12.55a11 11 0 0 1 14.08 0"></path>
        <path d="M1.42 9a16 16 0 0 1 21.16 0"></path>
        <path d="M8.53 16.11a6 6 0 0 1 6.95 0"></path>
        <line x1="12" y1="20" x2="12.01" y2="20" stroke-width="3"></line>
      </svg>
    </div>
  `,
  iconSize: [32, 32],
  iconAnchor: [16, 20],
});

function ChangeMapView({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView([center.lat, center.lng], 14);
    }
  }, [center, map]);
  return null;
}

function MapEventsHandler({ onMapClick }) {
  useMapEvents({
    click(e) {
      onMapClick(e);
    },
  });
  return null;
}

export default function AddSpot() {
  const { user, signInWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [submitting, setSubmitting] = useState(false);

  const paramLat = searchParams.get('lat');
  const paramLng = searchParams.get('lng');
  const initialLat = paramLat ? parseFloat(paramLat) : KERALA_CENTER.lat;
  const initialLng = paramLng ? parseFloat(paramLng) : KERALA_CENTER.lng;

  const [form, setForm] = useState({
    name: '', speed: 0, crowd: '', hasPassword: null, isFree: null, notes: '',
    lat: initialLat, lng: initialLng,
  });
  const [mapCenter, setMapCenter] = useState({ lat: initialLat, lng: initialLng });

  useEffect(() => {
    if (paramLat && paramLng) return;
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const latLng = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          setMapCenter(latLng);
          setForm((prev) => ({ ...prev, ...latLng }));
        },
        (err) => console.log('Geolocation error:', err)
      );
    }
  }, [paramLat, paramLng]);

  const handleMapClick = useCallback((e) => {
    if (e.latlng) {
      setForm((prev) => ({ ...prev, lat: e.latlng.lat, lng: e.latlng.lng }));
    }
  }, []);

  const handleDetectLocation = () => {
    if (!navigator.geolocation) { toast.error('geolocation not supported'); return; }
    toast('detecting your location...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const latLng = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setMapCenter(latLng);
        setForm((prev) => ({ ...prev, ...latLng }));
        toast.success('location detected!');
      },
      () => toast.error('could not get location')
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) { toast.error('sign in first'); return; }
    if (!form.name.trim() || form.name.trim().length < 3) { toast.error('give it a descriptive name (min 3 chars)'); return; }
    if (form.speed === 0) { toast.error('rate the wifi speed'); return; }
    if (!form.crowd) { toast.error('how crowded is it?'); return; }
    if (form.hasPassword === null) { toast.error('is there a password?'); return; }
    if (form.isFree === null) { toast.error('is it free or paid?'); return; }
    if (!form.lat || !form.lng || (form.lat === KERALA_CENTER.lat && form.lng === KERALA_CENTER.lng)) { toast.error('please drag the map to select a specific location'); return; }

    setSubmitting(true);
    try {
      const docRef = await addDoc(collection(db, 'spots'), {
        name: form.name.trim(), speed: form.speed, crowd: form.crowd,
        hasPassword: form.hasPassword, isFree: form.isFree, notes: form.notes.trim(),
        lat: form.lat, lng: form.lng,
        upvotes: 0, downvotes: 0, upvotedBy: [], downvotedBy: [],
        addedBy: user.uid, addedByName: user.displayName || 'anon',
        createdAt: serverTimestamp(),
      });
      // Update the document to include its own ID as a searchable field
      await updateDoc(docRef, { spotId: docRef.id });

      toast('spot pinned!');
      navigate('/map');
    } catch (err) {
      console.error(err);
      toast.error('something broke');
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) {
    return (
      <motion.div
        className="add-spot-page"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ textAlign: 'center', paddingTop: 160 }}
      >
        <Wifi size={40} style={{ color: 'var(--yellow)', marginBottom: 16 }} />
        <h1>pin a wifi spot</h1>
        <p style={{ marginBottom: 32 }}>sign in with google to share wifi spots. takes 2 seconds.</p>
        <button className="cta-btn cta-primary" onClick={signInWithGoogle}>
          sign in with google
        </button>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="add-spot-page"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <h1>pin a spot</h1>
      <p>found wifi somewhere? drop a pin, rate the speed, help everyone out.</p>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>spot name</label>
          <input className="form-input" placeholder="e.g. Indian Coffee House, MG Road"
            value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </div>

        <div className="form-group">
          <label>location — tap to drop pin</label>
          <button type="button" className="detect-location-btn" onClick={handleDetectLocation}>
            <Navigation size={14} /> detect my current location
          </button>
          <div className="pin-picker-map purple-glow-map">
            <MapContainer
              center={[mapCenter.lat, mapCenter.lng]}
              zoom={14}
              zoomControl={false}
              style={{ width: '100%', height: '100%', background: '#0f052d' }}
            >
              <ChangeMapView center={mapCenter} />
              <MapEventsHandler onMapClick={handleMapClick} />
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <Marker position={[form.lat, form.lng]} icon={pickerIcon} />
            </MapContainer>
          </div>
        </div>

        <div className="form-group">
          <label>wifi speed</label>
          <div className="star-rating">
            {[1, 2, 3, 4, 5].map((star) => (
              <button key={star} type="button"
                className={`star-btn ${form.speed >= star ? 'active' : ''}`}
                onClick={() => setForm({ ...form, speed: star })}>&#9733;</button>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label>crowd level</label>
          <div className="vibes-grid" style={{ gap: 12 }}>
            {[
              { val: 'Low', label: 'Chill (low crowd)' },
              { val: 'Medium', label: 'Moderate' },
              { val: 'High', label: 'Packed (heavy crowd)' },
            ].map((opt) => (
              <button key={opt.val} type="button"
                className={`vibe-card ${form.crowd === opt.val ? 'active' : ''}`}
                onClick={() => setForm({ ...form, crowd: opt.val })}
                style={{ padding: '14px 10px', fontSize: '0.82rem', fontFamily: 'var(--font)' }}>
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="form-group split-group">
          <div>
            <label>is it password locked?</label>
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="button" className={`vibe-card ${form.hasPassword === true ? 'active' : ''}`}
                onClick={() => setForm({ ...form, hasPassword: true })} style={{ flex: 1, padding: 12 }}>locked</button>
              <button type="button" className={`vibe-card ${form.hasPassword === false ? 'active' : ''}`}
                onClick={() => setForm({ ...form, hasPassword: false })} style={{ flex: 1, padding: 12 }}>open</button>
            </div>
          </div>

          <div>
            <label>is it free to connect?</label>
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="button" className={`vibe-card ${form.isFree === true ? 'active' : ''}`}
                onClick={() => setForm({ ...form, isFree: true })} style={{ flex: 1, padding: 12 }}>free</button>
              <button type="button" className={`vibe-card ${form.isFree === false ? 'active' : ''}`}
                onClick={() => setForm({ ...form, isFree: false })} style={{ flex: 1, padding: 12 }}>paid</button>
            </div>
          </div>
        </div>

        <div className="form-group">
          <label>notes / password hint (optional)</label>
          <textarea className="form-input" rows="3" placeholder="e.g. Password is order receipt number, or sits near the window..."
            value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })}
            style={{ resize: 'none', fontFamily: 'var(--font)', fontSize: '0.9rem' }} />
        </div>

        <button
          type="submit"
          disabled={submitting}
          style={{
            width: '100%',
            marginTop: 24,
            padding: '18px 24px',
            background: submitting ? 'rgba(251,191,36,0.4)' : 'var(--yellow)',
            color: 'var(--purple-deep)',
            border: '3px solid var(--purple-deep)',
            borderRadius: 14,
            fontFamily: "'Dela Gothic One', cursive",
            fontSize: '1.1rem',
            fontWeight: 900,
            letterSpacing: '0.02em',
            cursor: submitting ? 'not-allowed' : 'pointer',
            boxShadow: submitting ? 'none' : '5px 5px 0px var(--purple-mid)',
            transition: 'all 0.2s',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
            textTransform: 'uppercase',
          }}
          onMouseEnter={e => { if (!submitting) { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '7px 7px 0px var(--purple-mid)'; }}}
          onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = submitting ? 'none' : '5px 5px 0px var(--purple-mid)'; }}
        >
          <MapPin size={18} />
          {submitting ? 'pinning...' : 'pin this spot'}
        </button>
      </form>
    </motion.div>
  );
}
