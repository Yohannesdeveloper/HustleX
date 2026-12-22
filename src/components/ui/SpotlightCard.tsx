import React, { useRef } from "react";

interface SpotlightCardProps {
  children: React.ReactNode;
  className?: string;
  darkMode: boolean;
  onClick?: () => void;
  spotlightColor?: string;
}

export const SpotlightCard: React.FC<SpotlightCardProps> = ({
  children,
  className = "",
  darkMode,
  onClick,
  spotlightColor,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  const glowColor =
    spotlightColor ||
    (darkMode ? "rgba(34, 211, 238, 0.16)" : "rgba(6, 182, 212, 0.12)");

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current || !overlayRef.current) return;
    const { left, top } = cardRef.current.getBoundingClientRect();
    const x = e.clientX - left;
    const y = e.clientY - top;
    overlayRef.current.style.background = `radial-gradient(320px circle at ${x}px ${y}px, ${glowColor}, transparent 80%)`;
  };

  const handleMouseLeave = () => {
    if (!overlayRef.current) return;
    overlayRef.current.style.background = "none";
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      className={`group relative overflow-hidden rounded-2xl border transition-all duration-300 ${
        darkMode
          ? "bg-[#0c0c0f]/80 border-white/10 hover:border-cyan-400/45 shadow-[0_8px_30px_rgba(0,0,0,0.45)]"
          : "bg-white/90 border-slate-200/90 hover:border-cyan-500/50 shadow-[0_8px_30px_rgba(15,23,42,0.06)] hover:shadow-[0_16px_40px_rgba(6,182,212,0.12)]"
      } backdrop-blur-xl ${onClick ? "cursor-pointer" : ""} ${className}`}
    >
      <div
        ref={overlayRef}
        className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
};
