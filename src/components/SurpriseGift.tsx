import React, { useState, useRef, useEffect } from "react";
import { gsap } from "gsap";
import { 
  Sparkles, 
  Play, 
  Video, 
  Upload, 
  X, 
  RotateCcw, 
  Heart, 
  Gift, 
  Check, 
  ArrowRight,
  Edit,
  Music
} from "lucide-react";

interface SurpriseGiftProps {
  onContinueToWishes: () => void;
}



export default function SurpriseGift({ onContinueToWishes }: SurpriseGiftProps) {
  const [boxState, setBoxState] = useState<"CLOSED" | "OPENING" | "OPENED">("CLOSED");
  const [videoEnded, setVideoEnded] = useState(false);
  const [showEdit, setShowEdit] = useState(false);

  // Custom Surprise Video state backed by localStorage
  const [surpriseTitle, setSurpriseTitle] = useState("Your Magical Birthday Surprise ✨");
  const [surpriseRelationship, setSurpriseRelationship] = useState("A gift from all of us ❤️");

  // Refs for GSAP
  const boxRef = useRef<HTMLDivElement | null>(null);
  const videoWrapperRef = useRef<HTMLDivElement | null>(null);
  const videoElementRef = useRef<HTMLVideoElement | null>(null);

  // Load from local storage
  useEffect(() => {
    const savedTitle = localStorage.getItem("surprise_gift_title");
    const savedRel = localStorage.getItem("surprise_gift_rel");
    
    if (savedTitle) setSurpriseTitle(savedTitle);
    if (savedRel) setSurpriseRelationship(savedRel);
  }, []);

  const saveSettings = () => {
    localStorage.setItem("surprise_gift_title", surpriseTitle);
    localStorage.setItem("surprise_gift_rel", surpriseRelationship);
    localStorage.setItem("surprise_gift_role", "surprise");
    setShowEdit(false);
  };

  const handleOpenGiftBox = () => {
    if (boxState !== "CLOSED") return;
    setBoxState("OPENING");

    // Golden Box opening GSAP burst timeline
    const tl = gsap.timeline({
      onComplete: () => {
        setBoxState("OPENED");
        setTimeout(() => {
          if (videoElementRef.current) {
            videoElementRef.current.play().catch((err) => {
              console.log("Auto-play of surprise video blocked", err);
            });
          }
        }, 300);

        // Staggered reveal of the video wrapper container
        gsap.fromTo(videoWrapperRef.current,
          { opacity: 0, scale: 0.85, y: 80 },
          { opacity: 1, scale: 1, y: 0, duration: 1.4, ease: "power4.out" }
        );
      }
    });

    // Vibration shake
    tl.to(boxRef.current, { rotation: -6, duration: 0.1, yoyo: true, repeat: 4 })
      .to(boxRef.current, { rotation: 6, duration: 0.1, yoyo: true, repeat: 4 })
      .to(boxRef.current, { scale: 1.15, duration: 0.4, ease: "power2.out" })
      // Blast open!
      .to(boxRef.current, {
        scale: 0,
        opacity: 0,
        duration: 0.6,
        ease: "power2.in"
      });
  };



  return (
    <section 
      id="surprise-gift-section"
      className="relative min-h-screen bg-[#07050a] flex flex-col justify-center items-center py-20 px-4 sm:px-6 overflow-hidden select-none"
    >
      {/* Decorative cosmic halos */}
      <div className="absolute inset-0 bg-radial-soft opacity-30 pointer-events-none -z-10"></div>
      <div className="absolute -top-40 right-1/4 w-[450px] h-[450px] rounded-full bg-amber-500/5 filter blur-[130px] pointer-events-none -z-15 animate-pulse" style={{ animationDuration: "12s" }}></div>
      <div className="absolute -bottom-40 left-1/4 w-[450px] h-[450px] rounded-full bg-red-500/5 filter blur-[130px] pointer-events-none -z-15 animate-pulse" style={{ animationDuration: "8s" }}></div>

      {boxState !== "OPENED" ? (
        /* CLOSED STATE: PRESENT GIFT WRAPPING */
        <div className="relative z-20 flex flex-col items-center justify-center text-center max-w-xl mx-auto py-10">
          
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/10 border border-amber-500/25 rounded-full text-amber-300 text-[10px] tracking-[0.3em] uppercase mb-8">
            <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" /> THERE'S A SURPRISE FOR YOU
          </div>

          <h3 className="font-serif-lux text-3xl sm:text-4.5xl text-transparent bg-clip-text bg-gradient-to-b from-yellow-50 via-amber-200 to-amber-500 font-extrabold tracking-widest uppercase mb-4 leading-tight">
            YOUR SURPRISE GIFT! 🎁
          </h3>

          <p className="font-serif-sub italic text-orange-200/70 text-sm sm:text-base leading-relaxed max-w-sm mb-12">
            "Before the messages, a special parcel lies in front of you. Click to untie the ribbon and check what we made."
          </p>

          <div 
            ref={boxRef}
            onClick={handleOpenGiftBox}
            className="gift-chest-box relative w-56 h-56 cursor-pointer flex items-center justify-center transform hover:scale-[1.04] active:scale-95 transition-all duration-300 group"
          >
            {/* Glowing auroras backlighting */}
            <div className="absolute inset-0 bg-gradient-to-tr from-amber-500 to-red-600 rounded-2xl blur-[30px] opacity-25 group-hover:opacity-40 transition-opacity duration-300" />

            {/* Gift wrapper box bottom */}
            <div className="absolute bottom-0 w-44 h-36 bg-gradient-to-tr from-stone-900 to-amber-950 border border-amber-500/20 rounded-xl shadow-2xl relative">
              
              {/* Golden Cross ribbons */}
              <div className="absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-7 bg-gradient-to-r from-yellow-400 via-amber-500 to-yellow-500 border-x border-amber-300/30 shadow-md"></div>
              
              {/* Horizontal Gold ribbons */}
              <div className="absolute top-1/2 -translate-y-1/2 left-0 right-0 h-6 bg-gradient-to-b from-yellow-400 via-amber-500 to-yellow-500 border-y border-amber-300/30"></div>

              {/* Heart ornament seal */}
              <div className="absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-gradient-to-br from-rose-500 to-red-600 hover:scale-105 border border-amber-400/35 flex items-center justify-center scale-100 transition-transform shadow-lg z-10">
                <Heart className="w-5 h-5 text-white fill-white animate-pulse" />
              </div>
            </div>

            {/* Gift lid slightly floating */}
            <div className="absolute top-8 w-[124%] left-1/2 -translate-x-1/2 h-10 bg-[#3a1d13] border border-amber-500/20 rounded-md shadow-lg transition-transform duration-500 group-hover:-translate-y-2 z-10">
              <div className="absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-8 bg-gradient-to-r from-yellow-400 via-amber-500 to-yellow-500 border-x border-amber-300/30"></div>
              
              {/* Beautiful ribbon bow on very top */}
              <div className="absolute left-1/2 -translate-x-1/2 -top-5 w-12 h-6 flex items-center justify-center">
                <div className="w-5 h-5 rounded-full border-2 border-yellow-400 bg-amber-500 rotate-45 transform origin-center shadow-md"></div>
                <div className="w-5 h-5 rounded-full border-2 border-yellow-400 bg-amber-500 -rotate-45 transform origin-center shadow-md -ml-2"></div>
              </div>
            </div>

            {/* Tap cue overlay */}
            <span className="absolute bottom-[-2.5rem] font-sans-lux text-[9.5px] uppercase tracking-[0.25em] text-amber-200/40 animate-pulse group-hover:text-amber-100">
              CLIK TO UNPACK ❤️
            </span>
          </div>

          <button
            onClick={handleOpenGiftBox}
            className="mt-20 px-9 py-4.5 rounded-full bg-gradient-to-r from-stone-900 to-[#191124] border border-amber-500/20 text-orange-200 hover:text-white font-serif-lux font-medium text-xs tracking-[0.3em] uppercase hover:scale-103 duration-300 shadow-xl"
          >
            {boxState === "OPENING" ? "OPENING THE BOX..." : "OPEN SURPRISE GIFT 🎁"}
          </button>
        </div>
      ) : (
        /* OPENED STATE: CINEMATIC SURPRISE MOVIE PLAYER ENCLOSURE */
        <div 
          ref={videoWrapperRef}
          className="w-full max-w-4xl mx-auto flex flex-col items-center text-center relative z-20 select-none px-4"
        >
          {/* Header metadata details */}
          <div className="mb-8 w-full max-w-xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-0.5 bg-amber-500/10 border border-amber-500/20 rounded-full text-amber-300 text-[9px] tracking-widest uppercase mb-3">
              <Video className="w-3.5 h-3.5 text-amber-400 fill-amber-400" /> SURPRISE VIDEO REVEAL
            </span>
            
            <h2 className="font-serif-lux text-3xl sm:text-4.5xl text-transparent bg-clip-text bg-gradient-to-b from-amber-100 to-amber-500 font-bold uppercase tracking-tight">
              {surpriseTitle}
            </h2>
            <p className="font-serif-sub italic text-orange-200/50 text-xs sm:text-sm mt-1">
              "{surpriseRelationship}"
            </p>
          </div>

          {/* CINEMA STAGE CONSOLE */}
          <div className="relative w-full max-w-[325px] sm:max-w-[350px] aspect-[9/16] rounded-3xl border border-amber-500/20 bg-neutral-950 p-2 shadow-[0_20px_60px_rgba(0,0,0,0.85)] select-none">
            
            <div className="w-full h-full rounded-2xl overflow-hidden bg-neutral-950 relative">
              <video
                ref={videoElementRef}
                controls
                playsInline
                className="w-full h-full object-cover"
                onEnded={() => setVideoEnded(true)}
              >
                <source src="/videos/WhatsApp Video 2026-06-13 at 20.31.50 (1).mp4" type="video/mp4" />
                Your browser does not support the video tag.
              </video>

              {videoEnded && (
                <div className="absolute inset-0 bg-black/95 flex flex-col items-center justify-center p-5 text-center animate-fade-in z-20">
                  <div className="w-12 h-12 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mb-4 animate-pulse">
                    <Heart className="w-6 h-6 text-amber-500 fill-amber-500" />
                  </div>

                  <h3 className="font-serif-lux text-xl sm:text-2xl text-transparent bg-clip-text bg-gradient-to-b from-amber-100 to-amber-500 font-bold uppercase tracking-widest mb-2 select-none">
                    Watch Complete ❤️
                  </h3>

                  <p className="font-serif-sub italic text-orange-200/70 text-[11px] sm:text-xs max-w-xs mb-6 leading-relaxed px-2">
                    "Hope that surprise made your heart smile and brought some shine to your birthday."
                  </p>

                  <div className="flex flex-col gap-2.5 w-full max-w-[180px]">
                    <button
                      onClick={() => {
                        setVideoEnded(false);
                        if (videoElementRef.current) {
                          videoElementRef.current.currentTime = 0;
                          videoElementRef.current.play();
                        }
                      }}
                      className="w-full py-2 rounded-full border border-neutral-800 bg-neutral-900 text-neutral-300 hover:text-white text-[10px] uppercase font-bold flex items-center justify-center gap-1 cursor-pointer hover:bg-neutral-800 transition-colors"
                    >
                      <RotateCcw className="w-3 h-3" /> Replay
                    </button>

                    {/* REDIRECTS TO FAMILY WISHES */}
                    <button
                      onClick={onContinueToWishes}
                      className="w-full py-2 bg-gradient-to-r from-amber-600 to-amber-500 border border-amber-400/30 rounded-full text-white font-serif-lux text-[10px] uppercase tracking-widest shadow-lg flex items-center justify-center gap-1.5 cursor-pointer hover:scale-103 transition-transform"
                    >
                      <span>CONTINUE ❤️</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Edit overlay removed for presentation mode */}
          </div>

          {/* Prompt navigation to skip or continue early if they want */}
          <div className="flex justify-center items-center w-full max-w-xl mt-6">
            <button
              onClick={onContinueToWishes}
              className="text-amber-200/50 hover:text-amber-100 text-[10.5px] font-sans-lux uppercase tracking-[0.2em] font-semibold cursor-pointer duration-300 flex items-center gap-1"
            >
              <span>GO TO WISHES</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

        </div>
      )}
    </section>
  );
}
