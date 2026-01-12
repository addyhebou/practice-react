'use client';
import { useState, useEffect } from 'react';

// Types
interface Song {
  id: number;
  title: string;
  prompt: string;
  genre: string;
  mood: string;
  timestamp: number;
  duration: number;
  isPlaying: boolean;
  progress: number;
}

const GENRES = ['Pop', 'Rock', 'Hip Hop', 'Electronic', 'Jazz'];
const MOODS = ['Happy', 'Sad', 'Energetic', 'Calm', 'Dark'];
const GENERATION_STEPS = [
  'Analyzing prompt...',
  'Creating melody...',
  'Finalizing track...',
];

export default function SunoMusicGenerator() {
  const [prompt, setPrompt] = useState<string>('');
  const [genre, setGenre] = useState<string>('Pop');
  const [mood, setMood] = useState<string>('Happy');
  const [songs, setSongs] = useState<Song[]>([]);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [playingSongId, setPlayingSongId] = useState<number | null>(null);

  // Generate title from prompt
  const generateTitle = (promptText: string): string => {
    const words = promptText.trim().split(/\s+/).slice(0, 5);
    return words.length < 3 ? `${words.join(' ')} Song` : words.join(' ');
  };

  // Format timestamp to relative time
  const formatTimeAgo = (timestamp: number): string => {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    if (seconds < 60) return 'Just now';
    if (minutes < 60) return `${minutes} min${minutes > 1 ? 's' : ''} ago`;
    if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    return 'Today';
  };

  // Handle song generation
  const handleGenerate = async (): Promise<void> => {
    setIsGenerating(true);
    setCurrentStep(0);

    // Simulate 3-second generation with steps
    for (let i = 0; i < GENERATION_STEPS.length; i++) {
      setCurrentStep(i);
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }

    // Create new song
    const newSong: Song = {
      id: Date.now(),
      title: generateTitle(prompt),
      prompt: prompt,
      genre: genre,
      mood: mood,
      timestamp: Date.now(),
      duration: 30,
      isPlaying: false,
      progress: 0,
    };

    // Add to beginning of array
    setSongs((prev) => [newSong, ...prev]);

    // Reset form
    setPrompt('');
    setIsGenerating(false);
    setCurrentStep(0);
  };

  // Handle play
  const handlePlay = (songId: number): void => {
    setSongs((prev) =>
      prev.map((song) => ({
        ...song,
        isPlaying: song.id === songId,
        progress: song.id === songId ? song.progress : 0,
      }))
    );
    setPlayingSongId(songId);
  };

  // Handle pause
  const handlePause = (songId: number): void => {
    setSongs((prev) =>
      prev.map((song) =>
        song.id === songId ? { ...song, isPlaying: false } : song
      )
    );
    setPlayingSongId(null);
  };

  // Handle delete
  const handleDelete = (songId: number): void => {
    setSongs((prev) => prev.filter((song) => song.id !== songId));
    if (playingSongId === songId) {
      setPlayingSongId(null);
    }
  };

  // Progress bar animation
  useEffect(() => {
    if (playingSongId === null) return;

    const interval = setInterval(() => {
      setSongs((prev) =>
        prev.map((song) => {
          if (song.id === playingSongId && song.isPlaying) {
            const increment = 100 / (song.duration * 10); // 30 seconds / 100ms intervals
            const newProgress = Math.min(song.progress + increment, 100);

            if (newProgress >= 100) {
              setPlayingSongId(null);
              return { ...song, progress: 100, isPlaying: false };
            }

            return { ...song, progress: newProgress };
          }
          return song;
        })
      );
    }, 100);

    return () => clearInterval(interval);
  }, [playingSongId]);

  const isFormValid = prompt.length >= 10 && prompt.length <= 500;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 p-8">
      <div className="max-w-4xl mx-auto">
        {/* Create Song Form */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-6">
            🎵 Create Your Song
          </h1>

          <div className="space-y-4">
            {/* Prompt Input */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Prompt ({prompt.length}/500 characters)
              </label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="A happy pop song about summer adventures..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                rows={4}
                maxLength={500}
                disabled={isGenerating}
              />
              {prompt.length > 0 && prompt.length < 10 && (
                <p className="text-sm text-red-500 mt-1">
                  Minimum 10 characters required
                </p>
              )}
            </div>

            {/* Genre and Mood */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Genre
                </label>
                <select
                  value={genre}
                  onChange={(e) => setGenre(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  disabled={isGenerating}
                >
                  {GENRES.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mood
                </label>
                <select
                  value={mood}
                  onChange={(e) => setMood(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  disabled={isGenerating}
                >
                  {MOODS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Generate Button */}
            <button
              onClick={handleGenerate}
              disabled={!isFormValid || isGenerating}
              className="w-full bg-purple-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              {isGenerating ? 'Generating...' : 'Generate Song'}
            </button>

            {/* Generation Progress */}
            {isGenerating && (
              <div className="bg-purple-50 rounded-lg p-4 space-y-3">
                <div className="flex items-center space-x-2">
                  <div className="animate-spin h-5 w-5 border-2 border-purple-600 border-t-transparent rounded-full"></div>
                  <p className="text-purple-800 font-medium">
                    Generating your song...
                  </p>
                </div>
                <p className="text-sm text-purple-600">
                  Step {currentStep + 1}/3: {GENERATION_STEPS[currentStep]}
                </p>
                <div className="w-full bg-purple-200 rounded-full h-2">
                  <div
                    className="bg-purple-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${((currentStep + 1) / 3) * 100}%` }}
                  ></div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Songs List */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">
            📚 Your Songs ({songs.length})
          </h2>

          {songs.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">
                No songs yet. Create your first track!
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {songs.map((song) => (
                <div
                  key={song.id}
                  className="border border-gray-200 rounded-lg p-5 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold text-gray-800 mb-1">
                        🎵 {song.title}
                      </h3>
                      <p className="text-sm text-gray-500">
                        {song.genre} • {song.mood} •{' '}
                        {formatTimeAgo(song.timestamp)}
                      </p>
                      <p className="text-sm text-gray-600 mt-2 italic">
                        "{song.prompt}"
                      </p>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  {song.progress > 0 && (
                    <div className="mb-3">
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-purple-600 h-2 rounded-full transition-all"
                          style={{ width: `${song.progress}%` }}
                        ></div>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        {song.isPlaying ? 'Playing...' : 'Paused'}{' '}
                        {Math.floor(song.progress)}%
                      </p>
                    </div>
                  )}

                  {/* Controls */}
                  <div className="flex space-x-3">
                    {song.isPlaying ? (
                      <button
                        onClick={() => handlePause(song.id)}
                        className="flex items-center space-x-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
                      >
                        <span>⏸</span>
                        <span>Pause</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => handlePlay(song.id)}
                        className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
                      >
                        <span>▶</span>
                        <span>Play</span>
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(song.id)}
                      className="flex items-center space-x-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
                    >
                      <span>🗑</span>
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
