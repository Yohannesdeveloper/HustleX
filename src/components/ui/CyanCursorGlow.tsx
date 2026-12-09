import React, { useEffect } from "react";
import { motion, useMotionTemplate, useMotionValue, useSpring } from "framer-motion";
import { useAppSelector } from "../../store/hooks";

export const CyanCursorGlow: React.FC = () => {
  const darkMode = useAppSelector((s) => s.theme.darkMode);
  const rawX = useMotionValue(-600);
  const rawY = useMotionValue(-600);

  const mouseX = useSpring(rawX, { stiffness: 280, damping: 28, mass: 0.4 });
  const mouseY = useSpring(rawY, { stiffness: 280, damping: 28, mass: 0.4 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      rawX.set(e.clientX);
      rawY.set(e.clientY);
    };

    const handleMouseLeave = () => {
      rawX.set(-600);
      rawY.set(-600);
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [rawX, rawY]);

  const background = useMotionTemplate`radial-gradient(520px circle at ${mouseX}px ${mouseY}px, ${
    darkMode ? "rgba(34, 211, 238, 0.14)" : "rgba(6, 182, 212, 0.11)"
  }, transparent 80%)`;

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 hidden sm:block"
      style={{ background }}
    />
  );
};
