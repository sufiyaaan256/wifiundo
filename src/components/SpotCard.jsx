import { useAuth } from '../context/AuthContext';
import { doc, updateDoc, arrayUnion, arrayRemove, increment } from 'firebase/firestore';
import { db } from '../firebase';
import { ThumbsUp, ThumbsDown, Lock, Unlock, Wifi, Share2 } from 'lucide-react';
import toast from 'react-hot-toast';

function SignalBars({ rating }) {
  return (
    <div className="signal-bars">
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className={`signal-bar ${i <= rating ? 'active' : ''}`} />
      ))}
    </div>
  );
}

function crowdColor(level) {
  if (level === 'Low') return 'crowd-low';
  if (level === 'Medium') return 'crowd-medium';
  return 'crowd-high';
}

function crowdLabel(level) {
  if (level === 'Low') return 'chill';
  if (level === 'Medium') return 'moderate';
  return 'packed';
}

function timeAgo(timestamp) {
  if (!timestamp) return '';
  const seconds = Math.floor((Date.now() - timestamp.toDate?.().getTime?.()) / 1000);
  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

export default function SpotCard({ spot }) {
  const { user } = useAuth();
  const hasUpvoted = user && spot.upvotedBy?.includes(user.uid);
  const hasDownvoted = user && spot.downvotedBy?.includes(user.uid);

  const handleVote = async (type) => {
    if (!user) {
      toast('sign in to vote');
      return;
    }

    const spotRef = doc(db, 'spots', spot.id);

    try {
      if (type === 'up') {
        if (hasUpvoted) {
          await updateDoc(spotRef, { upvotes: increment(-1), upvotedBy: arrayRemove(user.uid) });
        } else {
          const updates = { upvotes: increment(1), upvotedBy: arrayUnion(user.uid) };
          if (hasDownvoted) { updates.downvotes = increment(-1); updates.downvotedBy = arrayRemove(user.uid); }
          await updateDoc(spotRef, updates);
        }
      } else {
        if (hasDownvoted) {
          await updateDoc(spotRef, { downvotes: increment(-1), downvotedBy: arrayRemove(user.uid) });
        } else {
          const updates = { downvotes: increment(1), downvotedBy: arrayUnion(user.uid) };
          if (hasUpvoted) { updates.upvotes = increment(-1); updates.upvotedBy = arrayRemove(user.uid); }
          await updateDoc(spotRef, updates);
        }
      }
    } catch (err) {
      toast.error('vote failed');
      console.error(err);
    }
  };

  const handleShare = () => {
    const url = `${window.location.origin}/map?q=${encodeURIComponent(spot.name)}`;
    if (navigator.share) {
      navigator.share({
        title: `Wifiundo - ${spot.name}`,
        text: `Check out this WiFi spot: ${spot.name}`,
        url: url,
      }).catch(console.error);
    } else {
      navigator.clipboard.writeText(url);
      toast.success('link copied to clipboard!');
    }
  };

  return (
    <div className="spot-card">
      <div className="spot-card-name">
        <Wifi size={15} style={{ color: 'var(--yellow)', verticalAlign: 'middle', marginRight: 6 }} />
        {spot.name}
      </div>

      <div className="spot-card-row">
        <span>speed</span>
        <SignalBars rating={spot.speed || 0} />
      </div>

      <div className="spot-card-row">
        <span>crowd</span>
        <span className={crowdColor(spot.crowd)}>{crowdLabel(spot.crowd)}</span>
      </div>

      <div className="spot-badges">
        <span className={`spot-badge ${spot.isFree ? 'badge-free' : 'badge-paid'}`}>
          {spot.isFree ? 'free' : 'paid'}
        </span>
        <span className={`spot-badge ${spot.hasPassword ? 'badge-password' : 'badge-open'}`}>
          {spot.hasPassword ? <><Lock size={11} /> locked</> : <><Unlock size={11} /> open</>}
        </span>
      </div>

      {spot.notes && (
        <div className="spot-card-row" style={{ fontStyle: 'italic', opacity: 0.65 }}>
          "{spot.notes}"
        </div>
      )}

      <div className="vote-row">
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className={`vote-btn ${hasUpvoted ? 'voted' : ''}`} onClick={() => handleVote('up')}>
            <ThumbsUp size={13} /> {spot.upvotes || 0}
          </button>
          <button className={`vote-btn ${hasDownvoted ? 'voted' : ''}`} onClick={() => handleVote('down')}>
            <ThumbsDown size={13} /> {spot.downvotes || 0}
          </button>
        </div>
        <button className="vote-btn" onClick={handleShare} style={{ marginLeft: 'auto' }}>
          <Share2 size={13} /> share
        </button>
      </div>

      <div className="spot-meta">
        pinned by {spot.addedByName || 'anon'} · {timeAgo(spot.createdAt)}
      </div>
    </div>
  );
}
