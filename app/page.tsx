'use client';

import { useEffect, useState } from 'react';

/**
 * 
 * @returns Your Challenge: AI Music Generation Interface
Time Limit: 45 minutes
Scenario: Build the core Suno interface where users create songs from text prompts and view their generated tracks.

Requirements:
Core Features (Must Complete):

Prompt Input Form ✅1. 10min

Text input for song description/lyrics (min 10 chars, max 500 chars)
Character counter (e.g., "125/500")
Genre dropdown (Pop, Rock, Hip Hop, Electronic, Jazz)
Mood dropdown (Happy, Sad, Energetic, Calm, Dark)
"Generate Song" button
Disable button if input < 10 chars or form is generating


Generation State ✅1. 24min - tapped out

Show "Generating your song..." with loading spinner while processing
Simulate 3-second generation delay
Display generation progress: "Step 1/3: Analyzing prompt..." → "Step 2/3: Creating melody..." → "Step 3/3: Finalizing track..."


Generated Songs List ✅3. 34in - tapped out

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
 */

const genres = ['pop', 'rock', 'hip-hop', 'electronic', 'jazz'] as const;
type Genre = (typeof genres)[number];
const moods = ['happy', 'sad', 'energetic', 'calm', 'dark'] as const;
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

export default function Home() {
  const [prompt, setPrompt] = useState<string>('');
  const [genre, setGenre] = useState<Genre>('pop');
  const [mood, setMood] = useState<Mood>('happy');
  const [generating, setGenerating] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [songs, setSongs] = useState<Song[]>([]);
  const [currentSongIDPlaying, setCurrentSongIDPlaying] = useState<
    number | null
  >(null);
  const [currentStep, setCurrentStep] = useState(0);

  const handleChangePrompt = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setPrompt(e.target.value);
  };

  const handleChangeGenre = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setGenre(e.target.value as Genre);
  };
  const handleChangeMood = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setMood(e.target.value as Mood);
  };

  const handleSubmitPrompt = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('submitted', prompt, genre, mood);
    setGenerating(true);
    const newSong: Song = {
      id: Date.now(),
      title: prompt.split(' ').slice(0, 5).join(' ').trim(),
      prompt,
      genre,
      mood,
      timestamp: Date.now(),
      duration: 30,
      isPlaying: false,
      progress: 0,
    };
    setSongs([...songs, newSong]);
  };

  const handleTogglePausePlay = (songID: number) => {
    setSongs(
      songs.map((song) => {
        if (song.id !== songID) return song;
        if (!song.isPlaying) {
          setCurrentSongIDPlaying(songID);
        }
        return { ...song, isPlaying: !song.isPlaying };
      })
    );
  };

  const handleClickDelete = (songID: number) => {
    setSongs(songs.filter((song) => song.id !== songID));
  };

  const steps = [
    'Analyzing prompt...',
    'Creating melody...',
    'Finalizing track...',
  ];

  const currentSongPlaying: Song | undefined = songs.find(
    (song) => song.id === currentSongIDPlaying
  );
  useEffect(() => {
    if (
      !currentSongIDPlaying ||
      (currentSongPlaying && currentSongPlaying.progress >= 100)
    )
      return;
    const timer = setInterval(() => {
      setSongs(
        songs.map((song) => {
          if (song.id !== currentSongIDPlaying) return song;
          return { ...song, progress: song.progress + 3.3333333 };
        })
      );
    }, 1000);

    return () => {
      clearInterval(timer);
    };
  }, [songs]);

  return (
    <div>
      <h1>🎵 Create Your Song </h1>
      <p>Prompt (125/500 characters):</p>
      <form onSubmit={handleSubmitPrompt}>
        <textarea
          value={prompt}
          onChange={handleChangePrompt}
          placeholder="A happy pop song about summer..."
          maxLength={500}
          minLength={10}
        />
        <p>{prompt.length}/500 characters</p>
        <p>Genre:</p>
        <select onChange={handleChangeGenre} value={genre}>
          {genres.map((genre) => (
            <option value={genre}>{genre}</option>
          ))}
        </select>
        <p>Mood:</p>
        <select onChange={handleChangeMood} value={mood}>
          {moods.map((mood) => (
            <option value={mood}>{mood}</option>
          ))}
        </select>
        <button disabled={prompt.length < 10} type="submit">
          Generate
        </button>
      </form>
      {generating && (
        <div>
          <p>⏳ Generating your song... </p>
          <p>Step 2/3: Creating melody... </p>
          <div
            style={{
              height: '10px',
              backgroundColor: 'red',
              width: `${progress}%`,
            }}
          />
        </div>
      )}
      <p>📚 Your Songs ({songs.length}) </p>
      {songs.map((song) => {
        return (
          <div key={song.id}>
            <p>🎵 {song.title} </p>
            <p>
              {song.genre} • {song.mood} • {song.timestamp}
            </p>
            <p>{song.prompt}</p>
            <button onClick={() => handleTogglePausePlay(song.id)}>
              {song.id === currentSongIDPlaying ? '⏸ Pause' : '▶ Play'}
            </button>
            <button onClick={() => handleClickDelete(song.id)}>🗑 Delete</button>
            <div
              style={{
                height: '10px',
                backgroundColor: 'blue',
                width: `${song.progress}%`,
              }}
            />
            <p>{`${song.progress}%`}</p>
          </div>
        );
      })}
    </div>
  );
}
