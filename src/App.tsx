/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import MusicPlayer from './components/MusicPlayer';
import SnakeGame from './components/SnakeGame';

export default function App() {
  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-between p-4 overflow-hidden selection:bg-fuchsia-500/30">
      <div className="flex-1 flex flex-col items-center justify-center w-full max-w-4xl space-y-4">
        <div className="text-center space-y-2 mt-4">
          <h1 className="text-5xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-400 via-cyan-400 to-emerald-400 drop-shadow-[0_0_10px_rgba(34,211,238,0.4)]">
            NEON SNAKE
          </h1>
          <p className="text-slate-400 font-mono tracking-widest uppercase text-sm">
            AI Beats & Retro Glitches
          </p>
        </div>

        <SnakeGame />
      </div>

      <div className="w-full max-w-4xl mt-8 mb-4">
        <MusicPlayer />
      </div>
    </div>
  );
}
