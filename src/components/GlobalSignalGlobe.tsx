import { useEffect, useRef } from 'react';

const glyphs = '░▒▓█▀▄▌▐│─┤├┴┬╭╮╰╯';

type SpherePoint = { x: number; y: number; z: number; glyph: string };

export function GlobalSignalGlobe() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let time = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = bounds.width;
      height = bounds.height;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      if (reducedMotion) render();
    };

    const render = () => {
      context.clearRect(0, 0, width, height);
      context.font = '12px monospace';
      context.textAlign = 'center';
      context.textBaseline = 'middle';

      const centerX = width / 2;
      const centerY = height / 2;
      const radius = Math.min(width, height) * 0.49;
      const points: SpherePoint[] = [];
      const rotationY = time * 0.3;
      const rotationX = time * 0.2;

      for (let longitude = 0; longitude < Math.PI * 2; longitude += 0.15) {
        for (let latitude = 0; latitude < Math.PI; latitude += 0.15) {
          const x = Math.sin(latitude) * Math.cos(longitude + time * 0.5);
          const y = Math.sin(latitude) * Math.sin(longitude + time * 0.5);
          const z = Math.cos(latitude);
          const rotatedX = x * Math.cos(rotationY) - z * Math.sin(rotationY);
          const rotatedZ = x * Math.sin(rotationY) + z * Math.cos(rotationY);
          const rotatedY = y * Math.cos(rotationX) - rotatedZ * Math.sin(rotationX);
          const depth = y * Math.sin(rotationX) + rotatedZ * Math.cos(rotationX);
          const glyphIndex = Math.floor(((depth + 1) / 2) * (glyphs.length - 1));
          points.push({
            x: centerX + rotatedX * radius,
            y: centerY + rotatedY * radius,
            z: depth,
            glyph: glyphs[glyphIndex],
          });
        }
      }

      points.sort((a, b) => a.z - b.z);
      points.forEach((point) => {
        const alpha = 0.18 + (point.z + 1) * 0.34;
        context.fillStyle = `rgba(16, 15, 14, ${alpha})`;
        context.fillText(point.glyph, point.x, point.y);
      });

      if (!reducedMotion) {
        time += 0.012;
        frameRef.current = window.requestAnimationFrame(render);
      }
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    render();

    return () => {
      window.cancelAnimationFrame(frameRef.current);
      observer.disconnect();
    };
  }, []);

  return <div className="relative flex aspect-square w-full items-center justify-center" role="img" aria-label="Animated typographic globe for global freelance opportunities"><canvas ref={canvasRef} className="size-full" aria-hidden="true" /></div>;
}
