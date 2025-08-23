"use client";

import { useState, useRef, MouseEvent } from "react";
import { LucideIcon } from "lucide-react";

interface Ripple {
  id: number;
  x: number;
  y: number;
}

interface RippleButtonProps {
  label: string;
  onClick: (e: MouseEvent<HTMLButtonElement>) => void;
  icon?: LucideIcon;
  color?: "red" | "blue" | "green" | "gray";
}

const RippleButton = ({
  label,
  onClick,
  icon: Icon,
  color = "red",
}: RippleButtonProps) => {
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const handleClick = (e: MouseEvent<HTMLButtonElement>): void => {
    if (!buttonRef.current) return;

    const rect = buttonRef.current.getBoundingClientRect();
    const x: number = e.clientX - rect.left;
    const y: number = e.clientY - rect.top;

    const ripple: Ripple = { id: Date.now(), x, y };
    setRipples((prev) => [...prev, ripple]);

    setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== ripple.id));
    }, 800);

    onClick(e);
  };

  const colorVariants: Record<string, string> = {
    red: `
    from-red-50 to-red-100 border-red-200 text-red-800
    dark:from-red-600/30 dark:to-red-800/40 dark:border-red-600/50
    dark:text-red-200
  `,
    blue: `
    from-blue-50 to-blue-100 border-blue-200 text-blue-800
    dark:from-blue-600/30 dark:to-blue-800/40 dark:border-blue-600/50
    dark:text-blue-200
  `,
    green: `
    from-green-50 to-green-100 border-green-200 text-green-800
    dark:from-green-600/30 dark:to-green-800/40 dark:border-green-600/50
    dark:text-green-200
  `,
    gray: `
    from-gray-50 to-gray-100 border-gray-200 text-gray-800
    dark:from-gray-600/30 dark:to-gray-800/40 dark:border-gray-600/50
    dark:text-gray-200
  `,
  };

  return (
    <button
      ref={buttonRef}
      onClick={handleClick}
      className={`relative flex items-center gap-3 px-4 py-2 overflow-hidden cursor-pointer
        bg-gradient-to-r ${colorVariants[color]}
        font-semibold text-xs rounded-md backdrop-blur-xl
        shadow-lg hover:shadow-xl transition-all duration-300 active:scale-95`}
    >
      {ripples.map((ripple: Ripple) => (
        <div
          key={ripple.id}
          className="absolute pointer-events-none w-2 h-2 rounded-full bg-white/40"
          style={{
            left: ripple.x,
            top: ripple.y,
            transform: "translate(-50%, -50%)",
            animation: "rippleExpand 0.8s ease-out forwards",
          }}
        />
      ))}

      {Icon && <Icon className="w-4 h-4 relative z-10" />}
      <span className="relative z-10">{label}</span>
    </button>
  );
};

export default RippleButton;
