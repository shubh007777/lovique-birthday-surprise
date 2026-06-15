import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { gsap } from "gsap";
import { 
  Sparkles, 
  Play, 
  Video, 
  Upload, 
  X, 
  Edit3, 
  Check, 
  RotateCcw, 
  Heart, 
  Camera, 
  HelpCircle,
  ArrowRight
} from "lucide-react";



interface FamilyCard {
  id: string;
  name: string;
  relationship: string;
  videoUrl: string;
  thumbnailUrl: string;
  avatarEmoji: string;
  bgColor: string;
  wishes: string;
  customFileBlobUrl?: string;
  customThumbBlobUrl?: string;
}

const DEFAULT_FAM_CARDS: FamilyCard[] = [
  {
    id: "mummy",
    name: "Mummy",
    relationship: "Mother ❤️",
    videoUrl: "/videos/mummy video.mp4",
    thumbnailUrl: "/videos/mummy pic.jpeg",
    avatarEmoji: "👩🏻",
    bgColor: "from-rose-600/25 via-pink-750/30 to-rose-950/40",
    wishes: "A mother's blessings stay with you forever ❤️"
  },
  {
    id: "papa",
    name: "Papa",
    relationship: "Father ❤️",
    videoUrl: "/videos/papa video.mp4",
    thumbnailUrl: "/videos/papa pic.jpeg",
    avatarEmoji: "👴🏻",
    bgColor: "from-amber-600/25 via-yellow-750/30 to-amber-950/40",
    wishes: "No matter how big you grow, you’ll always be my child ❤️"
  },
  {
    id: "sister",
    name: "Muskan",
    relationship: "Sister ❤️",
    videoUrl: "/videos/muskan video.mp4",
    thumbnailUrl: "/videos/didi pic.jpeg",
    avatarEmoji: "👧🏻",
    bgColor: "from-purple-600/25 via-indigo-750/30 to-purple-950/40",
    wishes: "life feels better with a brother like you around ❤️"
  },
  {
    id: "shubh",
    name: "SHUBH",
    relationship: "Lil Brother ❤️",
    videoUrl: "/videos/shubh video.mp4",
    thumbnailUrl: "/videos/shubh pic.png",
    avatarEmoji: "👦🏻",
    bgColor: "from-orange-600/25 via-amber-800/30 to-orange-950/40",
    wishes: "You’ll always be my superhero Bhaiya ❤️"
  },
  {
    id: "aunty",
    name: "AUNTY",
    relationship: "Aunty ❤️",
    videoUrl: "/videos/aunty video.mp4",
    thumbnailUrl: "/videos/aunty pic.jpeg",
    avatarEmoji: "👩🏻",
    bgColor: "from-red-600/25 via-rose-750/30 to-rose-950/40",
    wishes: "May happiness always stay with you, today and always ❤️"
  },
  {
    id: "tannu",
    name: "TANNU",
    relationship: "Sister ❤️",
    videoUrl: "/videos/tannu video.mp4",
    thumbnailUrl: "/videos/tanu pic.png",
    avatarEmoji: "👧🏻",
    bgColor: "from-blue-600/25 via-indigo-750/30 to-sky-950/40",
    wishes: "Thank you for all the laughter and memories ❤️"
  }
];

interface FamilyWishesProps {
  onReadLetter: () => void;
}

