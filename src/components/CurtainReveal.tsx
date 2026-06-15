import React, { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { Sparkles, Star } from "lucide-react";

interface CurtainRevealProps {
  onReveal: () => void;
}

const CurtainReveal = React.memo(function CurtainReveal({ onReveal }: CurtainRevealProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const leftCurtainRef = useRef<HTMLDivElement | null>(null);
  const rightCurtainRef = useRef<HTMLDivElement | null>(null);
  const valanceRef = useRef<HTMLDivElement | null>(null);
  const spotlightRef = useRef<HTMLDivElement | null>(null);
  const textContainerRef = useRef<HTMLDivElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const particleCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [revealed, setRevealed] = useState(false);
  const [clicked, setClicked] = useState(false);

  // 1. Soft Ambient Floating Particles Loop (Golden bokeh embers)
  useEffect(() => {
    if (revealed) return;

    const canvas = particleCanvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    // Warm ember fireflies
    const particles: Array<{
      x: number;
      y: number;
      size: number;
      speedX: number;
      speedY: number;
      alpha: number;
      targetAlpha: number;
      flickerSpeed: number;
    }> = [];

    const numParticles = 35;
    for (let i = 0; i < numParticles; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: Math.random() * 4 + 1.5,
        speedX: (Math.random() - 0.5) * 0.4,
        speedY: -(Math.random() * 0.5 + 0.1), // Drift upwards
        alpha: Math.random() * 0.5,
        targetAlpha: Math.random() * 0.7 + 0.2,
        flickerSpeed: Math.random() * 0.02 + 0.005,
      });
    }

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      particles.forEach((p) => {
        p.y += p.speedY;
        p.x += p.speedX + Math.sin(p.y * 0.01) * 0.1;

        // Reset if goes off top
        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        if (p.x < -10) {
          p.x = width + 10;
        } else if (p.x > width + 10) {
          p.x = -10;
        }

        // Beautiful candlelight flickering
        p.alpha += p.flickerSpeed;
        if (p.alpha > p.targetAlpha || p.alpha < 0.1) {
          p.flickerSpeed = -p.flickerSpeed;
        }

        ctx.beginPath();
        const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 2.5);
        gradient.addColorStop(0, `rgba(254, 215, 170, ${p.alpha})`);
        gradient.addColorStop(0.4, `rgba(251, 146, 60, ${p.alpha * 0.4})`);
        gradient.addColorStop(1, "rgba(251, 146, 60, 0)");

        ctx.fillStyle = gradient;
        ctx.arc(p.x, p.y, p.size * 2.5, 0, Math.PI * 2);
        ctx.fill();
      });

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
    };
  }, [revealed]);

  // Entrance animations for text and button
  useEffect(() => {
    // Elegant fade in with cinematic blur
    gsap.fromTo(
      textContainerRef.current,
      { opacity: 0, y: 30, filter: "blur(6px)" },
      { opacity: 1, y: 0, filter: "blur(0px)", duration: 1.8, ease: "power3.out" }
    );

    // Button pop
    gsap.fromTo(
      buttonRef.current,
      { opacity: 0, scale: 0.85, y: 15 },
      { opacity: 1, scale: 1, y: 0, duration: 1.4, delay: 0.5, ease: "back.out(1.4)" }
    );
  }, []);

  // 2. Cinematic Unveiling trigger
  const handleRevealClick = () => {
    if (clicked) return;
    setClicked(true);

    const tl = gsap.timeline({
      onComplete: () => {
        setRevealed(true);
        onReveal();
      },
    });

    // Step A: Ignite Spotlight (Brilliant dramatic flare)
    tl.to(spotlightRef.current, {
      opacity: 1,
      scale: 1.4,
      duration: 0.8,
      ease: "power2.out",
    });

    // Step B: Fade and zoom out center text/button
    tl.to([textContainerRef.current, buttonRef.current], {
      opacity: 0,
      scale: 0.9,
      y: -20,
      duration: 0.6,
      stagger: 0.1,
      ease: "power2.in",
    }, "-=0.3");

    // Step C: Open curtains smoothly with rich theater easing
    tl.to(leftCurtainRef.current, {
      xPercent: -105,
      skewX: -3,
      duration: 2.2,
      ease: "power4.inOut",
    }, "-=0.2");

    tl.to(rightCurtainRef.current, {
      xPercent: 105,
      skewX: 3,
      duration: 2.2,
      ease: "power4.inOut",
      onStart: () => {
        onReveal();
      }
    }, "<");

    // Pull the valance up slightly
    tl.to(valanceRef.current, {
      yPercent: -100,
      duration: 1.8,
      ease: "power3.inOut",
    }, "-=1.8");

    // Spotlight sweep/dim out as everything resolves
    tl.to(spotlightRef.current, {
      opacity: 0,
      duration: 1.2,
      ease: "power2.inOut",
    }, "-=1.0");
  };

  // 3. Luxurious 3D velvet curtain fold styles (Linear gradients for 3D fabric pleat emulation)
  const leftCurtainStyle: React.CSSProperties = {
    background: `
      linear-gradient(to right,
        rgba(0, 0, 0, 0.6) 0%,
        rgba(0, 0, 0, 0.1) 8%,
        rgba(255, 255, 255, 0.08) 15%,
        rgba(0, 0, 0, 0.55) 26%,
        rgba(0, 0, 0, 0.05) 36%,
        rgba(255, 255, 255, 0.07) 46%,
        rgba(0, 0, 0, 0.5) 56%,
        rgba(0, 0, 0, 0.1) 66%,
        rgba(255, 255, 255, 0.09) 76%,
        rgba(0, 0, 0, 0.6) 86%,
        rgba(0, 0, 0, 0.2) 94%,
        rgba(0, 0, 0, 0.75) 100%
      ),
      linear-gradient(to right, 
        #1d0202 0%, 
        #4f0808 20%, 
        #140101 40%, 
        #610b0b 60%, 
        #180101 80%, 
        #490707 100%
      )
    `,
    boxShadow: "inset -20px 0 40px rgba(0, 0, 0, 0.95), 10px 0 30px rgba(0, 0, 0, 0.5)",
  };

  const rightCurtainStyle: React.CSSProperties = {
    background: `
      linear-gradient(to left,
        rgba(0, 0, 0, 0.6) 0%,
        rgba(0, 0, 0, 0.1) 8%,
        rgba(255, 255, 255, 0.08) 15%,
        rgba(0, 0, 0, 0.55) 26%,
        rgba(0, 0, 0, 0.05) 36%,
        rgba(255, 255, 255, 0.07) 46%,
        rgba(0, 0, 0, 0.5) 56%,
        rgba(0, 0, 0, 0.1) 66%,
        rgba(255, 255, 255, 0.09) 76%,
        rgba(0, 0, 0, 0.6) 86%,
        rgba(0, 0, 0, 0.2) 94%,
        rgba(0, 0, 0, 0.75) 100%
      ),
      linear-gradient(to left, 
        #1d0202 0%, 
        #4f0808 20%, 
        #140101 40%, 
        #610b0b 60%, 
        #180101 80%, 
        #490707 100%
      )
    `,
    boxShadow: "inset 20px 0 40px rgba(0, 0, 0, 0.95), -10px 0 30px rgba(0, 0, 0, 0.5)",
  };

  const valanceStyle: React.CSSProperties = {
    background: `
      linear-gradient(to bottom, rgba(0, 0, 0, 0.5) 0%, rgba(0, 0, 0, 0) 100%),
      linear-gradient(to right, 
        #120101 0%, 
        #3d0606 25%, 
        #100000 50%, 
        #3d0606 75%, 
        #120101 100%
      )
    `,
    borderBottom: "4px solid #f59e0b", // Gorgeous amber golden trim
    boxShadow: "0 12px 25px rgba(0, 0, 0, 0.8)",
  };

  if (revealed) return null;

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black overflow-hidden select-none"
    >
      {/* 1. AMBIENT SOFT PARTICLES UNDER/ON CURTAINS */}
      <canvas
        ref={particleCanvasRef}
        className="absolute inset-0 z-10 pointer-events-none mix-blend-screen opacity-90"
      />

      {/* 2. THE SPOTLIGHT LIGHT CONE */}
      <div
        ref={spotlightRef}
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[160vw] h-[160vh] rounded-full z-20 pointer-events-none origin-top transition-opacity duration-700 opacity-20"
        style={{
          background: "radial-gradient(circle at center top, rgba(254, 215, 170, 0.45) 0%, rgba(254, 180, 75, 0.12) 35%, rgba(0, 0, 0, 0) 70%)",
          transform: "translateX(-50%) scale(0.85)",
        }}
      />

      {/* 3. THE VALANCE (TOP BORDER COZINESS) */}
      <div
        ref={valanceRef}
        style={valanceStyle}
        className="absolute top-0 inset-x-0 h-16 md:h-24 z-40"
      />

      {/* 4. THE TWO CURTAIN PANELS */}
      <div className="absolute inset-0 flex z-30 pointer-events-none">
        {/* Left Curtain */}
        <div
          ref={leftCurtainRef}
          style={leftCurtainStyle}
          className="w-1/2 h-full relative"
        >
          {/* Edge shadow to simulate overlapping folds */}
          <div className="absolute right-0 top-0 bottom-0 w-[30px] bg-gradient-to-l from-black/80 to-transparent" />
        </div>

        {/* Center line separator highlight */}
        <div className="w-[1px] h-full bg-gradient-to-b from-amber-400/20 via-orange-500/10 to-transparent absolute left-1/2 -translate-x-1/2 z-40 pointer-events-none shadow-[0_0_8px_rgba(251,146,60,0.1)] opacity-70" />

        {/* Right Curtain */}
        <div
          ref={rightCurtainRef}
          style={rightCurtainStyle}
          className="w-1/2 h-full relative"
        >
          {/* Edge shadow */}
          <div className="absolute left-0 top-0 bottom-0 w-[30px] bg-gradient-to-r from-black/80 to-transparent" />
        </div>
      </div>

      {/* 5. ELEVATED CONTENT FRONT-LAYER */}
      <div className="relative z-40 flex flex-col items-center justify-center text-center px-6 max-w-xl">
        <div ref={textContainerRef} className="mb-10 flex flex-col items-center">
          {/* Golden shimmering crown/stars element */}
          <div className="mb-6 p-4 rounded-full bg-amber-950/40 border border-amber-500/30 shadow-[0_0_20px_rgba(245,158,11,0.25)] animate-bounce" style={{ animationDuration: "3.5s" }}>
            <Sparkles className="w-7 h-7 text-amber-400" />
          </div>

          <h1 className="font-serif-lux text-3xl sm:text-4.5xl text-transparent bg-clip-text bg-gradient-to-b from-orange-100 via-amber-200 to-amber-500/90 font-light tracking-widest leading-snug drop-shadow-lg select-none">
            A Special Surprise Awaits...
          </h1>

          <div className="w-[80px] h-[1.5px] bg-gradient-to-r from-transparent via-amber-400 to-transparent mt-5 opacity-80" />

          {/* Issue 2: Desktop Recommendation */}
          <p className="mt-6 text-[10px] sm:text-[11px] text-orange-200/55 font-sans-lux font-light tracking-[0.1em] leading-relaxed max-w-xs sm:max-w-md mx-auto select-none">
            💻 For the most immersive experience,<br/>
            <span className="text-orange-200/40">please open this surprise on a laptop or desktop.</span>
          </p>
        </div>

        <button
          ref={buttonRef}
          onClick={handleRevealClick}
          disabled={clicked}
          className={`group relative px-9 py-4.5 rounded-full font-serif-lux font-medium text-[11px] tracking-[0.35em] uppercase transition-all duration-300 transform border select-none ${
            clicked
              ? "bg-amber-950/40 text-amber-300/60 border-amber-500/10 scale-95 opacity-50 cursor-not-allowed pointer-events-none"
              : "bg-gradient-to-b from-amber-950/80 to-orange-950/80 text-orange-200 hover:text-white border-orange-500/25 hover:border-orange-500/50 cursor-pointer shadow-[0_10px_25px_rgba(0,0,0,0.5)] active:scale-95 hover:scale-102 hover:shadow-[0_15px_30px_rgba(245,158,11,0.25)]"
          }`}
        >
          {/* Accent glow on hover */}
          {!clicked && (
            <div className="absolute -inset-4 bg-gradient-to-r from-orange-500/20 to-amber-500/20 rounded-full blur-[12px] opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
          )}
          <span className="relative z-10 flex items-center justify-center gap-2">
            {clicked ? "Revealing..." : "Open The Surprise"}
          </span>
        </button>
      </div>

      {/* Decorative Golden Strings hanging on sides */}
      <div className="absolute left-6 md:left-12 bottom-0 top-0 w-[1px] bg-gradient-to-b from-amber-950/40 via-amber-500/10 to-transparent z-40 hidden sm:block">
        <Star className="w-3 h-3 text-amber-500/30 absolute bottom-1/4 -left-1 w-full text-center hover:scale-120 duration-300" />
      </div>
      <div className="absolute right-6 md:right-12 bottom-0 top-0 w-[1px] bg-gradient-to-b from-amber-950/40 via-amber-500/10 to-transparent z-40 hidden sm:block">
        <Star className="w-3 h-3 text-amber-500/30 absolute bottom-1/4 -left-1 w-full text-center hover:scale-120 duration-300" />
      </div>
    </div>
  );
});

export default CurtainReveal;
