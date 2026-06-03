import { useState, useCallback, useEffect, useRef } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents, GeoJSON, Polygon } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { collection, onSnapshot, query, doc, updateDoc, arrayUnion, arrayRemove, increment, deleteDoc, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Wifi, Search, X, ThumbsUp, ThumbsDown, Lock, Unlock, Flag, MapPin, Navigation2, Trash2, Share2 } from 'lucide-react';
import toast from 'react-hot-toast';

const KERALA_CENTER = { lat: 10.8505, lng: 76.2711 };

const KERALA_LOCATIONS = {
  "kochi": { lat: 9.9312, lng: 76.2673, name: "Kochi" },
  "cochin": { lat: 9.9312, lng: 76.2673, name: "Cochin" },
  "ernakulam": { lat: 9.9816, lng: 76.2998, name: "Ernakulam" },
  "thrissur": { lat: 10.5276, lng: 76.2144, name: "Thrissur" },
  "trichur": { lat: 10.5276, lng: 76.2144, name: "Trichur" },
  "trivandrum": { lat: 8.5241, lng: 76.9366, name: "Trivandrum" },
  "thiruvananthapuram": { lat: 8.5241, lng: 76.9366, name: "Thiruvananthapuram" },
  "kozhikode": { lat: 11.2588, lng: 75.7804, name: "Kozhikode" },
  "calicut": { lat: 11.2588, lng: 75.7804, name: "Calicut" },
  "kollam": { lat: 8.8932, lng: 76.6141, name: "Kollam" },
  "quilon": { lat: 8.8932, lng: 76.6141, name: "Quilon" },
  "alappuzha": { lat: 9.4981, lng: 76.3388, name: "Alappuzha" },
  "alleppey": { lat: 9.4981, lng: 76.3388, name: "Alleppey" },
  "palakkad": { lat: 10.7867, lng: 76.6548, name: "Palakkad" },
  "palghat": { lat: 10.7867, lng: 76.6548, name: "Palghat" },
  "kannur": { lat: 11.8745, lng: 75.3704, name: "Kannur" },
  "cannanore": { lat: 11.8745, lng: 75.3704, name: "Cannanore" },
  "malappuram": { lat: 11.0735, lng: 76.0740, name: "Malappuram" },
  "kottayam": { lat: 9.5916, lng: 76.5222, name: "Kottayam" },
  "idukki": { lat: 9.8496, lng: 76.9740, name: "Idukki" },
  "pathanamthitta": { lat: 9.2648, lng: 76.7870, name: "Pathanamthitta" },
  "kasaragod": { lat: 12.5102, lng: 74.9852, name: "Kasaragod" },
  "wayanad": { lat: 11.6854, lng: 76.1320, name: "Wayanad" },
  "kalpetta": { lat: 11.6103, lng: 76.0827, name: "Kalpetta" },
  "munnar": { lat: 10.0889, lng: 77.0595, name: "Munnar" },
  "varkala": { lat: 8.7379, lng: 76.7163, name: "Varkala" },
  "kovalam": { lat: 8.4004, lng: 76.9787, name: "Kovalam" },
  "kumarakom": { lat: 9.5929, lng: 76.4229, name: "Kumarakom" },
  "fort kochi": { lat: 9.9667, lng: 76.2417, name: "Fort Kochi" },
  "aluva": { lat: 10.1076, lng: 76.3514, name: "Aluva" },
  "guruvayur": { lat: 10.5946, lng: 76.0371, name: "Guruvayur" },
  "thriprayar": { lat: 10.4241, lng: 76.1154, name: "Thriprayar" },
  "triprayar": { lat: 10.4241, lng: 76.1154, name: "Triprayar" },
  "natika": { lat: 10.4132, lng: 76.0988, name: "Natika" },
  "nattika": { lat: 10.4132, lng: 76.0988, name: "Nattika" }
};

// Define custom HTML-based Leaflet icons for our wifi spots
const createWifiIcon = (isSelected) => L.divIcon({
  className: `custom-wifi-leaflet-icon ${isSelected ? 'selected' : ''}`,
  html: `
    <div class="leaflet-marker-glow" style="filter: drop-shadow(0 0 ${isSelected ? '8px' : '4px'} ${isSelected ? '#FDE68A' : '#FBBF24'});">
      <svg width="${isSelected ? '38' : '32'}" height="${isSelected ? '38' : '32'}" viewBox="0 0 24 24" fill="none" stroke="${isSelected ? '#FDE68A' : '#FBBF24'}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <path d="M5 12.55a11 11 0 0 1 14.08 0"></path>
        <path d="M1.42 9a16 16 0 0 1 21.16 0"></path>
        <path d="M8.53 16.11a6 6 0 0 1 6.95 0"></path>
        <line x1="12" y1="20" x2="12.01" y2="20" stroke-width="3"></line>
      </svg>
    </div>
  `,
  iconSize: isSelected ? [38, 38] : [32, 32],
  iconAnchor: isSelected ? [19, 24] : [16, 20],
});

