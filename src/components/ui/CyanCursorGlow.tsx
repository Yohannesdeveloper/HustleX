import React, { useEffect, useRef } from "react";
import { useAppSelector } from "../../store/hooks";

export const CyanCursorGlow: React.FC = () => {
  const darkMode = useAppSelector((s) => s.theme.darkMode);
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia?.("(pointer: coarse)").matches) return;

    const color = darkMode ? "rgba(34, 211, 238, 0.14)" : "rgba(6, 182, 212, 0.11)";
    let rafId = 0;
    let lastX = -600;
    let lastY = -600;

    const update = () => {
      rafId = 0;
      if (glowRef.current) {
        glowRef.current.style.background = `radial-gradient(520px circle at ${lastX}px ${lastY}px, ${color}, transparent 80%)`;
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      lastX = e.clientX;
      lastY = e.clientY;
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    const handleMouseLeave = () => {
      lastX = -600;
      lastY = -600;
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [darkMode]);

  return (
    <div
      ref={glowRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 hidden sm:block"
    />
  );
};
