# wifi ഉണ്ടോ? 📡

**wifiundo.in** — Kerala's crowdsourced wifi spot finder.

> *"wifi undo?"* — the one question every Keralite asks. Now there's actually an answer.

---

## what is this

A community-driven map of wifi spots across Kerala. Real spots, pinned by real people who've actually connected there. No fake listings, no sponsored placements.

Built on the *"undo universe"* — a Kerala-born trend where app names answer a simple yes/no question in Malayalam. **Wifi undo?** literally means *"Is there wifi here?"*

---

## features

- 🗺️ **Full Kerala map** — every pinned wifi spot, one tap away
- ⚡ **Speed ratings** — community-rated 1–5 bars
- 👥 **Crowd levels** — low / medium / high
- 🔐 **Free or Paid + Password info** — know before you go
- 📍 **Pin a spot** — found wifi somewhere? add it for everyone
- 🔍 **Search by city/area** — find spots near you
- 🙋 **Google sign-in** — to pin and vote on spots
- 👍 **Upvote / Downvote** — keep the data accurate

---

## tech stack

| Tool | Use |
|---|---|
| React + Vite | Frontend framework |
| Firebase Firestore | Spots database |
| Firebase Auth | Google sign-in |
| Google Maps API | Map + geocoding |
| Framer Motion | Animations |
| Lucide React | Icons |

**Fonts:** Dela Gothic One · Baloo Chettan 2 · Sora

---

## getting started

### 1. clone the repo

```bash
git clone https://github.com/sufiyaaan256/wifiundo.git
cd wifiundo
```

### 2. install dependencies

```bash
npm install
```

### 3. set up environment variables

Copy `.env.example` to `.env` and fill in your keys:

```bash
cp .env.example .env
```

```env
# Firebase
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=

# Google Maps
VITE_GOOGLE_MAPS_KEY=
```

### 4. run locally

```bash
npm run dev
```

App runs at `http://localhost:5173`

---

## project structure

```
wifiundo/
├── public/
│   ├── favicon.svg
│   └── kerala.geojson        # Kerala boundary for map
├── src/
│   ├── components/
│   │   ├── Navbar.jsx
│   │   ├── SpotCard.jsx
│   │   └── Particles.jsx
│   ├── context/
│   │   └── AuthContext.jsx   # Google auth
│   ├── pages/
│   │   ├── Landing.jsx       # Home page
│   │   ├── MapPage.jsx       # Full-screen map
│   │   └── AddSpot.jsx       # Pin a spot form
│   ├── firebase.js
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css             # Design system
├── index.html
└── .env.example
```

---

## contributing

Spot a bug or want to add something? PRs welcome.

1. Fork the repo
2. Create a branch: `git checkout -b feature/your-feature`
3. Commit your changes
4. Push and open a PR

---

## license

MIT — do whatever you want with it, macha.

---

*built in Kerala, for Kerala* 🌴
