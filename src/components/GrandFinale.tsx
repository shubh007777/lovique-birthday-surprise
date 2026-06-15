import React, { useState, useEffect, useRef } from "react";
import { Heart, RotateCcw, Sparkles, ChevronLeft, ChevronRight, Volume2, VolumeX } from "lucide-react";

interface GrandFinaleProps {
  onRestart: () => void;
}

interface PhotoCard {
  id: number;
  url: string;
  rotation: number;
  left: number;
  delay: number;
  rotationDir: number;
  scale: number;
}

// Highly stylized nostalgic background polaroid images drifting softly
const BACKGROUND_SAMPLE_MEMORIES: PhotoCard[] = [
  {
    id: 1,
    url: "https://images.unsplash.com/photo-1426604966848-d7adac402bff?auto=format&fit=crop&q=80&w=400",
    rotation: -10,
    left: 10,
    delay: 0,
    rotationDir: -1,
    scale: 0.85
  },
  {
    id: 2,
    url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=400",
    rotation: 8,
    left: 78,
    delay: 2,
    rotationDir: 1,
    scale: 0.95
  },
  {
    id: 3,
    url: "https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&q=80&w=400",
    rotation: -6,
    left: 48,
    delay: 4,
    rotationDir: -1,
    scale: 0.82
  },
  {
    id: 4,
    url: "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&q=80&w=400",
    rotation: 12,
    left: 85,
    delay: 1,
    rotationDir: 1,
    scale: 0.9
  },
  {
    id: 5,
    url: "https://images.unsplash.com/photo-1486591978090-58e619d37fe7?auto=format&fit=crop&q=80&w=400",
    rotation: -14,
    left: 18,
    delay: 3,
    rotationDir: -1,
    scale: 0.85
  }
];

// Cinematic high-fidelity slideshow memories displayed centered one by one in Step 1
const GRAND_MEMORIES = [
  {
    url: "https://i.pinimg.com/736x/29/9b/fb/299bfb2aa310c2159b507b579673c886.jpg"
  },
  {
    url: "https://i.pinimg.com/736x/50/29/e3/5029e3d57c141a44097d90412a22844d.jpg"
  },
  {
    url: "https://i.pinimg.com/736x/cc/e2/06/cce2061e5797f92106cee4f5b15b3e12.jpg"
  },
  {
    url: "https://i.pinimg.com/736x/ae/4a/4a/ae4a4aa42e655c8af3a728e48d19b55d.jpg"
  },
  {
    url: "https://i.pinimg.com/736x/76/af/f4/76aff42fca0ae7787bf2f0838ab8bd9b.jpg"
  },
  {
    url: "https://i.pinimg.com/736x/b5/18/8e/b5188e538b35464c7bb6c555cfb976f5.jpg"
  }
];

// Rich, high-craft Web Audio API synthesis for fireworks launch and explosion sound effects
class SfxEngine {
  private static ctx: AudioContext | null = null;
  public static isMuted = false;

