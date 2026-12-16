import { useEffect, useRef } from 'react';

export function GlobalSignalGlobe() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    let rotation = 0;
    let pointerOffset = 0;
    let targetOffset = 0;
    const points: Array<{ latitude: number; longitude: number; signal: boolean }> = [];
    const rows = 15;
    const columns = 28;

    for (let row = 1; row < rows; row += 1) {
      const latitude = (Math.PI * row) / rows - Math.PI / 2;
      for (let column = 0; column < columns; column += 1) {
        points.push({
          latitude,
          longitude: (Math.PI * 2 * column) / columns,
          signal: (row * 13 + column * 7) % 23 === 0,
        });
      }
    }

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = bounds.width * ratio;
      canvas.height = bounds.height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const draw = () => {
      const { width, height } = canvas.getBoundingClientRect();
      context.clearRect(0, 0, width, height);
      const radius = Math.min(width * 0.43, height * 0.43);
      const centerX = width / 2;
      const centerY = height / 2;
      pointerOffset += (targetOffset - pointerOffset) * 0.04;
      rotation += reducedMotion ? 0 : 0.003;

      points.forEach(({ latitude, longitude, signal }) => {
        const angle = longitude + rotation + pointerOffset;
        const x3d = Math.cos(latitude) * Math.sin(angle);
        const y3d = Math.sin(latitude);
        const z3d = Math.cos(latitude) * Math.cos(angle);
        if (z3d < -0.08) return;
        const depth = (z3d + 1) / 2;
        const x = centerX + x3d * radius;
        const y = centerY + y3d * radius;
        const pulse = signal && !reducedMotion ? 0.55 + Math.sin(Date.now() / 480 + longitude) * 0.25 : 1;
        context.beginPath();
        context.arc(x, y, signal ? 1.8 : 1.1, 0, Math.PI * 2);
        context.fillStyle = signal
          ? `rgba(117, 168, 255, ${Math.max(0.35, depth * pulse)})`
          : `rgba(172, 189, 216, ${depth * 0.48})`;
        context.fill();
      });

      if (!reducedMotion) frame = window.requestAnimationFrame(draw);
    };

    const onPointerMove = (event: PointerEvent) => {
      const bounds = canvas.getBoundingClientRect();
      targetOffset = ((event.clientX - bounds.left) / bounds.width - 0.5) * 0.75;
    };
    const onPointerLeave = () => { targetOffset = 0; };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerleave', onPointerLeave);
    resize();
    draw();

    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  return (
    <div className="relative flex aspect-square w-full max-w-[19rem] items-center justify-center" aria-label="Animated globe illustrating global freelance lead discovery" role="img">
      <div className="absolute inset-4 rounded-full bg-primary/10 blur-3xl" aria-hidden="true" />
      <canvas ref={canvasRef} className="relative size-full" aria-hidden="true" />
      <span className="absolute left-[17%] top-[29%] size-2 rounded-full bg-primary shadow-[0_0_16px_hsl(var(--primary)/0.9)] motion-safe:animate-pulse" aria-hidden="true" />
      <span className="absolute bottom-[25%] right-[18%] size-1.5 rounded-full bg-primary shadow-[0_0_12px_hsl(var(--primary)/0.9)] motion-safe:animate-pulse" aria-hidden="true" />
    </div>
  );
}
