import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Sparkles, ArrowRight, Compass, Camera, Heart, Anchor, Laugh } from "lucide-react";

// Register ScrollTrigger plugin
gsap.registerPlugin(ScrollTrigger);

interface MemoryItem {
  id: number;
  year: string;
  title: string;
  desc: string;
  imageUrl: string;
  category: string;
  icon: React.ReactNode;
  aspectClassName?: string;
  objectPosition?: string;
}

interface MemoryJourneyProps {
  onContinue: () => void;
  nextSectionRef: React.RefObject<HTMLElement | null>;
}

export default function MemoryJourney({ onContinue, nextSectionRef }: MemoryJourneyProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const headlineRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const lineFillRef = useRef<HTMLDivElement | null>(null);
  const closingTextRef = useRef<HTMLDivElement | null>(null);
  const actionButtonRef = useRef<HTMLDivElement | null>(null);

  // Clear array ref on hot-reloading
  cardRefs.current = [];

  const memories: MemoryItem[] = [
    {
      id: 1,
      year: "❤️",
      title: "Always In His Own Zone",
      desc: "HAA YE KAR LO PHALE 🤣",
      imageUrl: "https://i.pinimg.com/736x/da/7b/fe/da7bfe542ef9b9711d9464f352b47b41.jpg",
      category: "CHAOS // 😂",
      icon: <Laugh className="w-4 h-4 text-amber-500" />,
      aspectClassName: "aspect-[4/5]",
      objectPosition: "center",
    },
    {
      id: 2,
      year: "❤️",
      title: "Caught Being Awesome",
      desc: "Some people do not pose for pictures... they create moments instead ✨",
      imageUrl: "https://i.pinimg.com/736x/bf/18/b9/bf18b9e26230df8ce7f657307eece180.jpg",
      category: "FUN // 😄",
      icon: <Sparkles className="w-4 h-4 text-amber-500" />,
      aspectClassName: "aspect-[4/5]",
      objectPosition: "center",
    },
    {
      id: 3,
      year: "❤️",
      title: "BROTHER MOMENTS",
      desc: "Every memory is better because you were there.",
      imageUrl: "https://i.pinimg.com/736x/d9/42/49/d94249062fb84cdf554066eeed5ae924.jpg",
      category: "BOND",
      icon: <Sparkles className="w-4 h-4 text-orange-400" />,
      aspectClassName: "aspect-[4/5]",
      objectPosition: "center",
    },
    {
      id: 4,
      year: "❤️",
      title: "This Smile Suits You",
      desc: "Keep smiling like this...\n\nTrust me, you look your best when you smile ❤️",
      imageUrl: "https://i.pinimg.com/736x/54/b6/13/54b6132200d8ffe62c8177a02aed6f06.jpg",
      category: "SMILE // 😊",
      icon: <Laugh className="w-4 h-4 text-amber-500" />,
      aspectClassName: "aspect-[4/5]",
      objectPosition: "center 15%",
    },
  ];

  useEffect(() => {
    // 1. Heading Elements entrance trigger
    const headline = headlineRef.current;
    if (headline) {
      gsap.fromTo(
        headline.querySelectorAll(".animate-fade-in-scroll"),
        { opacity: 0, y: 55, filter: "blur(5px)" },
        {
          opacity: 1,
          y: 0,
          filter: "none",
          duration: 1.5,
          stagger: 0.28,
          ease: "power3.out",
          scrollTrigger: {
            trigger: headline,
            start: "top 85%",
            toggleActions: "play none none none",
          },
        }
      );
    }

    // 2. Timeline Progress Line Filling
    const lineFill = lineFillRef.current;
    if (lineFill && containerRef.current) {
      gsap.fromTo(
        lineFill,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top 35%",
            end: "bottom 82%",
            scrub: true,
          },
        }
      );
    }

    // 3. Staggered Memory Cards Animation (Scrapbook entry)
    cardRefs.current.forEach((card, index) => {
      if (!card) return;

      const isEven = index % 2 === 0;
      const xOffset = isEven ? -60 : 60;
      const rot = isEven ? -1.5 : 1.5; // Slight scrapbook angle tilt

      gsap.fromTo(
        card,
        { 
          opacity: 0, 
          x: xOffset,
          rotation: rot * 3,
          scale: 0.95,
        },
        {
          opacity: 1,
          x: 0,
          rotation: rot,
          scale: 1,
          duration: 1.8,
          ease: "power2.out",
          scrollTrigger: {
            trigger: card,
            start: "top 82%",
            toggleActions: "play none none none",
          },
        }
      );

      // Subtle parallax effect on hovering Polaroid
      const img = card.querySelector(".parallax-img") as HTMLElement;
      if (img) {
        card.addEventListener("mousemove", (e: MouseEvent) => {
          const rect = card.getBoundingClientRect();
          const xVal = (e.clientX - rect.left) / rect.width - 0.5;
          const yVal = (e.clientY - rect.top) / rect.height - 0.5;

          gsap.to(img, {
            x: xVal * 10,
            y: yVal * 10,
            scale: 1.05,
            duration: 0.6,
            ease: "power1.out"
          });
        });

        card.addEventListener("mouseleave", () => {
          gsap.to(img, {
            x: 0,
            y: 0,
            scale: 1.01,
            duration: 0.9,
            ease: "power1.out"
          });
        });
      }
    });

    // 4. Emotional Closing message reveal
    const closingText = closingTextRef.current;
    if (closingText) {
      gsap.fromTo(
        closingText.querySelectorAll(".closing-reveal"),
        { opacity: 0, y: 45, filter: "blur(5px)" },
        {
          opacity: 1,
          y: 0,
          filter: "none",
          duration: 2.0,
          stagger: 0.35,
          ease: "power3.out",
          scrollTrigger: {
            trigger: closingText,
            start: "top 78%",
            toggleActions: "play none none none",
          },
        }
      );
    }

    // 5. Button reveal path
    const btn = actionButtonRef.current;
    if (btn) {
      gsap.fromTo(
        btn,
        { opacity: 0, scale: 0.92, y: 25 },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 1.6,
          ease: "back.out(1.1)",
          scrollTrigger: {
            trigger: btn,
            start: "top 85%",
            toggleActions: "play none none none",
          },
        }
      );
    }

    // Cleanup on unmount
    return () => {
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    };
  }, []);

  return (
    <section
      ref={containerRef}
      id="memory-journey-section"
      className="relative min-h-screen bg-[#0e0a16] text-[#faf9f6]/95 pt-32 pb-12 px-4 sm:px-6 md:px-12 xl:px-24 overflow-hidden border-t border-orange-950/40"
    >
      {/* Background cozy sky-lantern glows */}
      <div className="absolute inset-0 pointer-events-none -z-10">
        <div className="absolute top-[12%] left-[8%] w-[60vw] h-[60vw] rounded-full bg-radial-soft opacity-35"></div>
        <div className="absolute bottom-[20%] right-[4%] w-[50vw] h-[50vw] rounded-full bg-radial-aurora opacity-30"></div>
      </div>

      {/* 1. Header Portion - Handmade Album Intro */}
      <div ref={headlineRef} className="max-w-4xl mx-auto text-center mb-36 md:mb-52">
        <div className="animate-fade-in-scroll inline-flex items-center justify-center p-3 rounded-full bg-orange-500/10 border border-orange-500/20 mb-6">
          <Camera className="w-5 h-5 text-amber-400" />
        </div>
        <h2 className="animate-fade-in-scroll font-serif-lux text-3.5xl sm:text-5xl md:text-6xl lg:text-7xl tracking-wide leading-tight text-[#faf9f6] mb-6">
          A Journey Through <span className="gold-text-shimmer font-bold">Memories</span> ✨
        </h2>
        <div className="animate-fade-in-scroll w-[45px] h-[1.5px] bg-gradient-to-r from-transparent via-amber-400 to-transparent mx-auto mb-6"></div>
        <p className="animate-fade-in-scroll font-serif-sub italic text-amber-100/70 text-lg md:text-xl max-w-2xl mx-auto leading-relaxed">
          "Every picture tells a story. Every memory tells how special you are."
        </p>
      </div>

      {/* 2. Visual Memory Timeline Core */}
      <div className="relative max-w-5xl mx-auto">
        
        {/* Scrapbook Hand-Stitched Thread Timeline Line */}
        <div className="absolute left-[24px] md:left-1/2 top-0 bottom-0 w-[2px] -translate-x-1/2 pointer-events-none z-0">
          <div className="h-full w-[2px] border-l-2 border-dashed border-amber-900/35 relative">
            <div
              ref={lineFillRef}
              className="absolute inset-0 border-l-2 border-dashed border-amber-400 origin-top"
              style={{ transformOrigin: "top" }}
            ></div>
          </div>
        </div>

        {/* Timeline Memory Cards Block - Spaced apart for a real journey feel */}
        <div className="space-y-44 md:space-y-76 relative z-10">
          {memories.map((m, index) => {
            const isEven = index % 2 === 0;
            return (
              <div
                key={m.id}
                ref={(el) => {
                  if (el) cardRefs.current[index] = el;
                }}
                className={`flex flex-col md:flex-row items-start md:items-center w-full justify-between gap-12 md:gap-0 py-8 ${
                  isEven ? "md:flex-row-reverse" : ""
                }`}
              >
                {/* Visual Timeline Marker Node styled as a warm oil candle */}
                <div className="absolute left-[12px] md:left-1/2 -translate-x-1/2 flex items-center justify-center z-20 pointer-events-none">
                  <div className="w-10 h-10 rounded-full bg-[#181124] border border-orange-500/30 flex items-center justify-center shadow-[0_0_12px_rgba(251,146,60,0.25)]">
                    {m.year === "❤️" ? (
                      <Heart className="w-5 h-5 text-rose-500 fill-rose-500 animate-pulse" />
                    ) : (
                      <span className="font-serif-lux text-[11px] font-bold text-amber-200 tracking-wider">
                        {m.year}
                      </span>
                    )}
                  </div>
                </div>

                {/* Polaroid Scrapbook Memory Card */}
                <div className="w-full md:w-[46%] pl-10 md:pl-0">
                  {/* Outer Scrapbook Shadow Border Card */}
                  <div className="bg-[#fcfaf7] text-neutral-800 rounded-lg p-5 pb-8 shadow-[0_15px_40px_rgba(0,0,0,0.5)] border border-[#ebdcc9]/50 transition-transform duration-500 hover:rotate-0 relative group">
                    
                    {/* Washi adhesive tape representation (rotated and translucent) */}
                    <div className="absolute -top-[14px] left-1/2 -translate-x-1/2 w-[90px] h-[24px] bg-amber-100/40 backdrop-blur-[1px] rotate-[-3deg] border-l border-r border-orange-950/10 shadow-sm z-30 flex items-center justify-center">
                      <div className="w-full h-[1px] border-b border-dashed border-amber-900/10"></div>
                    </div>
                    
                    {/* Polaroid paper frame wrapper */}
                    <div className={`relative w-full ${m.aspectClassName || "aspect-[4/3]"} overflow-hidden mb-6 bg-neutral-100 border border-[#e3d5c5]/80 flex items-center justify-center shadow-inner`}>
                      
                      {/* Photo item */}
                      <img
                        src={m.imageUrl}
                        alt={m.title}
                        referrerPolicy="no-referrer"
                        className="parallax-img w-full h-full object-cover select-none absolute inset-0 scale-101 transition-transform duration-500 ease-out grayscale-[12%] group-hover:grayscale-0"
                        style={{ 
                          transformOrigin: "center",
                          objectPosition: m.objectPosition || "center"
                        }}
                      />
                      
                      {/* Top polaroid label */}
                      <span className="absolute top-3 left-3 z-20 bg-neutral-900/80 backdrop-blur-md px-2.5 py-1 rounded text-[8px] tracking-widest text-[#fcfaf7] uppercase flex items-center gap-1">
                        {m.icon}
                        {m.category}
                      </span>
                    </div>

                    {/* Polaroid broad footer captions block (elegant serif handwritten feel) */}
                    <div className="px-1 text-center md:text-left">
                      <span className="block font-mono text-[10px] uppercase text-amber-700 tracking-[0.2em] mb-1">
                        MEMO // {m.year}
                      </span>
                      <h3 className="font-serif-lux text-lg md:text-xl font-bold text-[#1b1527] tracking-tight mb-2">
                        {m.title}
                      </h3>
                      <p className="font-serif-sub italic text-neutral-600 text-sm md:text-md leading-relaxed whitespace-pre-line">
                        "{m.desc}"
                      </p>
                    </div>
                  </div>
                </div>

                {/* Symmetric spacer for desktop layouts */}
                <div className="hidden md:block w-[46%]"></div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Emotionally rich full-screen Closing quotes panel */}
      <div
        ref={closingTextRef}
        className="min-h-screen flex flex-col justify-center items-center text-center px-6 relative z-20 mt-24"
      >
        <div className="absolute inset-0 bg-radial-aurora opacity-30 pointer-events-none -z-10"></div>
        
        <div className="max-w-4xl mx-auto flex flex-col items-center">
          <div className="closing-reveal inline-flex items-center justify-center mb-8">
            <div className="p-3.5 rounded-full bg-[#1c122c] border border-orange-500/20 shadow-[0_0_20px_rgba(251,146,60,0.2)]">
              <Heart className="w-6 h-6 text-orange-400 fill-orange-400/10 animate-pulse" />
            </div>
          </div>
          
          <h3 className="closing-reveal font-serif-sub italic text-3xl sm:text-4xl md:text-5.5xl text-orange-100 font-light leading-snug tracking-wide mb-10 select-none">
            "Some memories never fade.<br /> They only become more precious with time."
          </h3>
          
          <div className="closing-reveal w-[180px] h-[1px] bg-gradient-to-r from-transparent via-amber-400/30 to-transparent mx-auto mb-16"></div>

          {/* 4. Luxury Action trigger navigation element inside the full-screen layout */}
          <div
            ref={actionButtonRef}
            className="closing-reveal flex flex-col items-center justify-center"
          >
            <div className="relative group">
              <div className="absolute -inset-4 bg-gradient-to-r from-orange-850 to-orange-450 rounded-full blur-[14px] opacity-0 group-hover:opacity-40 transition-all duration-700 pointer-events-none"></div>
              
              <button
                onClick={onContinue}
                className="glass-panel text-orange-200 hover:text-white px-10 py-5 rounded-full font-serif-lux font-medium text-xs tracking-[0.35em] uppercase gold-glow-hover flex items-center justify-center gap-3.5 backdrop-blur-xl cursor-pointer shadow-2xl active:scale-95 hover:scale-102 border border-orange-300/20"
              >
                <span>Continue The Journey</span>
                <ArrowRight className="w-4.5 h-4.5 text-amber-400 mt-[0.5px]" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