  public static init() {
    if (this.isMuted) return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  // Synthesize realistic rocket launch sound "Whish/Swoosh" with rapid upward pitch bend
  static playLaunch() {
    if (this.isMuted) return;
    this.init();
    const ctx = this.ctx;
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;
    osc.type = "sine";
    osc.frequency.setValueAtTime(70, now);
    osc.frequency.exponentialRampToValueAtTime(750 + Math.random() * 250, now + 0.38);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.04, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

    osc.start(now);
    osc.stop(now + 0.38);
  }

  // Synthesize ultra-realistic outdoor festival multi-layer fireworks explosion with deep sub-bass thump and sizzling star crackle tail
  static playExplosion() {
    if (this.isMuted) return;
    this.init();
    const ctx = this.ctx;
    if (!ctx) return;

    const now = ctx.currentTime;

    // Dynamics compressor to emulate sound clipping naturally and enrich the ambient air decay
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-14, now);
    compressor.knee.setValueAtTime(25, now);
    compressor.ratio.setValueAtTime(12, now);
    compressor.attack.setValueAtTime(0.003, now);
    compressor.release.setValueAtTime(0.3, now);
    compressor.connect(ctx.destination);

    // Filter to capture the warm, natural, low-end outdoor frequency response
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(550, now);
    filter.connect(compressor);

    // Layer 1: Massively deep sub-bass physical thump (reproduces giant shell blast wave)
    const subOsc = ctx.createOscillator();
    const subGain = ctx.createGain();
    subOsc.type = "sine";
    const subFreq = 48 + Math.random() * 12; // 48Hz - 60Hz chest compression
    subOsc.frequency.setValueAtTime(subFreq, now);
    subOsc.frequency.exponentialRampToValueAtTime(10, now + 1.2);

    subGain.gain.setValueAtTime(0.38, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 1.1);

    subOsc.connect(subGain);
    subGain.connect(filter);
    subOsc.start(now);
    subOsc.stop(now + 1.2);

    // Layer 2: Main sharp impact transient shockwave
    const shockOsc = ctx.createOscillator();
    const shockGain = ctx.createGain();
    shockOsc.type = "triangle";
    shockOsc.frequency.setValueAtTime(130, now);
    shockOsc.frequency.exponentialRampToValueAtTime(32, now + 0.15);

    shockGain.gain.setValueAtTime(0.24, now);
    shockGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    shockOsc.connect(shockGain);
    shockGain.connect(compressor);
    shockOsc.start(now);
    shockOsc.stop(now + 0.18);

    // Layer 3: Realistic outdoor low-frequency environmental rumble / expansion blast tail
    const sampleRate = ctx.sampleRate;
    const dur = 1.4; // 1.4 seconds of rumble
    const bufferSize = sampleRate * dur;
    const buffer = ctx.createBuffer(1, bufferSize, sampleRate);
    const channelData = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
       channelData[i] = Math.random() * 2 - 1;
    }

    const rumSource = ctx.createBufferSource();
    rumSource.buffer = buffer;

    const rumFilter = ctx.createBiquadFilter();
    rumFilter.type = "bandpass";
    rumFilter.frequency.setValueAtTime(160, now);
    rumFilter.Q.setValueAtTime(1.2, now);

    const rumGain = ctx.createGain();
    rumGain.gain.setValueAtTime(0.12, now);
    rumGain.gain.linearRampToValueAtTime(0.04, now + 0.25);
    rumGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    rumSource.connect(rumFilter);
    rumFilter.connect(rumGain);
    rumGain.connect(compressor);

    rumSource.start(now);
    rumSource.stop(now + dur);

    // Layer 4: Premium sizzling Kamuro crackling sparks
    // Staggered trigger of high-pass filtered micro sizzles to represent outdoor burning star dust
    const sizzleSparks = 14 + Math.floor(Math.random() * 8);
    for (let s = 0; s < sizzleSparks; s++) {
      const sparkDelay = 0.12 + Math.random() * 0.88;
      const sparkTime = now + sparkDelay;

      const spOsc = ctx.createOscillator();
      const spGain = ctx.createGain();

      spOsc.type = "triangle";
      const spFreq = 1600 + Math.random() * 2600; // ultra crisp sparks
      spOsc.frequency.setValueAtTime(spFreq, sparkTime);
      spOsc.frequency.exponentialRampToValueAtTime(120, sparkTime + 0.045);

      // Volume proportional to sparkle latency
      const volumeScale = (1.0 - sparkDelay / 1.1);
      const sparkVolume = (0.014 + Math.random() * 0.016) * volumeScale;

      spGain.gain.setValueAtTime(sparkVolume, sparkTime);
      spGain.gain.exponentialRampToValueAtTime(0.001, sparkTime + 0.045);

      const hpFilter = ctx.createBiquadFilter();
      hpFilter.type = "highpass";
      hpFilter.frequency.setValueAtTime(2200, sparkTime);

      spOsc.connect(hpFilter);
      hpFilter.connect(spGain);
      spGain.connect(compressor);

      spOsc.start(sparkTime);
      spOsc.stop(sparkTime + 0.05);
    }
  }
}

// Custom CSS keyframes for background drift, balloon drift and text glowing
const FINALE_KEYFRAMES = `
@keyframes slow-drift {
  0% { transform: translateY(115vh) rotate(0deg) scale(0.95); opacity: 0; }
  10% { opacity: 0.75; }
  90% { opacity: 0.75; }
  100% { transform: translateY(-30vh) rotate(20deg) scale(1.05); opacity: 0; }
}

@keyframes rise-balloon-epilogue {
  0% { transform: translateY(110vh) translateX(0) scale(1); }
  50% { transform: translateY(50vh) translateX(30px) rotate(10deg); }
  100% { transform: translateY(-20vh) translateX(-20px) rotate(-10deg); }
}

@keyframes pulse-glow-text {
  0%, 100% { text-shadow: 0 0 10px rgba(245,158,11,0.2), 0 0 20px rgba(245,158,11,0.1); }
  50% { text-shadow: 0 0 22px rgba(245,158,11,0.55), 0 0 35px rgba(239,68,68,0.3); }
}
`;

