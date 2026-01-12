'use client';

import { useEffect, useState } from 'react';

/**
 * 
 * @returns 🎵 SUNO MOCK INTERVIEW - START NOW

Your Challenge: AI Music Generation Interface
Time Limit: 45 minutes
Scenario: Build the core Suno interface where users create songs from text prompts and view their generated tracks.

Requirements:
Core Features (Must Complete):

Prompt Input Form

Text input for song description/lyrics (min 10 chars, max 500 chars)
Character counter (e.g., "125/500")
Genre dropdown (Pop, Rock, Hip Hop, Electronic, Jazz)
Mood dropdown (Happy, Sad, Energetic, Calm, Dark)
"Generate Song" button
Disable button if input < 10 chars or form is generating


Generation State

Show "Generating your song..." with loading spinner while processing
Simulate 3-second generation delay
Display generation progress: "Step 1/3: Analyzing prompt..." → "Step 2/3: Creating melody..." → "Step 3/3: Finalizing track..."


Generated Songs List

Display all generated songs below the form
Show: title (auto-generated from prompt), genre, mood, prompt text, timestamp
Most recent song at top
Play/Pause button (simulate - just toggle state, no real audio)
Delete button to remove song
Show "playing" indicator on active song


Song Playback Simulation

Click Play → show as "Playing" with animated indicator
Only ONE song can play at a time (pause others when new one plays)
Click Pause → show as "Paused"
Show progress bar (simulate 0-100% over 30 seconds)


Empty State

When no songs generated: "No songs yet. Create your first track!"
When list is empty after deletions: "All songs deleted. Generate a new one!"




Mock Data Structure:
javascript// Generated song object:
{
  id: number,
  title: string, // Auto-generate from first 5 words of prompt
  prompt: string, // User's input
  genre: string,
  mood: string,
  timestamp: number,
  duration: 30, // seconds (always 30 for simulation)
  isPlaying: boolean,
  progress: number // 0-100
}
```

---

## Expected UI:
```
┌─────────────────────────────────────────────────┐
│  🎵 Create Your Song                             │
│                                                  │
│  Prompt (125/500 characters):                   │
│  [A happy pop song about summer...]             │
│                                                  │
│  Genre: [Pop ▼]    Mood: [Happy ▼]             │
│                                                  │
│  [Generate Song] ← Disabled if < 10 chars       │
│                                                  │
│  ⏳ Generating your song...                     │
│  Step 2/3: Creating melody...                   │
│  ▓▓▓▓▓▓▓░░░░░░ 50%                             │
├─────────────────────────────────────────────────┤
│  📚 Your Songs (3)                              │
│                                                  │
│  ┌─────────────────────────────────────────┐   │
│  │ 🎵 A Happy Pop Song                      │   │
│  │ Pop • Happy • Just now                   │   │
│  │ "A happy pop song about summer..."       │   │
│  │ [⏸ Pause] [🗑 Delete]                   │   │
│  │ ▓▓▓▓▓▓▓░░░░░░ 45%                       │   │
│  └─────────────────────────────────────────┘   │
│                                                  │
│  ┌─────────────────────────────────────────┐   │
│  │ 🎵 Dark Electronic Vibes                 │   │
│  │ Electronic • Dark • 2 mins ago           │   │
│  │ "Create a dark electronic track..."      │   │
│  │ [▶ Play] [🗑 Delete]                    │   │
│  │ ░░░░░░░░░░░░░ 0%                        │   │
│  └─────────────────────────────────────────┘   │
└─────────────────────────────────────────────────┘
 */

const genres = ['Pop', 'Rock', 'R&B'] as const;
type Genre = (typeof genres)[number];
const moods = ['Happy', 'Dark', 'Sad'] as const;
type Mood = (typeof moods)[number];

interface Song {
  id: number;
  title: string; // Auto-generate from first 5 words of prompt
  prompt: string; // User's input
  genre: string;
  mood: string;
  timestamp: number;
  duration: 30; // seconds (always 30 for simulation)
  isPlaying: boolean;
  progress: number; // 0-100
}

