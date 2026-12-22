import React, { useEffect, useId, useMemo, useRef, useState } from "react";

export interface TextLoopProps {
  text: string;
  shape?: "wave" | "line" | "arch";
  speed?: number;
  direction?: "forward" | "reverse";
  separator?: string;
  curviness?: number;
  tilt?: number;
  fontSize?: number;
  fontWeight?: number | string;
  letterSpacing?: number;
  uppercase?: boolean;
  ribbon?: boolean;
  ribbonColor?: string;
  ribbonWidth?: number;
  textColor?: string;
  edgeFade?: number;
  cross?: boolean;
  crossAngle?: number;
  draggable?: boolean;
  scrollBoost?: number;
  outline?: boolean;
  pauseOnHover?: boolean;
  className?: string;
}

const TextLoop: React.FC<TextLoopProps> = ({
  text,
  shape = "wave",
  speed = 90,
  direction = "forward",
  separator = "✦",
  curviness = 90,
  tilt = 0,
  fontSize = 46,
  fontWeight = 800,
  letterSpacing = 2,
  uppercase = false,
  ribbon = false,
  ribbonColor = "#09090b",
  ribbonWidth = 86,
  textColor = "#06b6d4",
  edgeFade = 0,
  cross = false,
  crossAngle = 16,
  draggable = false,
  scrollBoost = 0,
  outline = false,
  pauseOnHover = false,
  className = "",
}) => {
  const uid = useId().replace(/:/g, "");
  const pathId = `textloop-path-${uid}`;
  const maskId = `textloop-mask-${uid}`;

  const [isHovered, setIsHovered] = useState(false);
  const offsetRef = useRef(0);
  const textPathARef = useRef<SVGTextPathElement | null>(null);
  const textPathBRef = useRef<SVGTextPathElement | null>(null);
  const dragRef = useRef<{ active: boolean; startX: number; lastX: number }>({
    active: false,
    startX: 0,
    lastX: 0,
  });
  const scrollBoostRef = useRef(0);

  const applyOffset = (val: number) => {
    const str = `${val}%`;
    if (textPathARef.current) textPathARef.current.setAttribute("startOffset", str);
    if (textPathBRef.current) textPathBRef.current.setAttribute("startOffset", str);
  };

  const displayText = useMemo(() => {
    const base = uppercase ? text.toUpperCase() : text;
    const sep = separator ? ` ${separator} ` : " ";
    return Array.from({ length: 8 }, () => base).join(sep) + sep;
  }, [text, uppercase, separator]);

  // Build SVG path based on shape and curviness
  const svgWidth = 1440;
  const amp = Math.max(0, Math.min(120, curviness * 0.45));
  const svgHeight = Math.max(ribbonWidth + 40, amp * 2 + fontSize * 2 + 40);
  const midY = svgHeight / 2;

  const pathD = useMemo(() => {
    if (shape === "line") {
      return `M -200 ${midY} L ${svgWidth + 200} ${midY}`;
    }
    if (shape === "arch") {
      return `M -200 ${midY + amp * 0.5} Q ${svgWidth / 2} ${midY - amp * 1.3} ${svgWidth + 200} ${midY + amp * 0.5}`;
    }
    // Smooth continuous wave across extended width
    const seg = 360;
    let d = `M -360 ${midY}`;
    for (let x = -360; x < svgWidth + 360; x += seg) {
      const x1 = x + seg * 0.5;
      const x2 = x + seg;
      const dir = ((x / seg) % 2 === 0 ? -1 : 1);
      d += ` Q ${x1} ${midY + dir * amp} ${x2} ${midY}`;
    }
    return d;
  }, [shape, midY, amp, svgWidth]);

  useEffect(() => {
    if (!scrollBoost) return;
    let lastY = window.scrollY;
    const onScroll = () => {
      const dy = Math.abs(window.scrollY - lastY);
      lastY = window.scrollY;
      scrollBoostRef.current = Math.min(400, scrollBoostRef.current + dy * scrollBoost * 0.15);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [scrollBoost]);

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const paused = pauseOnHover && isHovered;
      if (!paused && !dragRef.current.active) {
        const boost = scrollBoostRef.current;
        scrollBoostRef.current *= 0.92;
        const effectiveSpeed = (speed + boost) * 0.004;
        const sign = direction === "reverse" ? 1 : -1;
        offsetRef.current = (offsetRef.current + sign * effectiveSpeed * dt * 10) % 50;
        if (offsetRef.current > 0) offsetRef.current -= 50;
        applyOffset(offsetRef.current);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [speed, direction, pauseOnHover, isHovered]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggable) return;
    dragRef.current = { active: true, startX: e.clientX, lastX: e.clientX };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggable || !dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.lastX;
    dragRef.current.lastX = e.clientX;
    offsetRef.current = (offsetRef.current + dx * 0.05) % 50;
    if (offsetRef.current > 0) offsetRef.current -= 50;
    applyOffset(offsetRef.current);
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const renderRibbonSvg = (
    angleOffset = 0,
    keySuffix = "",
    tpRef?: React.RefObject<SVGTextPathElement | null>
  ) => (
    <svg
      key={keySuffix}
      viewBox={`0 0 ${svgWidth} ${svgHeight}`}
      preserveAspectRatio="xMidYMid slice"
      className="w-full h-auto block select-none overflow-visible"
      style={{
        transform: tilt + angleOffset !== 0 ? `rotate(${tilt + angleOffset}deg)` : undefined,
      }}
    >
      <defs>
        <path id={`${pathId}${keySuffix}`} d={pathD} fill="none" />
        {edgeFade > 0 && (
          <linearGradient id={`${maskId}-grad${keySuffix}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="black" />
            <stop offset={`${Math.min(45, edgeFade)}%`} stopColor="white" />
            <stop offset={`${100 - Math.min(45, edgeFade)}%`} stopColor="white" />
            <stop offset="100%" stopColor="black" />
          </linearGradient>
        )}
        {edgeFade > 0 && (
          <mask id={`${maskId}${keySuffix}`}>
            <rect width={svgWidth} height={svgHeight} fill={`url(#${maskId}-grad${keySuffix})`} />
          </mask>
        )}
      </defs>

      <g mask={edgeFade > 0 ? `url(#${maskId}${keySuffix})` : undefined}>
        {ribbon && (
          <use
            href={`#${pathId}${keySuffix}`}
            stroke={ribbonColor}
            strokeWidth={ribbonWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        )}
        <text
          fill={outline ? "none" : textColor}
          stroke={outline ? textColor : "none"}
          strokeWidth={outline ? 1.5 : 0}
          fontSize={fontSize}
          fontWeight={fontWeight}
          letterSpacing={letterSpacing}
          dominantBaseline="central"
          className="font-sans"
        >
          <textPath
            ref={tpRef}
            href={`#${pathId}${keySuffix}`}
            startOffset="0%"
          >
            {displayText}
          </textPath>
        </text>
      </g>
    </svg>
  );

  return (
    <div
      className={`relative w-full overflow-hidden ${draggable ? "cursor-grab active:cursor-grabbing" : ""} ${className}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {cross ? (
        <div className="relative">
          {renderRibbonSvg(crossAngle, "-a", textPathARef)}
          <div className="absolute inset-0 flex items-center">
            {renderRibbonSvg(-crossAngle, "-b", textPathBRef)}
          </div>
        </div>
      ) : (
        renderRibbonSvg(0, "", textPathARef)
      )}
    </div>
  );
};

export default TextLoop;