export default function GrandFinale({ onRestart }: GrandFinaleProps) {
  // Sequence Timeline Stage Machine:
  // 0 -> Slower, Large-Frame Memory Photos Section (0s - 18s or user clicks Continue)
  // 1 -> "No matter where life takes us, you'll always be my Bhaiya ❤️" (lasts 5s)
  // 2 -> "Thank you for every memory." (starts at +5s, lasts 4.5s)
  // 3 -> Cinematic reveal loading "HAPPY BIRTHDAY BHAIYA ❤️" (starts at +9.5s, lasts 3.5s)
  // 4 -> Celebration starts: Fireworks + Balloons + Confetti (starts at +13s, lasts 5s)
  // 5 -> Celebration continues, adds "The End?" subtext (starts at +18s, lasts 3s)
  // 6 -> Adds "No..." subtext (starts at +21s, lasts 3s)
  // 7 -> Adds "The Journey Continues ❤️" (starts at +24s, lasts 4s)
  // 8 -> Shows "RELIVE THE MEMORIES ❤️" button (starts at +28s)
  const [currentStage, setCurrentStage] = useState<0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8>(0);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [slideshowKey, setSlideshowKey] = useState(0);
  const [muted, setMuted] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const timersRef = useRef<number[]>([]);

  // Toggle sound muting in SfxEngine
  const toggleMute = () => {
    SfxEngine.isMuted = !muted;
    setMuted(!muted);
    SfxEngine.init();
  };

  // Inject custom CSS styling
  useEffect(() => {
    const styleId = "grand-finale-ultimate-styling";
    if (!document.getElementById(styleId)) {
      const style = document.createElement("style");
      style.id = styleId;
      style.innerHTML = FINALE_KEYFRAMES;
      document.head.appendChild(style);
    }
  }, []);

  // Bulletproof Grand Finale stage state machine driven by a clean, self-contained effect hook
  useEffect(() => {
    let delay = 1000;
    let nextStage: typeof currentStage | null = null;

    if (currentStage === 0) {
      // Automatic slideshow transition after 18 seconds of exhibition
      delay = 18000;
      nextStage = 1;
    } else if (currentStage === 1) {
      // "No matter where life takes us, you'll always be my Bhaiya ❤️"
      // Display for 4 seconds, then wait 1 second before transitioning
      delay = 5000;
      nextStage = 2;
    } else if (currentStage === 2) {
      // "Thank you for every memory."
      // Display for 3.5 seconds, then wait 1 second before transitioning
      delay = 4500;
      nextStage = 3;
    } else if (currentStage === 3) {
      // Brief pre-reveal thrill buildup
      delay = 2500;
      nextStage = 4;
    } else if (currentStage === 4) {
      // Massive Celebration starts (Fireworks, Balloons, Sound)
      // Display for 4.5 seconds before showing subtext
      delay = 4500;
      nextStage = 5;
    } else if (currentStage === 5) {
      // "The End?" -> wait 1 second -> "No..."
      delay = 2500;
      nextStage = 6;
    } else if (currentStage === 6) {
      // "No..." -> wait 1 second -> "The Journey Continues ❤️"
      delay = 2500;
      nextStage = 7;
    } else if (currentStage === 7) {
      // "The Journey Continues ❤️" -> wait 1.5 seconds -> Reveal Restart action button
      delay = 3000;
      nextStage = 8;
    }

    if (nextStage !== null) {
      const stageTimer = window.setTimeout(() => {
        if (nextStage === 4) {
          SfxEngine.init();
        }
        setCurrentStage(nextStage);
      }, delay);
      return () => clearTimeout(stageTimer);
    }
  }, [currentStage]);

  // Slideshow advance timer (4.5 seconds per slide during Stage 0 Exhibition)
  useEffect(() => {
    if (currentStage !== 0) return;
    const interval = setInterval(() => {
      setActivePhotoIndex((prev) => (prev + 1) % GRAND_MEMORIES.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [currentStage, slideshowKey]);

  // Controls for Manual Photo Navigation
  const handlePrev = () => {
    setActivePhotoIndex((prev) => (prev - 1 + GRAND_MEMORIES.length) % GRAND_MEMORIES.length);
    setSlideshowKey((k) => k + 1); // Reset automatic interval timer
  };

  const handleNext = () => {
    setActivePhotoIndex((prev) => (prev + 1) % GRAND_MEMORIES.length);
    setSlideshowKey((k) => k + 1); // Reset automatic interval timer
  };

  const handleSkipToTribute = () => {
    setCurrentStage(1);
  };

  // Canvas-based particles system (Fireworks)
  useEffect(() => {
    if (currentStage < 4 || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let lastLaunchTime = 0;
    let lastExplosionTime = 0;
    const LAUNCH_COOLDOWN = 600; // rate-limit rocket clicks to prevent audio over-triggering
    const EXPLOSION_COOLDOWN = 500;

    const resize = () => {
      if (canvas) {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      }
    };
    window.addEventListener("resize", resize);
    resize();

    // Firework particle definition
    class FireworkParticle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      color: string;
      alpha: number;
      decay: number;
      size: number;
      gravity: number;

      constructor(x: number, y: number, color: string) {
        this.x = x;
        this.y = y;
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.8 + Math.random() * 5.2;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        this.color = color;
        this.alpha = 1;
        this.decay = 0.008 + Math.random() * 0.012;
        this.size = 1.3 + Math.random() * 1.5;
        this.gravity = 0.04;
      }

      update() {
        this.vy += this.gravity;
        this.x += this.vx;
        this.y += this.vy;
        this.alpha -= this.decay;
      }

      draw(c: CanvasRenderingContext2D) {
        c.save();
        c.globalAlpha = Math.max(0, this.alpha);
        c.fillStyle = this.color;
        c.beginPath();
        c.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }
    }

    // Confetti particles
    class Confetti {
      x: number;
      y: number;
      vx: number;
      vy: number;
      color: string;
      size: number;
      rotation: number;
      rSpeed: number;

      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = -20;
        this.vx = -1.2 + Math.random() * 2.4;
        this.vy = 1.8 + Math.random() * 3.2;
        this.size = 4 + Math.random() * 4.5;
        this.rotation = Math.random() * 360;
        this.rSpeed = -2.5 + Math.random() * 5;
        
        const palette = ["#fbbf24", "#f43f5e", "#fb923c", "#34d399", "#60a5fa", "#c084fc"];
        this.color = palette[Math.floor(Math.random() * palette.length)];
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;
        this.rotation += this.rSpeed;
      }

      draw(c: CanvasRenderingContext2D) {
        c.save();
        c.translate(this.x, this.y);
        c.rotate((this.rotation * Math.PI) / 180);
        c.fillStyle = this.color;
        c.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
        c.restore();
      }
    }

    // Rocket particles
    class Rocket {
      x: number;
      y: number;
      tx: number;
      ty: number;
      vx: number;
      vy: number;
      color: string;
      exploded: boolean;

      constructor() {
        this.x = canvas.width * 0.18 + Math.random() * (canvas.width * 0.64);
        this.y = canvas.height;
        this.tx = Math.random() * canvas.width;
        this.ty = canvas.height * 0.15 + Math.random() * (canvas.height * 0.35);

        const angle = Math.atan2(this.ty - this.y, this.tx - this.x);
        const speed = 11.5 + Math.random() * 4;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        
        const palette = ["#fbbf24", "#fb923c", "#ec4899", "#818cf8", "#4ade80", "#f43f5e"];
        this.color = palette[Math.floor(Math.random() * palette.length)];
        this.exploded = false;
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vx *= 0.98;
        this.vy *= 0.98;

        if (this.vy >= -0.32) {
          this.exploded = true;
        }
      }

      draw(c: CanvasRenderingContext2D) {
        c.save();
        c.fillStyle = this.color;
        c.beginPath();
        c.arc(this.x, this.y, 2.2, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }
    }

    let rockets: Rocket[] = [];
    let sparkles: FireworkParticle[] = [];
    let pieces: Confetti[] = [];

    // INSTANT SPECTACULAR DOUBLE OPENING BURSTS - Synchronized precisely with the text appearance
    SfxEngine.playExplosion();
    const startColors = ["#fbbf24", "#fb923c", "#ec4899", "#818cf8", "#4ade80", "#f43f5e"];
    
    // Immediate left-center celestial burst
    const burst1X = canvas.width * 0.31;
    const burst1Y = canvas.height * 0.28;
    const color1 = startColors[Math.floor(Math.random() * startColors.length)];
    for (let p = 0; p < 75; p++) {
      sparkles.push(new FireworkParticle(burst1X, burst1Y, color1));
    }

    // Secondary slightly delayed right-center burst for immersive stereophonic depth
    const openingTimer = window.setTimeout(() => {
      if (currentStage >= 4) {
        SfxEngine.playExplosion();
        const burst2X = canvas.width * 0.69;
        const burst2Y = canvas.height * 0.24;
        const color2 = startColors[Math.floor(Math.random() * startColors.length)];
        for (let p = 0; p < 75; p++) {
          sparkles.push(new FireworkParticle(burst2X, burst2Y, color2));
        }
      }
    }, 380);

    const frame = () => {
      ctx.fillStyle = "rgba(7,5,10,0.22)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Rocket generation loop
      if (Math.random() < 0.035 && rockets.length < 5) {
        rockets.push(new Rocket());
        const nowTime = Date.now();
        if (nowTime - lastLaunchTime > LAUNCH_COOLDOWN) {
          SfxEngine.playLaunch();
          lastLaunchTime = nowTime;
        }
      }

      // Confetti generation loop
      if (Math.random() < 0.35 && pieces.length < 120) {
        pieces.push(new Confetti());
      }

      // Handle rocket updates and explosions hook
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.update();
        r.draw(ctx);

        if (r.exploded) {
          const starsCount = 45 + Math.floor(Math.random() * 25);
          for (let p = 0; p < starsCount; p++) {
            sparkles.push(new FireworkParticle(r.x, r.y, r.color));
          }
          const nowExplode = Date.now();
          if (nowExplode - lastExplosionTime > EXPLOSION_COOLDOWN) {
            SfxEngine.playExplosion();
            lastExplosionTime = nowExplode;
          }
          rockets.splice(i, 1);
        }
      }

      // Update firework sparkles particles
      for (let i = sparkles.length - 1; i >= 0; i--) {
        const s = sparkles[i];
        s.update();
        s.draw(ctx);
        if (s.alpha <= 0) sparkles.splice(i, 1);
      }

      // Update confetti particles
      for (let i = pieces.length - 1; i >= 0; i--) {
        const p = pieces[i];
        p.update();
        p.draw(ctx);
        if (p.y > canvas.height + 20) pieces.splice(i, 1);
      }

      animId = requestAnimationFrame(frame);
    };

    frame();

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(animId);
      clearTimeout(openingTimer);
    };
  }, [currentStage]);

  return (
    <section 
      id="grand-finale-interactive"
      className="relative min-h-screen w-full bg-[#060408] flex flex-col justify-center items-center overflow-hidden select-none"
    >
      {/* GLOW DECORATOR BACKDROP */}
      <div className="absolute inset-0 bg-radial-soft opacity-25 pointer-events-none -z-10" />

      {/* FIREWORKS AUDIO TOGGLE CONTROL (Visible across all stages for premium interactive feel) */}
      <div className="absolute top-6 right-6 z-50 flex items-center gap-2">
        <button
          onClick={toggleMute}
          className="p-3.5 rounded-full bg-zinc-900/85 border border-amber-500/20 text-amber-200 hover:text-white hover:border-amber-400/40 hover:scale-105 active:scale-95 transition-all duration-300 shadow-lg cursor-pointer backdrop-blur-md flex items-center justify-center"
          title={muted ? "Unmute Celebration sounds" : "Mute Celebration sounds"}
        >
          {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5 animate-pulse" />}
        </button>
      </div>

      {/* HTML5 CELEBRATION CANVAS */}
      {currentStage >= 4 && (
        <canvas 
          ref={canvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none z-10"
        />
      )}

      {/* ---------------------------------------------------- */}
      {/* FLOATING RETRO BACK GROUND DRIFT PHOTOS             */}
      {/* ---------------------------------------------------- */}
      <div className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden select-none z-0">
        {BACKGROUND_SAMPLE_MEMORIES.map((photo, i) => {
          const speed = 12 + i * 3.5;
          const delayComputed = photo.delay;

          return (
            <div
              key={photo.id}
              className="absolute bottom-[-300px] p-2 bg-[#17121b] border border-amber-500/10 rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.85)] flex flex-col select-none"
              style={{
                left: `${photo.left}%`,
                width: "130px",
                transform: `scale(${photo.scale}) rotate(${photo.rotation}deg)`,
                animationName: "slow-drift",
                animationDuration: `${speed}s`,
                animationTimingFunction: "ease-in-out",
                animationIterationCount: "infinite",
                animationDelay: `${delayComputed}s`,
                opacity: 0.65
              }}
            >
              <div className="w-full h-26 rounded overflow-hidden bg-black/40">
                <img 
                  src={photo.url} 
                  alt="Nostalgic memories background"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover filter sepia brightness-[0.85] contrast-95 saturate-75"
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* ---------------------------------------------------- */}
      {/* BALOONS LAYER (active during stage 4+)               */}
      {/* ---------------------------------------------------- */}
      {currentStage >= 4 && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden select-none z-15 opacity-55">
          {[...Array(12)].map((_, i) => {
            const sizeClasses = ["w-9 h-11", "w-11 h-14", "w-8 h-10"];
            const randomSize = sizeClasses[i % sizeClasses.length];
            const randomLeft = 8 + (i * 8) % 84;
            const gradients = [
              "from-amber-600/35 via-yellow-600/25 to-amber-950/10",
              "from-rose-600/35 via-pink-600/25 to-rose-950/10",
              "from-orange-500/35 via-amber-500/25 to-orange-950/10"
            ];
            const randomGradient = gradients[i % gradients.length];
            const duration = 11 + (i * 2) % 6;
            const delay = i * 1.5;

            return (
              <div
                key={i}
                className="absolute bottom-[-180px] flex flex-col items-center select-none"
                style={{
                  left: `${randomLeft}%`,
                  animationName: "rise-balloon-epilogue",
                  animationDuration: `${duration}s`,
                  animationTimingFunction: "linear",
                  animationIterationCount: "infinite",
                  animationDelay: `${delay}s`
                }}
              >
                <div 
                  className={`relative ${randomSize} rounded-full bg-gradient-to-b ${randomGradient} border border-amber-500/15 shadow-xl`} 
                  style={{ borderRadius: "50% 50% 50% 50% / 40% 40% 60% 60%" }}
                >
                  <div className="absolute top-2 left-2 w-1.5 h-3 bg-white/20 rounded-full rotate-[15deg]" />
                </div>
                <div className="w-1.5 h-1.5 bg-amber-600/30 rotate-45 -mt-0.5" />
                <div className="w-[1px] h-12 bg-white/10" />
              </div>
            );
          })}
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* CLINIC MAIN STORY WINDOW                             */}
      {/* ---------------------------------------------------- */}
      <div className="relative z-25 w-full max-w-5xl mx-auto flex flex-col items-center justify-center min-h-screen px-4 text-center select-none">
        
        {/* STEP 1: PREMIUM COMPREHENSIVE MEMORY PHOTO EXHIBITION (Stage 0: 0s - 18s) */}
        {currentStage === 0 && (
          <div className="w-full max-w-4xl mx-auto flex flex-col items-center justify-center animate-fade-in px-4 relative select-none">
            
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-amber-500/10 border border-amber-500/25 rounded-full text-amber-300 text-[10px] sm:text-xs tracking-[0.25em] uppercase mb-8 shadow-inner select-none">
              <Sparkles className="w-4 h-4 text-amber-400 animate-spin" style={{ animationDuration: '6s' }} /> 
              <span>The Man Of The Day 👑</span>
            </div>
            
            {/* LARGE PREMIUM GRAPHIC PHOTO FRAME */}
            <div className="relative w-full max-w-[440px] aspect-[3/4] bg-zinc-950 border border-amber-500/20 rounded-2xl md:rounded-3xl shadow-[0_30px_80px_rgba(0,0,0,0.95)] p-2.5 sm:p-3.5 overflow-hidden flex flex-col justify-center items-center transition-all duration-1000 group">
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/30 pointer-events-none z-10" />
              
              {/* Image slideshow stage space */}
              <div className="w-full h-full rounded-xl md:rounded-2xl overflow-hidden bg-black relative border border-white/5 shadow-inner">
                {GRAND_MEMORIES.map((m, idx) => (
                  <div
                    key={idx}
                    className="absolute inset-0 w-full h-full transition-all duration-[1200ms] ease-in-out flex items-center justify-center"
                    style={{ 
                      opacity: activePhotoIndex === idx ? 1 : 0,
                      pointerEvents: activePhotoIndex === idx ? "auto" : "none"
                    }}
                  >
                    <img
                      src={m.url}
                      alt="Bhaiya's Loving Memory"
                      referrerPolicy="no-referrer"
                      className={`w-full h-full object-cover brightness-[0.93] contrast-[1.01] transition-transform duration-[4600ms] ease-out ${
                        activePhotoIndex === idx ? "scale-105" : "scale-100"
                      }`}
                    />
                  </div>
                ))}
              </div>

              {/* FLOATING NAVIGATION BUTTONS WITHIN CARD */}
              {/* Left Arrow Button */}
              <button
                onClick={handlePrev}
                className="absolute left-6 top-1/2 -translate-y-1/2 z-30 p-3 sm:p-4 rounded-full bg-zinc-950/80 border border-amber-500/25 text-amber-300 hover:text-white hover:border-amber-400 hover:scale-105 active:scale-95 transition-all duration-300 shadow-[0_4px_20px_rgba(0,0,0,0.7)] backdrop-blur-md cursor-pointer flex items-center justify-center opacity-85 group-hover:opacity-100"
                aria-label="Previous Memory"
              >
                <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>

              {/* Right Arrow Button */}
              <button
                onClick={handleNext}
                className="absolute right-6 top-1/2 -translate-y-1/2 z-30 p-3 sm:p-4 rounded-full bg-zinc-950/80 border border-amber-500/25 text-amber-300 hover:text-white hover:border-amber-400 hover:scale-105 active:scale-95 transition-all duration-300 shadow-[0_4px_20px_rgba(0,0,0,0.7)] backdrop-blur-md cursor-pointer flex items-center justify-center opacity-85 group-hover:opacity-100"
                aria-label="Next Memory"
              >
                <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>
            </div>

            {/* Pagination Bullet indicators styled like a cinematic bar */}
            <div className="flex gap-3 justify-center items-center mt-7 mb-10 select-none">
              {GRAND_MEMORIES.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setActivePhotoIndex(idx);
                    setSlideshowKey((k) => k + 1);
                  }}
                  className="w-2.5 h-2.5 rounded-full transition-all duration-500 cursor-pointer focus:outline-none"
                  style={{
                    backgroundColor: activePhotoIndex === idx ? "#eb5e00" : "rgba(245, 158, 11, 0.25)",
                    transform: activePhotoIndex === idx ? "scale(1.4)" : "scale(1)"
                  }}
                ></button>
              ))}
            </div>

            {/* UNDERSTATED MANUAL CONTINUE TRIGGER BUTTON */}
            <div className="flex flex-col items-center">
              <button
                onClick={handleSkipToTribute}
                className="px-8 py-3.5 rounded-full bg-gradient-to-r from-neutral-900 via-[#1c1219] to-neutral-900 border border-amber-500/25 text-amber-100 font-serif text-[11px] tracking-[0.25em] font-semibold cursor-pointer hover:scale-103 active:scale-97 transition-all duration-300 shadow-md hover:border-amber-400/40"
              >
                SOMETHING SPECIAL AHEAD 🎁
              </button>
            </div>

          </div>
        )}

        {/* STEP 2: "No matter where life takes us..." (Stage 1: 5 seconds duration) */}
        {currentStage === 1 && (
          <div className="max-w-2xl mx-auto animate-fade-in duration-1000 flex flex-col items-center">
            <div className="w-14 h-14 rounded-full bg-rose-500/5 border border-rose-500/25 flex items-center justify-center mb-8 animate-pulse">
              <Heart className="w-6 h-6 text-rose-500 fill-rose-500/50" />
            </div>
            
            <p className="font-serif italic text-[#fff0dd] text-3xl sm:text-4xl md:text-[2.35rem] leading-relaxed max-w-2xl font-light tracking-wide drop-shadow-[0_4px_12px_rgba(0,0,0,0.7)] select-none">
              "No matter where life takes us, <br />
              you'll always be my Bhaiya ❤️"
            </p>
          </div>
        )}

        {/* STEP 3: "Thank you for every memory." (Stage 2: 4.5 seconds duration) */}
        {currentStage === 2 && (
          <div className="max-w-2xl mx-auto animate-fade-in duration-1000 flex flex-col items-center select-none">
            <div className="w-12 h-12 rounded-full bg-amber-500/5 border border-amber-500/25 flex items-center justify-center mb-8 animate-bounce" style={{ animationDuration: '3s' }}>
              <Sparkles className="w-5 h-5 text-amber-400" />
            </div>

            <p className="font-serif italic text-[#fff0dd] text-3xl sm:text-4xl md:text-[2.35rem] leading-relaxed max-w-xl font-light tracking-wide drop-shadow-[0_4px_12px_rgba(0,0,0,0.7)]">
              "Thank you for every memory."
            </p>
          </div>
        )}

        {/* STEP 4: CINEMATIC REVEAL LOADING TEXT (Stage 3: 3.5 seconds duration) */}
        {currentStage === 3 && (
          <div className="max-w-2xl mx-auto flex flex-col items-center transition-all duration-1000 opacity-100 scale-100 select-none">
            <span className="font-sans text-[10px] uppercase tracking-[0.45em] text-orange-400/40 font-extrabold mb-5 block animate-pulse">
              REVEALING CELEBRATION COIL...
            </span>
            <p className="font-serif-lux text-3xl sm:text-5xl text-[#fbd59a]/20 uppercase tracking-widest font-black leading-none italic select-none">
              HAPPY BIRTHDAY
            </p>
          </div>
        )}

        {/* STEP 5+: CELEBRATORY HEADLINE CONSOLE (Stage 4+) */}
        {currentStage >= 4 && (
          <div className="max-w-3xl mx-auto flex flex-col items-center select-none z-20">
            
            {/* Sparks Tag */}
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 bg-amber-500/10 border border-amber-500/25 rounded-full text-amber-300 text-[10px] tracking-[0.35em] uppercase mb-8 font-bold select-none animate-bounce">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" /> CELEBRATING LIFE WITH YOU
            </div>

            {/* Giant Cinematic Title */}
            <h1 
              className="font-serif text-5xl sm:text-7xl md:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-b from-[#ffffff] via-[#ffdca3] to-[#ee6c04] uppercase tracking-tight leading-none drop-shadow-[0_15px_30px_rgba(0,0,0,0.9)] select-none mb-10 transition-transform duration-1000 animate-fade-in text-center"
              style={{
                animationName: "pulse-glow-text",
                animationDuration: "4s",
                animationTimingFunction: "ease-in-out",
                animationIterationCount: "infinite"
              }}
            >
              HAPPY BIRTHDAY <br />
              <span className="text-[#ffb370] italic">BHAIYA ❤️</span>
            </h1>

            {/* Stage 5: "The End?" */}
            {currentStage >= 5 && (
              <p className="font-sans text-[11px] sm:text-xs uppercase tracking-[0.4em] text-orange-300/40 font-extrabold mb-4 animate-fade-in select-none">
                The End?
              </p>
            )}

            {/* Stage 6: "No..." */}
            {currentStage >= 6 && (
              <p className="font-serif italic text-base sm:text-lg text-rose-300/80 font-semibold mb-5 block animate-fade-in select-none">
                No...
              </p>
            )}

            {/* Stage 7: "The Journey Continues ❤️" */}
            {currentStage >= 7 && (
              <p className="font-serif italic text-transparent bg-clip-text bg-gradient-to-r from-amber-100 via-rose-200 to-amber-400 text-xl sm:text-2.5xl font-extrabold uppercase tracking-wide block animate-fade-in mb-16 select-none">
                The Journey Continues ❤️
              </p>
            )}

            {/* Stage 8: FINAL BUTTON "RELIVE THE MEMORIES ❤️" */}
            {currentStage >= 8 && (
              <div className="animate-fade-in duration-1000 flex flex-col items-center select-none">
                <button
                  onClick={onRestart}
                  className="px-9 py-4 rounded-full bg-gradient-to-r from-[#201007] via-amber-950 to-rose-950 border border-amber-400/40 text-amber-100 font-serif text-[11px] tracking-[0.3em] font-bold cursor-pointer hover:scale-105 active:scale-95 transition-all duration-350 shadow-[0_15px_45px_rgba(245,158,11,0.22)] flex items-center gap-2"
                >
                  <RotateCcw className="w-4 h-4 text-amber-400 animate-spin" style={{ animationDuration: '8s' }} />
                  <span>RELIVE THE MEMORIES ❤️</span>
                </button>
              </div>
            )}

          </div>
        )}

      </div>
    </section>
  );
}
