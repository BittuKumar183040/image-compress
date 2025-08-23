"use client";

import { X } from "lucide-react";
import { useState, useRef, MouseEvent } from "react";

interface Ripple {
  id: number;
  x: number;
  y: number;
}

const RippleButton = ({label, onClick }: {label:string, onClick: React.MouseEventHandler<HTMLButtonElement> }) => {
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const handleClick = (e: MouseEvent<HTMLButtonElement>): void => {
    if (!buttonRef.current) return;

    const rect = buttonRef.current.getBoundingClientRect();
    const x: number = e.clientX - rect.left;
    const y: number = e.clientY - rect.top;

    const ripple: Ripple = { id: Date.now(), x, y };
    setRipples(prev => [...prev, ripple]);

    setTimeout(() => {
      setRipples(prev => prev.filter(r => r.id !== ripple.id));
    }, 800);
    onClick(e)
    console.log('Clearing all items...');
  };

  return (
    <>
      <button
        ref={buttonRef}
        onClick={handleClick}
        className="relative flex items-center gap-3 px-4 py-2 overflow-hidden
          bg-gradient-to-r from-red-500/20 to-red-700/20 cursor-pointer
          hover:from-red-500/30 hover:to-red-700/30
          border border-red-500/40 hover:border-red-400/60
          text-red-400 hover:text-red-500 font-semibold text-xs
          rounded-md backdrop-blur-xl
          shadow-lg hover:shadow-xl hover:shadow-red-500/20
          transition-all duration-300 hover:-translate-y-1 hover:scale-105
          active:scale-95"
      >
        {ripples.map((ripple: Ripple) => (
          <div
            key={ripple.id}
            className="absolute pointer-events-none w-2 h-2 rounded-full bg-gradient-to-r from-red-400/60 via-red-300/40 to-red-500/60"
            style={{
              left: ripple.x,
              top: ripple.y,
              transform: 'translate(-50%, -50%)',
              animation: 'rippleExpand 0.8s ease-out forwards'
            }}
          />
        ))}

        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />

        <X className="w-4 h-4 hover:rotate-90 transition-transform duration-300 relative z-10" />
        <span className="relative z-10">{label}</span>
      </button>
    </>
  );
}

export default RippleButton;