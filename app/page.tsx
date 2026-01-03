'use client';
import { useEffect, useRef, useState } from 'react';
import { MOCK_TRACKS } from './constants';
import { formatTime } from './utils';

/**
 * 🎯 SUNO MUSIC PLAYER MOCK INTERVIEW - START NOW

Your Challenge: Interactive Music Player with Playlist
Time Limit: 60 minutes
Scenario: You're building Suno's core music player interface - a Spotify-like player with playlist management and playback controls.

Requirements:
Core Features (Must Have):

Track List Display ✅ 18:31

Fetch tracks from API
Display: track name, artist, duration, album art (thumbnail)
Show track number/index
Click a track to play it


Playback Controls

Play/Pause button (toggle) ✅ 37
Previous track button ✅ 35
Next track button ✅ 35
Show currently playing track (highlighted) ✅ 35
Show playback state (playing/paused) ✅ 37


Progress Bar

Visual progress bar showing current time / total duration ✅ 1:03
Display current time (e.g., "1:23 / 3:45") ✅ 1:03
Clickable/draggable to seek (simulate - don't need real audio)
Progress updates every second while playing ✅ 1:03


Playlist Management

"Add to Queue" button for each track
Queue sidebar showing upcoming tracks
Remove from queue
Show queue count (e.g., "3 tracks in queue")
Empty queue state


Playback Behavior

Auto-advance to next track when current ends
Loop back to start if at last track
Queue takes priority over main list



Bonus Features (If Time Permits):

Shuffle Mode

Toggle shuffle on/off
Randomize playback order
Visual indicator when shuffle is on


Repeat Modes

Repeat off / Repeat all / Repeat one
Cycle through modes with button
Show icon for current mode


Search & Filter

Search tracks by name or artist (debounced)
Filter by "favorites" (heart icon to toggle)




API to Use:
Since there's no free music API, use this mock data:
typescriptconst MOCK_TRACKS = [
  {
    id: 1,
    title: "Summer Vibes",
    artist: "DJ Sunset",
    duration: 195, // seconds
    albumArt: "https://picsum.photos/seed/1/200",
    genre: "Electronic"
  },
  {
    id: 2,
    title: "Midnight Dreams",
    artist: "Luna Eclipse",
    duration: 240,
    albumArt: "https://picsum.photos/seed/2/200",
    genre: "Ambient"
  },
  {
    id: 3,
    title: "Electric Pulse",
    artist: "Neon Lights",
    duration: 180,
    albumArt: "https://picsum.photos/seed/3/200",
    genre: "Electronic"
  },
  {
    id: 4,
    title: "Ocean Waves",
    artist: "Aqua Sound",
    duration: 210,
    albumArt: "https://picsum.photos/seed/4/200",
    genre: "Ambient"
  },
  {
    id: 5,
    title: "City Lights",
    artist: "Urban Beat",
    duration: 225,
    albumArt: "https://picsum.photos/seed/5/200",
    genre: "Hip Hop"
  }
];
```

---

## Expected Layout:
```
┌─────────────────────────────────────────────────────────┐
│  🎵 SUNO MUSIC PLAYER                    Queue (2) →    │
├─────────────────────────────────────────────────────────┤
│  ┌────────────────────────┬──────────────────────────┐  │
│  │  TRACK LIST            │  QUEUE                    │  │
│  │                        │                          │  │
│  │  1. [img] Summer Vibes │  1. [img] Electric Pulse │  │
│  │     DJ Sunset   3:15   │     [Remove]             │  │
│  │     [▶ Play] [+ Queue] │                          │  │
│  │                        │  2. [img] City Lights    │  │
│  │  ▶ 2. [img] Midnight..│     [Remove]             │  │
│  │     Luna Eclipse 4:00  │                          │  │
│  │     [⏸ Pause] [+ Que..]│                          │  │
│  │                        │                          │  │
│  │  3. [img] Electric...  │                          │  │
│  └────────────────────────┴──────────────────────────┘  │
├─────────────────────────────────────────────────────────┤
│  NOW PLAYING: Midnight Dreams - Luna Eclipse            │
│  ━━━━━━━━━━━━━━━━━━━●───────────  1:23 / 4:00          │
│  [⏮ Prev] [⏸ Pause] [⏭ Next]  [🔀 Shuffle] [🔁 Repeat]│
└─────────────────────────────────────────────────────────┘

Technical Challenges:
1. Playback Simulation
You don't need real audio - simulate playback:
typescriptconst [currentTime, setCurrentTime] = useState(0);
const [isPlaying, setIsPlaying] = useState(false);

useEffect(() => {
  if (!isPlaying) return;
  
  const interval = setInterval(() => {
    setCurrentTime(prev => {
      if (prev >= currentTrack.duration) {
        // Auto-advance to next track
        return 0;
      }
      return prev + 1;
    });
  }, 1000);
  
  return () => clearInterval(interval);
}, [isPlaying, currentTrack]);
2. Queue Logic

Queue takes priority over main playlist
When queue empties, continue with main playlist
Next track logic: Check queue first, then main list

3. Time Formatting
typescriptconst formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};
4. Progress Bar
typescriptconst progressPercent = (currentTime / duration) * 100;

<div 
  className="progress-bar"
  onClick={(e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const newTime = (clickX / rect.width) * duration;
    setCurrentTime(Math.floor(newTime));
  }}
>
  <div style={{ width: `${progressPercent}%` }} className="progress-fill" />
</div>

Interfaces:
typescriptinterface Track {
  id: number;
  title: string;
  artist: string;
  duration: number; // in seconds
  albumArt: string;
  genre: string;
}

interface PlayerState {
  currentTrack: Track | null;
  currentTime: number;
  isPlaying: boolean;
  queue: Track[];
  shuffle: boolean;
  repeat: 'off' | 'all' | 'one';
}

 */

