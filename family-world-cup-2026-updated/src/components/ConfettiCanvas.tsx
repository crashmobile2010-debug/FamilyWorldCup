import { useEffect, useRef } from 'react';

interface Particle {
  x: number; y: number; vx: number; vy: number;
  g: number; s: number; c: string; r: number; vr: number; life: number;
}

const COLS = ["#ffd23f","#ff2e93","#1fe0cf","#21e07a","#3f8cff","#ff7a3c"];

function mkP(x: number, y: number, big: boolean): Particle {
  return {
    x, y,
    vx: (Math.random() - 0.5) * (big ? 14 : 8),
    vy: (Math.random() - 1) * (big ? 13 : 8) - 3,
    g: 0.32,
    s: Math.random() * 7 + 4,
    c: COLS[Math.floor(Math.random() * COLS.length)],
    r: Math.random() * 6,
    vr: (Math.random() - 0.5) * 0.4,
    life: big ? 120 : 70,
  };
}

export const confettiRef = {
  burst: () => {},
  bigConfetti: () => {},
};

export function ConfettiCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const partsRef = useRef<Particle[]>([]);
  const rafRef = useRef<number>(0);

  function animLoop() {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d')!;
    ctx.clearRect(0, 0, cv.width, cv.height);
    partsRef.current = partsRef.current.filter(p => p.life-- > 0);
    partsRef.current.forEach(p => {
      p.vy += p.g; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.r);
      ctx.fillStyle = p.c;
      ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.6);
      ctx.restore();
    });
    if (partsRef.current.length) {
      rafRef.current = requestAnimationFrame(animLoop);
    } else {
      ctx.clearRect(0, 0, cv.width, cv.height);
    }
  }

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    function resize() { cv!.width = innerWidth; cv!.height = innerHeight; }
    resize();
    window.addEventListener('resize', resize);

    confettiRef.burst = () => {
      for (let i = 0; i < 22; i++)
        partsRef.current.push(mkP(innerWidth / 2, innerHeight * 0.42, false));
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(animLoop);
    };

    confettiRef.bigConfetti = () => {
      for (let i = 0; i < 160; i++)
        partsRef.current.push(mkP(innerWidth / 2, innerHeight / 3, true));
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(animLoop);
    };

    return () => window.removeEventListener('resize', resize);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 200 }}
    />
  );
}
