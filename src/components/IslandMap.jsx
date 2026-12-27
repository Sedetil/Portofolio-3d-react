import { memo, useEffect, useRef, useState } from "react";
import {
  CAMP, COFFEE, COOP, GATE, HOUSES, LANE, LIGHTHOUSE, PALMS, PIER, PITCH, PLACES, ROADS, TREES, coast,
} from "../world/layout";
import { playEffect } from "../world/sounds";

const VIEW = { width: 144, height: 128 };
const LANDMARKS = [
  { name: "Siger Gate", ...GATE }, { name: "Village", x: 0, z: HOUSES[1].z }, { name: "Lighthouse", ...LIGHTHOUSE },
  { name: "Football", ...PITCH }, { name: "Bowling", ...LANE }, { name: "Coffee farm", ...COFFEE },
  { name: "Camp", ...CAMP }, { name: "Chickens", ...COOP }, { name: "Pier", x: PIER.x, z: PIER.z + 2 },
];

const toPath = (points) => points.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.z.toFixed(1)}`).join("");
const outline = (ratio) =>
  `${toPath(
    Array.from({ length: 90 }, (_, i) => {
      const angle = (i / 90) * Math.PI * 2;
      return { x: Math.cos(angle) * coast(angle) * ratio, z: Math.sin(angle) * coast(angle) * ratio };
    })
  )}Z`;
const SAND = outline(1);
const GRASS = outline(0.87);
const ROAD_PATHS = ROADS.map(toPath);

// Moves on its own layer, so the map below is not drawn again on every frame
const CarMarker = ({ game, isLarge }) => {
  const ref = useRef();

  useEffect(() => {
    let frame;
    const follow = () => {
      if (!ref.current) return;
      const { x, z, heading } = game.car;
      ref.current.style.transform =
        `translate(${(x / VIEW.width) * 100}%, ${(z / VIEW.height) * 100}%) rotate(${180 - (heading * 180) / Math.PI}deg)`;
      frame = requestAnimationFrame(follow);
    };
    follow();
    return () => cancelAnimationFrame(frame);
  }, [game]);

  return (
    <div ref={ref} className="absolute inset-0 flex items-center justify-center will-change-transform">
      <svg viewBox="-6 -9 12 16" className={isLarge ? "w-5" : "w-3"}>
        <path d="M0 -7.5 L5 5.5 L0 2.8 L-5 5.5Z" fill="#e02b2b" stroke="#fff" strokeWidth="1.4" />
      </svg>
    </div>
  );
};

// coinCount is only here to draw the coins again when one is taken
const Drawing = memo(({ game, isLarge }) => {
  return (
    <svg viewBox={`${-VIEW.width / 2} ${-VIEW.height / 2} ${VIEW.width} ${VIEW.height}`} className="block w-full">
      <path d={SAND} fill="#ffe0a8" />
      <path d={GRASS} fill="#93d67c" />
      <rect x={PIER.x - 2} y={PIER.z - 2} width="4" height="11" fill="#a97549" />
      <rect x={PITCH.x - PITCH.width / 2} y={PITCH.z - PITCH.depth / 2} width={PITCH.width} height={PITCH.depth} fill="#6fbf58" stroke="#fff" strokeWidth="0.6" />
      <rect x={LANE.x - LANE.width / 2} y={LANE.z - LANE.depth / 2} width={LANE.width} height={LANE.depth} fill="#e0a868" />
      {ROAD_PATHS.map((d) => <path key={d} d={d} fill="none" stroke="#fff3dc" strokeWidth="3.6" strokeLinecap="round" />)}
      {[...PALMS, ...TREES].map(({ x, z }) => <circle key={`${x},${z}`} cx={x} cy={z} r="1.5" fill="#4b9d68" />)}
      {game.coins.map((coin) => !coin.isTaken && (
        <circle key={`${coin.x},${coin.z}`} cx={coin.x} cy={coin.z} r={isLarge ? 1.1 : 1.6} fill="#ffb800" stroke="#fff" strokeWidth="0.4" />
      ))}
      {isLarge && LANDMARKS.map(({ name, x, z }) => (
        <text key={name} x={x} y={z + 1} textAnchor="middle" fontSize="3.4" fontWeight="600" fill="#3d3358" stroke="#fff" strokeWidth="0.9" paintOrder="stroke">
          {name}
        </text>
      ))}
      {PLACES.map(({ slug, x, z, color }, i) => (
        <g key={slug}>
          <circle cx={x} cy={z} r={isLarge ? 3.4 : 4.6} fill={color} stroke="#fff" strokeWidth="1.1" />
          {isLarge && <text x={x} y={z + 1.4} textAnchor="middle" fontSize="4" fontWeight="700" fill="#fff">{i + 1}</text>}
        </g>
      ))}
    </svg>
  );
});
Drawing.displayName = "Drawing";

const MapView = ({ game, coinCount, isLarge, className = "" }) => (
  <div className={`relative overflow-hidden ${className}`} aria-hidden="true">
    <Drawing game={game} coinCount={coinCount} isLarge={isLarge} />
    <CarMarker game={game} isLarge={isLarge} />
  </div>
);

// Small map in the corner; opens into a large one that can send the car anywhere
const IslandMap = ({ game, titles, coinCount, onJump }) => {
  const [isOpen, setIsOpen] = useState(false);
  const closeRef = useRef();
  const openRef = useRef();
  // Only for keyboard users: after a click, Enter should open the project instead
  const shouldRefocus = useRef(false);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
      if (e.code === "KeyM") setIsOpen((value) => !value);
      if (e.code === "Escape") {
        shouldRefocus.current = true;
        setIsOpen(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    playEffect("open");
    return () => playEffect("close");
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const opener = openRef.current;
    shouldRefocus.current = false;
    closeRef.current.focus();
    return () => shouldRefocus.current && opener?.focus({ preventScroll: true });
  }, [isOpen]);

  return (
    <>
      <button
        ref={openRef}
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Open the island map"
        className="absolute bottom-14 left-3 w-28 sm:w-40 rounded-xl bg-[#6fc7d6] p-1 shadow-md border-2 border-white [@media(max-height:480px)]:w-24"
      >
        <MapView game={game} coinCount={coinCount} />
        <span className="block pb-0.5 text-xs font-semibold text-slate-900">
          Coins {coinCount}/{game.coins.length}
        </span>
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-20 flex items-center justify-center bg-slate-900/50 p-4 touch-auto"
          onClick={(e) => e.target === e.currentTarget && setIsOpen(false)}
        >
          <div role="dialog" aria-modal="true" aria-label="Island map" className="max-h-full w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-4 shadow-xl">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">Island map</h2>
              <button
                ref={closeRef}
                type="button"
                onClick={(e) => {
                  // Keyboard presses report a click count of 0
                  shouldRefocus.current = e.detail === 0;
                  setIsOpen(false);
                }}
                className="rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-semibold text-slate-700"
              >
                Close
              </button>
            </div>
            <div className="flex flex-col gap-4 md:flex-row">
              <MapView game={game} coinCount={coinCount} isLarge className="w-full self-start rounded-xl bg-[#6fc7d6] md:w-3/5" />
              <div className="md:w-2/5">
                <p className="mb-2 text-sm text-slate-600">Pick a place and the car goes there.</p>
                <ul className="grid grid-cols-2 gap-2 md:grid-cols-1">
                  {PLACES.map((place, i) => (
                    <li key={place.slug}>
                      <button
                        type="button"
                        onClick={() => {
                          onJump(place);
                          setIsOpen(false);
                        }}
                        className="flex w-full items-center gap-2 rounded-lg bg-slate-100 px-2.5 py-2 text-left text-sm font-medium text-slate-800 hover:bg-slate-200"
                      >
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white" style={{ backgroundColor: place.color }}>
                          {i + 1}
                        </span>
                        {titles[place.slug]}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default IslandMap;