interface Track {
  id: number;
  title: string;
  artist: string;
  duration: number; // in seconds
  albumArt: string;
  genre: string;
}

interface PlayerState {
  currentTrack: Track | null;
  currentTime: number;
  isPlaying: boolean;
  queue: Track[];
  shuffle: boolean;
  repeat: 'off' | 'all' | 'one';
}

const getTracks = async () => {
  const response = MOCK_TRACKS;
  return response;
};

export default function Home() {
  const [playerState, setPlayerState] = useState<PlayerState>({
    currentTime: 0,
    isPlaying: false,
    queue: [],
    shuffle: false,
    repeat: 'off',
    currentTrack: null,
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);
  const [trackList, setTrackList] = useState<Track[]>([]);

  const handlePlayTrack = (trackID: number) => {
    if (playerState.currentTrack?.id === trackID)
      throw new Error('Track is already playing');
    const currentTrack = trackList.find((track) => track.id === trackID);
    if (!currentTrack)
      throw new Error('No track with trackID: ' + trackID + ' exists.');
    setPlayerState({
      ...playerState,
      currentTrack,
      isPlaying: true,
      currentTime: 0,
    });
  };

  const handleMoveTrack = (trackID: number, action: 'prev' | 'next') => {
    if (action === 'next' && trackID === trackList.length - 1) return;
    if (action === 'prev' && trackID === 0) return;
    const newTrack = trackList.find(
      (track) => track.id === trackID + (action === 'next' ? 1 : -1)
    );
    if (!newTrack)
      throw new Error(
        'No track with trackID: ' +
          trackID +
          (action === 'next' ? 1 : -1) +
          ' exists.'
      );

    setPlayerState({
      ...playerState,
      isPlaying: true,
      currentTrack: newTrack,
      currentTime: 0,
    });
  };

  const handlePlayPause = () => {
    setPlayerState({ ...playerState, isPlaying: !playerState.isPlaying });
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const data = await getTracks();
        setTrackList(
          data.map((track) => {
            return { ...track, id: track.id - 1 };
          })
        );
      } catch (error) {
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    console.log({ playerState });
  }, [playerState]);
  const currentTrack = playerState.currentTrack;
  useEffect(() => {
    if (!playerState.isPlaying) return;

    const interval = setInterval(() => {
      setPlayerState((prev) => {
        if (currentTrack && prev.currentTime >= currentTrack?.duration)
          return { ...playerState, currentTime: 0 };
        return { ...playerState, currentTime: prev.currentTime + 1 };
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [playerState]);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error loading songs...</div>;
  if (trackList.length === 0) return <div>No track list available...</div>;

  const progressPercent = currentTrack
    ? (playerState.currentTime / currentTrack.duration) * 100
    : 0;

  return (
    <div>
      <h1>🎵 SUNO MUSIC PLAYER</h1>
      <div>
        <h2>Track List</h2>
        {/* Track List */}
        <ol
          style={{
            display: 'flex',
            flexDirection: 'column',
            // alignItems: 'center',
            justifyContent: 'center',
            gap: '30px',
          }}
        >
          {trackList.map((track) => {
            return (
              <li key={track.id}>
                <img src={track.albumArt} alt={track.title} width={100} />
                <p>{track.artist}</p>
                <p>{track.title}</p>
                <p>{formatTime(track.duration)}</p>
                <button onClick={() => handlePlayTrack(track.id)}>
                  ▶️ Play
                </button>
                <button>+ Queue</button>
              </li>
            );
          })}
        </ol>
        {/* Progress Bar */}
        <div
          className="progress-bar"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const clickX = e.clientX - rect.left;
            const newTime =
              (clickX / rect.width) * (currentTrack?.duration || 0);
            setPlayerState({
              ...playerState,
              currentTime: Math.floor(newTime),
            });
          }}
        >
          <div
            style={{
              width: `${progressPercent}%`,
              height: '10px',
              background: 'pink',
            }}
            className="progress-fill"
          />
        </div>
        {/* Now Playing */}
        {currentTrack && (
          <div>
            <p>
              NOW PLAYING: {currentTrack.title} – {currentTrack.artist}
            </p>
            <button onClick={() => handleMoveTrack(currentTrack.id, 'prev')}>
              ⬅️ Prev
            </button>
            <button onClick={handlePlayPause}>
              {playerState.isPlaying ? '⏸️ Pause' : '▶️ Play'}
            </button>
            <button onClick={() => handleMoveTrack(currentTrack.id, 'next')}>
              ➡️ Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
