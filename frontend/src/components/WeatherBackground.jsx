import React, { useEffect, useState } from 'react';

export default function WeatherBackground({ type }) {
  const [drops, setDrops] = useState([]);
  const [waterDrops, setWaterDrops] = useState([]);
  const [stars, setStars] = useState([]);

  useEffect(() => {
    // Generate rain particles
    if (type === 'RAIN' || type === 'STORM') {
      const count = type === 'STORM' ? 120 : 60;
      const rainDrops = Array.from({ length: count }).map((_, idx) => ({
        id: idx,
        left: `${Math.random() * 100}%`,
        delay: `${Math.random() * 2}s`,
        duration: type === 'STORM' ? `${0.5 + Math.random() * 0.4}s` : `${0.8 + Math.random() * 0.5}s`,
        opacity: 0.3 + Math.random() * 0.6
      }));
      setDrops(rainDrops);

      const glassDrops = Array.from({ length: 25 }).map((_, idx) => ({
        id: idx,
        left: `${Math.random() * 100}%`,
        top: `${Math.random() * 100}%`,
        delay: `${Math.random() * 8}s`,
        scale: 0.5 + Math.random() * 0.8
      }));
      setWaterDrops(glassDrops);
    } else {
      setDrops([]);
      setWaterDrops([]);
    }

    // Generate night stars
    if (type === 'NIGHT') {
      const starCount = 80;
      const nightStars = Array.from({ length: starCount }).map((_, idx) => ({
        id: idx,
        left: `${Math.random() * 100}%`,
        top: `${Math.random() * 80}%`,
        size: `${1 + Math.random() * 2}px`,
        delay: `${Math.random() * 5}s`,
        duration: `${2 + Math.random() * 3}s`
      }));
      setStars(nightStars);
    } else {
      setStars([]);
    }
  }, [type]);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none w-full h-full select-none z-0">
      
      {/* 1. SUNNY THEME */}
      {type === 'SUNNY' && (
        <>
          <div className="sun-flare" />
          <div className="absolute inset-0 bg-gradient-to-b from-sky-100 via-sky-50/50 to-transparent" />
          {/* Floating light particles */}
          <div className="absolute inset-0">
            {Array.from({ length: 20 }).map((_, idx) => (
              <div
                key={idx}
                className="absolute rounded-full bg-amber-400/40"
                style={{
                  width: `${4 + Math.random() * 8}px`,
                  height: `${4 + Math.random() * 8}px`,
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  filter: 'blur(1px)',
                  animation: `fall ${6 + Math.random() * 8}s linear infinite`,
                  animationDelay: `${Math.random() * 5}s`
                }}
              />
            ))}
          </div>
        </>
      )}

      {/* 2. RAIN THEME */}
      {type === 'RAIN' && (
        <>
          <div className="absolute inset-0 bg-gradient-to-b from-slate-300 via-slate-100/60 to-transparent" />
          <div className="rain-container">
            {drops.map((drop) => (
              <div
                key={drop.id}
                className="rain-drop"
                style={{
                  left: drop.left,
                  animationDelay: drop.delay,
                  animationDuration: drop.duration,
                  opacity: drop.opacity
                }}
              />
            ))}
          </div>
          <div className="wet-glass">
            {waterDrops.map((wd) => (
              <div
                key={wd.id}
                className="water-droplet"
                style={{
                  left: wd.left,
                  top: wd.top,
                  animationDelay: wd.delay,
                  transform: `scale(${wd.scale})`
                }}
              />
            ))}
          </div>
        </>
      )}

      {/* 3. STORM THEME */}
      {type === 'STORM' && (
        <>
          <div className="absolute inset-0 bg-gradient-to-b from-slate-400 via-slate-200 to-slate-50" />
          <div className="lightning-flash animate-lightning" />
          <div className="rain-container">
            {drops.map((drop) => (
              <div
                key={drop.id}
                className="rain-drop"
                style={{
                  left: drop.left,
                  animationDelay: drop.delay,
                  animationDuration: drop.duration,
                  opacity: drop.opacity,
                  // Skew rain streaks for wind effect
                  transform: 'rotate(15deg) translateY(-120px)'
                }}
              />
            ))}
          </div>
          <div className="wet-glass">
            {waterDrops.map((wd) => (
              <div
                key={wd.id}
                className="water-droplet animate-pulse"
                style={{
                  left: wd.left,
                  top: wd.top,
                  animationDelay: wd.delay,
                  transform: `scale(${wd.scale})`
                }}
              />
            ))}
          </div>
        </>
      )}

      {/* 4. CLOUDY THEME */}
      {type === 'CLOUDY' && (
        <>
          <div className="absolute inset-0 bg-gradient-to-b from-slate-200 via-slate-50 to-transparent" />
          <div className="absolute top-12 left-0 right-0 h-40 bg-gradient-to-b from-slate-300/30 to-transparent blur-md pointer-events-none" />
          {/* Drifting Clouds */}
          <div className="absolute inset-0 opacity-80">
            {Array.from({ length: 8 }).map((_, idx) => (
              <svg
                key={idx}
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                stroke="none"
                className="absolute text-white filter drop-shadow-lg"
                style={{
                  width: `${150 + Math.random() * 200}px`,
                  height: 'auto',
                  left: `${-20 + Math.random() * 100}%`,
                  top: `${5 + Math.random() * 25}%`,
                  opacity: 0.7 + Math.random() * 0.3,
                  animation: `fogDrift ${40 + Math.random() * 60}s linear infinite alternate`
                }}
              >
                <path d="M17.5 19c1.93 0 3.5-1.57 3.5-3.5c0-1.78-1.33-3.25-3.05-3.47A5.5 5.5 0 0 0 7.5 8c-1.3 0-2.5.45-3.44 1.2A3.5 3.5 0 0 0 4 16c0 1.93 1.57 3.5 3.5 3.5h10Z" />
              </svg>
            ))}
          </div>
        </>
      )}

      {/* 5. FOGGY THEME */}
      {type === 'FOGGY' && (
        <>
          <div className="absolute inset-0 bg-gradient-to-b from-slate-100 via-slate-50 to-white" />
          <div className="fog-layer" />
          <div className="absolute inset-0 bg-white/40 backdrop-blur-[2px]" />
        </>
      )}

      {/* 6. NIGHT THEME */}
      {type === 'NIGHT' && (
        <>
          <div className="absolute inset-0 bg-gradient-to-b from-indigo-900 via-indigo-800 to-indigo-900 opacity-60 mix-blend-multiply" />
          {/* Stars Twinkling */}
          <div className="absolute inset-0">
            {stars.map((star) => (
              <div
                key={star.id}
                className="absolute rounded-full bg-white animate-pulse"
                style={{
                  left: star.left,
                  top: star.top,
                  width: star.size,
                  height: star.size,
                  animationDelay: star.delay,
                  animationDuration: star.duration
                }}
              />
            ))}
          </div>
          {/* Moon crescent */}
          <div className="absolute top-24 right-24 w-12 h-12 rounded-full shadow-[10px_-10px_0_0_#f8fafc] opacity-80 filter drop-shadow-[0_0_12px_rgba(255,255,255,0.4)]" />
        </>
      )}

    </div>
  );
}
