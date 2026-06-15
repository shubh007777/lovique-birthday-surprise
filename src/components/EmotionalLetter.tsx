import React, { useState, useEffect } from "react";
import { Sparkles, Heart } from "lucide-react";

interface EmotionalLetterProps {
  onContinueToGrandFinale: () => void;
}

export default function EmotionalLetter({ onContinueToGrandFinale }: EmotionalLetterProps) {
  const [showFinalButton, setShowFinalButton] = useState(false);

  // 3-seconds timer before revealing "ONE FINAL SURPRISE" CTA button
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowFinalButton(true);
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <section 
      id="emotional-letter-full"
      className="relative min-h-screen bg-[#090706] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#1d140e] via-[#090706] to-black flex flex-col justify-center items-center py-20 px-4 sm:px-6 overflow-hidden select-none"
    >
      {/* Decorative Warm Ambient Glow Overlay */}
      <div className="absolute top-12 left-1/2 -translate-x-1/2 w-[550px] h-[350px] bg-amber-500/5 rounded-full filter blur-[100px] pointer-events-none -z-10" />

      {/* Elegant Soft Floating Dust Particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10 select-none opacity-40">
        {[...Array(14)].map((_, i) => {
          const delay = i * 2.1;
          const leftPos = Math.random() * 100;
          const scale = 0.5 + Math.random() * 0.8;
          const duration = 12 + Math.random() * 16;
          return (
            <div
              key={i}
              className="absolute w-2 h-2 rounded-full bg-amber-300/30 blur-[1px] pointer-events-none animate-pulse"
              style={{
                left: `${leftPos}%`,
                bottom: "-20px",
                transform: `scale(${scale})`,
                animationName: "float-bokeh",
                animationDuration: `${duration}s`,
                animationTimingFunction: "linear",
                animationIterationCount: "infinite",
                animationDelay: `${delay}s`,
              }}
            />
          );
        })}
      </div>

      {/* Main Letter Stage with Fade-in and Soft Upward Reveal */}
      <div className="w-full max-w-2xl mx-auto flex flex-col items-center select-none animate-fade-in translate-y-0 duration-1000">
        
        {/* Small Ambient Sub-Title */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/10 border border-amber-500/20 rounded-full text-amber-200 text-[10px] tracking-[0.3em] uppercase mb-8 font-bold">
          <Heart className="w-3 h-3 text-red-500 fill-red-500" /> Hand-signed Letter
        </div>

        {/* Vintage Parchment Document Box */}
        <div 
          className="relative w-full bg-[#FAF6EC] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#fffcf6] to-[#f3ebd5] border border-amber-900/15 rounded-2xl p-8 sm:p-14 md:p-16 shadow-[0_25px_65px_rgba(0,0,0,0.5),_0_10px_20px_rgba(0,0,0,0.25)] hover:shadow-[0_30px_75px_rgba(0,0,0,0.6)] transition-all duration-750 ease-out select-text origin-center rotate-[-0.5deg] sm:rotate-[-0.75deg]"
          style={{
            backgroundImage: "radial-gradient(ellipse at top, #fffcf8, #f4ecd8)"
          }}
        >
          {/* Subtle inside double-ruled gold boundary for vintage card realism */}
          <div className="absolute inset-4 sm:inset-6 border border-[#c5a880]/30 rounded-lg pointer-events-none" />

          {/* Letter Body in Ink Elegance Typography */}
          <div className="font-serif leading-relaxed text-[#2c221e] text-left space-y-6 sm:space-y-7 max-w-lg mx-auto selection:bg-amber-150 relative">
            
            {/* Ink drop stain aesthetic accent */}
            <div className="absolute top-2 right-4 w-4 h-4 bg-amber-900/5 rounded-full blur-[2px] pointer-events-none" />

            {/* Dear Bhaiya */}
            <h3 className="font-serif text-[#1e1411] text-xl sm:text-2xl font-extrabold tracking-wide border-b border-[#2c221e]/10 pb-3 leading-none">
              Dear Bhaiya ❤️
            </h3>

            {/* P1 */}
            <p className="text-[14px] sm:text-[15.5px] font-medium text-[#382b26] tracking-wide text-justify whitespace-normal leading-relaxed">
              Aaj aapka birthday hai, aur shayad mere paas itne acche words nahi hain ki main bata sakun ki aap mere liye kitne important ho. Bachpan se lekar aaj tak, aapne hamesha mera saath diya hai. Jab bhi mujhe kisi ki zarurat padi, aap mere saath khade rahe. Kabhi guide bankar, kabhi dost bankar, aur kabhi ek protector ki tarah.
            </p>

            {/* P2 */}
            <p className="text-[14px] sm:text-[15.5px] font-medium text-[#382b26] tracking-wide text-justify whitespace-normal leading-relaxed">
              Humne saath mein bahut saari yaadein banayi hain — kuch aisi jinhe yaad karke aaj bhi hasi aa jaati hai, aur kuch aisi jo hamesha dil ke kareeb rahengi. Shayad main har baar aapko thank you nahi bol pata, lekin main chahta hoon ki aaj aap ye jaan lo ki main aapki bahut respect karta hoon aur aapse bahut pyaar karta hoon.
            </p>

            {/* P3 */}
            <p className="text-[14px] sm:text-[15.5px] font-medium text-[#382b26] tracking-wide text-justify whitespace-normal leading-relaxed">
              Aap sirf mere bhai nahi ho, balki meri life ke un logon mein se ho jinke bina meri duniya adhuri lagti hai. Aapki mehnat, aapki himmat aur aapka caring nature mujhe har din inspire karta hai. Main bahut lucky hoon ki mujhe aap jaisa bhai mila.
            </p>

            {/* Thank you note */}
            <p className="text-[14px] sm:text-[16px] font-bold text-[#231815] italic pl-2 border-l-2 border-red-500/40">
              Thank you for always being there for me.
            </p>

            {/* Birthday wish display heading */}
            <p className="text-lg sm:text-[1.35rem] font-black text-[#852c1e] tracking-tight py-1.5 uppercase drop-shadow-sm font-serif">
              Happy Birthday Bhaiya ❤️
            </p>

            {/* Signature Block */}
            <div className="pt-4 border-t border-[#2c221e]/5 mt-8">
              <p className="text-[13px] text-[#5c4a43] italic">With Love,</p>
              <p className="font-serif text-[15.5px] font-black text-[#1e1411] tracking-widest uppercase mt-1">
                Shubh
              </p>
            </div>
          </div>
        </div>

        {/* ONE FINAL SURPRISE REDIRECT BUTTON (Slow transition reveal after 3s) */}
        <div 
          className={`mt-14 transition-all duration-1000 transform flex flex-col items-center ${
            showFinalButton 
              ? "opacity-100 translate-y-0 scale-100 pointer-events-auto" 
              : "opacity-0 translate-y-6 scale-95 pointer-events-none"
          }`}
        >
          <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.35em] font-medium text-amber-300/40 mb-5">
            <Sparkles className="w-3.5 h-3.5 text-amber-500/50" /> READY FOR THE FINALE
          </span>

          <button
            onClick={onContinueToGrandFinale}
            className="px-9 py-4 rounded-full bg-gradient-to-r from-amber-700 via-amber-650 to-orange-700 border border-yellow-400/30 text-white font-serif text-[11px] tracking-[0.3em] uppercase hover:scale-105 active:scale-95 transition-all duration-300 shadow-[0_15px_45px_rgba(217,119,6,0.3)] hover:shadow-[0_20px_50px_rgba(217,119,6,0.45)] cursor-pointer"
          >
            ONE FINAL SURPRISE ✨
          </button>
        </div>

      </div>
    </section>
  );
}
