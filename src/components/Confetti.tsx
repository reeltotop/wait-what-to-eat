import type { CSSProperties } from "react";

interface ConfettiStyle extends CSSProperties {
  "--confetti-x": string;
  "--confetti-delay": string;
  "--confetti-duration": string;
  "--confetti-rotate": string;
  "--confetti-color": string;
}

const colors = ["#FF6B35", "#FFD166", "#4CAF50", "#222222", "#FF9F7A"];

export default function Confetti() {
  return (
    <div aria-hidden="true" className="confetti-layer">
      {Array.from({ length: 28 }, (_, index) => {
        const style: ConfettiStyle = {
          "--confetti-x": `${(index * 37) % 100}vw`,
          "--confetti-delay": `${(index % 7) * 0.045}s`,
          "--confetti-duration": `${1.2 + (index % 5) * 0.12}s`,
          "--confetti-rotate": `${180 + (index % 6) * 75}deg`,
          "--confetti-color": colors[index % colors.length],
        };
        return <span className="confetti-piece" key={index} style={style} />;
      })}
    </div>
  );
}
