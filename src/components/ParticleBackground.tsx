import React, { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  size: number;
  speedX: number;
  speedY: number;
  alpha: number;
  targetAlpha: number;
  color: string;
  rotation: number;
  rotationSpeed: number;
  originalX: number;
  originalY: number;
}

interface InteractiveSpark {
  x: number;
  y: number;
  size: number;
  speedX: number;
  speedY: number;
  alpha: number;
  decay: number;
  color: string;
  angle: number;
}

export default function ParticleBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mouseRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0, isMoving: false });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let particles: Particle[] = [];
    let sparks: InteractiveSpark[] = [];
    let width = 0;
    let height = 0;

    // Beautiful warm lantern-glow and twilight ember palette (oranges, ambers, warm gold, peach, soft starburst white)
    const lanternColors = [
      "rgba(255, 137, 47, ",  // Radiant orange lantern heat
      "rgba(255, 180, 75, ",  // Candlelight warm gold
      "rgba(255, 230, 160, ", // Shimmering light peach cream
      "rgba(244, 105, 36, ",  // Warm terracotta sunset
      "rgba(251, 146, 60, ",  // Cozy pumpkin light
    ];

    const initCanvas = () => {
      const container = containerRef.current;
      if (!container || !canvas) return;
      
      width = container.clientWidth;
      height = container.clientHeight;
      
      // Handle high DPI screens
      const dpr = window.devicePixelRatio || 1;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      
      ctx.scale(dpr, dpr);
      
      createParticles();
    };

    const createParticles = () => {
      particles = [];
      const density = Math.min(50, Math.floor((width * height) / 32000)); // Dreamy calibrated density
      for (let i = 0; i < density; i++) {
        const x = Math.random() * width;
        const y = Math.random() * height;
        particles.push({
          x,
          y,
          originalX: x,
          originalY: y,
          size: Math.random() * 5.5 + 1.2, // Slightly larger range for lanterns
          speedX: (Math.random() - 0.5) * 0.18, // Slower sway
          speedY: -(Math.random() * 0.35 + 0.12), // Gentle upward lift
          alpha: 0,
          targetAlpha: Math.random() * 0.65 + 0.15,
          color: lanternColors[Math.floor(Math.random() * lanternColors.length)],
          rotation: (Math.random() - 0.5) * 0.2, // Subtle tilt
          rotationSpeed: (Math.random() - 0.5) * 0.002, // Extremely slow romantic turning
        });
      }
    };

    const createSparkTrail = (x: number, y: number) => {
      const sparkCount = 3; // Magical embers trail
      for (let i = 0; i < sparkCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 1.6 + 0.6;
        sparks.push({
          x,
          y,
          size: Math.random() * 2 + 0.8,
          speedX: Math.cos(angle) * speed,
          speedY: Math.sin(angle) * speed - 0.4, // Add upward lift
          alpha: 1,
          decay: Math.random() * 0.02 + 0.012,
          color: lanternColors[Math.floor(Math.random() * lanternColors.length)],
          angle: Math.random() * Math.PI * 2,
        });
      }
    };

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Smooth mouse coordinates interpolation for parallax and wind
      mouseRef.current.x += (mouseRef.current.targetX - mouseRef.current.x) * 0.08;
      mouseRef.current.y += (mouseRef.current.targetY - mouseRef.current.y) * 0.08;

      const parallaxX = (mouseRef.current.x - width / 2) * 0.025;
      const parallaxY = (mouseRef.current.y - height / 2) * 0.025;

      // Draw background particles (floating lanterns or soft ember sparks)
      particles.forEach((p) => {
        // Apply upward drift and slight horizontal swaying sine wave
        p.y += p.speedY;
        p.x += p.speedX + Math.sin(p.y * 0.008) * 0.08;

        // Interactive mouse push (lanterns float away gently when brushed)
        const dx = p.x + parallaxX - mouseRef.current.x;
        const dy = p.y + parallaxY - mouseRef.current.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < 160) {
          const force = (160 - distance) / 160;
          p.x += (dx / distance) * force * 0.9;
          p.y += (dy / distance) * force * 0.7;
        }

        // Fade in smoothly at first, and fluctuate slightly for a flickering candle look
        if (p.alpha < p.targetAlpha) {
          p.alpha += 0.01;
        } else {
          p.alpha += (Math.random() - 0.5) * 0.015;
          p.alpha = Math.max(0.1, Math.min(p.targetAlpha, p.alpha));
        }

        // Keep inside canvas bounds
        if (p.y < -30) {
          p.y = height + 30;
          p.x = Math.random() * width;
          p.alpha = 0;
        }
        if (p.x < -30) p.x = width + 30;
        if (p.x > width + 30) p.x = -30;

        p.rotation += p.rotationSpeed;

        ctx.save();
        ctx.translate(p.x + parallaxX, p.y + parallaxY);
        ctx.rotate(p.rotation);

        // Customize rendering based on particle size (Large = Sky Lantern, Small = Spark/Ember)
        if (p.size > 3.2) {
          // 1. Draw a warm golden ambient halo
          const haloSize = p.size * 3.5;
          const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, haloSize);
          gradient.addColorStop(0, `${p.color}${p.alpha * 0.85})`);
          gradient.addColorStop(0.4, `${p.color}${p.alpha * 0.25})`);
          gradient.addColorStop(1, `${p.color}0)`);
          
          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.arc(0, 0, haloSize, 0, Math.PI * 2);
          ctx.fill();

          // 2. Draw a soft, tapered sky lantern shape (trapezoid/rounded square with hot candle bottom)
          const lWidth = p.size * 1.5;
          const lHeight = p.size * 2.1;
          
          ctx.fillStyle = `${p.color}${p.alpha * 0.9})`;
          ctx.strokeStyle = `rgba(255, 255, 255, ${p.alpha * 0.2})`;
          ctx.lineWidth = 0.5;

          ctx.beginPath();
          // Warm tapered lantern drawing path
          ctx.moveTo(-lWidth * 0.45, -lHeight * 0.5); // Top-left
          ctx.quadraticCurveTo(0, -lHeight * 0.6, lWidth * 0.45, -lHeight * 0.5); // Curved top edge
          ctx.lineTo(lWidth * 0.55, lHeight * 0.35); // Side right
          ctx.quadraticCurveTo(0, lHeight * 0.42, -lWidth * 0.55, lHeight * 0.35); // Curved bottom edge
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // 3. Draw the bright, incandescent heat flame/candle at the bottom of the lantern
          const flameGrad = ctx.createRadialGradient(0, lHeight * 0.15, 0, 0, lHeight * 0.18, lWidth * 0.55);
          flameGrad.addColorStop(0, `rgba(255, 255, 235, ${p.alpha})`);
          flameGrad.addColorStop(0.4, `rgba(255, 170, 70, ${p.alpha * 0.95})`);
          flameGrad.addColorStop(1, "rgba(255, 100, 30, 0)");
          ctx.fillStyle = flameGrad;
          ctx.beginPath();
          ctx.arc(0, lHeight * 0.15, lWidth * 0.55, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Draw simple shimmering amber firefly/ember dot
          const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, p.size * 2);
          gradient.addColorStop(0, `${p.color}${p.alpha * 0.95})`);
          gradient.addColorStop(0.5, `${p.color}${p.alpha * 0.45})`);
          gradient.addColorStop(1, `${p.color}0)`);
          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 2.5, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      });

      // Draw mouse interactive spark embers
      sparks = sparks.filter((s) => s.alpha > 0.02);
      sparks.forEach((s) => {
        s.x += s.speedX;
        s.y += s.speedY;
        s.alpha -= s.decay;
        s.angle += 0.04;

        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.angle);

        // Draw warming diamond candle-flames/sparklers
        ctx.fillStyle = `${s.color}${s.alpha})`;
        ctx.beginPath();
        for (let j = 0; j < 4; j++) {
          ctx.lineTo(0, -s.size * 1.5);
          ctx.lineTo(s.size * 0.35, -s.size * 0.35);
          ctx.rotate(Math.PI / 2);
        }
        ctx.closePath();
        ctx.fill();

        ctx.restore();
      });

      animationFrameId = requestAnimationFrame(render);
    };

    // Initialize resize observer
    const resizeObserver = new ResizeObserver(() => {
      initCanvas();
    });
    
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }
    
    initCanvas();
    render();

    // Mouse listeners
    const handleMouseMove = (e: MouseEvent) => {
      const container = containerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      mouseRef.current.targetX = x;
      mouseRef.current.targetY = y;
      
      createSparkTrail(x, y);
    };

    const handleTouchMove = (e: TouchEvent) => {
      const container = containerRef.current;
      if (!container || e.touches.length === 0) return;
      const rect = container.getBoundingClientRect();
      const x = e.touches[0].clientX - rect.left;
      const y = e.touches[0].clientY - rect.top;
      
      mouseRef.current.targetX = x;
      mouseRef.current.targetY = y;
      
      createSparkTrail(x, y);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("touchmove", handleTouchMove, { passive: true });

    return () => {
      resizeObserver.disconnect();
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("touchmove", handleTouchMove);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      id="particles-container"
      className="absolute inset-0 pointer-events-none select-none overflow-hidden z-10"
      style={{ mixBlendMode: "screen" }}
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
}