export default function SunoMusicGenerator() {
  const [prompt, setPrompt] = useState<string>('');
  const [genre, setGenre] = useState<Genre>('Pop');
  const [mood, setMood] = useState<Mood>('Happy');
  const [generating, setGenerating] = useState<boolean>(false);
  const [songs, setSongs] = useState<Song[]>([]);
  const [generatingStep, setGeneratingStep] = useState<number>(0);
  const [currentSongIDPlaying, setCurrentSongIDPlaying] = useState<
    number | null
  >(null);

  const handleChangePrompt = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setPrompt(e.target.value);
  };
  const handleChangeGenre = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setGenre(e.target.value as Genre);
  };
  const handleChangeMood = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setMood(e.target.value as Mood);
  };

  const generateTitle = (prompt: string) => {
    const words = prompt.split(' ');
    return words.length >= 5 ? words.slice(0, 5).join('') : words.join('');
  };

  const formatTime = (timestamp: number) => {
    // TODO: format
    return 'Just now';
  };

  const formInvalid = prompt.length < 10 || prompt.length === 0;
  const handleSubmitPrompt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formInvalid) return;
    setGenerating(true);

    for (let i = 0; i < 4; i++) {
      setGeneratingStep(i);
      await new Promise((dummyFunction) => setTimeout(dummyFunction, 1000)); // sleep(1000)
    }

    const newSong: Song = {
      id: Date.now(),
      title: generateTitle(prompt),
      prompt,
      genre,
      mood,
      timestamp: Date.now(),
      duration: 30,
      isPlaying: false,
      progress: 0,
    };
    setSongs([newSong, ...songs]);
    setPrompt('');
    setGenerating(false);
  };

  const handleClickPause = (songID: number) => {
    setSongs(
      songs.map((song) => {
        if (song.id === songID) return { ...song, isPlaying: false };
        return song;
      })
    );
    setCurrentSongIDPlaying(null);
  };

  const handleClickPlay = (songID: number) => {
    setSongs(
      songs.map((song) => {
        if (song.id === songID) return { ...song, isPlaying: true };
        return { ...song, isPlaying: false };
      })
    );
    setCurrentSongIDPlaying(songID);
  };
  const handleClickDelete = (songID: number) => {
    setSongs(songs.filter((song) => song.id !== songID));
    if (songID === currentSongIDPlaying) setCurrentSongIDPlaying(null);
  };

  const handleChangeProgress = () => {
    setSongs((songs) =>
      songs.map((song) => {
        if (song.id === currentSongIDPlaying) {
          const increment = 100 / song.duration;
          const newProgress = Math.min(song.progress + increment, 100);
          console.log('incrementing by: ', increment);
          console.log('new progress: ', newProgress);
          if (newProgress === 100) {
            setCurrentSongIDPlaying(null);
            return { ...song, progress: newProgress, isPlaying: false };
          }
          return { ...song, progress: newProgress };
        }
        return song;
      })
    );
  };

  useEffect(() => {
    if (!currentSongIDPlaying) return;
    const timer = setInterval(handleChangeProgress, 1000);
    return () => {
      clearInterval(timer);
    };
  }, [currentSongIDPlaying]);

  const emptyList = songs.length === 0;

  return (
    <div>
      <h1>🎵 Create Your Song</h1>
      <form onSubmit={handleSubmitPrompt}>
        <label>Prompt ({prompt.length}/500 characters): </label>
        <textarea
          value={prompt}
          onChange={handleChangePrompt}
          placeholder="A happy pop song about summer..."
          rows={4}
          disabled={generating}
          minLength={10}
          maxLength={500}
        />
        {prompt.length > 0 && prompt.length < 10 && (
          <p>Min 10 characters required</p>
        )}
        <label>Genre: </label>
        <select
          value={genre}
          onChange={handleChangeGenre}
          disabled={generating}
        >
          {genres.map((genre) => (
            <option value={genre} key={genre}>
              {genre}
            </option>
          ))}
        </select>
        <label>Mood: </label>
        <select value={mood} onChange={handleChangeMood} disabled={generating}>
          {moods.map((mood) => (
            <option value={mood} key={mood}>
              {mood}
            </option>
          ))}
        </select>
        <button type="submit" disabled={generating}>
          Generate Song
        </button>
      </form>
      {/* Generation Progress */}
      {generating && (
        <div>
          <p>⏳ Generating your song... </p>
          <p>Step {generatingStep}/3: Creating melody..</p>
          <div
            style={{
              width: `${Math.min((generatingStep / 3) * 100, 100)}%`,
              height: '20px',
              backgroundColor: 'orange',
            }}
          />
        </div>
      )}
      {/* Song List */}
      <div>
        <h2>📚 Your Songs ({songs.length}) </h2>
        {emptyList ? (
          <p>No songs yet. Create your first track!</p>
        ) : (
          songs.map((song) => {
            const isCurrentPlayingSong = song.id === currentSongIDPlaying;
            return (
              <div key={song.id}>
                <p>🎵 {song.title} </p>
                <p>
                  {song.genre} • {song.mood} • {formatTime(song.timestamp)}
                </p>
                <p>{song.prompt}</p>
                {isCurrentPlayingSong ? (
                  <button onClick={() => handleClickPause(song.id)}>
                    ⏸ Pause
                  </button>
                ) : (
                  <button onClick={() => handleClickPlay(song.id)}>
                    ▶ Play
                  </button>
                )}
                <button onClick={() => handleClickDelete(song.id)}>
                  🗑 Delete
                </button>
                {song.progress < 100 && (
                  <div
                    style={{
                      width: `${song.progress}%`,
                      backgroundColor: 'orange',
                      height: '10px',
                    }}
                  />
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
