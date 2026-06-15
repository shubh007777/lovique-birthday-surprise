import React, { useState, useEffect, useRef, useCallback } from "react";
import { gsap } from "gsap";
import { Sparkles, ArrowRight, Music, Volume2, VolumeX, Flame, Wind, Play, CornerDownRight } from "lucide-react";

// Safe Web Audio API Birthday Song Synthesizer
class BirthdaySynth {
  private ctx: AudioContext | null = null;
  private isPlaying = false;
  private nextNoteTime = 0;
  private noteIndex = 0;
  private timerId: number | null = null;
  public onNoteChange: ((noteName: string) => void) | null = null;

  // Notes of "Happy Birthday to You"
  // Note pair (pitch string, frequency, duration in absolute beats)
  private melody: Array<[string, number, number]> = [
    ["G4", 392, 0.75], ["G4", 392, 0.25], ["A4", 440, 1], ["G4", 392, 1], ["C5", 523, 1], ["B4", 494, 2],
    ["G4", 392, 0.75], ["G4", 392, 0.25], ["A4", 440, 1], ["G4", 392, 1], ["D5", 587, 1], ["C5", 523, 2],
    ["G4", 392, 0.75], ["G4", 392, 0.25], ["G5", 784, 1], ["E5", 659, 1], ["C5", 523, 1], ["B4", 494, 1], ["A4", 440, 2],
    ["F5", 698, 0.75], ["F5", 698, 0.25], ["E5", 659, 1], ["C5", 523, 1], ["D5", 587, 1], ["C5", 523, 2.5]
  ];

  // Warm background chord pads to accompany the melody
  private chords: Array<[number[], number]> = [
    [[130.81, 196.00, 261.63], 4], // C major open
    [[146.83, 196.00, 293.66], 4], // G major open
    [[146.83, 196.00, 293.66], 4], // G major open
    [[130.81, 196.00, 261.63], 4], // C major
    [[130.81, 164.81, 261.63], 4], // C7 / F baseline tint
    [[174.61, 220.00, 261.63], 4], // F major
    [[130.81, 196.00, 261.63], 2], // C maj
    [[146.83, 196.00, 293.66], 2], // G maj
    [[130.81, 196.00, 261.63], 4], // C maj
  ];

  constructor() {}

  start() {
    if (this.isPlaying) return;
    
    const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtxClass) return;

    this.ctx = new AudioCtxClass();
    this.isPlaying = true;
    this.nextNoteTime = this.ctx.currentTime + 0.1;
    this.noteIndex = 0;
    this.scheduler();
  }

  stop() {
    this.isPlaying = false;
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
    if (this.ctx) {
      this.ctx.close();
      this.ctx = null;
    }
  }

  private scheduler() {
    if (!this.isPlaying || !this.ctx) return;

    while (this.nextNoteTime < this.ctx.currentTime + 0.3) {
      this.scheduleNote(this.noteIndex, this.nextNoteTime);
      this.advanceNote();
    }

    // Call scheduler recursively every 50ms
    this.timerId = window.setTimeout(() => this.scheduler(), 50);
  }

  private advanceNote() {
    const currentNote = this.melody[this.noteIndex];
    const duration = currentNote[2] * 0.55; // tempo multiplier
    this.nextNoteTime += duration;
    this.noteIndex = (this.noteIndex + 1) % this.melody.length;
  }

  private scheduleNote(index: number, time: number) {
    if (!this.ctx) return;

    const [noteName, freq, durationBeats] = this.melody[index];
    const durationSec = durationBeats * 0.55;

    if (this.onNoteChange) {
      this.onNoteChange(noteName);
    }

    // Create a beautiful, soft sub-blended synth voice using triangular waves
    const osc = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();
    const lowpass = this.ctx.createBiquadFilter();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, time);

    // Warm second harmonic for high-end richness (analog feel)
    const subOsc = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    subOsc.type = "triangle";
    subOsc.frequency.setValueAtTime(freq / 2, time); // deep warm sub-octave support

    // Lowpass filter configuration to make physical tone warmer
    lowpass.type = "lowpass";
    lowpass.frequency.setValueAtTime(900, time);
    lowpass.frequency.exponentialRampToValueAtTime(350, time + durationSec);

    // Fade curve envelope
    gainNode.gain.setValueAtTime(0, time);
    gainNode.gain.linearRampToValueAtTime(0.2, time + 0.05);
    gainNode.gain.exponentialRampToValueAtTime(0.001, time + durationSec - 0.05);

    subGain.gain.setValueAtTime(0, time);
    subGain.gain.linearRampToValueAtTime(0.12, time + 0.04);
    subGain.gain.exponentialRampToValueAtTime(0.001, time + durationSec - 0.05);

    // Patch nodes
    osc.connect(lowpass);
    subOsc.connect(lowpass);

    lowpass.connect(gainNode);
    gainNode.connect(this.ctx.destination);

    osc.start(time);
    subOsc.start(time);

    osc.stop(time + durationSec);
    subOsc.stop(time + durationSec);

    // Play a gentle ambient chord drone on specific sync beats to keep spacing harmonic
    if (index % 6 === 0) {
      const chordIndex = Math.floor(index / 6) % this.chords.length;
      const [chordFreqs, chordDurationBeats] = this.chords[chordIndex];
      const chordDuration = chordDurationBeats * 0.55;

      chordFreqs.forEach((chordFreq) => {
        if (!this.ctx) return;
        const cOsc = this.ctx.createOscillator();
        const cGain = this.ctx.createGain();
        const cFilter = this.ctx.createBiquadFilter();

        cOsc.type = "triangle";
        cOsc.frequency.setValueAtTime(chordFreq, time);

        cFilter.type = "lowpass";
        cFilter.frequency.setValueAtTime(250, time);

        cGain.gain.setValueAtTime(0, time);
        cGain.gain.linearRampToValueAtTime(0.06, time + 0.2); // safe quiet pad background
        cGain.gain.exponentialRampToValueAtTime(0.0001, time + chordDuration - 0.1);

        cOsc.connect(cFilter);
        cFilter.connect(cGain);
        cGain.connect(this.ctx.destination);

        cOsc.start(time);
        cOsc.stop(time + chordDuration);
      });
    }
  }
}

interface RoomCelebrationProps {
  onContinueToMusic: () => void;
  musicSectionRef: React.RefObject<HTMLDivElement | null>;
  onLightsOn?: () => void;
}

