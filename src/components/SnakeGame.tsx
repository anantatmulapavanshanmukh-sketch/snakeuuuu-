import { useState, useEffect, useRef } from 'react';
import { RotateCcw, Play } from 'lucide-react';

type Point = { x: number, y: number };

const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }, { x: 10, y: 11 }];
const INITIAL_DIR = { x: 0, y: -1 };
const SPEED = 130;

const randomFood = (snake: Point[]) => {
  let newFood;
  while (true) {
    newFood = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE)
    };
    if (!snake.some(segment => segment.x === newFood.x && segment.y === newFood.y)) {
      break;
    }
  }
  return newFood;
};

export default function SnakeGame() {
  const [gameState, setGameState] = useState({
    snake: INITIAL_SNAKE,
    food: randomFood(INITIAL_SNAKE),
    dir: INITIAL_DIR,
    gameOver: false,
    score: 0,
    isPaused: true
  });

  const dirQueueRef = useRef<Point[]>([]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
        e.preventDefault();
      }

      if (e.key === " ") {
        setGameState(prev => prev.gameOver ? resetGame() : { ...prev, isPaused: !prev.isPaused });
        return;
      }

      let newDir: Point | null = null;
      switch (e.key) {
        case 'ArrowUp': case 'w': case 'W': newDir = { x: 0, y: -1 }; break;
        case 'ArrowDown': case 's': case 'S': newDir = { x: 0, y: 1 }; break;
        case 'ArrowLeft': case 'a': case 'A': newDir = { x: -1, y: 0 }; break;
        case 'ArrowRight': case 'd': case 'D': newDir = { x: 1, y: 0 }; break;
      }

      if (newDir) {
        dirQueueRef.current.push(newDir);
        setGameState(prev => prev.isPaused ? { ...prev, isPaused: false } : prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (!gameState.gameOver && !gameState.isPaused) {
      interval = setInterval(() => {
        setGameState(prev => {
          let currentDir = prev.dir;
          while (dirQueueRef.current.length > 0) {
            const queued = dirQueueRef.current.shift()!;
            if ((queued.x !== 0 && queued.x !== -currentDir.x) || (queued.y !== 0 && queued.y !== -currentDir.y)) {
              currentDir = queued;
              break;
            }
          }

          const head = prev.snake[0];
          const newHead = { x: head.x + currentDir.x, y: head.y + currentDir.y };

          // Check bounds
          if (newHead.x < 0 || newHead.x >= GRID_SIZE || newHead.y < 0 || newHead.y >= GRID_SIZE) {
            return { ...prev, gameOver: true };
          }

          // Check self collision
          if (prev.snake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
            return { ...prev, gameOver: true };
          }

          const ateFood = newHead.x === prev.food.x && newHead.y === prev.food.y;
          const newSnake = [newHead, ...prev.snake];

          if (!ateFood) {
            newSnake.pop();
          }

          return {
            ...prev,
            snake: newSnake,
            dir: currentDir,
            food: ateFood ? randomFood(newSnake) : prev.food,
            score: prev.score + (ateFood ? 10 : 0)
          };
        });
      }, SPEED);
    }
    return () => clearInterval(interval);
  }, [gameState.gameOver, gameState.isPaused]);

  const resetGame = () => {
    dirQueueRef.current = [];
    return {
      snake: INITIAL_SNAKE,
      food: randomFood(INITIAL_SNAKE),
      dir: INITIAL_DIR,
      gameOver: false,
      score: 0,
      isPaused: false
    };
  };

  return (
    <div className="flex flex-col items-center w-full max-w-lg mt-4">
      <div className="flex justify-between items-center w-full mb-4 px-2 font-mono text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]">
        <div className="text-xl tracking-wider font-semibold">
          SCORE: {gameState.score.toString().padStart(4, '0')}
        </div>
        <div className="text-sm uppercase tracking-widest text-fuchsia-400 opacity-80">
          {gameState.gameOver ? 'SYSTEM FAILURE' : (gameState.isPaused ? 'SYSTEM IDLE' : 'SYSTEM ACTIVE')}
        </div>
      </div>

      <div className="w-full aspect-square bg-slate-900 border border-slate-700/50 rounded-lg relative overflow-hidden shadow-[0_0_30px_rgba(8,145,178,0.15)] ring-1 ring-white/10">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-900/10 via-slate-900/5 to-slate-900" />

        <div
          className="absolute bg-fuchsia-500 rounded-full shadow-[0_0_15px_#d946ef] animate-[pulse_1.5s_ease-in-out_infinite]"
          style={{ left: `${(gameState.food.x / GRID_SIZE) * 100}%`, top: `${(gameState.food.y / GRID_SIZE) * 100}%`, width: `${100 / GRID_SIZE}%`, height: `${100 / GRID_SIZE}%`, transform: 'scale(0.7)' }}
        />

        {gameState.snake.map((segment, i) => (
          <div
            key={`${segment.x}-${segment.y}-${i}`}
            className={`absolute rounded-sm transition-all duration-75 ${
              i === 0 ? 'bg-cyan-300 shadow-[0_0_15px_#67e8f9] z-10' : 'bg-cyan-500/80 shadow-[0_0_8px_#06b6d4]'
            }`}
            style={{ left: `${(segment.x / GRID_SIZE) * 100}%`, top: `${(segment.y / GRID_SIZE) * 100}%`, width: `${100 / GRID_SIZE}%`, height: `${100 / GRID_SIZE}%`, transform: i === 0 ? 'scale(0.95)' : 'scale(0.85)' }}
          />
        ))}

        {(gameState.gameOver || gameState.isPaused) && (
          <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-[2px] flex flex-col items-center justify-center p-6 text-center z-20">
            {gameState.gameOver ? (
              <>
                <h2 className="text-5xl font-black text-rose-500 mb-2 drop-shadow-[0_0_15px_rgba(244,63,94,0.7)]">GAME OVER</h2>
                <p className="text-slate-200 font-mono mb-8">Final Score: {gameState.score}</p>
                <button
                  onClick={() => setGameState(resetGame())}
                  className="group flex items-center gap-3 px-8 py-4 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/50 rounded-xl font-mono transition-all hover:scale-105"
                >
                  <RotateCcw className="w-6 h-6 group-hover:-rotate-180 transition-transform duration-500" />
                  REBOOT
                </button>
              </>
            ) : (
              <>
                <h2 className="text-4xl font-black text-cyan-400 mb-8 tracking-widest">READY</h2>
                <button
                  onClick={() => setGameState(prev => ({ ...prev, isPaused: false }))}
                  className="group flex items-center gap-3 px-8 py-4 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/50 rounded-xl font-mono transition-all hover:scale-105"
                >
                  <Play className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                  START
                </button>
              </>
            )}
          </div>
        )}
      </div>
      <div className="mt-6 flex flex-col items-center gap-2 text-slate-500 font-mono text-xs opacity-70">
        <p>Use [ARROW KEYS] or [WASD] to navigate.</p>
        <p>Execute [SPACE] to pause/resume.</p>
      </div>
    </div>
  );
}
