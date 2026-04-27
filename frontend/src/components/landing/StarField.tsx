import { useEffect, useMemo, useRef } from 'react';

interface Star {
  x: number;
  y: number;
  r: number;
  o: number;       // base opacity
  twinkle: number; // phase
  speed: number;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

/**
 * Canvas-based starfield. Twinkles in place plus the occasional shooting star.
 * Cheaper than rendering hundreds of DOM elements with CSS animations and
 * scales smoothly across full-screen widths.
 */
export default function StarField({ density = 1 }: { density?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const config = useMemo(
    () => ({
      starCount: Math.round(220 * density),
      shootingChance: 0.003,
    }),
    [density],
  );

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    let raf = 0;
    let stars: Star[] = [];
    let shooters: ShootingStar[] = [];

    const dpr = window.devicePixelRatio || 1;

    const resize = () => {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = window.innerWidth + 'px';
      canvas.style.height = window.innerHeight + 'px';
      ctx.scale(dpr, dpr);
      stars = Array.from({ length: config.starCount }, () => ({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        r: Math.random() * 1.4 + 0.2,
        o: Math.random() * 0.7 + 0.2,
        twinkle: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.02 + 0.005,
      }));
    };

    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      // Stars
      for (const s of stars) {
        s.twinkle += s.speed;
        const o = s.o * (0.5 + Math.sin(s.twinkle) * 0.5);
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(246, 244, 210, ${o})`;
        ctx.fill();
      }

      // Maybe spawn a shooting star
      if (Math.random() < config.shootingChance && shooters.length < 2) {
        shooters.push({
          x: Math.random() * window.innerWidth,
          y: Math.random() * (window.innerHeight * 0.4),
          vx: -(Math.random() * 6 + 4),
          vy: Math.random() * 3 + 1,
          life: 0,
          maxLife: 60,
        });
      }

      // Update + draw shooters
      shooters = shooters.filter((s) => s.life < s.maxLife);
      for (const s of shooters) {
        s.x += s.vx;
        s.y += s.vy;
        s.life += 1;
        const grad = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * 8, s.y - s.vy * 8);
        const alpha = 1 - s.life / s.maxLife;
        grad.addColorStop(0, `rgba(246, 244, 210, ${alpha})`);
        grad.addColorStop(1, `rgba(246, 244, 210, 0)`);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - s.vx * 8, s.y - s.vy * 8);
        ctx.stroke();
      }

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [config]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 -z-10"
      aria-hidden="true"
    />
  );
}