const userLocationIcon = L.divIcon({
  className: 'user-location-leaflet-icon',
  html: `
    <div class="user-location-pulse">
      <div class="user-location-core"></div>
    </div>
  `,
  iconSize: [24, 24],
  iconAnchor: [12, 12]
});

const searchedLocationIcon = L.divIcon({
  className: 'searched-location-leaflet-icon',
  html: `
    <div class="searched-marker-glow">
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#FBBF24" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
        <circle cx="12" cy="10" r="3" fill="#FBBF24"></circle>
      </svg>
    </div>
  `,
  iconSize: [36, 36],
  iconAnchor: [18, 36]
});

// Helper component to change map view center and zoom
function ChangeMapView({ center, zoom, mapTrigger }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.flyTo([center.lat, center.lng], zoom, { duration: 1.5 });
    }
  }, [center, zoom, mapTrigger, map]);
  return null;
}

// Helper component to handle map click events
function MapEventsHandler({ onMapClick }) {
  useMapEvents({
    click(e) {
      onMapClick(e);
    },
  });
  return null;
}

const MOCK_SPOTS = [];

function SidebarSignalBars({ rating }) {
  return (
    <div style={{ display: 'flex', gap: 2, alignItems: 'flex-end', height: 16 }}>
      {[1, 2, 3, 4, 5].map((bar) => (
        <div
          key={bar}
          style={{
            width: 3.5,
            height: bar * 3,
            backgroundColor: bar <= rating ? 'var(--yellow)' : 'var(--purple-mid)',
            borderRadius: 1,
          }}
        />
      ))}
    </div>
  );
}

