import { useState, useEffect, useRef } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, Music } from 'lucide-react';
import { SONGS } from '../data';

export default function MusicPlayer() {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const currentSong = SONGS[currentIdx];

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(e => {
          console.log('Autoplay blocked:', e);
          setIsPlaying(false);
        });
      } else {
        audioRef.current.pause();
      }
    }
  }, [currentIdx, isPlaying]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const handleNext = () => {
    setCurrentIdx((prev) => (prev + 1) % SONGS.length);
    setIsPlaying(true);
  };

  const handlePrev = () => {
    setCurrentIdx((prev) => (prev - 1 + SONGS.length) % SONGS.length);
    setIsPlaying(true);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setProgress(audioRef.current.currentTime);
      setDuration(audioRef.current.duration || 0);
    }
  };

  const handleEnded = () => handleNext();

  const formatTime = (time: number) => {
    if (isNaN(time)) return "0:00";
    const m = Math.floor(time / 60);
    const s = Math.floor(time % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-slate-900/50 backdrop-blur-md border border-fuchsia-500/20 rounded-2xl p-6 shadow-[0_0_40px_rgba(217,70,239,0.1)] relative overflow-hidden group w-full">
      {/* Neon Glow underlying */}
      <div className={`absolute -right-20 -top-20 w-40 h-40 bg-fuchsia-500/20 blur-3xl rounded-full transition-opacity duration-1000 ${isPlaying ? 'opacity-100' : 'opacity-30'}`} />
      <div className={`absolute -left-20 -bottom-20 w-40 h-40 bg-cyan-500/20 blur-3xl rounded-full transition-opacity duration-1000 ${isPlaying ? 'opacity-100' : 'opacity-30'}`} />

      <audio
        ref={audioRef}
        src={currentSong.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
        onLoadedMetadata={handleTimeUpdate}
      />

      <div className="relative z-10 flex flex-col md:flex-row items-center gap-6">
        {/* Now Playing Info */}
        <div className="flex items-center gap-4 flex-1 w-full shrink-0">
          <div className={`w-14 h-14 rounded-full bg-gradient-to-tr from-fuchsia-500 to-cyan-500 flex items-center justify-center shadow-[0_0_15px_rgba(217,70,239,0.4)] transition-all duration-700 ${isPlaying ? 'animate-[spin_4s_linear_infinite]' : ''}`}>
            <div className="w-4 h-4 bg-slate-900 rounded-full" />
          </div>
          <div className="space-y-1 overflow-hidden min-w-[150px]">
             <p className="text-emerald-400 font-mono text-xs uppercase tracking-widest flex items-center gap-2">
               <Music className="w-3 h-3" /> Now Playing
             </p>
             <h3 className="text-white font-medium truncate drop-shadow-[0_0_5px_rgba(255,255,255,0.3)]">
               {currentSong.title}
             </h3>
             <p className="text-slate-400 text-sm truncate">
               {currentSong.artist}
             </p>
          </div>
        </div>

        {/* Controls and Scrubber */}
        <div className="flex flex-col items-center flex-[2] w-full max-w-md">
          <div className="flex items-center gap-6 mb-3">
            <button
              onClick={handlePrev}
              className="text-slate-400 hover:text-cyan-400 transition-colors drop-shadow-[0_0_8px_transparent] hover:drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]"
            >
              <SkipBack className="w-6 h-6 fill-current" />
            </button>
            <button
              onClick={togglePlay}
              className="w-14 h-14 rounded-full bg-fuchsia-500 text-black flex items-center justify-center hover:bg-fuchsia-400 hover:scale-105 transition-all shadow-[0_0_20px_rgba(217,70,239,0.5)]"
            >
              {isPlaying ? (
                <Pause className="w-6 h-6 fill-current" />
              ) : (
                <Play className="w-6 h-6 fill-current ml-1" />
              )}
            </button>
            <button
              onClick={handleNext}
              className="text-slate-400 hover:text-cyan-400 transition-colors drop-shadow-[0_0_8px_transparent] hover:drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]"
            >
              <SkipForward className="w-6 h-6 fill-current" />
            </button>
          </div>

          {/* Scrubber Area */}
          <div className="flex items-center gap-3 w-full font-mono text-xs text-slate-400">
            <span>{formatTime(progress)}</span>
            <div
               className="h-1 flex-1 bg-slate-800 rounded-full overflow-hidden relative cursor-pointer"
               onClick={(e) => {
                 if (audioRef.current && duration > 0) {
                   const rect = e.currentTarget.getBoundingClientRect();
                   const x = e.clientX - rect.left;
                   audioRef.current.currentTime = (x * duration) / rect.width;
                 }
               }}
            >
              <div
                className="absolute inset-y-0 left-0 bg-gradient-to-r from-cyan-400 to-fuchsia-400 shadow-[0_0_10px_rgba(217,70,239,0.5)] transition-all duration-100 ease-linear"
                style={{ width: `${duration > 0 ? (progress / duration) * 100 : 0}%` }}
              />
            </div>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        {/* Volume - Desktop only purely visual */}
        <div className="hidden md:flex flex-1 justify-end items-center gap-2 text-slate-500">
           <Volume2 className="w-4 h-4" />
           <div className="w-16 h-1 bg-slate-800 rounded-full overflow-hidden">
             <div className="w-2/3 h-full bg-slate-500 rounded-full" />
           </div>
        </div>
      </div>
    </div>
  );
}
