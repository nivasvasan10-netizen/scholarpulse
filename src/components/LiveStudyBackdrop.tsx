import { useEffect, useRef } from 'react';

interface LiveStudyBackdropProps {
  enabled: boolean;
  theme: 'light' | 'dark';
  variant?: 'subtle' | 'expressive';
}

interface NodePoint {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  baseAlpha: number;
}

export function LiveStudyBackdrop({
  enabled,
  theme,
  variant = 'subtle',
}: LiveStudyBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const shouldAnimate = enabled && !prefersReduced;
    let rafId = 0;
    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const mouse = { x: -9999, y: -9999, active: false };
    let nodes: NodePoint[] = [];

    const createNodes = (w: number, h: number) => {
      const density = variant === 'expressive' ? 1 / 26000 : 1 / 38000;
      const count = Math.max(18, Math.min(variant === 'expressive' ? 56 : 36, Math.floor(w * h * density)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
        r: Math.random() * 1.4 + 0.9,
        baseAlpha: Math.random() * 0.35 + 0.25,
      }));
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createNodes(width, height);
    };

    resize();

    const isDark = theme === 'dark';
    const dotRgb = isDark ? '129, 140, 248' : '79, 70, 229';
    const lineRgb = isDark ? '139, 92, 246' : '99, 102, 241';
    const nodeOpacityScale = variant === 'expressive' ? (isDark ? 0.65 : 0.45) : (isDark ? 0.34 : 0.22);
    const lineOpacityScale = variant === 'expressive' ? (isDark ? 0.16 : 0.11) : (isDark ? 0.09 : 0.06);
    const linkDistance = variant === 'expressive' ? 145 : 125;

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);

      // Update positions gently
      if (shouldAnimate) {
        for (let i = 0; i < nodes.length; i += 1) {
          const n = nodes[i];
          n.x += n.vx;
          n.y += n.vy;

          if (n.x < -10) n.x = width + 10;
          else if (n.x > width + 10) n.x = -10;
          if (n.y < -10) n.y = height + 10;
          else if (n.y > height + 10) n.y = -10;

          if (mouse.active) {
            const dx = mouse.x - n.x;
            const dy = mouse.y - n.y;
            const distSq = dx * dx + dy * dy;
            if (distSq > 100 && distSq < 28900) {
              const dist = Math.sqrt(distSq);
              const pull = (1 - dist / 170) * 0.45;
              n.x -= (dx / dist) * pull;
              n.y -= (dy / dist) * pull;
            }
          }
        }
      }

      // Draw faint constellation links
      ctx.lineWidth = 1;
      for (let i = 0; i < nodes.length; i += 1) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j += 1) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < linkDistance * linkDistance) {
            const dist = Math.sqrt(distSq);
            const alpha = (1 - dist / linkDistance) * lineOpacityScale;
            ctx.strokeStyle = `rgba(${lineRgb}, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // Draw faint node dots
      for (let i = 0; i < nodes.length; i += 1) {
        const n = nodes[i];
        const alpha = n.baseAlpha * nodeOpacityScale;
        ctx.fillStyle = `rgba(${dotRgb}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Highlight gentle proximity line to cursor
      if (shouldAnimate && mouse.active) {
        for (let i = 0; i < nodes.length; i += 1) {
          const n = nodes[i];
          const dx = mouse.x - n.x;
          const dy = mouse.y - n.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < 150 * 150) {
            const alpha = (1 - Math.sqrt(distSq) / 150) * (lineOpacityScale * 1.8);
            ctx.strokeStyle = `rgba(${dotRgb}, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(mouse.x, mouse.y);
            ctx.lineTo(n.x, n.y);
            ctx.stroke();
          }
        }
      }

      if (shouldAnimate) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    // Throttled pointer tracking
    let movePending = false;
    const handlePointerMove = (e: PointerEvent) => {
      if (movePending) return;
      movePending = true;
      window.requestAnimationFrame(() => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
        mouse.active = true;
        movePending = false;
      });
    };

    const handlePointerLeave = () => {
      mouse.active = false;
    };

    window.addEventListener('resize', resize, { passive: true });
    if (shouldAnimate) {
      window.addEventListener('pointermove', handlePointerMove, { passive: true });
      document.addEventListener('pointerleave', handlePointerLeave);
    }

    drawFrame();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, [enabled, theme, variant]);

  const isExpressive = variant === 'expressive';
  const orbOpacity = isExpressive
    ? 'opacity-[0.55] dark:opacity-[0.42]'
    : 'opacity-[0.30] dark:opacity-[0.22]';

  return (
    <div
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Subtle architectural dot grid */}
      <div
        className={`absolute inset-0 ${
          theme === 'dark'
            ? 'bg-[radial-gradient(rgba(148,163,184,0.12)_1px,transparent_1px)]'
            : 'bg-[radial-gradient(rgba(100,116,139,0.14)_1px,transparent_1px)]'
        } [background-size:28px_28px] ${
          isExpressive ? 'opacity-65' : 'opacity-45'
        }`}
      />

      {/* Ambient radial gradient orbs */}
      <div
        className={`absolute -top-24 -left-20 w-[44vw] h-[44vw] max-w-[680px] max-h-[680px] rounded-full blur-[96px] ${orbOpacity} ${
          enabled ? 'ambient-orb-a' : ''
        }`}
        style={{
          background:
            theme === 'dark'
              ? 'radial-gradient(circle, rgba(99,102,241,0.55) 0%, rgba(79,70,229,0.14) 55%, transparent 75%)'
              : 'radial-gradient(circle, rgba(99,102,241,0.34) 0%, rgba(129,140,248,0.12) 55%, transparent 75%)',
        }}
      />

      <div
        className={`absolute top-1/4 -right-24 w-[42vw] h-[42vw] max-w-[640px] max-h-[640px] rounded-full blur-[100px] ${orbOpacity} ${
          enabled ? 'ambient-orb-b' : ''
        }`}
        style={{
          background:
            theme === 'dark'
              ? 'radial-gradient(circle, rgba(139,92,246,0.48) 0%, rgba(124,58,237,0.12) 55%, transparent 75%)'
              : 'radial-gradient(circle, rgba(167,139,250,0.34) 0%, rgba(196,181,253,0.10) 55%, transparent 75%)',
        }}
      />

      <div
        className={`absolute -bottom-28 left-1/3 w-[38vw] h-[38vw] max-w-[580px] max-h-[580px] rounded-full blur-[96px] ${orbOpacity} ${
          enabled ? 'ambient-orb-c' : ''
        }`}
        style={{
          background:
            theme === 'dark'
              ? 'radial-gradient(circle, rgba(16,185,129,0.30) 0%, rgba(6,182,212,0.12) 55%, transparent 75%)'
              : 'radial-gradient(circle, rgba(6,182,212,0.22) 0%, rgba(16,185,129,0.10) 55%, transparent 75%)',
        }}
      />

      {/* Interactive constellation canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
}
