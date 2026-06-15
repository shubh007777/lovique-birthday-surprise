import React, { useEffect, useState, useRef, useCallback } from "react";
import { gsap } from "gsap";
import { Sparkles, ChevronDown } from "lucide-react";
import ParticleBackground from "./components/ParticleBackground";
import MemoryJourney from "./components/MemoryJourney";
import CurtainReveal from "./components/CurtainReveal";
import RoomCelebration, { RoomFairyLights } from "./components/RoomCelebration";
import SurpriseGift from "./components/SurpriseGift";
import FamilyWishes from "./components/FamilyWishes";
import EmotionalLetter from "./components/EmotionalLetter";
import GrandFinale from "./components/GrandFinale";

export default function App() {
  const [curtainActive, setCurtainActive] = useState(true);
  const [showMainContent, setShowMainContent] = useState(false);
  const [showNextSection, setShowNextSection] = useState(false);
  const [lightsGlobal, setLightsGlobal] = useState(false);

  // Flow State Machine
  const [showSurpriseGift, setShowSurpriseGift] = useState(false);
  const [showFamilyWishes, setShowFamilyWishes] = useState(false);
  const [showEmotionalLetter, setShowEmotionalLetter] = useState(false);
  const [showGrandFinale, setShowGrandFinale] = useState(false);

  // Refs for GSAP animations & scrolling bounds
  const heroContainerRef = useRef<HTMLDivElement | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const subtitleRef = useRef<HTMLSpanElement | null>(null);
  const heading1Ref = useRef<HTMLDivElement | null>(null);
  const heading2Ref = useRef<HTMLDivElement | null>(null);
  const descRef = useRef<HTMLParagraphElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);

  const placeholderSectionRef = useRef<HTMLDivElement | null>(null);
  const memorySectionRef = useRef<HTMLElement | null>(null);
  
  // Custom Flow Refs
  const giftSectionRef = useRef<HTMLDivElement | null>(null);
  const wishesSectionRef = useRef<HTMLDivElement | null>(null);
  const letterSectionRef = useRef<HTMLDivElement | null>(null);
  const grandFinaleSectionRef = useRef<HTMLDivElement | null>(null);

  // Character split references for the letters reveal
  const title1SpansRef = useRef<(HTMLSpanElement | null)[]>([]);
  const title2SpansRef = useRef<(HTMLSpanElement | null)[]>([]);

  // Clear references before rendering to prevent accumulation on hot reloads
  title1SpansRef.current = [];
  title2SpansRef.current = [];

  // 1. Hero Reveal Orchestration
  useEffect(() => {
    if (!showMainContent) return;

    // Trigger subtle entrance animations for main content
    const tl = gsap.timeline();

    // Reset visibility just in case
    gsap.set(heroContainerRef.current, { opacity: 1 });

    // Background gradient pulse / lighting up
    tl.fromTo(backdropRef.current, 
      { opacity: 0, scale: 0.9 }, 
      { opacity: 1, scale: 1, duration: 2.2, ease: "power2.out" }
    );

    // Initial Subtitle "THIS IS FOR YOU"
    tl.fromTo(subtitleRef.current,
      { opacity: 0, y: 15, letterSpacing: "0.2em" },
      { opacity: 1, y: 0, letterSpacing: "0.4em", duration: 1.2, ease: "power3.out" },
      "-=1.5"
    );

    // Fade entrance + pure scale translation for letters of heading 1 ("THIS IS FOR YOU")
    if (title1SpansRef.current.length > 0) {
      tl.fromTo(title1SpansRef.current,
        { opacity: 0, y: 25, scale: 0.95 },
        { 
          opacity: 1, 
          y: 0, 
          scale: 1, 
          duration: 1.1, 
          stagger: 0.03, 
          ease: "power3.out" 
        },
        "-=1.0"
      );
    }

    // Letters of heading 2 ("BHAIYA ❤️") with pure hardware acceleration
    if (title2SpansRef.current.length > 0) {
      tl.fromTo(title2SpansRef.current,
        { opacity: 0, y: 35, scale: 0.95 },
        { 
          opacity: 1, 
          y: 0, 
          scale: 1, 
          duration: 1.3, 
          stagger: 0.05, 
          ease: "power4.out" 
        },
        "-=1.1"
      );
    }

    // Descriptive Subtext Line
    tl.fromTo(descRef.current,
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 1.4, ease: "power3.out" },
      "-=0.8"
    );

    // Premium Button appearance
    tl.fromTo(buttonRef.current,
      { opacity: 0, scale: 0.9, y: 20 },
      { opacity: 1, scale: 1, y: 0, duration: 1.2, ease: "back.out(1.5)" },
      "-=0.6"
    );

  }, [showMainContent]);

  // 2. Mouse Interactive Parallax Tilt Effect for Desktop Users
  useEffect(() => {
    if (!showMainContent) return;

    const handleMouseMove = (e: MouseEvent) => {
      const { innerWidth, innerHeight } = window;
      const x = (e.clientX - innerWidth / 2) / (innerWidth / 2); // Ranges from -1 to 1
      const y = (e.clientY - innerHeight / 2) / (innerHeight / 2); // Ranges from -1 to 1

      // Subtle tilts
      if (heading1Ref.current) {
        gsap.to(heading1Ref.current, {
          x: x * 10,
          y: y * 8,
          rotationX: -y * 3,
          rotationY: x * 3,
          duration: 0.8,
          ease: "power2.out",
          transformPerspective: 1000
        });
      }

      if (heading2Ref.current) {
        gsap.to(heading2Ref.current, {
          x: x * 14,
          y: y * 12,
          rotationX: -y * 4,
          rotationY: x * 5,
          duration: 0.8,
          ease: "power2.out",
          transformPerspective: 1000
        });
      }

      if (descRef.current) {
        gsap.to(descRef.current, {
          x: x * 5,
          y: y * 5,
          duration: 0.8,
          ease: "power2.out"
        });
      }

      if (buttonRef.current) {
        gsap.to(buttonRef.current, {
          x: x * 8,
          y: y * 8,
          duration: 0.8,
          ease: "power2.out"
        });
      }
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, [showMainContent]);

  const handleContinueJourney = () => {
    // Unlock the section structurally
    setShowNextSection(true);

    // Let React process DOM insertion, then run smooth viewport shift and fade-in
    setTimeout(() => {
      if (placeholderSectionRef.current) {
        placeholderSectionRef.current.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });

        // Cinematic reveal animation to lift the newly rendered section elegantly
        gsap.fromTo(placeholderSectionRef.current,
          { opacity: 0, y: 150 },
          { 
            opacity: 1, 
            y: 0, 
            duration: 1.8, 
            ease: "power4.out" 
          }
        );
      }
    }, 100);
  };

  // STEP 2: Surprise Gift & Video Section (triggered after Cake is cut)
  const handleContinueToSurprise = () => {
    setShowSurpriseGift(true);
    setTimeout(() => {
      if (giftSectionRef.current) {
        giftSectionRef.current.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });

        gsap.fromTo(giftSectionRef.current,
          { opacity: 0, y: 60, filter: "blur(6px)" },
          { opacity: 1, y: 0, filter: "blur(0px)", duration: 2, ease: "power3.out" }
        );
      }
    }, 120);
  };

  // STEP 3: Family Wishes Wall (triggered after Surprise video ends)
  const handleContinueToWishes = () => {
    setShowFamilyWishes(true);
    setTimeout(() => {
      if (wishesSectionRef.current) {
        wishesSectionRef.current.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });

        gsap.fromTo(wishesSectionRef.current,
          { opacity: 0, y: 60, filter: "blur(6.5px)" },
          { opacity: 1, y: 0, filter: "blur(0px)", duration: 2, ease: "power3.out" }
        );
      }
    }, 120);
  };

  // STEP 4: Emotional Letter (triggered after user continues from Family wishes)
  const handleContinueToLetter = () => {
    setShowEmotionalLetter(true);
    setTimeout(() => {
      if (letterSectionRef.current) {
        letterSectionRef.current.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });

        gsap.fromTo(letterSectionRef.current,
          { opacity: 0, y: 60, filter: "blur(7px)" },
          { opacity: 1, y: 0, filter: "blur(0px)", duration: 2, ease: "power3.out" }
        );
      }
    }, 120);
  };

  // STEP 5: Grand Finale Card
  const handleContinueToGrandFinale = () => {
    setShowGrandFinale(true);
    setTimeout(() => {
      if (grandFinaleSectionRef.current) {
        grandFinaleSectionRef.current.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });

        gsap.fromTo(grandFinaleSectionRef.current,
          { opacity: 0, y: 60, filter: "blur(7px)" },
          { opacity: 1, y: 0, filter: "blur(0px)", duration: 2.2, ease: "power3.out" }
        );
      }
    }, 120);
  };

  const handleRestart = () => {
    setCurtainActive(true);
    setShowMainContent(false);
    setShowNextSection(false);
    setLightsGlobal(false);
    setShowSurpriseGift(false);
    setShowFamilyWishes(false);
    setShowEmotionalLetter(false);
    setShowGrandFinale(false);

    window.scrollTo({
      top: 0,
      behavior: "instant"
    });
  };

  const handleScrollToMemory = () => {
    memorySectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  };

  const handleReveal = useCallback(() => {
    setShowMainContent(true);
    // Hide/unmount the curtain component after opening completes safely
    setTimeout(() => {
      setCurtainActive(false);
    }, 2500);
  }, []);

  const titleText1 = "THIS IS FOR YOU";
  const titleText2 = "BHAIYA";

  return (
    <div id="website-root" className="relative min-h-screen bg-[#0e0a16] text-[#faf9f6] flex flex-col justify-start">
      {/* GLOBAL FAIRY LIGHT ARMATURE (REMAINS VISIBLE WORLDWIDE ONCE LIT UNDER ROOM SWITCH) */}
      <div className="fixed top-0 inset-x-0 z-[100] pointer-events-none">
        <RoomFairyLights isActive={lightsGlobal} />
      </div>

      {/* 1. CINEMATIC FULL SCREEN CURTAIN REVEAL EXPERIENCE */}
      {curtainActive && (
        <CurtainReveal onReveal={handleReveal} />
      )}

      {/* 2. MAIN PREMIUM HERO CONTENT */}
      {showMainContent && (
        <section
          ref={heroContainerRef}
          id="hero-reveal-section"
          className="relative min-h-screen flex flex-col justify-between items-center px-6 py-12 md:py-20 overflow-hidden"
        >
          {/* Subtle Background Lighting Map */}
          <div ref={backdropRef} className="absolute inset-0 pointer-events-none -z-20">
            <div className="absolute inset-0 bg-radial-aurora"></div>
            <div className="absolute inset-0 bg-radial-soft"></div>
          </div>

          {/* Golden Sky-Lantern Canvas layer */}
          <ParticleBackground />

          {/* Top scrapbook decoration */}
          <header id="hero-header" className="relative z-20 flex flex-col items-center pt-8">
            <div className="w-[1px] h-[35px] bg-gradient-to-b from-amber-500/40 to-transparent"></div>
          </header>

          {/* Middle Story elements */}
          <main id="hero-main-layout" className="relative z-20 w-full max-w-4xl mx-auto flex flex-col items-center justify-center text-center my-auto px-4">
            
            {/* Hand-bound Journal Tagline */}
            <span
              ref={subtitleRef}
              id="hero-tagline-preamble"
              className="hidden"
            >
            </span>

            {/* Cinematic Large Headline Reveal blocks */}
            <h1
              id="hero-display-typography"
              className="flex flex-col items-center text-center tracking-tight font-serif-lux font-bold mb-4"
            >
              {/* Paragraph block 1 split to letters */}
              <div
                ref={heading1Ref}
                className="flex flex-wrap justify-center items-center text-sm sm:text-lg md:text-xl lg:text-2xl text-orange-100 tracking-[0.35em] leading-tight select-none uppercase font-light mb-1 animate-pulse"
                style={{ animationDuration: '3s' }}
              >
                {titleText1.split(" ").map((word, wIdx) => (
                  <span key={wIdx} className="word-mask mx-[0.25em]">
                    {word.split("").map((char, cIdx) => (
                      <span
                        key={cIdx}
                        ref={(el) => {
                          if (el) title1SpansRef.current.push(el);
                        }}
                        className="inline-block"
                        style={{ textShadow: "0 2px 10px rgba(254, 180, 80, 0.15)" }}
                      >
                        {char}
                      </span>
                    ))}
                  </span>
                ))}
              </div>

              {/* Dynamic warm candlelit title "BHAIYA" - Handcrafted & Tender */}
              <div
                ref={heading2Ref}
                className="flex flex-wrap justify-center items-center text-5xl sm:text-7xl md:text-8xl lg:text-[9.5rem] tracking-tight leading-none mt-4 select-none font-black relative"
              >
                <span className="word-mask relative font-black flex flex-wrap justify-center items-center z-10">
                  {titleText2.split("").map((char, idx) => (
                    <span
                      key={idx}
                      ref={(el) => {
                        if (el) title2SpansRef.current.push(el);
                      }}
                      className="inline-block font-bold"
                      style={{
                        backgroundImage: "linear-gradient(to bottom, #ffffff 0%, #ffd09b 35%, #ffad5a 75%, #ee6805 100%)",
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                        backgroundClip: "text",
                        color: "transparent",
                        filter: "drop-shadow(0px 6px 24px rgba(238, 125, 34, 0.45))",
                      }}
                    >
                      {char}
                    </span>
                  ))}
                </span>
              </div>
            </h1>

            {/* Hand-written italic journal commentary */}
            <p
              ref={descRef}
              id="hero-story-subtext"
              className="font-serif-sub italic text-amber-100/75 font-light text-base sm:text-lg md:text-xl text-center max-w-xl mx-auto mt-6 leading-relaxed select-none"
            >
              "Because some people deserve more than just a birthday wish."
            </p>

            {/* Gorgeous Cozy Parchment Call-To-Action Button */}
            <div className="mt-14 relative group">
              {/* Ambient warmth reflection beneath the button on hover */}
              <div className="absolute -inset-4 bg-gradient-to-r from-orange-850 to-amber-700 rounded-full blur-[16px] opacity-0 group-hover:opacity-45 transition-all duration-700 pointer-events-none"></div>
              
              <button
                ref={buttonRef}
                onClick={handleScrollToMemory}
                className="glass-panel text-orange-200 hover:text-white px-8 py-4 rounded-full font-serif-lux font-medium text-xs tracking-[0.3em] uppercase gold-glow-hover flex items-center justify-center gap-3 relative overflow-hidden backdrop-blur-xl cursor-pointer shadow-2xl active:scale-95 hover:scale-102 border border-orange-300/20"
              >
                <span>Open Memory Album</span>
                <ChevronDown className="w-4.5 h-4.5 text-amber-400 animate-bounce group-hover:text-amber-100 mt-[1px]" />
              </button>
            </div>
          </main>

          {/* Bottom aesthetic indicators */}
          <footer id="hero-footer" className="relative z-20 flex flex-col items-center mt-6">
            <div className="flex flex-col items-center gap-1.5 mb-6 text-center max-w-lg px-4 opacity-75 text-[10px] sm:text-xs tracking-wider text-orange-200/60 font-sans leading-relaxed select-none">
              <p className="flex items-center gap-2 justify-center">
                <span>💻</span> 
                <span>For the best experience, please use a laptop or desktop.</span>
              </p>
              <p className="flex items-center gap-2 justify-center text-amber-200/70 font-semibold">
                <span>⏳</span> 
                <span>Please stay until the "Relive The Memories ❤️" button appears at the end of the journey.</span>
              </p>
            </div>
            <div className="w-[1px] h-[25px] bg-gradient-to-b from-transparent to-amber-500/30 mb-2"></div>
            <span className="font-sans-lux text-[10px] tracking-[0.25em] text-orange-200/40 font-light uppercase select-none">
              SCROLL DOWN TO TURN PAGE
            </span>
          </footer>
        </section>
      )}

      {/* 3. MEMORY JOURNEY TIMELINE SECTION */}
      {showMainContent && (
        <div ref={memorySectionRef}>
          <MemoryJourney onContinue={handleContinueJourney} nextSectionRef={placeholderSectionRef} />
        </div>
      )}

      {/* 4. ROOM CELEBRATION (LIGHT SWITCH EXPERIENCE) */}
      {showMainContent && showNextSection && (
        <div ref={placeholderSectionRef}>
          <RoomCelebration 
            onContinueToMusic={handleContinueToSurprise} 
            musicSectionRef={giftSectionRef} 
            onLightsOn={() => setLightsGlobal(true)}
          />
        </div>
      )}

      {/* 5. SURPRISE GIFT SECTION (No background skipped; directly opens after Cake Journey wrap up) */}
      {showMainContent && showNextSection && showSurpriseGift && (
        <div ref={giftSectionRef} className="w-full">
          <SurpriseGift onContinueToWishes={handleContinueToWishes} />
        </div>
      )}

      {/* 6. FAMILY WISHES SECTION (Opens when user clicks CONTINUE ❤️ from Surprise video panel) */}
      {showMainContent && showNextSection && showSurpriseGift && showFamilyWishes && (
        <div ref={wishesSectionRef} className="w-full">
          <FamilyWishes onReadLetter={handleContinueToLetter} />
        </div>
      )}

      {/* 7. EMOTIONAL LETTER SECTION (Revealed on READ MY LETTER ❤️ clicks) */}
      {showMainContent && showNextSection && showSurpriseGift && showFamilyWishes && showEmotionalLetter && (
        <div ref={letterSectionRef} className="w-full">
          <EmotionalLetter onContinueToGrandFinale={handleContinueToGrandFinale} />
        </div>
      )}

      {/* 8. GRAND FINALE SECTION */}
      {showMainContent && showNextSection && showSurpriseGift && showFamilyWishes && showEmotionalLetter && showGrandFinale && (
        <div ref={grandFinaleSectionRef} className="w-full">
          <GrandFinale onRestart={handleRestart} />
        </div>
      )}
    </div>
  );
}
