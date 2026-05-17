import { useEffect, useRef } from "react";

function hexToRgb(hex: string) {
  return {
    r: parseInt(hex.slice(1, 3), 16),
    g: parseInt(hex.slice(3, 5), 16),
    b: parseInt(hex.slice(5, 7), 16),
  };
}

export function AuraBg({ color, isDark }: { color: string; isDark: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const colorRef = useRef(color);
  const darkRef  = useRef(isDark);

  useEffect(() => { colorRef.current = color; }, [color]);
  useEffect(() => { darkRef.current  = isDark; }, [isDark]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;

    function resize() {
      if (!canvas) return;
      canvas.width  = canvas.offsetWidth  || Math.min(window.innerWidth, 480);
      canvas.height = canvas.offsetHeight || window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    const pts = Array.from({ length: 36 }, () => ({
      x:  Math.random() * (canvas.width  || 400),
      y:  Math.random() * (canvas.height || 800),
      r:  Math.random() * 1.7 + 0.4,
      vx: Math.random() * 0.44 + 0.07,
      vy: (Math.random() - 0.5) * 0.22,
      a:  Math.random() * 0.48 + 0.12,
      tp: Math.random() * Math.PI * 2,
      ts: Math.random() * 0.034 + 0.009,
    }));

    function animate() {
      if (!canvas || !ctx) return;
      const W = canvas.width;
      const H = canvas.height;
      if (!W || !H) { animId = requestAnimationFrame(animate); return; }

      ctx.clearRect(0, 0, W, H);

      const { r, g, b } = hexToRgb(colorRef.current);
      const pBase = darkRef.current ? 0.72 : 0.50;

      for (const p of pts) {
        p.x  += p.vx;
        p.y  += p.vy;
        p.tp += p.ts;
        if (p.x > W + 8) { p.x = -8; p.y = Math.random() * H; }
        if (p.y < -8)  p.y = H + 8;
        if (p.y > H + 8) p.y = -8;

        const tw    = 0.45 + 0.55 * Math.sin(p.tp);
        const alpha = p.a * tw * pBase;

        const gr = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5.5);
        gr.addColorStop(0,   `rgba(${r},${g},${b},${alpha * 0.88})`);
        gr.addColorStop(0.5, `rgba(${r},${g},${b},${alpha * 0.22})`);
        gr.addColorStop(1,   `rgba(${r},${g},${b},0)`);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 5.5, 0, Math.PI * 2);
        ctx.fillStyle = gr;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${alpha})`;
        ctx.fill();
      }

      animId = requestAnimationFrame(animate);
    }

    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed",
        top: 0,
        left: "50%",
        transform: "translateX(-50%)",
        width: "min(100vw, 480px)",
        height: "100vh",
        pointerEvents: "none",
        zIndex: 1,
        opacity: isDark ? 1 : 0,
        transition: "opacity 0.7s ease",
      }}
    />
  );
}