export default function FamilyWishes({ onReadLetter }: FamilyWishesProps) {
  const [cards] = useState<FamilyCard[]>(DEFAULT_FAM_CARDS);
  const [activeMediaCard, setActiveMediaCard] = useState<FamilyCard | null>(null);
  const [videoEnded, setVideoEnded] = useState(false);
  const [wishesWatchedCount, setWishesWatchedCount] = useState(0);

  // DOM Refs
  const modalVideoRef = useRef<HTMLVideoElement | null>(null);
  const transitionRef = useRef<HTMLDivElement | null>(null);

  // Prevent background scrolling when movie wall cinema matches active card state
  useEffect(() => {
    if (activeMediaCard) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [activeMediaCard]);

  const handlePlayCardVideo = (card: FamilyCard) => {
    setActiveMediaCard(card);
    setVideoEnded(false);
    setTimeout(() => {
      if (modalVideoRef.current) {
        modalVideoRef.current.play().catch(err => {
          console.log("Auto-play blocked, waiting for user interaction.", err);
        });
      }
    }, 150);
  };

  const handleCloseCinema = () => {
    if (modalVideoRef.current) {
      modalVideoRef.current.pause();
    }
    setActiveMediaCard(null);
    setWishesWatchedCount(prev => prev + 1);
  };

  // Trigger smooth reveal scroll of the CTA letter continue button
  useEffect(() => {
    if (wishesWatchedCount >= 1) {
      gsap.fromTo(transitionRef.current,
        { opacity: 0, y: 30, scale: 0.95 },
        { opacity: 1, y: 0, scale: 1, duration: 1.2, ease: "power3.out" }
      );
    }
  }, [wishesWatchedCount]);

  return (
    <section
      id="family-wishes-wall"
      className="relative min-h-screen bg-[#07050a] border-t border-orange-950/20 flex flex-col justify-start items-center py-24 px-4 sm:px-6 overflow-hidden select-none"
    >
      <div className="absolute inset-0 bg-radial-soft opacity-35 pointer-events-none -z-10"></div>
      <div className="absolute top-20 right-10 w-[380px] h-[380px] rounded-full bg-rose-500/5 filter blur-[100px] pointer-events-none -z-15"></div>

      <div className="w-full max-w-6xl mx-auto flex flex-col items-center">
        
        {/* Header Title */}
        <div className="text-center max-w-2xl mx-auto mb-14 px-4 select-none">
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 bg-rose-500/10 border border-rose-500/20 rounded-full text-rose-300 text-[10px] tracking-widest uppercase mb-4 font-semibold select-none">
            <Heart className="w-3 h-3 text-rose-400 fill-rose-400 animate-pulse" /> Messages of Devotion
          </div>
          
          <h2 className="font-serif-lux text-3.5xl sm:text-5xl text-transparent bg-clip-text bg-gradient-to-b from-amber-100 via-yellow-100 to-amber-500 font-bold tracking-tight uppercase leading-tight">
            MESSAGES FROM THE PEOPLE WHO LOVE YOU ❤️
          </h2>
          
          <div className="w-[100px] h-[1px] bg-gradient-to-r from-transparent via-amber-500/35 to-transparent mt-4 mx-auto mb-5" />

          <p className="font-serif-sub italic text-orange-200/60 text-sm sm:text-base leading-relaxed">
            "Every message contains genuine smiles, endless memories, and warm wishes meant only for you. Watch them in any order!"
          </p>

          {/* Customizing instruction block removed for final presentation mode */}
        </div>

        {/* Wishes Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 w-full px-4 select-none pb-12">
          {cards.map((card) => {
            const photoUrl = card.thumbnailUrl;

            return (
              <div 
                key={card.id}
                className="family-wishes-card-item flex flex-col group select-none relative"
              >
                <div className="glass-panel rounded-2xl relative border border-orange-500/10 shadow-[0_12px_35px_rgba(0,0,0,0.65)] overflow-hidden transition-all duration-500 hover:border-amber-500/25 flex flex-col h-[590px]">
                  
                  {/* Edit panel removed for final presentation mode */}

                  {/* Thumbnail area */}
                  <div 
                    onClick={() => handlePlayCardVideo(card)}
                    className="w-full h-[370px] relative bg-[#0d0914] overflow-hidden group/thumb cursor-pointer border-b border-white/5 flex items-center justify-center"
                  >
                    {photoUrl ? (
                      <img 
                        src={photoUrl} 
                        alt={`${card.name} cover`} 
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover/thumb:scale-105"
                      />
                    ) : (
                      <div className={`absolute inset-0 bg-gradient-to-br ${card.bgColor} opacity-75 group-hover/thumb:opacity-90 transition-opacity duration-500`} />
                    )}

                    <div className="absolute inset-0 flex items-center justify-center bg-black/35 group-hover/thumb:bg-black/50 transition-colors duration-300">
                      <div className="w-14 h-14 rounded-full bg-amber-500/10 border border-amber-400/30 flex items-center justify-center shadow-lg transform group-hover/thumb:scale-110 transition-all duration-500 z-10">
                        <Play className="w-6 h-6 text-amber-400 fill-amber-400 translate-x-[1.5px]" />
                      </div>
                    </div>

                    <div className="absolute top-3 left-3 px-2 py-0.5 rounded bg-black/60 border border-white/10 text-[8.5px] uppercase tracking-widest text-[#fbd59a] font-mono z-10 flex items-center gap-1">
                      <Video className="w-3 h-3 text-amber-400" /> WISH MOVIE
                    </div>
                  </div>

                  {/* Text card */}
                  <div className="p-5 flex-1 flex flex-col justify-between select-none relative bg-neutral-950/40">
                    <div>
                      <div className="flex items-center gap-3.5 mb-3.5 text-left">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-stone-800 to-amber-950 border border-orange-500/20 flex items-center justify-center text-xl shadow-md">
                          {card.avatarEmoji || "✨"}
                        </div>
                        <div>
                          <h3 className="font-serif-lux text-base text-amber-200 tracking-wide font-medium flex items-center gap-1">
                            {card.name} <span className="text-rose-450">❤️</span>
                          </h3>
                          <span className="text-[9px] text-[#f4ba82]/50 uppercase tracking-[0.2em] font-sans-lux font-semibold">
                            {card.relationship}
                          </span>
                        </div>
                      </div>

                      <p className="font-serif-sub italic text-[12.5px] sm:text-[13.5px] text-orange-200/75 leading-relaxed text-left line-clamp-3 select-none">
                        "{card.wishes}"
                      </p>
                    </div>

                    <div className="flex justify-center items-center border-t border-white/5 pt-3.5">
                      <button
                        onClick={() => handlePlayCardVideo(card)}
                        className="inline-flex items-center justify-center gap-1.5 text-[10.5px] uppercase font-sans-lux tracking-widest text-[#f59e0b] hover:text-white font-bold cursor-pointer transition-colors py-1 w-full"
                      >
                        <Play className="w-3.5 h-3.5 text-amber-400 fill-amber-400" /> WATCH WISH VIDEO
                      </button>
                    </div>
                  </div>

                </div>
              </div>
            );
          })}
        </div>

        {/* TRANSITION FOOTER WRAP TRIGGER: "There is one last thing..." */}
        <div 
          ref={transitionRef}
          className="mt-14 w-full p-8 max-w-xl bg-gradient-to-b from-[#180e22]/40 to-transparent border border-rose-500/10 rounded-3xl text-center flex flex-col items-center shadow-xl mb-12 select-none"
        >
          <p className="font-serif-sub italic text-orange-100 text-base sm:text-xl font-light mb-6">
            "There is one last thing I want to tell you..."
          </p>
          <button
            onClick={onReadLetter}
            className="px-9 py-4 rounded-full bg-gradient-to-r from-rose-800 via-pink-700 to-amber-650 border border-rose-400/40 text-amber-100 font-serif-lux font-medium text-xs tracking-[0.3em] uppercase cursor-pointer hover:scale-103 active:scale-97 transition-all duration-300 flex items-center gap-2 shadow-lg hover:shadow-rose-900/35"
          >
            <span>READ MY LETTER ❤️</span>
            <ArrowRight className="w-4 h-4 text-amber-300" />
          </button>
        </div>

      </div>

      {/* MODAL CINEMA WRAP */}
      {activeMediaCard && createPortal(
        <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-black/95 backdrop-blur-xl p-3 sm:p-5 select-none overflow-y-auto">
          {/* Persistent global floating close/back button in the top-right corner */}
          <button
            onClick={handleCloseCinema}
            className="absolute top-4 right-4 z-[10000] p-2.5 rounded-full bg-stone-900/90 hover:bg-rose-950/80 text-neutral-300 hover:text-rose-400 border border-white/10 flex items-center justify-center cursor-pointer shadow-2xl transition-all duration-300 hover:scale-105 active:scale-95"
            aria-label="Go back and close video"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Unified Cinema Card containing Header, Video stage, and Wishes */}
          <div className="relative w-full max-w-2xl bg-neutral-900 border border-amber-500/20 rounded-2xl md:rounded-3xl shadow-[0_25px_65px_rgba(0,0,0,0.85)] flex flex-col overflow-hidden max-h-[88vh]">
            
            {/* Embedded Header */}
            <div className="flex justify-between items-center bg-stone-950 border-b border-white/5 px-4 sm:px-6 py-3 shadow-sm shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-full bg-stone-900 border border-orange-500/20 flex items-center justify-center text-sm">
                  {activeMediaCard.avatarEmoji}
                </div>
                <div className="text-left">
                  <span className="block font-serif-lux text-xs sm:text-sm text-amber-200 tracking-wide font-medium">
                    {activeMediaCard.name}'s Message
                  </span>
                  <span className="block text-[8px] text-[#f4ba82]/50 uppercase tracking-[0.18em] font-sans-lux font-semibold">
                    {activeMediaCard.relationship}
                  </span>
                </div>
              </div>
              
              <button
                onClick={handleCloseCinema}
                className="p-1 px-3 rounded-full bg-white/5 hover:bg-rose-950/40 text-neutral-400 hover:text-rose-400 border border-white/10 flex items-center gap-1 cursor-pointer text-[9px] uppercase tracking-wider font-bold transition-all"
              >
                <X className="w-3.5 h-3.5" /> CLOSE
              </button>
            </div>

            {/* Responsive Video Container with max height bounds */}
            <div className="flex-1 min-h-0 bg-neutral-950 relative flex items-center justify-center p-2">
              <div className="w-full h-full max-h-[48vh] aspect-video relative flex items-center justify-center overflow-hidden rounded-lg bg-black">
                <video
                  key={activeMediaCard.id}
                  ref={modalVideoRef}
                  controls
                  playsInline
                  onEnded={() => setVideoEnded(true)}
                  className="w-full h-full max-h-full object-contain"
                >
                  <source src={activeMediaCard.videoUrl} type="video/mp4" />
                  Your browser does not support the video tag.
                </video>

                {videoEnded && (
                  <div className="absolute inset-0 bg-black/95 flex flex-col items-center justify-center p-4 text-center z-20">
                    <div className="w-12 h-12 rounded-full bg-rose-500/10 border border-rose-500/30 flex items-center justify-center mb-3 animate-pulse">
                      <Heart className="w-6 h-6 text-rose-500 fill-rose-500" />
                    </div>
                    <h3 className="font-serif-lux text-base sm:text-lg text-gradient bg-clip-text bg-gradient-to-b from-amber-100 to-rose-400 font-bold uppercase tracking-widest mb-1">
                      Thank you for watching ❤️
                    </h3>
                    <p className="font-serif-sub italic text-orange-200/70 text-[10px] sm:text-xs max-w-sm mb-4">
                      "Because the best things in life are the memories we share with the ones we love."
                    </p>
                    <button
                      onClick={() => setVideoEnded(false)}
                      className="px-4 py-1.5 bg-[#201410] border border-amber-500/20 rounded-full text-amber-300 hover:text-white text-[9px] uppercase font-bold flex items-center gap-1 cursor-pointer hover:border-amber-400 duration-300 transition-all"
                    >
                      <RotateCcw className="w-3 h-3" /> Watch again
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Embedded wishes text with safety scroll overflow */}
            <div className="bg-stone-950 border-t border-white/5 p-4 text-center shrink-0 max-h-[16vh] overflow-y-auto">
              <p className="font-serif-sub italic text-amber-100/90 text-xs sm:text-sm leading-relaxed max-w-xl mx-auto px-2">
                "{activeMediaCard.wishes}"
              </p>
            </div>

          </div>
        </div>,
        document.body
      )}
    </section>
  );
}
