import React, { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  gravity: number;
  drag: number;
  delayMs: number;
  rot: number;
  vRot: number;
  kind: 'square' | 'puff';
}

export interface ShatterRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface DomainBlastCanvasProps {
  originX?: number;
  originY?: number;
  shatterRect?: ShatterRect | null;
}

const EXPLOSION_COLORS = [
  '#ffffff',
  '#f1f5f9',
  '#e2e8f0',
  '#cbd5e1',
  '#94a3b8',
];

const POPOVER_SHARD_COLORS = [
  '#0f172a',
  '#1e293b',
  '#334155',
  '#0e7490',
  '#38bdf8',
  '#e2e8f0',
  '#ffffff',
];

export const DomainBlastCanvas: React.FC<DomainBlastCanvasProps> = ({
  originX,
  originY,
  shatterRect,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cx = originX ?? Math.max(width - 140, width * 0.72);
    const cy = originY ?? 96;

    const particles: Particle[] = [];

    // 1) Break the popover card itself into falling pixel shards
    if (shatterRect) {
      const step = 14;
      for (let py = shatterRect.y; py < shatterRect.y + shatterRect.height; py += step) {
        for (let px = shatterRect.x; px < shatterRect.x + shatterRect.width; px += step) {
          const relY = (py - shatterRect.y) / Math.max(1, shatterRect.height);
          const relX = (px - shatterRect.x) / Math.max(1, shatterRect.width);
          const dx = px - cx;
          const dy = py - cy;
          const dist = Math.max(12, Math.hypot(dx, dy));

          // Color sampled by region of the popover (button at bottom, avatar/title at top)
          let color = POPOVER_SHARD_COLORS[Math.floor(Math.random() * 3)];
          if (relY > 0.68) {
            color = Math.random() < 0.75 ? '#0e7490' : '#38bdf8';
          } else if (relX < 0.28 && relY < 0.55) {
            color = Math.random() < 0.6 ? '#f8fafc' : '#cbd5e1';
          } else if (Math.random() < 0.25) {
            color = '#cbd5e1';
          }

          const push = 2.5 + Math.random() * 6.5;
          particles.push({
            x: px,
            y: py,
            vx: (dx / dist) * push + (Math.random() - 0.5) * 3.2,
            vy: (dy / dist) * push * 0.7 - (1.5 + Math.random() * 3.5),
            size: 8 + Math.floor(Math.random() * 10),
            color,
            alpha: 0.96,
            gravity: 0.3 + Math.random() * 0.22,
            drag: 0.975,
            delayMs: Math.random() * 45,
            rot: (Math.random() - 0.5) * 0.4,
            vRot: (Math.random() - 0.5) * 0.14,
            kind: 'square',
          });
        }
      }
    }

    // 2) White/grey pixelated explosion debris bursting from the blast origin
    for (let i = 0; i < 140; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.6 + Math.random() * 11;
      const isLarge = Math.random() < 0.22;
      const size = isLarge
        ? 13 + Math.floor(Math.random() * 16)
        : 5 + Math.floor(Math.random() * 9);

      particles.push({
        x: cx + (Math.random() - 0.5) * 30,
        y: cy + (Math.random() - 0.5) * 30,
        vx: Math.cos(angle) * speed * (0.75 + Math.random() * 0.55),
        vy: Math.sin(angle) * speed * 0.85 - 2.2,
        size,
        color: EXPLOSION_COLORS[Math.floor(Math.random() * EXPLOSION_COLORS.length)],
        alpha: 0.92 + Math.random() * 0.08,
        gravity: 0.28 + Math.random() * 0.24,
        drag: 0.968 + Math.random() * 0.014,
        delayMs: Math.random() * 60,
        rot: 0,
        vRot: (Math.random() - 0.5) * 0.1,
        kind: 'square',
      });
    }

    // 3) Smoke puffs at impact
    for (let i = 0; i < 20; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.6 + Math.random() * 5.8;
      particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 16 + Math.random() * 22,
        color: Math.random() < 0.5 ? 'rgba(226, 232, 240, 0.55)' : 'rgba(148, 163, 184, 0.45)',
        alpha: 0.72,
        gravity: 0.06,
        drag: 0.93,
        delayMs: 0,
        rot: 0,
        vRot: 0,
        kind: 'puff',
      });
    }

    const startTime = performance.now();
    let rafId = 0;

    const render = (now: number) => {
      const elapsed = now - startTime;
      ctx.clearRect(0, 0, width, height);

      if (elapsed < 240) {
        const flashAlpha = (1 - elapsed / 240) * 0.5;
        ctx.fillStyle = `rgba(255, 255, 255, ${flashAlpha.toFixed(3)})`;
        ctx.fillRect(0, 0, width, height);
      }

      let alive = false;
      for (const p of particles) {
        if (elapsed < p.delayMs) {
          alive = true;
          continue;
        }

        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vRot;

        if (p.kind === 'puff') {
          p.alpha -= 0.022;
          p.size += 0.65;
        } else if (elapsed > 1400) {
          p.alpha -= 0.022;
        }

        if (p.alpha <= 0.01 || p.y > height + 40) {
          continue;
        }

        alive = true;
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));

        if (p.kind === 'puff') {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.translate(p.x + p.size / 2, p.y + p.size / 2);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        }
        ctx.restore();
      }

      if (alive && elapsed < 2600) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [originX, originY, shatterRect]);

  return <canvas ref={canvasRef} className="domain-blast-canvas" aria-hidden="true" />;
};