// Full interactive RoomCelebration component representing a highly interactive state architecture
export default function RoomCelebration({ onContinueToMusic, musicSectionRef, onLightsOn }: RoomCelebrationProps) {
  const rootContainerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const switchBoxRef = useRef<HTMLDivElement | null>(null);
  
  // Phase controllers
  const [phase, setPhase] = useState<"LIGHTS_OFF" | "LIGHTS_ON" | "MUSIC_PLAYING" | "CANDLES_BLOWN" | "CAKE_CUT">("LIGHTS_OFF");
  const [synthActive, setSynthActive] = useState(false);
  const [activeNote, setActiveNote] = useState("");
  const [isMuted, setIsMuted] = useState(false);

  // Mic state control
  const [isMicListening, setIsMicListening] = useState(false);
  const [micVolume, setMicVolume] = useState(0);

  // Realistic Candle & Blow adjustments
  const [isExtinguishing, setIsExtinguishing] = useState(false);
  const [flickerIntense, setFlickerIntense] = useState(false);
  const [showWishMadeText, setShowWishMadeText] = useState(false);
  const [showCakeCutterButton, setShowCakeCutterButton] = useState(false);

  // Particle list stored in Ref to prevent unnecessary re-creates on frames
  const particlesRef = useRef<Array<any>>([]);
  const balloonsRef = useRef<Array<{
    x: number;
    y: number;
    r: number;
    color: string;
    speedY: number;
    sway: number;
    swaySpeed: number;
    label: string;
  }>>([]);
  
  const synthRef = useRef<BirthdaySynth | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);

  // Initialize Balloons only on light activation
  const initBalloons = (width: number, height: number) => {
    const list = [];
    const colors = [
      "hsla(24, 95%, 65%, 0.75)",  // Golden Orange
      "hsla(340, 90%, 60%, 0.75)", // Soft Rose Ruby
      "hsla(180, 80%, 45%, 0.72)", // Celestial Cyan
      "hsla(48, 98%, 55%, 0.82)",  // Amber Gold
      "hsla(280, 85%, 65%, 0.72)"  // Deep Royal Lilac
    ];
    const labels = [
      "Happy Birthday",
      "Bhaiya ❤️",
      "Best Brother",
      "Celebrate",
      "Birthday Boy",
      "Stay Blessed",
      "Happy Birthday Bhaiya ❤️"
    ];
    
    for (let i = 0; i < 7; i++) {
      list.push({
        x: (width * 0.15) + (Math.random() * (width * 0.7)),
        y: height + Math.random() * 500,
        r: Math.random() * 15 + 28,
        color: colors[i % colors.length],
        speedY: -(Math.random() * 0.5 + 0.35),
        sway: Math.random() * Math.PI,
        swaySpeed: Math.random() * 0.01 + 0.005,
        label: labels[i % labels.length]
      });
    }
    balloonsRef.current = list;
  };

  // Canvas particle state renderer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animFrame: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    // Initial setup of particles
    const buildParticles = () => {
      const list = [];
      const count = phase === "LIGHTS_OFF" ? 0 : 55;
      
      for (let i = 0; i < count; i++) {
        list.push({
          x: Math.random() * width,
          y: Math.random() * height,
          size: Math.random() * 5 + 2,
          speedY: -(Math.random() * 0.45 + 0.15),
          speedX: (Math.random() - 0.5) * 0.3,
          color: Math.random() > 0.4 ? "hsla(38, 95%, 70%, 0.35)" : "hsla(12, 90%, 65%, 0.25)",
          flicker: Math.random() * Math.PI,
          flickerSpeed: Math.random() * 0.015 + 0.005,
          type: "bokeh"
        });
      }
      particlesRef.current = list;
    };

    buildParticles();

    // The actual draw renderer on frame loop
    const renderLoop = () => {
      ctx.clearRect(0, 0, width, height);

      // 1. Draw subtle ambient spotlit radial overlay
      if (phase !== "LIGHTS_OFF") {
        const lightingGrad = ctx.createRadialGradient(
          width / 2,
          height / 2.2,
          50,
          width / 2,
          height / 2.2,
          width * 0.75
        );
        lightingGrad.addColorStop(0, "rgba(253, 186, 116, 0.045)");
        lightingGrad.addColorStop(0.5, "rgba(249, 115, 22, 0.015)");
        lightingGrad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = lightingGrad;
        ctx.fillRect(0, 0, width, height);
      }

      // 2. Draw Floating Balloons (Only visible after switch turns ON)
      if (phase !== "LIGHTS_OFF") {
        balloonsRef.current.forEach((b) => {
          b.y += b.speedY;
          b.sway += b.swaySpeed;
          const currentX = b.x + Math.sin(b.sway) * 40;

          // Recycle balloons at the bottom of the room
          if (b.y < -120) {
            b.y = height + 150;
            b.x = Math.random() * width;
          }

          // A. Draw Balloon String
          ctx.beginPath();
          ctx.moveTo(currentX, b.y + b.r);
          ctx.bezierCurveTo(
            currentX - 10, b.y + b.r + 30,
            currentX + 10, b.y + b.r + 60,
            currentX, b.y + b.r + 90
          );
          ctx.strokeStyle = "rgba(254, 215, 170, 0.3)";
          ctx.lineWidth = 1.2;
          ctx.stroke();

          // B. Balloon body
          ctx.beginPath();
          const radialShield = ctx.createRadialGradient(
            currentX - b.r * 0.35,
            b.y - b.r * 0.35,
            b.r * 0.1,
            currentX,
            b.y,
            b.r
          );
          radialShield.addColorStop(0, "rgba(255, 255, 255, 0.45)");
          radialShield.addColorStop(0.3, b.color);
          radialShield.addColorStop(1, "rgba(10, 5, 20, 0.85)");

          ctx.fillStyle = radialShield;
          ctx.arc(currentX, b.y, b.r, 0, Math.PI * 2);
          ctx.fill();

          // Balloon tie triangle at the bottom
          ctx.beginPath();
          ctx.moveTo(currentX, b.y + b.r);
          ctx.lineTo(currentX - 6, b.y + b.r + 8);
          ctx.lineTo(currentX + 6, b.y + b.r + 8);
          ctx.closePath();
          ctx.fillStyle = b.color;
          ctx.fill();

          // C. Add luxury humanized text label to balloons
          ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
          ctx.font = "bold 9px 'Inter', sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(b.label, currentX, b.y + 4);
        });
      }

      // 3. Draw and update particles
      particlesRef.current.forEach((p, index) => {
        p.y += p.speedY;
        p.x += p.speedX;

        if (p.type === "bokeh") {
          if (p.y < -20) {
            p.y = height + 20;
            p.x = Math.random() * width;
          }
          p.flicker += p.flickerSpeed;
          const currentAlpha = Math.max(0.05, Math.min(0.7, 0.25 + Math.sin(p.flicker) * 0.15));

          ctx.beginPath();
          const radial = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 2);
          radial.addColorStop(0, p.color.replace("0.35", currentAlpha.toString()).replace("0.25", currentAlpha.toString()));
          radial.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = radial;
          ctx.arc(p.x, p.y, p.size * 2, 0, Math.PI * 2);
          ctx.fill();
        }

        // Animated music float items (Music Notes)
        else if (p.type === "music_note") {
          p.age += 1;
          p.alpha -= 0.0075;
          p.size += 0.03;
          if (p.alpha <= 0) {
            particlesRef.current.splice(index, 1);
            return;
          }
          ctx.fillStyle = `rgba(251, 146, 60, ${p.alpha})`;
          ctx.font = `${p.size}px serif`;
          ctx.fillText(p.char, p.x, p.y);
        }

        // Active smoke wisps rising off blown candles
        else if (p.type === "smoke") {
          p.age += 1;
          p.alpha -= 0.005;
          p.x += Math.sin(p.age * 0.08) * 0.22;
          p.speedY *= 0.98; // decelerate
          if (p.alpha <= 0 || p.age > 180) {
            particlesRef.current.splice(index, 1);
            return;
          }
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (1 + p.age * 0.02), 0, Math.PI * 2);
          ctx.fillStyle = `rgba(180, 180, 180, ${p.alpha * 0.35})`;
          ctx.fill();
        }

        // Interactive high-end heart / star ribbon confetti
        else if (p.type === "confetti") {
          p.speedY += 0.12; // gravity drop
          p.rotation += p.rotationSpeed;
          
          if (p.y > height + 20) {
            // keep showering if cut cake active
            if (phase === "CAKE_CUT") {
              p.y = -20;
              p.x = Math.random() * width;
              p.speedY = Math.random() * 3 + 1;
              p.speedX = (Math.random() - 0.5) * 3;
            } else {
              particlesRef.current.splice(index, 1);
              return;
            }
          }

          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.fillStyle = p.color;

          if (p.shape === "star") {
            // Draw tiny gold star
            ctx.beginPath();
            for (let s = 0; s < 5; s++) {
              ctx.lineTo(Math.cos(((18 + s * 72) * Math.PI) / 180) * p.size, Math.sin(((18 + s * 72) * Math.PI) / 180) * p.size);
              ctx.lineTo(Math.cos(((54 + s * 72) * Math.PI) / 180) * (p.size / 2.5), Math.sin(((54 + s * 72) * Math.PI) / 180) * (p.size / 2.5));
            }
            ctx.closePath();
            ctx.fill();
          } else {
            // Draw rectangle confetti snippet
            ctx.fillRect(-p.size, -p.size / 2, p.size * 2, p.size);
          }
          ctx.restore();
        }
      });

      animFrame = requestAnimationFrame(renderLoop);
    };

    renderLoop();

    return () => {
      cancelAnimationFrame(animFrame);
      window.removeEventListener("resize", handleResize);
    };
  }, [phase]);

  // Mic monitoring loop to trigger candle blowing
  useEffect(() => {
    if (!isMicListening || !analyserRef.current) return;

    const bufferLength = analyserRef.current.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    let micAnimFrame: number;

    const checkVolume = () => {
      if (!analyserRef.current || !isMicListening) return;
      analyserRef.current.getByteFrequencyData(dataArray);

      // Compute average intensity frequency bands
      let sum = 0;
      for (let i = 0; i < bufferLength; i++) {
        sum += dataArray[i];
      }
      const decibels = sum / bufferLength;
      setMicVolume(decibels);

      // Trigger blow if someone blows consistently (substantial sound density)
      if (decibels > 36 && phase === "MUSIC_PLAYING") {
        triggerBlowCandles();
      } else {
        micAnimFrame = requestAnimationFrame(checkVolume);
      }
    };

    checkVolume();

    return () => {
      cancelAnimationFrame(micAnimFrame);
    };
  }, [isMicListening, phase]);

  // Turn On Lights handler
  const handleTurnOnLights = () => {
    if (phase !== "LIGHTS_OFF") return;
    
    // Trigger global parent context status for light synch
    if (onLightsOn) {
      onLightsOn();
    }

    // Shudder the wall switches
    gsap.fromTo(
      switchBoxRef.current,
      { y: 0, rotation: 0 },
      { y: 2, rotation: 0.6, duration: 0.12, yoyo: true, repeat: 1, ease: "power1.inOut" }
    );

    setPhase("LIGHTS_ON");
    initBalloons(window.innerWidth, window.innerHeight);

    // Fade the dark plate, reveal premium festive colors
    gsap.to(rootContainerRef.current, {
      backgroundColor: "#160e1f",
      duration: 3.5,
      ease: "power2.out"
    });

    // Elegant entrance panel stagger
    gsap.fromTo(".reveal-room-banner", 
      { opacity: 0, y: -40, scale: 0.95 },
      { opacity: 1, y: 0, scale: 1, duration: 2.2, delay: 0.5, ease: "power3.out" }
    );

    gsap.fromTo(".reveal-music-card",
      { opacity: 0, y: 50, scale: 0.92 },
      { opacity: 1, y: 0, scale: 1, duration: 1.8, delay: 1.2, ease: "back.out(1.15)" }
    );
  };

  // Play Celebration Music handler
  const handlePlayMusic = () => {
    if (phase !== "LIGHTS_ON") return;

    setPhase("MUSIC_PLAYING");

    // Initialize custom synth
    const synthObj = new BirthdaySynth();
    synthRef.current = synthObj;
    synthObj.onNoteChange = (note) => {
      setActiveNote(note);
      spawnMusicNoteParticle();
    };
    synthObj.start();
    setSynthActive(true);

    // Slide and reveal birthday cake beautifully in center of page
    gsap.fromTo(".reveal-cake-card",
      { opacity: 0, y: 60, scale: 0.9 },
      { opacity: 1, y: 0, scale: 1, duration: 2, delay: 0.5, ease: "power3.out" }
    );
  };

  // Mic stream access getter
  const toggleMicListening = async () => {
    if (isMicListening) {
      stopMic();
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        micStreamRef.current = stream;

        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        const audioContext = new AudioContextClass();
        audioContextRef.current = audioContext;

        const source = audioContext.createMediaStreamSource(stream);
        const analyser = audioContext.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);

        analyserRef.current = analyser;
        setIsMicListening(true);
      } catch (err) {
        console.warn("Microphone access declined or unavailable, fallback only.", err);
        alert("Could not access microphone. Feel free to use the fallback 'BLOW THE CANDLES' button!");
      }
    }
  };

  const stopMic = () => {
    setIsMicListening(false);
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((track) => track.stop());
      micStreamRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    analyserRef.current = null;
    setMicVolume(0);
  };

  // Renders the beautifully sculpted realistic 3-tier cake with reflections, plaque, and candle columns
  const renderFullCake = (isLeftHalf: boolean) => {
    return (
      <div className="w-[280px] h-[190px] relative flex flex-col items-center justify-end select-none">
        {/* Curved Ellipse Base Platter */}
        <div className="w-[260px] h-[28px] rounded-full bg-gradient-to-r from-amber-800 via-amber-400 to-amber-900 border-x border-t border-white/20 shadow-xl z-0" />
        
        {/* Tier 3: Base Chocolate Fudge Layer */}
        <div className="absolute bottom-[20px] w-[220px] h-[82px] flex flex-col items-center justify-end z-10">
          <div className="w-[220px] h-[26px] bg-gradient-to-r from-[#221006] to-[#40200d] rounded-full border-t border-amber-900/30 shadow-inner z-10 relative">
            <div className="absolute inset-x-4 top-1 h-[10px] bg-white/5 rounded-full filter blur-[1px]"></div>
          </div>
          <div className="w-[220px] h-[56px] bg-gradient-to-r from-[#210e03] via-[#48200c] to-[#1a0901] rounded-b-[18px] relative border-b border-t border-amber-900/40 shadow-md">
            {/* Chocolate ganache drips */}
            <svg viewBox="0 0 220 30" className="absolute top-[-1px] left-0 w-full drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)]">
              <path d="M0,0 L220,0 L220,6 C210,6 205,15 195,15 C185,15 182,4 172,4 C162,4 158,18 145,18 C132,18 130,4 120,4 C110,4 105,14 95,14 C85,14 82,2 72,2 C62,2 58,15 45,15 C32,15 30,3 20,3 L0,3 Z" fill="#1a0901" />
            </svg>
          </div>
        </div>

        {/* Tier 2: Middle Red Velvet */}
        <div className="absolute bottom-[72px] w-[164px] h-[66px] flex flex-col items-center justify-end z-20">
          <div className="w-[164px] h-[22px] bg-gradient-to-r from-[#941328] to-[#c21f37] rounded-full border-t border-rose-300/15 z-10 relative">
            <div className="absolute inset-x-3 top-0.5 h-2 bg-white/10 rounded-full filter blur-[1px]"></div>
          </div>
          <div className="w-[164px] h-[44px] bg-gradient-to-r from-[#59010d] via-[#9e1227] to-[#4c0009] rounded-b-[14px] relative border-b border-[#3b0006] shadow-md">
            {/* White frosting chains */}
            <svg viewBox="0 0 164 25" className="absolute top-[-1px] left-0 w-full opacity-90 drop-shadow-[0_1.5px_2.5px_rgba(0,0,0,0.4)]">
              <path d="M0,0 Q20,12 41,0 Q61,12 82,0 Q102,12 123,0 Q143,12 164,0 L164,3 Q143,15 123,3 Q102,15 82,3 Q61,15 41,3 Q20,15 0,3 Z" fill="#fffaf0" />
            </svg>
          </div>
        </div>

        {/* Tier 1: Top Vanilla Buttercream & Gold-Reflective Surface */}
        <div className="absolute bottom-[114px] w-[114px] h-[52px] flex flex-col items-center justify-end z-30">
          <div className="w-[114px] h-[18px] bg-[#fbfdfa] rounded-full border border-white/20 z-10 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-tr from-white/15 via-transparent to-white/5 pointer-events-none"></div>
            <div className="cake-warm-glow-reflector absolute inset-0 bg-radial-gradient from-amber-300/40 via-orange-400/10 to-transparent mix-blend-screen pointer-events-none transition-opacity duration-1000"
              style={{ opacity: phase === "MUSIC_PLAYING" ? 1 : 0 }}
            />
          </div>
          <div className="w-[114px] h-[34px] bg-gradient-to-r from-[#ebe1ce] via-[#f7f0e0] to-[#dfd5c1] rounded-b-[10px] relative border-b border-rose-950/20 shadow-md">
            <div className="absolute inset-x-3 gap-1 top-1.5 flex justify-around opacity-60">
              <div className="w-1 h-1 bg-amber-400 rounded-full animate-pulse"></div>
              <div className="w-1 h-1 bg-amber-400 rounded-full"></div>
              <div className="w-1 h-1 bg-amber-400 rounded-full animate-pulse"></div>
            </div>
          </div>
        </div>

        {/* CHOCOLATE PLAQUE WITH READABLE INSCRIPTION */}
        <div className="absolute bottom-[108px] z-40 w-full flex justify-center">
          <div className="bg-gradient-to-b from-[#1c0d02] to-[#040100] border-2 border-amber-400 px-3.5 py-1.5 rounded-xl shadow-[0_5px_15px_rgba(0,0,0,0.85)] text-center transform -rotate-1 min-w-[130px] border-double">
            <span className="block font-sans-lux text-[7.5px] font-black tracking-[0.22em] text-[#fcd34d] drop-shadow">HAPPY BIRTHDAY</span>
            <span className="block font-serif-lux text-xs font-bold tracking-widest text-[#fffdfc] flex items-center justify-center gap-1.5 drop-shadow-[0_1.5px_2px_rgba(0,0,0,0.95)] mt-0.5">
              AKKI <span className="text-red-500 animate-pulse">❤️</span>
            </span>
          </div>
        </div>

        {/* FOUR CHANNELS REALISTIC CANDLES */}
        <div className="absolute bottom-[158px] inset-x-0 flex justify-center gap-5 z-40">
          {[1, 2, 3, 4].map((id) => (
            <div key={id} className="relative w-2 h-10 flex flex-col items-center">
              {phase === "MUSIC_PLAYING" && (
                <div
                  className="candle-flame-render absolute top-[-16px] w-[11px] h-[22px] rounded-full bg-gradient-to-b from-yellow-100 via-orange-400 to-rose-600 origin-bottom transform"
                  style={{
                    animation: flickerIntense
                      ? `flame-intense 0.15s ease-in-out infinite alternate`
                      : `flame-flutter ${0.6 + id * 0.12}s ease-in-out infinite alternate`,
                    boxShadow: "0 0 16px rgba(245,158,11,0.95), 0 0 32px rgba(239,68,68,0.7)",
                    transformOrigin: "center bottom"
                  }}
                >
                  <div className="w-1.5 h-3.5 bg-white rounded-full mx-auto mt-0.5 opacity-95"></div>
                </div>
              )}
              <div className="w-[1px] h-2 bg-neutral-950 absolute top-[-2px] z-10" />
              <div className={`w-2 h-8 rounded-sm bg-gradient-to-b ${
                id === 1 ? 'from-teal-400 to-emerald-600' :
                id === 2 ? 'from-amber-400 to-orange-500' :
                id === 3 ? 'from-pink-400 to-rose-600' :
                'from-indigo-400 to-blue-600'
              } relative shadow-md overflow-hidden`}>
                <div className="absolute inset-0 bg-[linear-gradient(45deg,rgba(255,255,255,0.4)_25%,transparent_25%,transparent_50%,rgba(255,255,255,0.4)_50%,rgba(255,255,255,0.4)_75%,transparent_75%,transparent)] bg-[size:6px_6px]" />
                <div className="absolute inset-y-0 left-0.5 w-[1px] bg-white/40"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // Trigger Candle Blown action: Flashes intense glow, then gradually extinguishes flames, creates gentle smoke trails, fades reflections, and triggers particles
  const triggerBlowCandles = () => {
    if (isExtinguishing || phase !== "MUSIC_PLAYING") return;
    stopMic();
    setIsExtinguishing(true);
    setFlickerIntense(true);

    // 1. Flames flicker strongly first
    gsap.to(".candle-flame-render", {
      scaleX: 1.6,
      scaleY: 1.8,
      skewX: 20,
      duration: 0.15,
      repeat: 5,
      yoyo: true,
      ease: "power1.inOut"
    });

    // 2. Gradually extinguish and fade reflections over 1.2s
    setTimeout(() => {
      // Fade top surface warm reflection
      gsap.to(".cake-warm-glow-reflector", {
        opacity: 0,
        duration: 1.0,
        ease: "power2.out"
      });

      // Extinguish flames
      gsap.to(".candle-flame-render", {
        scale: 0,
        opacity: 0,
        y: -12,
        duration: 0.7,
        ease: "power3.in",
        onComplete: () => {
          setPhase("CANDLES_BLOWN");
          setIsExtinguishing(false);
          setFlickerIntense(false);
          setShowWishMadeText(true);

          // Animate "Wish Made ❤️" reveal
          gsap.fromTo(".wish-made-badge",
            { scale: 0.6, opacity: 0, y: 20, filter: "blur(6px)" },
            { scale: 1, opacity: 1, y: 0, filter: "blur(0px)", duration: 1.4, ease: "back.out(1.4)" }
          );

          // Show CUT THE CAKE button after 1.2s delay
          setTimeout(() => {
            setShowCakeCutterButton(true);
            gsap.fromTo(".reveal-cake-cutter",
              { opacity: 0, scale: 0.85, y: 25 },
              { opacity: 1, scale: 1, y: 0, duration: 1.3, ease: "back.out(1.2)" }
            );
          }, 1200);
        }
      });

      // 3. Smoke trails rise and disperse naturally from wicks
      let smokeFramer = 0;
      const smokeInterval = setInterval(() => {
        if (smokeFramer > 20) {
          clearInterval(smokeInterval);
          return;
        }
        smokeFramer++;

        // Get coordinates of cake top area dynamically or relative
        const cakeEl = document.querySelector(".cake-left-slice");
        if (cakeEl) {
          const rect = cakeEl.getBoundingClientRect();
          const cx = rect.left + rect.width;
          const cy = rect.top + window.scrollY - 15;

          // Spawn smoke particles near wicks
          const basePositionsX = [cx - 45, cx - 15, cx + 15, cx + 45];
          basePositionsX.forEach((wickX) => {
            particlesRef.current.push({
              x: wickX + (Math.random() * 8 - 4),
              y: cy - 35 + (Math.random() * 6 - 3),
              size: Math.random() * 1.6 + 1.2,
              speedY: -(Math.random() * 0.9 + 0.45),
              speedX: (Math.random() - 0.5) * 0.6 - 0.15, // light breeze drift
              alpha: 0.75,
              age: 0,
              type: "smoke"
            });
          });
        }
      }, 100);

      // 4. Sparkle fireworks puff
      const spawnX = window.innerWidth / 2;
      const spawnY = window.innerHeight / 2 - 20;

      for (let i = 0; i < 45; i++) {
        particlesRef.current.push({
          x: spawnX + (Math.random() * 80 - 40),
          y: spawnY - 60,
          size: Math.random() * 4.5 + 2.5,
          speedY: -(Math.random() * 3.8 + 1.25),
          speedX: (Math.random() - 0.5) * 7,
          color: "hsla(38, 98%, 62%, 0.92)",
          flicker: 0,
          flickerSpeed: 0.12,
          type: "bokeh"
        });
      }
    }, 900);
  };

  // Cut the Cake action handler
  const handleCutCake = () => {
    if (phase !== "CANDLES_BLOWN") return;

    setPhase("CAKE_CUT");

    // Allow 50ms for React to render/mount the .cake-left-slice and .cake-right-slice DOM elements
    setTimeout(() => {
      // Animate the interactive Knife and separate slices
      gsap.timeline()
        .fromTo(".cake-left-slice", 
          { x: 0, rotation: 0 }, 
          { x: 0, rotation: 0, duration: 0 }
        )
        .fromTo(".cake-right-slice", 
          { x: 0, rotation: 0 }, 
          { x: 0, rotation: 0, duration: 0 }
        )
        .to(".knife-asset", {
          opacity: 1,
          x: -45,
          y: -30,
          rotation: -45,
          duration: 0.8,
          ease: "power2.out"
        })
        .to(".knife-asset", {
          // Position vertically straight above center split line
          x: -45,
          y: -55,
          rotation: -90,
          duration: 0.5,
          ease: "power2.inOut"
        })
        // Smooth cutting downward stroke
        .to(".knife-asset", {
          y: 65,
          duration: 0.8,
          ease: "power3.in"
        })
        // Subtle physical cut feedback vibration
        .to(".knife-asset", {
          x: "-=2",
          y: "+=1",
          duration: 0.1,
          repeat: 3,
          yoyo: true
        })
        // Slide slices apart with smooth physical translation
        .to(".cake-left-slice", {
          x: -30,
          rotation: -4,
          duration: 1.1,
          ease: "power2.out"
        }, "+=0.15")
        .to(".cake-right-slice", {
          x: 30,
          rotation: 4,
          duration: 1.1,
          ease: "power2.out"
        }, "<")
        // Retracting knife
        .to(".knife-asset", {
          opacity: 0,
          y: 130,
          x: 130,
          duration: 0.8,
          ease: "power2.in"
        });
    }, 50);

    // Shower heavy premium confetti & golden stars
    const width = window.innerWidth;
    const colors = ["#fbbf24", "#f43f5e", "#60a5fa", "#34d399", "#a78bfa", "#f472b6"];
    
    for (let i = 0; i < 110; i++) {
      particlesRef.current.push({
        x: Math.random() * width,
        y: Math.random() * -450 - 50,
        size: Math.random() * 5 + 4,
        speedY: Math.random() * 3.5 + 2.5,
        speedX: (Math.random() - 0.5) * 4.5,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * Math.PI,
        rotationSpeed: (Math.random() - 0.5) * 0.1,
        shape: Math.random() > 0.5 ? "star" : "ribbon",
        type: "confetti"
      });
    }

    // Unveil the final heartwarming banner and continue button
    gsap.fromTo(".reveal-final-message",
      { opacity: 0, y: 70, scale: 0.95 },
      { opacity: 1, y: 0, scale: 1, duration: 2.2, delay: 1.3, ease: "power3.out" }
    );
  };

  // Helper note particle spawner
  const spawnMusicNoteParticle = () => {
    const chars = ["♪", "♫", "♩", "♬", "♭", "♮", "🎤", "🎸"];
    const width = window.innerWidth;
    const height = window.innerHeight;
    
    particlesRef.current.push({
      x: width / 2 + (Math.random() * 200 - 100),
      y: height / 2.1 + (Math.random() * 80 - 40),
      size: Math.random() * 12 + 15,
      speedY: -(Math.random() * 1.5 + 0.6),
      speedX: (Math.random() - 0.5) * 1.5,
      char: chars[Math.floor(Math.random() * chars.length)],
      alpha: 1,
      age: 0,
      type: "music_note"
    });
  };

  // Sound Synth Muter/Tiggler
  const toggleMute = () => {
    if (!synthRef.current) return;
    if (isMuted) {
      synthRef.current.start();
      setIsMuted(false);
    } else {
      synthRef.current.stop();
      setIsMuted(true);
    }
  };

  const handleContinueWithMusicStop = () => {
    if (synthRef.current) {
      synthRef.current.stop();
    }
    onContinueToMusic();
  };

  // Cleanup synthesizer on component unmount
  useEffect(() => {
    return () => {
      if (synthRef.current) {
        synthRef.current.stop();
      }
      if (micStreamRef.current) {
        micStreamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  return (
    <section
      ref={rootContainerRef}
      id="birthday-celebration-room"
      className="relative min-h-[145vh] bg-[#09060c] flex flex-col items-center justify-start pt-24 pb-32 px-4 sm:px-6 overflow-hidden select-none transition-colors duration-1000 border-t border-orange-950/20"
      style={{
        boxShadow: "inset 0 30px 90px rgba(0,0,0,0.95), inset 0 -30px 90px rgba(0,0,0,0.95)"
      }}
    >
      {/* 1. KEYFRAME KEYSTONE EFFECTS */}
      <style>{`
        @keyframes sway-slow {
          0% { transform: rotate(-2.8deg); }
          100% { transform: rotate(2.8deg); }
        }
        @keyframes sway-slow-stagger {
          0% { transform: rotate(2.2deg); }
          100% { transform: rotate(-2.2deg); }
        }
        @keyframes custom-float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-8px) rotate(1deg); }
        }
        @keyframes flame-flutter {
          0%, 100% { transform: scale(1) rotate(-1deg); filter: blur(0.3px) brightness(1.1); }
          50% { transform: scale(1.08) rotate(1.5deg) translateY(-0.5px); filter: blur(0.4px) brightness(1.25); }
        }
        @keyframes flame-intense {
          0%, 100% { transform: scale(1.4, 0.65) skewX(-12deg) translateY(1px); filter: brightness(1.7) blur(0.2px); }
          33% { transform: scale(0.65, 1.4) skewX(18deg) translateY(-1.5px); filter: brightness(1.9) blur(0.4px); }
          66% { transform: scale(1.5, 0.5) skewX(-20deg) translateY(2px); filter: brightness(1.3) blur(0.1px); }
        }
        @keyframes spectrum-dance {
          0%, 100% { height: 12px; }
          50% { height: 38px; }
        }
        @keyframes heart-pulse {
          0%, 100% { transform: scale(1); opacity: 0.8; }
          50% { transform: scale(1.15); opacity: 1; }
        }
      `}</style>

      {/* 2. DEDICATED SWAYING ELEGANT FAIRY LIGHT CHANDELIER */}
      <RoomFairyLights isActive={phase !== "LIGHTS_OFF"} />

      {/* 3. DYNAMIC INTERACTIVE CELEBRATION CANVAS */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 pointer-events-none mix-blend-screen z-10"
      />

      {/* 4. PHASE 1: LIGHTS ARE COMPLETELY OFF - SWITCH THE HEADING */}
      {phase === "LIGHTS_OFF" && (
        <div className="relative z-20 text-center max-w-lg mx-auto flex flex-col items-center mt-12 mb-10">
          
          <h2 className="font-serif-lux text-3.5xl sm:text-5xl tracking-wide leading-tight text-[#faf9f6] mb-4">
            Before We Continue...
          </h2>

          <p className="font-serif-sub italic text-base sm:text-lg text-orange-200/50 font-light max-w-sm mb-6 leading-relaxed">
            "There is still something missing in this room."
          </p>

          <div className="w-[40px] h-[1px] bg-gradient-to-r from-transparent via-orange-500/20 to-transparent mt-2 mb-6"></div>
          
          {/* Spotlight cone surrounding the modern switch */}
          <div className="absolute top-[35%] -translate-y-[15%] w-[320px] h-[320px] rounded-full pointer-events-none z-0"
            style={{
              background: "radial-gradient(circle, rgba(251, 146, 60, 0.08) 0%, rgba(251, 146, 60, 0.01) 50%, rgba(0,0,0,0) 70%)"
            }}
          />
        </div>
      )}

      {/* 5. WALL SWITCH RENDER DEVICE (PHASE 1) */}
      {phase === "LIGHTS_OFF" && (
        <div
          ref={switchBoxRef}
          className="relative z-30 w-full max-w-[210px] mx-auto mt-6"
        >
          <p className="text-center font-sans-lux text-[10px] uppercase tracking-[0.22em] text-orange-200/80 mb-5 flex items-center justify-center gap-1.5 font-medium animate-pulse">
            Turn On The Lights 💡
          </p>

          <div className="relative p-6 rounded-2xl bg-gradient-to-b from-neutral-900 via-[#14121a] to-[#0c0a10] border border-neutral-800/40 shadow-[inset_0_2px_4px_rgba(255,255,255,0.05),0_15px_35px_rgba(0,0,0,0.9)]">
            {/* Elegant tiny copper plate screws */}
            <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-neutral-800 flex items-center justify-center">
              <div className="w-1.5 h-[1.5px] bg-neutral-950"></div>
            </div>
            <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-neutral-800 flex items-center justify-center">
              <div className="w-1.5 h-[1.5px] bg-neutral-950"></div>
            </div>

            <div className="flex flex-col items-center justify-center py-5">
              <div className="w-16 h-28 bg-[#08060a] rounded-xl p-1.5 shadow-[inset_0_4px_12px_rgba(0,0,0,0.9)] border border-neutral-900/50 flex items-center justify-center relative">
                
                <button
                  onClick={handleTurnOnLights}
                  className="w-full h-full rounded-lg bg-gradient-to-b from-neutral-700 via-neutral-700 to-neutral-850 border-t border-t-neutral-500/30 border-b border-b-neutral-900/60 shadow-[inset_0_8px_10px_rgba(0,0,0,0.65),0_-3px_5px_rgba(0,0,0,0.5)] -translate-y-[2px] hover:brightness-110 active:scale-98 cursor-pointer flex flex-col justify-between items-center py-3.5 px-1"
                >
                  <div className="w-2.5 h-2.5 rounded-full border border-black/90 bg-[#2a120c]" />

                  <div className="flex flex-col gap-1 w-5 items-center opacity-60">
                    <div className="w-3.5 h-[1.5px] bg-black/40 rounded-full" />
                    <div className="w-3.5 h-[1.5px] bg-black/40 rounded-full" />
                    <div className="w-3.5 h-[1.5px] bg-black/40 rounded-full" />
                  </div>

                  <span className="text-[8px] font-mono tracking-widest text-neutral-600 font-bold select-none leading-none">
                    O
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================ */}
      {/* PHASE 2: LIGHTS ARE TURNED ON AND ATMOSPHERE EXPANDED */}
      {phase !== "LIGHTS_OFF" && (
        <div className="w-full flex flex-col items-center justify-start relative z-20">
          
          {/* CUSTOM HIGH-CLASS BIRTHDAY ROOM HEADER & COMPASS WALL BANNER */}
          <div className="reveal-room-banner text-center max-w-2xl mx-auto flex flex-col items-center mb-12 px-4">
            <span className="inline-flex items-center gap-2 font-sans-lux text-[9px] tracking-[0.45em] text-amber-400 font-bold uppercase mb-4">
              ✨ BHAIYA'S COSY CELEBRATION ROOM ✨
            </span>

            {/* Premium Gold Luxury Birthday Header */}
            <h1 className="font-serif-lux text-4xl sm:text-5.5xl text-transparent bg-clip-text bg-gradient-to-b from-amber-100 via-yellow-200 to-amber-500 font-bold tracking-tight leading-tight select-none">
              Happy Birthday, Bhaiya!
            </h1>

            <p className="font-serif-sub italic text-base sm:text-lg text-orange-200/75 font-light leading-relaxed mt-3 max-w-lg">
              "We've filled the room with your favorite colors, music notes, a customized cake, and infinite love."
            </p>

            <div className="w-[120px] h-[1px] bg-gradient-to-r from-transparent via-amber-500/35 to-transparent mt-6"></div>
          </div>

          {/* DYNAMIC LAYOUT CORNERSTONES */}
          {phase === "LIGHTS_ON" ? (
            /* THE PREMIUM MUSIC COMPASS CORE CARD (STANDBY CENTERED) */
            <div className="w-full max-w-md mx-auto px-2 mt-4 select-none">
              <div className="reveal-music-card glass-panel rounded-2xl p-8 border border-orange-500/15 shadow-[0_20px_45px_rgba(0,0,0,0.7)] flex flex-col items-center justify-center text-center relative overflow-hidden h-[360px]">
                
                {/* Background design accents */}
                <div className="absolute -right-12 -top-12 w-28 h-28 rounded-full bg-orange-500/5 blur-2xl pointer-events-none"></div>
                <div className="absolute -left-12 -bottom-12 w-28 h-28 rounded-full bg-amber-500/5 blur-2xl pointer-events-none"></div>
                
                <div className="flex flex-col items-center justify-center">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-950/40 to-orange-950/60 border border-orange-500/20 flex items-center justify-center mb-6 shadow-lg animate-bounce duration-[2000ms]">
                    <Music className="w-7 h-7 text-amber-400" />
                  </div>

                  <h3 className="font-serif-lux text-xl text-orange-100 mb-2 font-medium tracking-wide">
                    Set The Celebration Mood
                  </h3>
                  
                  <p className="font-sans-lux text-orange-200/60 text-xs leading-relaxed max-w-xs mb-8">
                    Every birthday feels better when the music begins ✨
                  </p>

                  <button
                    onClick={handlePlayMusic}
                    className="group relative px-6 py-4.5 rounded-full bg-gradient-to-br from-amber-900 to-orange-900 border border-amber-500/30 text-orange-200 hover:text-white font-serif-lux font-medium text-[10px] tracking-[0.25em] uppercase hover:scale-103 cursor-pointer shadow-xl transition-all duration-300"
                  >
                    START THE CELEBRATION 🎶
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* ACTIVE CELEBRATION PARTY STAGE (For MUSIC_PLAYING, CANDLES_BLOWN, CAKE_CUT) */
            <div className="w-full max-w-5xl px-4 relative flex flex-col items-center justify-center">
              
              {/* SMALL FLOATING MUSIC CONTROL (TOP-RIGHT CORNER) */}
              <div className="absolute -top-16 right-2 sm:right-6 z-50 flex items-center gap-3 bg-black/75 border border-amber-500/30 rounded-full px-4 py-2 shadow-[0_4px_24px_rgba(0,0,0,0.85)] backdrop-blur-md">
                <Music className="w-3.5 h-3.5 text-amber-400 animate-spin" style={{ animationDuration: "6s" }} />
                <span className="font-sans-lux text-[9px] tracking-widest text-[#fbd59a] uppercase select-none">
                  Symphony: <span className="text-amber-300 font-bold">{isMuted ? "MUTED" : activeNote || "PLAYING"}</span>
                </span>
                
                {/* Visualizer bars */}
                {!isMuted && (
                  <div className="flex items-end gap-0.5 h-3 px-1">
                    <div className="w-[1.5px] h-2 bg-amber-400 rounded-full animate-pulse"></div>
                    <div className="w-[1.5px] h-3 bg-amber-400 rounded-full animate-pulse delay-75"></div>
                    <div className="w-[1.5px] h-1.5 bg-amber-400 rounded-full animate-pulse delay-150"></div>
                  </div>
                )}

                <div className="w-[1px] h-4 bg-orange-500/20" />
                
                {/* Mute/Unmute Button */}
                <button
                  onClick={toggleMute}
                  className="p-1 text-amber-400 hover:text-white transition-colors cursor-pointer"
                  title={isMuted ? "Unmute Synthesizer" : "Mute Synthesizer"}
                >
                  {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                </button>
              </div>

              {/* MAJESTIC DECORATED BIRTHDAY STAGE */}
              <div className="w-full relative flex flex-col items-center min-h-[460px] md:min-h-[500px] pt-4 pb-12 rounded-3xl overflow-visible">
                
                {/* STAGE BACKDROP / GOLDEN AMBIANCE LIGHTING POOL */}
                <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 w-full h-[320px] rounded-full bg-radial-gradient from-amber-500/5 via-orange-500/1 to-transparent blur-3xl pointer-events-none" />
                
                {/* SPOTLIGHTS SHINING DOWN ON THE CAKE */}
                <div className="absolute top-0 left-1/4 w-32 h-[450px] bg-gradient-to-b from-amber-500/0 via-amber-500/5 to-transparent -skew-x-[15deg] blur-[12px] pointer-events-none" />
                <div className="absolute top-0 right-1/4 w-32 h-[450px] bg-gradient-to-b from-amber-500/0 via-amber-500/5 to-transparent skew-x-[15deg] blur-[12px] pointer-events-none" />

                {/* THE MAJESTIC STAGE BANNER */}
                <div className="relative mb-16 text-center select-none animate-fade-in drop-shadow-[0_2px_20px_rgba(245,158,11,0.25)]">
                  <div className="flex justify-center items-center gap-2 mb-2">
                    <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping"></span>
                    <span className="font-sans-lux text-[9.5px] uppercase tracking-[0.4em] text-amber-400/90 font-bold">THE CELEBRATION STAGE</span>
                    <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping"></span>
                  </div>
                  <h2 className="font-serif-lux text-3.5xl sm:text-5.5xl md:text-6.5xl text-transparent bg-clip-text bg-gradient-to-b from-amber-100 via-yellow-200 to-amber-500 font-extrabold tracking-widest uppercase">
                    HAPPY BIRTHDAY AKKI
                  </h2>
                  <div className="flex justify-center gap-1.5 mt-2">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <span key={i} className="text-amber-400 text-[10px] animate-pulse">⭐</span>
                    ))}
                  </div>
                </div>

                {/* HANGING FAIRY LIGHT LOOP BEHIND CAKE */}
                <div className="absolute inset-x-0 top-32 flex justify-center gap-4.5 opacity-80 z-10">
                  {Array.from({ length: 11 }).map((_, idx) => (
                    <div key={idx} className="flex flex-col items-center animate-pulse" style={{ animationDelay: `${idx * 0.15}s` }}>
                      <div className="w-[1.5px] h-7 bg-[#23150b] opacity-60" />
                      <div className="w-2.5 h-2.5 rounded-full bg-yellow-400 shadow-[0_0_10px_#fcd34d]" />
                    </div>
                  ))}
                </div>

                {/* STAGE DECORATION: RICH METALLIC BALLOONS ON THE LEFT & RIGHT */}
                {/* LEFT BALLOONS BOUQUET */}
                <div className="absolute left-[-20px] md:left-[30px] bottom-[100px] z-20 flex flex-col items-center hover:scale-105 transition-transform duration-500 cursor-pointer pointer-events-none sm:pointer-events-auto">
                  <div className="relative w-28 h-40">
                    {/* Balloon 1: Gold */}
                    <div className="absolute top-0 left-2 w-14 h-18 rounded-full bg-gradient-to-b from-amber-300 via-amber-500 to-amber-600 shadow-md">
                      <div className="absolute top-2 left-3 w-4 h-6 bg-white/20 rounded-full filter blur-[1px]"></div>
                    </div>
                    {/* Balloon 2: Rose Ruby */}
                    <div className="absolute top-6 left-12 w-12 h-16 rounded-full bg-gradient-to-b from-rose-450 via-rose-500 to-rose-750 shadow-md">
                      <div className="absolute top-1.5 left-2.5 w-3 h-5 bg-white/20 rounded-full filter blur-[1px]"></div>
                    </div>
                    {/* Balloon 3: Elegant Dark */}
                    <div className="absolute top-10 left-0 w-13 h-17 rounded-full bg-gradient-to-b from-orange-400 via-amber-700 to-amber-950 shadow-md">
                      <div className="absolute top-2 left-2 w-3.5 h-5 bg-white/20 rounded-full filter blur-[1px]"></div>
                    </div>
                    {/* Balloon Strings */}
                    <svg viewBox="0 0 100 120" className="absolute bottom-[-15px] left-[20px] w-16 h-28 overflow-visible opacity-45">
                      <path d="M 20 0 Q 30 50 45 100" fill="none" stroke="#ffe3b5" strokeWidth="0.8" />
                      <path d="M 50 15 Q 40 60 45 100" fill="none" stroke="#ffe3b5" strokeWidth="0.8" />
                      <path d="M 15 35 Q 35 70 45 100" fill="none" stroke="#ffe3b5" strokeWidth="0.8" />
                    </svg>
                  </div>
                </div>

                {/* RIGHT BALLOONS BOUQUET */}
                <div className="absolute right-[-20px] md:right-[30px] bottom-[100px] z-20 flex flex-col items-center hover:scale-105 transition-transform duration-500 cursor-pointer pointer-events-none sm:pointer-events-auto">
                  <div className="relative w-28 h-40">
                    {/* Balloon 1: Royal Amethyst */}
                    <div className="absolute top-0 right-2 w-13 h-17 rounded-full bg-gradient-to-b from-purple-400 via-purple-600 to-indigo-800 shadow-md">
                      <div className="absolute top-2 right-3 w-4 h-5 bg-white/20 rounded-full filter blur-[1px]"></div>
                    </div>
                    {/* Balloon 2: Soft Silver Gold */}
                    <div className="absolute top-8 right-12 w-12 h-16 rounded-full bg-gradient-to-b from-yellow-100 via-amber-300 to-amber-500 shadow-md">
                      <div className="absolute top-1.5 right-2.5 w-3 h-5 bg-white/10 rounded-full filter blur-[1px]"></div>
                    </div>
                    {/* Balloon 3: Ruby Love */}
                    <div className="absolute top-6 right-0 w-14 h-18 rounded-full bg-gradient-to-b from-red-400 via-red-500 to-rose-700 shadow-md">
                      <div className="absolute top-2 right-2 w-3.5 h-6 bg-white/20 rounded-full filter blur-[1px]"></div>
                    </div>
                    {/* Balloon Strings */}
                    <svg viewBox="0 0 100 120" className="absolute bottom-[-15px] right-[20px] w-16 h-28 overflow-visible opacity-45">
                      <path d="M 60 0 Q 40 50 35 100" fill="none" stroke="#ffe3b5" strokeWidth="0.8" />
                      <path d="M 15 15 Q 30 60 35 100" fill="none" stroke="#ffe3b5" strokeWidth="0.8" />
                      <path d="M 70 35 Q 45 70 35 100" fill="none" stroke="#ffe3b5" strokeWidth="0.8" />
                    </svg>
                  </div>
                </div>

                {/* THE 3D VECTOR STYLED BIRTHDAY CAKE (HIGH MAGNIFICATION DECK) */}
                <div className="reveal-cake-card relative w-full flex flex-col items-center justify-center z-30 mb-2 pointer-events-none sm:pointer-events-auto">
                  
                  {/* MAGNIFICATION CONTAINER (50-60% of visible layout stage) */}
                  <div 
                    className="relative transition-transform duration-1000 scale-[1.1] sm:scale-[1.5] md:scale-[1.7] origin-center" 
                    style={{ 
                      shadow: "none",
                      animation: "custom-float 6s ease-in-out infinite",
                    }}
                  >
                    
                    {/* Dynamic Knife Overlay (only appears when slicing) */}
                    <div className="knife-asset absolute top-[-50px] right-10 z-50 opacity-0 pointer-events-none w-20 h-6"
                      style={{ transformOrigin: "right center" }}>
                      {/* Hand crafted vintage silver knife handle and blade */}
                      <svg viewBox="0 0 100 20" className="w-full drop-shadow-xl select-none filter blur-[0.2px]">
                        <path d="M 0 12 Q 35 1 100 7 L 100 13 Q 35 15 0 12" fill="url(#metalSilver)" stroke="rgba(255,255,255,0.7)" strokeWidth="0.3"/>
                        <rect x="99" y="5" width="16" height="5" rx="1" fill="#4d3525"/>
                        <defs>
                          <linearGradient id="metalSilver" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#8c8d8f" />
                            <stop offset="50%" stopColor="#f5f7fa" />
                            <stop offset="100%" stopColor="#4a4c4e" />
                          </linearGradient>
                        </defs>
                      </svg>
                    </div>

                    {/* Multi-tiered Cake container holding pedestal and cake segments */}
                    <div className="relative w-80 h-[210px] flex items-end justify-center">
                      
                      {/* Glass frosting pedestal stand base behind the halves */}
                      <div className="absolute bottom-[-20px] w-28 h-12 bg-neutral-800/40 rounded-b-lg border-x border-white/5 shadow-inner z-0"></div>

                      {/* Interactive separating Cake segments */}
                      <div className="absolute inset-0 flex items-end justify-center z-10">
                        
                        {phase !== "CAKE_CUT" ? (
                          /* INITIAL STATE: RENDER ONE BEAUTIFUL COMPLETE CAKE WITH PERFECT CENTRALIZATION */
                          <div className="cake-whole-container w-[280px] h-full relative flex items-end justify-center">
                            {renderFullCake(false)}
                          </div>
                        ) : (
                          /* CUT ANIMATION ACTIVE: RENDER TWO SPLIT SECTIONS THAT ARE MANIPULATED BY GSAP TIMELINE */
                          <>
                            {/* LEFT HALF OF CAKE */}
                            <div className="cake-left-slice w-[140px] h-full relative overflow-hidden" style={{ transformOrigin: "left bottom" }}>
                              <div className="w-[280px] h-full absolute top-0 right-0">
                                {renderFullCake(true)}
                              </div>
                              
                              {/* 3D Sliced face visible after separation on the split plane */}
                              <div className="absolute top-[48px] right-[-1px] w-[35px] h-[122px] bg-gradient-to-b from-[#dfd5c1] via-[#aa182e] to-[#240e04] border-l border-white/20 shadow-inner z-30 transform origin-left [transform:rotateY(-70deg)_translateZ(1px)] flex flex-col justify-around py-4 px-1 border-r border-[#ffe3b5]/10">
                                {/* Detailed layers of filling inside */}
                                <div className="h-1.5 bg-[#fff7eb] rounded-full opacity-90 shadow-sm border-t border-amber-900/10"></div>
                                <div className="h-1 bg-[#ff4d6d] rounded-full opacity-95"></div>
                                <div className="h-1.5 bg-[#fff7eb] rounded-full opacity-90 shadow-sm"></div>
                                <div className="h-1 bg-[#ff4d6d] rounded-full opacity-95"></div>
                                <div className="h-1.5 bg-[#fff7eb] rounded-full opacity-90 shadow-sm border-b border-amber-900/10"></div>
                              </div>
                            </div>

                            {/* RIGHT HALF OF CAKE */}
                            <div className="cake-right-slice w-[140px] h-full relative overflow-hidden" style={{ transformOrigin: "right bottom" }}>
                              <div className="w-[280px] h-full absolute top-0 left-0">
                                {renderFullCake(false)}
                              </div>

                              {/* 3D Sliced face visible after separation on the split plane */}
                              <div className="absolute top-[48px] left-[-1px] w-[35px] h-[122px] bg-gradient-to-b from-[#dfd5c1] via-[#aa182e] to-[#240e04] border-r border-white/20 shadow-inner z-30 transform origin-right [transform:rotateY(70deg)_translateZ(1px)] flex flex-col justify-around py-4 px-1 border-l border-[#ffe3b5]/10">
                                {/* Detailed layers of filling inside */}
                                <div className="h-1.5 bg-[#fff7eb] rounded-full opacity-90 shadow-sm border-t border-amber-900/10"></div>
                                <div className="h-1 bg-[#ff4d6d] rounded-full opacity-95"></div>
                                <div className="h-1.5 bg-[#fff7eb] rounded-full opacity-90 shadow-sm"></div>
                                <div className="h-1 bg-[#ff4d6d] rounded-full opacity-95"></div>
                                <div className="h-1.5 bg-[#fff7eb] rounded-full opacity-90 shadow-sm border-b border-amber-900/10"></div>
                              </div>
                            </div>
                          </>
                        )}

                      </div>

                    </div>

                  </div>
                </div>

                {/* THE WOODEN STAGE BASE LINE */}
                <div className="relative w-full max-w-xl h-6 rounded-full bg-gradient-to-r from-neutral-950/20 via-amber-900/40 to-neutral-950/20 border-t border-amber-500/15 shadow-2xl z-20 flex items-center justify-center -mt-2">
                  <div className="w-[80%] h-[1px] bg-white/5" />
                </div>

                {/* ACTIVE CONTROLLER CONSOLE: Blow candles, trigger and make choice */}
                <div className="relative z-35 w-full mt-10 flex flex-col items-center">
                  
                  {phase === "MUSIC_PLAYING" && (
                    <div className="flex flex-col items-center w-full animate-fade-in text-center px-4">
                      <div className="inline-flex items-center gap-1.5 px-3.5 py-1 bg-amber-500/10 border border-amber-500/20 rounded-full text-amber-300 text-[10px] tracking-widest uppercase mb-6 animate-pulse select-none">
                        <Sparkles className="w-3 h-3 text-amber-400" /> MAKE A WISH AKKI ✨
                      </div>

                      {/* Centered Premium Glow Blow Button */}
                      <div className="flex flex-col gap-3.5 items-center w-full justify-center">
                        <button
                          onClick={triggerBlowCandles}
                          disabled={isExtinguishing}
                          className="group relative px-8 py-4.5 rounded-full bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 border border-amber-300/30 text-white font-serif-lux font-medium text-xs tracking-[0.25em] uppercase hover:scale-103 active:scale-97 cursor-pointer shadow-[0_10px_35px_rgba(245,158,11,0.35)] flex items-center gap-3 relative overflow-hidden transition-all duration-300"
                        >
                          <Wind className={`w-4 h-4 text-amber-100 ${isExtinguishing ? 'animate-spin' : 'group-hover:animate-bounce'}`} />
                          <span>{isExtinguishing ? "Extinguishing..." : "MAKE A WISH & BLOW THE CANDLES ✨"}</span>
                        </button>

                        {/* Optional Mic Blow sensor switch */}
                        <button
                          onClick={toggleMicListening}
                          disabled={isExtinguishing}
                          className={`px-4.5 py-2 rounded-full border text-[9px] tracking-[0.18em] uppercase font-sans-lux cursor-pointer flex items-center gap-2 transition-all duration-300 ${
                            isMicListening
                              ? "bg-rose-950/70 text-rose-300 border-rose-500/50 shadow-[0_0_12px_rgba(239,68,68,0.25)]"
                              : "bg-[#09060c] text-orange-200/50 border-neutral-800 hover:border-neutral-700"
                          }`}
                        >
                          <div className={`w-1.5 h-1.5 rounded-full ${isMicListening ? 'bg-rose-500 animate-ping' : 'bg-neutral-600'}`}></div>
                          <span>{isMicListening ? `Mic active: ${Math.floor(micVolume)} - Blow!` : "Or blow into Microphone"}</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* STEP 5: CAKE IS LIGHTED AND CANDLES ARE BLOWN OUT SUCCESSFUL */}
                  {phase === "CANDLES_BLOWN" && (
                    <div className="flex flex-col items-center w-full select-none text-center">
                      {showWishMadeText && (
                        <div className="wish-made-badge inline-flex flex-col items-center mb-5">
                          <div className="w-12 h-12 rounded-full bg-rose-500/10 border border-rose-500/30 flex items-center justify-center mb-3.5 shadow-[0_0_15px_rgba(244,63,94,0.155)]">
                            <span className="text-rose-400 text-lg animate-pulse">❤️</span>
                          </div>
                          <h4 className="font-serif-lux text-2xl sm:text-3xl text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-[#ffdca3] to-amber-400 tracking-wider font-extrabold select-none">
                            Wish Made ❤️
                          </h4>
                          <p className="font-sans-lux text-[8px] uppercase tracking-[0.3em] text-orange-200/40 mt-1.5">
                            floating beautifully to the stars
                          </p>
                        </div>
                      )}

                      {showCakeCutterButton && (
                        <button
                          onClick={handleCutCake}
                          className="reveal-cake-cutter group relative px-10 py-5 rounded-full bg-gradient-to-r from-rose-900 via-[#ab2e46] to-orange-950 border border-rose-500/40 text-orange-200 hover:text-white font-serif-lux font-semibold text-xs tracking-[0.35em] uppercase cursor-pointer hover:scale-103 shadow-[0_15px_45px_rgba(244,63,94,0.3)] transition-all duration-300 mt-2"
                        >
                          CUT THE CAKE 🎂
                        </button>
                      )}
                    </div>
                  )}

                  {/* STEP 6: CAKE SUCCESSFULLY CUT */}
                  {phase === "CAKE_CUT" && (
                    <div className="flex flex-col items-center text-center py-4 animate-scale-up">
                      <div className="w-12 h-12 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mb-3.5 shadow-[0_0_20px_rgba(245,158,11,0.2)]">
                        <span className="text-amber-400 text-xl animate-bounce">✨</span>
                      </div>
                      
                      <h4 className="font-serif-lux text-xl sm:text-2xl text-amber-300 font-bold tracking-wide">
                        Celebration Complete! 🎉
                      </h4>
                      <p className="font-sans-lux text-[10px] text-orange-200/50 uppercase tracking-[0.2em] mt-1.5">
                        Cut completed with infinite joy.
                      </p>

                      {/* Scroll Down Indicator */}
                      <div className="flex flex-col items-center gap-1.5 mt-6 animate-bounce">
                        <span className="font-sans-lux text-[9px] uppercase tracking-[0.25em] text-amber-400/70">Scroll Down</span>
                        <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M5 8L11 14L17 8" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </div>
                    </div>
                  )}

                </div>
              </div>
            </div>
          )}

          {/* ================================================ */}
          {/* THE GOLDEN CINEMATIC UNVEILED TRIBUTE MESSAGE (COMBINED APPORTIONMENT) */}
          <div className="reveal-final-message opacity-0 scale-95 translate-y-8 mt-16 max-w-2xl bg-gradient-to-b from-amber-950/20 via-orange-950/25 to-transparent border border-orange-500/10 rounded-3xl p-8 sm:p-12 text-center relative overflow-hidden text-balance mx-4"
            style={{ display: phase === "CAKE_CUT" ? "block" : "none" }}>
            
            {/* Dynamic visual framing rings */}
            <div className="absolute inset-0 bg-radial-soft pointer-events-none opacity-30"></div>

            <div className="mb-6 p-4 rounded-full bg-amber-950/40 border border-amber-500/30 shadow-[0_0_20px_rgba(245,158,11,0.25)] flex items-center justify-center mx-auto w-16 h-16">
              <Sparkles className="w-8 h-8 text-amber-400 animate-pulse" />
            </div>

            <h3 className="font-serif-sub italic text-2xl sm:text-3xl text-orange-200 tracking-wide font-light leading-relaxed select-none">
              "A celebration is not just about a date..."
            </h3>
            
            <h2 className="font-serif-lux text-3xl sm:text-4.5xl text-transparent bg-clip-text bg-gradient-to-b from-yellow-100 via-amber-200 to-amber-500/90 font-bold tracking-widest leading-normal mt-3 mb-8 select-none">
              BUT ABOUT THE WARMTH,<br />
              THE STRENGTH,<br />
              AND THE HAPPINESS<br />
              YOU BRING INTO OUR LIVES. ✨
            </h2>

            <p className="font-sans-lux text-orange-200/65 text-xs sm:text-sm leading-relaxed max-w-lg mx-auto tracking-wide mb-10 text-justify sm:text-center whitespace-pre-line">
              Through every challenge, every lesson, and every beautiful moment,{"\n"}
              you have always been someone we look up to.{"\n"}
              This little website holds memories, smiles, and gratitude —{"\n"}
              all to remind you how special you truly are to us.{"\n"}
              Happy Birthday, Bhaiya ❤️
            </p>

            {/* FINAL RESOLVEMENT CTA */}
            <div className="relative group inline-block">
              <div className="absolute -inset-4 bg-gradient-to-r from-orange-850 to-orange-450 rounded-full blur-[14px] opacity-25 group-hover:opacity-45 transition-all duration-700 pointer-events-none"></div>
              
              <button
                onClick={handleContinueWithMusicStop}
                className="glass-panel text-orange-200 hover:text-white px-10 py-5 rounded-full font-serif-lux font-medium text-xs tracking-[0.35em] uppercase gold-glow-hover flex items-center justify-center gap-3.5 backdrop-blur-xl cursor-pointer shadow-2xl active:scale-95 hover:scale-102 border border-orange-300/20"
              >
                <span>JOURNEY WRAP UP</span>
                <ArrowRight className="w-4.5 h-4.5 text-amber-400 mt-[0.5px] transition-transform duration-300 group-hover:translate-x-1" />
              </button>
            </div>
            
          </div>

        </div>
      )}

    </section>
  );
}

// 3D swaying hanging vintage garden light chandelier (Elegant Warm Amber Glow)
export function RoomFairyLights({ isActive }: { isActive: boolean }) {
  const numBulbs = 20;

  return (
    <div
      className={`absolute top-0 inset-x-0 z-20 pointer-events-none transition-all duration-[2400ms] ease-out ${
        isActive ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-8"
      }`}
    >
      <svg className="w-full h-16 sm:h-20 overflow-visible absolute top-0 left-0" preserveAspectRatio="none" viewBox="0 0 1000 80">
        <path
          d="M 0 0 Q 125 42 250 0 Q 375 42 500 0 Q 625 42 750 0 Q 875 42 1000 0"
          fill="none"
          stroke="rgba(251, 146, 60, 0.28)"
          strokeWidth="1.5"
        />
        <path
          d="M 0 4 Q 166 56 333 4 Q 500 56 666 4 Q 833 56 1000 4"
          fill="none"
          stroke="rgba(254, 215, 170, 0.16)"
          strokeWidth="1"
        />
      </svg>

      <div className="absolute inset-x-0 top-0 flex justify-between px-3 sm:px-6 w-full overflow-hidden h-32">
        {Array.from({ length: numBulbs }).map((_, idx) => {
          const subFactor = idx % 4;
          const config = 
            subFactor === 0 
              ? { anim: "sway-slow", delay: `${idx * 0.12}s`, color: "rgba(251, 146, 60, 0.9)", offset: "14px" }
              : subFactor === 1
              ? { anim: "sway-slow-stagger", delay: `${idx * 0.18}s`, color: "rgba(253, 186, 116, 0.9)", offset: "26px" }
              : subFactor === 2
              ? { anim: "sway-slow", delay: `${idx * 0.08}s`, color: "rgba(244, 63, 94, 0.85)", offset: "18px" }
              : { anim: "sway-slow-stagger", delay: `${idx * 0.22}s`, color: "rgba(252, 211, 77, 0.9)", offset: "22px" };

          return (
            <div
              key={idx}
              className="flex flex-col items-center"
              style={{
                animationName: config.anim,
                animationDuration: "7s",
                animationTimingFunction: "ease-in-out",
                animationIterationCount: "infinite",
                animationDirection: "alternate",
                animationDelay: config.delay,
                transformOrigin: "top center"
              }}
            >
              {/* Drop cord */}
              <div
                className="w-[0.5px] bg-[#1a120c]"
                style={{ height: config.offset }}
              />

              {/* Vintage copper standard bulb receptacle */}
              <div className="w-2.5 h-1.5 bg-[#2a1e15] border-t border-amber-600/10 rounded-t-[1px]"></div>

              {/* Incandescent Droplet Globe Globe */}
              <div
                className="w-3 h-4.5 rounded-b-full rounded-t-[3px] relative transition-all duration-[2000ms] shadow-2xl"
                style={{
                  backgroundColor: config.color,
                  boxShadow: `
                    0 2px 14px ${config.color},
                    0 4px 30px ${config.color.replace("0.9", "0.45").replace("0.85", "0.4")},
                    inset 0 1px 3px rgba(255,255,255,0.6)
                  `,
                }}
              >
                <div className="absolute top-0.5 left-0.5 w-[2px] h-2 bg-white/40 rounded-full"></div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
