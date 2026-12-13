import { useMemo } from "react";

// Lightweight confetti burst, no library. Re-mounts when `burst` changes.
export default function Confetti({ burst }) {
  const pieces = useMemo(() => {
    if (!burst) return [];
    const colors = ["#c96f4a", "#7a9e6e", "#e3b505", "#b56576", "#6d8ea0"];
    return Array.from({ length: 60 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 0.25,
      duration: 1.6 + Math.random() * 1.2,
      size: 6 + Math.random() * 7,
      color: colors[i % colors.length],
      rotate: Math.random() * 360,
      round: Math.random() > 0.5,
    }));
  }, [burst]);

  if (!burst) return null;
  return (
    <div className="confetti" key={burst} aria-hidden="true">
      {pieces.map((p) => (
        <span
          key={p.id}
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size * (p.round ? 1 : 0.45),
            background: p.color,
            borderRadius: p.round ? "50%" : "2px",
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            transform: `rotate(${p.rotate}deg)`,
          }}
        />
      ))}
    </div>
  );
}
