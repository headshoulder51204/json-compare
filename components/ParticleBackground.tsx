'use client';

import { useEffect, useRef } from 'react';

interface Particle {
  x: number; y: number; vx: number; vy: number; baseVy: number;
  size: number; opacity: number; baseOpacity: number; char: string;
}

const JSON_CHARS = ['{', '}', '[', ']', ':', '"', ',', '0', '1', 'true', 'null', '=>', '...'];
function randomChar() { return JSON_CHARS[Math.floor(Math.random() * JSON_CHARS.length)]; }

export function ParticleBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef  = useRef({ x: -9999, y: -9999 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    const particles: Particle[] = [];

    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener('resize', resize);

    const onMouseMove = (e: MouseEvent) => { mouseRef.current = { x: e.clientX, y: e.clientY }; };
    window.addEventListener('mousemove', onMouseMove);

    const spawn = (): Particle => {
      const baseOp = 0.04 + Math.random() * 0.1;
      const baseVy = -(0.22 + Math.random() * 0.5);
      return { x: Math.random() * canvas.width, y: canvas.height + 20, vx: (Math.random() - 0.5) * 0.4, vy: baseVy, baseVy, size: 8 + Math.random() * 13, opacity: baseOp, baseOpacity: baseOp, char: randomChar() };
    };

    for (let i = 0; i < 38; i++) { const p = spawn(); p.y = Math.random() * canvas.height; particles.push(p); }

    const getColor = () => document.documentElement.classList.contains('dark') ? '240,200,140' : '44,26,14';

    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const color = getColor();
      const { x: mx, y: my } = mouseRef.current;

      particles.forEach((p, i) => {
        const dx = p.x - mx; const dy = p.y - my;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const repulseRadius = 110;
        if (dist < repulseRadius && dist > 0) {
          const force = (repulseRadius - dist) / repulseRadius;
          p.vx += (dx / dist) * force * 0.28;
          p.vy += (dy / dist) * force * 0.28;
          p.opacity = Math.min(p.baseOpacity * 3.5, 0.55);
        } else {
          p.opacity += (p.baseOpacity - p.opacity) * 0.04;
          p.vy += (p.baseVy - p.vy) * 0.02;
        }
        p.vx *= 0.96; p.x += p.vx; p.y += p.vy;

        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, p.opacity));
        ctx.fillStyle = `rgb(${color})`;
        ctx.font = `bold ${p.size}px 'JetBrains Mono', monospace`;
        ctx.fillText(p.char, p.x, p.y);
        ctx.restore();

        if (p.y < -20) particles[i] = spawn();
      });

      if (particles.length < 42 && Math.random() < 0.012) particles.push(spawn());
      animId = requestAnimationFrame(tick);
    };

    tick();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
    };
  }, []);

  return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-0" />;
}