export default function MapPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const searchQuery = searchParams.get('q') || '';
  const [spots, setSpots] = useState([]);
  const [selectedSpot, setSelectedSpot] = useState(null);
  const [mapCenter, setMapCenter] = useState(KERALA_CENTER);
  const [mapZoom, setMapZoom] = useState(8);
  const [clickedLatLng, setClickedLatLng] = useState(null);
  const [searchInput, setSearchInput] = useState(searchQuery);
  const [userLocation, setUserLocation] = useState(null);
  const [searchedLocation, setSearchedLocation] = useState(null);
  const [mapTrigger, setMapTrigger] = useState(0);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [sidebarLocationText, setSidebarLocationText] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [keralaGeoJson, setKeralaGeoJson] = useState(null);
  const [maskHoles, setMaskHoles] = useState([]);
  const searchRef = useRef(null);

  // Load Kerala geojson boundary data for highlighting and masking
  useEffect(() => {
    fetch('/kerala.geojson')
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch Kerala boundaries');
        return res.json();
      })
      .then(data => {
        setKeralaGeoJson(data);
        const holes = [];
        data.features.forEach(feature => {
          const geom = feature.geometry;
          if (geom.type === 'Polygon') {
            geom.coordinates.forEach(ring => {
              const latLngs = ring.map(coord => [coord[1], coord[0]]);
              holes.push(latLngs);
            });
          } else if (geom.type === 'MultiPolygon') {
            geom.coordinates.forEach(poly => {
              poly.forEach(ring => {
                const latLngs = ring.map(coord => [coord[1], coord[0]]);
                holes.push(latLngs);
              });
            });
          }
        });
        setMaskHoles(holes);
      })
      .catch(err => console.error('Error loading Kerala GeoJSON:', err));
  }, []);

  // Sync click outside to close suggestions dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && searchRef.current.contains(event.target)) {
        return;
      }
      if (event.target.closest && (event.target.closest('.map-search-container') || event.target.closest('.suggestion-item'))) {
        return;
      }
      setShowSuggestions(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);
  // Update suggestions list as user types in input (debounced Nominatim Autocomplete + Local matching)
  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    try {
      if (!searchInput || !searchInput.trim() || searchInput.length < 3) {
        // Show nearby cities based on user location, or popular cities as fallback
        const allCities = Object.entries(KERALA_LOCATIONS)
          // Remove duplicate entries (e.g. "cochin" and "kochi" point to same place)
          .filter(([key]) => !['cochin', 'trichur', 'quilon', 'alleppey', 'palghat', 'cannanore', 'calicut', 'nattika', 'triprayar'].includes(key))
          .map(([key, loc]) => ({
            type: 'location',
            name: loc.name,
            label: `${loc.name}, Kerala`,
            lat: loc.lat,
            lng: loc.lng,
            // Calculate distance from user if we have their location
            dist: userLocation
              ? Math.sqrt(Math.pow(loc.lat - userLocation.lat, 2) + Math.pow(loc.lng - userLocation.lng, 2))
              : null
          }));

        // Sort by distance if user location is available, otherwise show popular cities
        if (userLocation) {
          allCities.sort((a, b) => (a.dist || 999) - (b.dist || 999));
        } else {
          // Fallback popular order
          const popularOrder = ['Kochi', 'Thrissur', 'Trivandrum', 'Kozhikode', 'Kollam', 'Kannur'];
          allCities.sort((a, b) => {
            const ai = popularOrder.indexOf(a.name);
            const bi = popularOrder.indexOf(b.name);
            return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
          });
        }

        setSuggestions(allCities.slice(0, 6));
        return;
      }

      const delayDebounceFn = setTimeout(() => {
        try {
          if (!active) return;
          const queryLower = searchInput.toLowerCase().trim();

          // Match local registered spots
          const matchedLocalSpots = [
            ...spots.map(s => ({
              type: 'spot',
              name: s.name || 'Unnamed Spot',
              label: `${s.name || 'Unnamed Spot'} (${s.area || s.city || 'Kerala'})`,
              id: s.id,
              lat: s.lat ? parseFloat(s.lat) : null,
              lng: s.lng ? parseFloat(s.lng) : null
            })),
            ...MOCK_SPOTS.map(s => ({
              type: 'spot',
              name: s.name || 'Unnamed Spot',
              label: `${s.name || 'Unnamed Spot'} (${s.area || s.city || 'Kerala'})`,
              id: s.id,
              lat: s.lat ? parseFloat(s.lat) : null,
              lng: s.lng ? parseFloat(s.lng) : null
            }))
          ].filter(item => item.name && item.name.toLowerCase().includes(queryLower));

          // Match local coordinates database
          const matchedLocalLocations = Object.keys(KERALA_LOCATIONS)
            .filter(key => key.includes(queryLower))
            .map(key => {
              const loc = KERALA_LOCATIONS[key];
              return { type: 'location', name: loc.name, label: `${loc.name}, Kerala, India`, lat: loc.lat, lng: loc.lng };
            });

          // Fetch from Photon API (prioritizes location around Kerala center or user location)
          const searchLat = userLocation ? userLocation.lat : 10.8505;
          const searchLon = userLocation ? userLocation.lng : 76.2711;
          
          fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(searchInput)}&lat=${searchLat}&lon=${searchLon}&limit=5`, {
            signal: controller.signal
          })
            .then(res => {
              if (!res.ok) throw new Error('Autocomplete response failed');
              return res.json();
            })
            .then(data => {
              if (!active) return;
              try {
                const apiSuggestions = (data.features || []).map(feature => {
                  const props = feature.properties;
                  const coords = feature.geometry.coordinates;
                  const name = props.name || [props.street, props.city].filter(Boolean).join(', ') || 'Unknown Location';
                  const labelParts = [props.name, props.street, props.city, props.state].filter(Boolean);
                  // Create a unique label
                  const label = Array.from(new Set(labelParts)).join(', ') || 'Unknown Location';
                  
                  return {
                    type: 'api',
                    name: name,
                    label: label,
                    lat: coords ? coords[1] : null,
                    lng: coords ? coords[0] : null
                  };
                });

                // Deduplicate and sort suggestions by proximity
                const combined = [...matchedLocalSpots, ...matchedLocalLocations, ...apiSuggestions];
                const unique = [];
                const seen = new Set();
                for (const item of combined) {
                  if (!item || !item.label) continue;

                  const hasValidCoords = typeof item.lat === 'number' && typeof item.lng === 'number' && !isNaN(item.lat) && !isNaN(item.lng);
                  const key = hasValidCoords ? `${item.lat.toFixed(3)}-${item.lng.toFixed(3)}` : Math.random().toString();
                  const nameLower = item.name.toLowerCase();

                  if (!seen.has(nameLower) && !seen.has(key)) {
                    seen.add(nameLower);
                    seen.add(key);
                    
                    // Add distance if user location is available
                    if (userLocation && hasValidCoords) {
                      item.dist = Math.sqrt(Math.pow(item.lat - userLocation.lat, 2) + Math.pow(item.lng - userLocation.lng, 2));
                    }
                    unique.push(item);
                  }
                }

                // Sort by distance if available
                if (userLocation) {
                  unique.sort((a, b) => (a.dist ?? 999) - (b.dist ?? 999));
                }

                setSuggestions(unique.slice(0, 6));
              } catch (innerErr) {
                console.error('Error processing API suggestions:', innerErr);
                if (active) {
                  setSuggestions([...matchedLocalSpots, ...matchedLocalLocations].slice(0, 6));
                }
              }
            })
            .catch(err => {
              if (err.name === 'AbortError') return;
              console.log('Autocomplete fetch error:', err);
              if (active) {
                setSuggestions([...matchedLocalSpots, ...matchedLocalLocations].slice(0, 6));
              }
            });
        } catch (debounceErr) {
          console.error('Error in debounce autocomplete:', debounceErr);
        }
      }, 450);

      return () => {
        active = false;
        controller.abort();
        clearTimeout(delayDebounceFn);
      };
    } catch (outerErr) {
      console.error('Error in suggestions useEffect:', outerErr);
    }
  }, [searchInput, spots, userLocation]);
  const handleSuggestionClick = (item) => {
    setSearchInput(item.name);
    setSearchParams({ q: item.name });
    setShowSuggestions(false);
    setMapTrigger(t => t + 1);

    if (item.type === 'spot') {
      setMapCenter({ lat: item.lat, lng: item.lng });
      setMapZoom(15);
      setSelectedSpot(item);
      setSearchedLocation(null);
    } else if (item.type === 'api' || item.type === 'location') {
      // If we already have the coordinate from autocomplete, jump directly there
      if (item.lat && item.lng) {
        setMapCenter({ lat: item.lat, lng: item.lng });
        setMapZoom(14);
        setSearchedLocation({ lat: item.lat, lng: item.lng, name: item.name });
      }
      setSelectedSpot(null);
    }
  };

  // Local storage votes for mock data persistence
  const [localVotes, setLocalVotes] = useState(() => {
    try {
      const saved = localStorage.getItem('wifiundo_local_votes');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Lock body scroll and reset scroll position when map page is active to keep elements fitting perfectly
  useEffect(() => {
    window.scrollTo(0, 0);
    const originalOverflow = document.body.style.overflow;
    const originalHeight = document.body.style.height;

    document.body.style.overflow = 'hidden';
    document.body.style.height = '100vh';
    document.documentElement.style.overflow = 'hidden';
    document.documentElement.style.height = '100vh';

    return () => {
      document.body.style.overflow = originalOverflow;
      document.body.style.height = originalHeight;
      document.documentElement.style.overflow = '';
      document.documentElement.style.height = '';
    };
  }, []);

  // Sync with Firestore spots
  useEffect(() => {
    try {
      const q = query(collection(db, 'spots'));
      const unsub = onSnapshot(
        q,
        (snap) => {
          setSpots(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        },
        (err) => {
          console.error("Firestore onSnapshot error:", err);
          setSpots([]);
        }
      );
      return unsub;
    } catch (e) {
      console.error("Firestore spots subscription failed:", e);
    }
  }, []);

  // Sync search input with search query when query changes externally
  useEffect(() => {
    setSearchInput(searchQuery);
  }, [searchQuery]);

  // Center/geocode on search query change (using free Nominatim OSM Geocoding API)
  useEffect(() => {
    if (!searchQuery) {
      setSearchedLocation(null);
      return;
    }

    const queryLower = searchQuery.toLowerCase().trim();

    // Check if query matches a local spot first
    const matchingSpot = spots.find(
      s => s.name?.toLowerCase().includes(queryLower) ||
        s.area?.toLowerCase().includes(queryLower) ||
        s.city?.toLowerCase().includes(queryLower)
    ) || MOCK_SPOTS.find(
      s => s.name.toLowerCase().includes(queryLower) ||
        s.area.toLowerCase().includes(queryLower) ||
        s.city.toLowerCase().includes(queryLower)
    );

    if (matchingSpot) {
      setMapCenter({ lat: matchingSpot.lat, lng: matchingSpot.lng });
      setMapZoom(14);
      setSelectedSpot(matchingSpot);
      setSearchedLocation(null);
      setMapTrigger(t => t + 1);
      return;
    }

    // Check if query exactly matches our local locations database
    const localMatch = KERALA_LOCATIONS[queryLower] ||
      Object.values(KERALA_LOCATIONS).find(l => l.name.toLowerCase() === queryLower);

    if (localMatch) {
      setMapCenter({ lat: localMatch.lat, lng: localMatch.lng });
      setMapZoom(14);
      setSearchedLocation({ lat: localMatch.lat, lng: localMatch.lng, name: localMatch.name });
      setMapTrigger(t => t + 1);
      setSelectedSpot(null);
      return;
    }

    // Otherwise, fetch from Photon API as fallback (better fuzzy matching)
    toast.loading('Searching map...', { id: 'map-search' });
    const searchLat = userLocation ? userLocation.lat : 10.8505;
    const searchLon = userLocation ? userLocation.lng : 76.2711;
    
    fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(searchQuery)}&lat=${searchLat}&lon=${searchLon}&limit=5`)
      .then(res => {
        if (!res.ok) throw new Error('Geocoding response failed');
        return res.json();
      })
      .then(data => {
        if (data && data.features && data.features.length > 0) {
          // Sort by proximity if user location is available
          let bestMatch = data.features[0];
          if (userLocation) {
            const sorted = [...data.features].sort((a, b) => {
              const distA = Math.pow(a.geometry.coordinates[1] - userLocation.lat, 2) + Math.pow(a.geometry.coordinates[0] - userLocation.lng, 2);
              const distB = Math.pow(b.geometry.coordinates[1] - userLocation.lat, 2) + Math.pow(b.geometry.coordinates[0] - userLocation.lng, 2);
              return distA - distB;
            });
            bestMatch = sorted[0];
          }

          const lat = bestMatch.geometry.coordinates[1];
          const lng = bestMatch.geometry.coordinates[0];
          const props = bestMatch.properties;
          const name = props.name || [props.street, props.city].filter(Boolean).join(', ') || 'Unknown Location';
          setMapCenter({ lat, lng });
          setMapZoom(13);
          setSearchedLocation({ lat, lng, name });
          setMapTrigger(t => t + 1);
          toast.success(`Found: ${name}`, { id: 'map-search' });
        } else {
          toast.error('Location not found', { id: 'map-search' });
          setSearchedLocation(null);
        }
      })
      .catch(err => {
        console.log('Geocoding error:', err);
        toast.error('Search failed. Check your internet connection.', { id: 'map-search' });
        setSearchedLocation(null);
      });
  }, [searchQuery, spots, userLocation]);

  // Center on geolocation if no search query
  useEffect(() => {
    if (searchQuery) return;
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          setMapCenter({ lat, lng });
          setUserLocation({ lat, lng });
          setMapZoom(13);
        },
        (err) => console.log('Geolocation error:', err)
      );
    }
  }, [searchQuery]);

  const handleLocateUser = () => {
    if (navigator.geolocation) {
      toast('Finding your location...');
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          
          // Clear search to prevent map snapping back to search result
          setSearchParams({});
          setSearchInput('');
          
          setMapCenter({ lat, lng });
          setUserLocation({ lat, lng });
          setMapZoom(14);
          setMapTrigger(t => t + 1);
          toast.success('Centered on your location!');
        },
        (err) => {
          console.log('Geolocation error:', err);
          toast.error('Could not access location. Please check browser permissions.');
        }
      );
    } else {
      toast.error('Geolocation is not supported by your browser');
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchInput.trim()) {
      setSearchParams({ q: searchInput });
      setMapTrigger(t => t + 1);
      setShowSuggestions(false);
    } else {
      setSearchParams({});
      setShowSuggestions(false);
    }
  };

  const handleMapClick = (e) => {
    if (e.latlng) {
      setClickedLatLng({
        lat: e.latlng.lat,
        lng: e.latlng.lng
      });
      setSelectedSpot(null); // Close sidebar when clicking map empty area
    }
  };

  const handleVote = async (type) => {
    if (!selectedSpot) return;

    const isMock = selectedSpot.id.startsWith('mock-');
    if (isMock) {
      const current = localVotes[selectedSpot.id] || {
        upvotes: selectedSpot.upvotes,
        downvotes: selectedSpot.downvotes,
        voted: null
      };

      let newUpvotes = current.upvotes;
      let newDownvotes = current.downvotes;
      let newVoted = type;

      if (current.voted === type) {
        // undo vote
        if (type === 'up') newUpvotes--;
        else newDownvotes--;
        newVoted = null;
      } else {
        // change vote or vote first time
        if (current.voted === 'up') newUpvotes--;
        if (current.voted === 'down') newDownvotes--;

        if (type === 'up') newUpvotes++;
        else newDownvotes++;
      }

      const updated = {
        ...localVotes,
        [selectedSpot.id]: { upvotes: newUpvotes, downvotes: newDownvotes, voted: newVoted }
      };
      setLocalVotes(updated);
      localStorage.setItem('wifiundo_local_votes', JSON.stringify(updated));
      toast.success(newVoted ? 'voted!' : 'vote removed');
      return;
    }

    // Real Firestore voting
    if (!user) {
      toast('sign in to vote');
      return;
    }

    const docRef = doc(db, 'spots', selectedSpot.id);
    const hasUpvoted = selectedSpot.upvotedBy?.includes(user.uid);
    const hasDownvoted = selectedSpot.downvotedBy?.includes(user.uid);

    try {
      if (type === 'up') {
        if (hasUpvoted) {
          await updateDoc(docRef, {
            upvotes: increment(-1),
            upvotedBy: arrayRemove(user.uid)
          });
        } else {
          await updateDoc(docRef, {
            upvotes: increment(1),
            upvotedBy: arrayUnion(user.uid),
            ...(hasDownvoted ? { downvotes: increment(-1), downvotedBy: arrayRemove(user.uid) } : {})
          });
        }
      } else {
        if (hasDownvoted) {
          await updateDoc(docRef, {
            downvotes: increment(-1),
            downvotedBy: arrayRemove(user.uid)
          });
        } else {
          await updateDoc(docRef, {
            downvotes: increment(1),
            downvotedBy: arrayUnion(user.uid),
            ...(hasUpvoted ? { upvotes: increment(-1), upvotedBy: arrayRemove(user.uid) } : {})
          });
        }
      }
    } catch (err) {
      console.error(err);
      toast.error('voting failed');
    }
  };

  const handleReport = async () => {
    if (!user) {
      toast('sign in to report a spot');
      return;
    }
    if (!activeSelectedSpot) return;

    try {
      await addDoc(collection(db, 'reports'), {
        spotId: activeSelectedSpot.id,
        spotName: activeSelectedSpot.name || 'Unknown',
        reportedBy: user.uid,
        reportedByName: user.displayName || 'Anonymous',
        createdAt: serverTimestamp()
      });
      toast.success('Thank you for reporting. Our moderation team will check this spot!');
    } catch (err) {
      console.error(err);
      toast.error('Could not send report');
    }
  };

  const [isDeleting, setIsDeleting] = useState(false);

  const handleDeleteSpot = async () => {
    if (!activeSelectedSpot || !user || isDeleting) return;
    if (activeSelectedSpot.addedBy !== user.uid) {
      toast.error('you can only delete spots you added');
      return;
    }
    if (!window.confirm('delete this spot? this cannot be undone.')) return;

    setIsDeleting(true);
    try {
      await deleteDoc(doc(db, 'spots', activeSelectedSpot.id));
      setSelectedSpot(null);
      toast.success('spot deleted');
    } catch (err) {
      console.error(err);
      toast.error('could not delete spot');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleShare = () => {
    if (!activeSelectedSpot) return;
    const url = `${window.location.origin}/map?q=${encodeURIComponent(activeSelectedSpot.name)}`;
    if (navigator.share) {
      navigator.share({
        title: `Wifiundo - ${activeSelectedSpot.name}`,
        text: `Check out this WiFi spot: ${activeSelectedSpot.name}`,
        url: url,
      }).catch(console.error);
    } else {
      navigator.clipboard.writeText(url);
      toast.success('link copied to clipboard!');
    }
  };

  // Merge Firestore spots with mock spots
  const allSpots = [
    ...spots,
    ...MOCK_SPOTS.filter(ms => !spots.some(s => s.id === ms.id || s.name.toLowerCase() === ms.name.toLowerCase()))
  ];

  // Filter spots by query
  const filteredSpots = searchQuery
    ? allSpots.filter((s) =>
      s.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.area?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.city?.toLowerCase().includes(searchQuery.toLowerCase())
    )
    : allSpots;

  // Check details for selected spot from active spots (handles updates)
  const activeSelectedSpot = selectedSpot
    ? (allSpots.find(s => s.id === selectedSpot.id) || selectedSpot)
    : null;

  useEffect(() => {
    if (activeSelectedSpot) {
      if (activeSelectedSpot.city || activeSelectedSpot.district) {
        setSidebarLocationText(activeSelectedSpot.city || activeSelectedSpot.district);
        return;
      }
      setSidebarLocationText('Loading location...');
      fetch(`https://photon.komoot.io/reverse?lon=${activeSelectedSpot.lng}&lat=${activeSelectedSpot.lat}`)
        .then(res => res.json())
        .then(data => {
          if (data.features && data.features.length > 0) {
            const props = data.features[0].properties;
            const place = props.district || props.city || props.county || props.state || 'Kerala';
            setSidebarLocationText(place);
          } else {
            setSidebarLocationText('Kerala');
          }
        })
        .catch(() => setSidebarLocationText('Kerala'));
    }
  }, [activeSelectedSpot]);

  // Render votes counts
  const isMock = activeSelectedSpot?.id.startsWith('mock-');
  const upvotesCount = isMock
    ? (localVotes[activeSelectedSpot.id]?.upvotes ?? activeSelectedSpot.upvotes)
    : (activeSelectedSpot?.upvotes ?? 0);
  const downvotesCount = isMock
    ? (localVotes[activeSelectedSpot.id]?.downvotes ?? activeSelectedSpot.downvotes)
    : (activeSelectedSpot?.downvotes ?? 0);
  const userVotedUp = isMock
    ? (localVotes[activeSelectedSpot.id]?.voted === 'up')
    : (user && activeSelectedSpot?.upvotedBy?.includes(user.uid));
  const userVotedDown = isMock
    ? (localVotes[activeSelectedSpot.id]?.voted === 'down')
    : (user && activeSelectedSpot?.downvotedBy?.includes(user.uid));

  const showEmpty = (filteredSpots.length === 0 && searchQuery) || allSpots.length === 0;

  console.log("Suggestions debug:", { showSuggestions, suggestionsCount: suggestions.length, suggestions });

  return (
    <motion.div className="map-page" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      {/* Floating search bar container */}
      <div className="map-search-container" ref={searchRef}>
        <form className="map-search-bar" onSubmit={handleSearchSubmit}>
          <input
            type="text"
            placeholder="search kochi, thrissur, airport..."
            value={searchInput}
            onChange={(e) => {
              setSearchInput(e.target.value);
              setShowSuggestions(true);
            }}
            onFocus={() => setShowSuggestions(true)}
            onClick={() => setShowSuggestions(true)}
          />
          <button type="submit" className="map-search-bar-btn">
            <Search size={16} />
          </button>
        </form>

        {showSuggestions && suggestions.length > 0 && (
          <div className="map-search-suggestions">
            {suggestions.map((item, idx) => (
              <div
                key={idx}
                className="suggestion-item"
                onClick={() => handleSuggestionClick(item)}
              >
                {item.type === 'spot' ? (
                  <Wifi size={14} className="suggestion-icon spot" />
                ) : (
                  <MapPin size={14} className="suggestion-icon location" />
                )}
                <span className="suggestion-text">{item.label}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Floating pin button */}
      <Link to={clickedLatLng ? `/add?lat=${clickedLatLng.lat}&lng=${clickedLatLng.lng}` : "/add"}>
        <button className="map-floating-pin-btn">
          <Plus size={16} /> pin a spot
        </button>
      </Link>

      {/* Floating locate button */}
      <button className="map-floating-locate-btn" onClick={handleLocateUser} title="Go to my location">
        <Navigation2 size={18} />
      </button>

      <div className="map-container purple-glow-map">
        <MapContainer
          center={[mapCenter.lat, mapCenter.lng]}
          zoom={mapZoom}
          minZoom={4}
          maxBounds={[[0, 50], [42, 110]]}
          zoomControl={false}
          scrollWheelZoom={true}
          style={{ width: '100%', height: '100%', background: '#0f052d' }}
        >
          <ChangeMapView center={mapCenter} zoom={mapZoom} mapTrigger={mapTrigger} />
          <MapEventsHandler onMapClick={handleMapClick} />

          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {maskHoles.length > 0 && (
            <Polygon
              positions={[
                [[180, -360], [180, 360], [-180, 360], [-180, -360]],
                ...maskHoles
              ]}
              pathOptions={{
                fillColor: '#05021a',
                fillOpacity: 0.68,
                color: 'none',
                interactive: false
              }}
            />
          )}

          {keralaGeoJson && (
            <GeoJSON
              data={keralaGeoJson}
              pathOptions={{
                color: 'rgba(139, 92, 246, 0.45)',
                weight: 1.5,
                fillColor: 'transparent',
                className: 'kerala-district-path',
                interactive: true
              }}
              onEachFeature={(feature, layer) => {
                const districtName = feature.properties.DISTRICT || feature.properties.district;
                layer.bindTooltip(districtName, {
                  permanent: false,
                  direction: 'center',
                  className: 'district-tooltip'
                });

                layer.on({
                  mouseover: (e) => {
                    const l = e.target;
                    l.setStyle({
                      color: '#fbbf24',
                      weight: 3.5,
                      fillColor: 'rgba(251, 191, 36, 0.06)',
                      fillOpacity: 0.12
                    });
                  },
                  mouseout: (e) => {
                    const l = e.target;
                    l.setStyle({
                      color: 'rgba(139, 92, 246, 0.45)',
                      weight: 1.5,
                      fillColor: 'transparent',
                      fillOpacity: 0
                    });
                  }
                });
              }}
            />
          )}

          {userLocation && (
            <Marker position={[userLocation.lat, userLocation.lng]} icon={userLocationIcon}>
              <Popup>
                <div style={{ textAlign: 'center', color: 'var(--cream)', padding: '4px' }}>
                  <strong>You are here</strong>
                </div>
              </Popup>
            </Marker>
          )}

          {searchedLocation && (
            <Marker position={[searchedLocation.lat, searchedLocation.lng]} icon={searchedLocationIcon}>
              <Popup onClose={() => setSearchedLocation(null)}>
                <div style={{ textAlign: 'center', color: 'var(--cream)', padding: '6px', position: 'relative' }}>
                  <button 
                    onClick={(e) => { e.stopPropagation(); setSearchedLocation(null); }}
                    style={{ position: 'absolute', top: -12, right: -12, background: 'none', border: 'none', color: 'var(--text-dim)', padding: 5, cursor: 'pointer' }}
                  >
                    <X size={14} />
                  </button>
                  <strong style={{ display: 'block', marginBottom: 8, paddingRight: 10 }}>{searchedLocation.name}</strong>
                  <Link to={`/add?lat=${searchedLocation.lat}&lng=${searchedLocation.lng}`}>
                    <button className="cta-btn cta-primary compact-btn" style={{ width: '100%' }}>
                      <Plus size={13} /> pin a spot
                    </button>
                  </Link>
                </div>
              </Popup>
            </Marker>
          )}

          {filteredSpots.map((spot) => (
            <Marker
              key={spot.id}
              position={[spot.lat, spot.lng]}
              icon={createWifiIcon(activeSelectedSpot?.id === spot.id)}
              eventHandlers={{
                click: () => {
                  setSelectedSpot(spot);
                  setClickedLatLng(null); // Close empty popup
                }
              }}
            />
          ))}

          {/* Empty click popup info window */}
          {clickedLatLng && (
            <Popup
              position={[clickedLatLng.lat, clickedLatLng.lng]}
              onClose={() => setClickedLatLng(null)}
            >
              <div className="map-popup-click" style={{ position: 'relative', paddingRight: '15px' }}>
                <button 
                  onClick={(e) => { e.stopPropagation(); setClickedLatLng(null); }}
                  style={{ position: 'absolute', top: -8, right: -12, background: 'none', border: 'none', color: 'var(--text-dim)', padding: 5, cursor: 'pointer' }}
                >
                  <X size={14} />
                </button>
                <p>No spots here yet. Be the first!</p>
                <Link to={`/add?lat=${clickedLatLng.lat}&lng=${clickedLatLng.lng}`}>
                  <button className="cta-btn cta-primary compact-btn">
                    <Plus size={13} /> pin a spot
                  </button>
                </Link>
              </div>
            </Popup>
          )}
        </MapContainer>

        {/* Empty state alert overlay removed for better mobile UX */}
      </div>

      {/* Slide-in details sidebar */}
      <AnimatePresence>
        {activeSelectedSpot && (
          <motion.div
            className="map-sidebar"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 20, stiffness: 100 }}
          >
            <button className="map-sidebar-close" onClick={() => setSelectedSpot(null)}>
              <X size={16} />
            </button>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '24px' }}>
              <h2 className="map-sidebar-title">{activeSelectedSpot.name}</h2>
              <div className="map-sidebar-area">
                <MapPin size={14} />
                {activeSelectedSpot.area ? `${activeSelectedSpot.area}, ` : ''}{sidebarLocationText}
              </div>
            </div>

            {/* Signal speed */}
            <div className="map-sidebar-section">
              <div className="map-sidebar-row">
                <span>Speed Rating</span>
                <SidebarSignalBars rating={activeSelectedSpot.speed || 0} />
              </div>

              {/* Crowd status */}
              <div className="map-sidebar-row">
                <span>Crowd Level</span>
                <span className={`spot-badge ${activeSelectedSpot.crowd === 'Low' ? 'badge-open' :
                    activeSelectedSpot.crowd === 'Medium' ? 'badge-password' : 'badge-paid'
                  }`} style={{ textTransform: 'lowercase' }}>
                  {activeSelectedSpot.crowd === 'Low' ? 'chill' :
                    activeSelectedSpot.crowd === 'Medium' ? 'moderate' : 'packed'}
                </span>
              </div>
            </div>

            {/* Badges */}
            <div className="map-sidebar-section">
              <div className="map-sidebar-badges">
                <span className={`map-sidebar-badge ${activeSelectedSpot.isFree ? 'free' : 'paid'}`}>
                  {activeSelectedSpot.isFree ? 'Free Wifi' : 'Paid Wifi'}
                </span>
                <span className={`map-sidebar-badge ${activeSelectedSpot.hasPassword ? 'locked' : 'open'}`}>
                  {activeSelectedSpot.hasPassword ? 'Password Required' : 'Open Access'}
                </span>
              </div>
            </div>

            {/* Notes */}
            {activeSelectedSpot.notes && (
              <div className="map-sidebar-section" style={{ fontStyle: 'italic', color: 'var(--text-dim)', fontSize: '0.9rem', lineHeight: 1.5 }}>
                "{activeSelectedSpot.notes}"
              </div>
            )}

            {/* User details */}
            <div className="map-sidebar-section">
              <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)', display: 'block', marginBottom: '8px' }}>Pinned By</span>
              <div className="map-sidebar-user">
                <img
                  src={activeSelectedSpot.addedByAvatar || 'https://api.dicebear.com/7.x/bottts/svg?seed=anonymous'}
                  alt=""
                  className="map-sidebar-avatar"
                />
                <div>
                  <div className="map-sidebar-username">{activeSelectedSpot.addedByName || 'Anonymous User'}</div>
                  <div className="map-sidebar-time">
                    {activeSelectedSpot.createdAt
                      ? `Pinned ${activeSelectedSpot.createdAt.toDate ? activeSelectedSpot.createdAt.toDate().toLocaleDateString() : new Date((activeSelectedSpot.createdAt.seconds || 0) * 1000).toLocaleDateString()}`
                      : 'Verified Local Spot'}
                  </div>
                </div>
              </div>
            </div>

            {/* Votes Row */}
            <div className="map-sidebar-section">
              <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)', display: 'block', marginBottom: '12px' }}>Is this spot legit?</span>
              <div style={{ display: 'flex', gap: 12 }}>
                <button
                  onClick={() => handleVote('up')}
                  className="nav-btn"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    fontSize: '0.82rem',
                    flex: 1,
                    justifyContent: 'center',
                    borderWidth: 2,
                    background: userVotedUp ? 'var(--yellow)' : 'transparent',
                    color: userVotedUp ? 'var(--purple-deep)' : 'var(--text)',
                    borderColor: 'var(--purple-mid)',
                  }}
                >
                  <ThumbsUp size={14} /> {upvotesCount} upvotes
                </button>
                <button
                  onClick={() => handleVote('down')}
                  className="nav-btn"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    fontSize: '0.82rem',
                    flex: 1,
                    justifyContent: 'center',
                    borderWidth: 2,
                    background: userVotedDown ? '#f87171' : 'transparent',
                    color: userVotedDown ? 'var(--purple-deep)' : 'var(--text)',
                    borderColor: 'var(--purple-mid)',
                  }}
                >
                  <ThumbsDown size={14} /> {downvotesCount}
                </button>
              </div>
              <button
                onClick={handleShare}
                className="nav-btn"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontSize: '0.85rem',
                  width: '100%',
                  justifyContent: 'center',
                  marginTop: 12,
                  padding: '10px 0',
                  borderWidth: 2,
                  background: 'var(--yellow)',
                  color: 'var(--purple-deep)',
                  borderColor: 'var(--yellow)',
                }}
              >
                <Share2 size={15} /> Share this spot
              </button>
            </div>

            <div className="map-sidebar-report" onClick={handleReport} style={{ cursor: 'pointer' }}>
              Report this spot
            </div>

            {user && activeSelectedSpot?.addedBy === user.uid && (
              <div
                className="map-sidebar-report"
                onClick={handleDeleteSpot}
                style={{
                  color: 'var(--red)',
                  borderColor: 'rgba(251,113,133,0.2)',
                  marginTop: 8,
                  opacity: isDeleting ? 0.5 : 1,
                  pointerEvents: isDeleting ? 'none' : 'auto',
                  cursor: 'pointer'
                }}
              >
                <Trash2 size={13} style={{ display: 'inline', marginRight: 5 }} />
                {isDeleting ? 'deleting...' : 'delete this spot'}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

