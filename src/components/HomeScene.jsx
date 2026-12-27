import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";

import { projects } from "../constants";
import Animals from "../world/Animals";
import Car from "../world/Car";
import LooseObjects from "../world/LooseObjects";
import Nature, { HORIZON } from "../world/Nature";
import Rewards from "../world/Rewards";
import Station from "../world/Station";
import { createGame, honk, jumpTo, nextStation, stepGame } from "../world/game";
import { PLACES } from "../world/layout";
import { carPosition } from "../world/materials";
import {
  areEffectsOn, loadEffects, playEffect, setEffectsOn, stopAmbience, unlockAudio, updateAmbience,
} from "../world/sounds";
import IslandMap from "./IslandMap";

const DRIVE_KEYS = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "KeyW", "KeyA", "KeyS", "KeyD"];
const STICK_RADIUS = 52;
const findProject = (slug) => projects.find((project) => project.slug === slug);

const STOP_INFO = {
  about: { title: "About me", text: "My skills and education", link: "/about", btnText: "Learn more" },
  statistic: { title: "Statistics", text: "Certificates and numbers", link: "/statistic", btnText: "See statistics" },
  contact: { title: "Contact", text: "Have a project in mind?", link: "/contact", btnText: "Let's talk" },
};
const describe = ({ slug }) => {
  const project = findProject(slug);
  if (!project) return STOP_INFO[slug];
  return {
    title: project.name,
    text: `${project.platform} · ${project.tech[0]}`,
    link: `/projects/${slug}`,
    btnText: "View project",
  };
};
const TITLES = Object.fromEntries(PLACES.map((place) => [place.slug, describe(place).title]));

// Kept outside React so the car is still where it was after visiting a project
let savedGame = null;

const Director = ({ game, isCompact, onNear, onStart, onEvent }) => {
  const sun = useRef();
  const lookAt = useRef(null);
  const reported = useRef({ near: null, hasStarted: false });
  const { camera, scene } = useThree();
  const goal = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    scene.add(sun.current.target);
  }, [scene]);

  useFrame((_, delta) => {
    stepGame(game, delta);
    updateAmbience(game);
    const { car } = game;

    if (game.hasStarted !== reported.current.hasStarted) {
      reported.current.hasStarted = game.hasStarted;
      onStart();
    }
    if (game.near !== reported.current.near) {
      reported.current.near = game.near;
      onNear(game.near && describe(game.near));
    }
    game.events.splice(0).forEach(onEvent);

    carPosition.value.set(car.x, car.y + 1, car.z);

    // A wide view of the island first, then the camera follows the car
    const isPortrait = camera.aspect < 0.8;
    const reach = isPortrait ? 1.4 : 1;
    const [height, back, targetY, ahead] = game.hasStarted
      ? game.near
        ? (isPortrait ? [12.5, 24, 4.2, -2.5] : [8.5, 18.5, 5.2, -2.5])
        : [9.5 * reach, 16.5 * reach, 1.6, -2.5]
      : isPortrait ? [11, 30, 5.5, -8] : [7.5, 19, 4.6, -6];
    goal.set(car.x + car.vx * 0.22, 0, car.z + car.vz * 0.16 + (game.near ? -1.5 : 0));
    const blend = lookAt.current ? 1 - Math.exp(-3.6 * delta) : 1;
    lookAt.current ??= new THREE.Vector3(goal.x, targetY, goal.z + ahead);
    camera.position.lerp(new THREE.Vector3(goal.x, height, goal.z + back), blend);
    lookAt.current.lerp(new THREE.Vector3(goal.x, targetY, goal.z + ahead), blend);
    camera.lookAt(lookAt.current);

    // The shadow area travels with the car, in steps so edges do not shimmer
    const sx = Math.round(car.x / 4) * 4;
    const sz = Math.round(car.z / 4) * 4 - 6;
    sun.current.position.set(sx - 26, 30, sz + 20);
    sun.current.target.position.set(sx, 0, sz);
  });

  const area = isCompact ? 26 : 34;
  return (
    <directionalLight
      ref={sun}
      castShadow
      color="#ffd2a1"
      intensity={3.1}
      shadow-mapSize={isCompact ? [1024, 1024] : [2048, 2048]}
      shadow-bias={-0.0004}
      shadow-normalBias={0.05}
    >
      <orthographicCamera attach="shadow-camera" args={[-area, area, area, -area, 1, 100]} />
    </directionalLight>
  );
};

// Arrow keys or WASD on a keyboard, a joystick wherever a finger or mouse drags
const useControls = ({ game, wrapperRef, stickRef, knobRef, onOpen, onHonk }) => {
  const handlers = useRef();
  handlers.current = { onOpen, onHonk };

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const { keys, stick } = game;
    let pointer = null;
    let start = null;

    const release = () => {
      pointer = null;
      stick.power = 0;
      stickRef.current.style.opacity = 0;
    };

    const handleKeyDown = (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (DRIVE_KEYS.includes(e.code)) {
        e.preventDefault();
        keys.add(e.code);
        game.hasStarted = true;
      } else if (e.code.startsWith("Shift")) {
        keys.add(e.code);
      } else if (e.code === "KeyH" && !e.repeat) {
        handlers.current.onHonk();
      } else if (e.code === "Enter" && !e.repeat && !e.target.closest("a, button")) {
        handlers.current.onOpen();
      }
    };
    const handleKeyUp = (e) => keys.delete(e.code);
    const handleBlur = () => {
      keys.clear();
      release();
    };

    const handlePointerDown = (e) => {
      // Follow one finger only
      if (pointer !== null || e.target.tagName !== "CANVAS") return;
      e.preventDefault();
      pointer = e.pointerId;
      start = [e.clientX, e.clientY];
      // Keep receiving moves when the finger slides over the navbar or info box
      e.target.setPointerCapture(e.pointerId);
    };
    const handlePointerMove = (e) => {
      if (e.pointerId !== pointer) return;
      const dx = e.clientX - start[0];
      const dy = e.clientY - start[1];
      const distance = Math.hypot(dx, dy);
      if (distance < 9 && stick.power === 0) return;
      const pull = Math.min(1, STICK_RADIUS / distance);
      stick.x = dx;
      stick.z = dy;
      stick.power = Math.max(0.15, Math.min(1, distance / STICK_RADIUS));
      game.hasStarted = true;
      stickRef.current.style.opacity = 1;
      stickRef.current.style.transform = `translate(${start[0]}px, ${start[1]}px)`;
      knobRef.current.style.transform = `translate(${dx * pull}px, ${dy * pull}px)`;
    };
    // Also runs on pointercancel, when the browser or system interrupts a touch
    const handlePointerEnd = (e) => {
      if (e.pointerId === pointer) release();
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("keyup", handleKeyUp);
    window.addEventListener("blur", handleBlur);
    wrapper.addEventListener("pointerdown", handlePointerDown);
    wrapper.addEventListener("pointermove", handlePointerMove);
    wrapper.addEventListener("pointerup", handlePointerEnd);
    wrapper.addEventListener("pointercancel", handlePointerEnd);
    return () => {
      keys.clear();
      stick.power = 0;
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("blur", handleBlur);
      wrapper.removeEventListener("pointerdown", handlePointerDown);
      wrapper.removeEventListener("pointermove", handlePointerMove);
      wrapper.removeEventListener("pointerup", handlePointerEnd);
      wrapper.removeEventListener("pointercancel", handlePointerEnd);
    };
  }, [game, wrapperRef, stickRef, knobRef]);
};

const HomeScene = ({ onNear, onStart }) => {
  const navigate = useNavigate();
  const [game] = useState(() => (savedGame ??= createGame()));
  const [isFontReady, setIsFontReady] = useState(false);
  const isCompact = window.innerWidth < 768;
  const [coinCount, setCoinCount] = useState(() => game.coins.filter(({ isTaken }) => isTaken).length);
  const [message, setMessage] = useState(null);
  const [dpr, setDpr] = useState(Math.min(window.devicePixelRatio, 1.5));
  const wrapperRef = useRef();
  const stickRef = useRef();
  const knobRef = useRef();

  const openPlace = (place) => navigate(describe(place).link);
  const handleEvent = ({ type, name, text, count, ...details }) => {
    if (type === "sound") {
      playEffect(name, details);
      return;
    }
    playEffect(type);
    if (type === "coin") setCoinCount(count);
    else setMessage({ text });
  };
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(null), 3000);
    return () => clearTimeout(timer);
  }, [message]);

  const handleHonk = () => honk(game);
  const [hasEffects, setHasEffects] = useState(areEffectsOn);
  const toggleEffects = () => {
    setEffectsOn(!hasEffects);
    setHasEffects(!hasEffects);
    playEffect("open");
  };
  useControls({
    game, wrapperRef, stickRef, knobRef,
    onOpen: () => game.near && openPlace(game.near),
    onHonk: handleHonk,
  });

  useEffect(() => {
    // A finger counts as a tap only when it lifts, so both ends are needed
    // Fetched once the island is up, so it never slows down the first view
    const timer = setTimeout(loadEffects, 2500);
    const gestures = ["keydown", "pointerdown", "pointerup", "touchend"];
    gestures.forEach((name) => document.addEventListener(name, unlockAudio, true));
    return () => {
      gestures.forEach((name) => document.removeEventListener(name, unlockAudio, true));
      clearTimeout(timer);
      stopAmbience();
    };
  }, []);

  useEffect(() => {
    let isMounted = true;
    document.fonts.load("700 58px 'Work Sans'").then(
      () => isMounted && setIsFontReady(true),
      () => {}
    );
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div ref={wrapperRef} className="w-full h-screen touch-none select-none">
      <Canvas shadows camera={{ near: 0.5, far: 400, fov: 48 }} dpr={dpr}>
        <PerformanceMonitor onDecline={() => setDpr(1)} />
        <fog attach="fog" args={[HORIZON, 55, 330]} />
        <hemisphereLight args={["#c3b8ff", "#e8a06c", 1.7]} />
        <Director game={game} isCompact={isCompact} onNear={onNear} onStart={onStart} onEvent={handleEvent} />
        <Nature />
        <Animals game={game} />
        <Rewards game={game} />
        <Car game={game} />
        <LooseObjects game={game} isFontReady={isFontReady} />
        {PLACES.map((station) => (
          <Station
            key={station.slug}
            station={station}
            title={TITLES[station.slug]}
            project={findProject(station.slug)}
            game={game}
            isFontReady={isFontReady}
            onSelect={openPlace}
          />
        ))}
      </Canvas>

      <div ref={stickRef} className="fixed left-0 top-0 opacity-0 pointer-events-none transition-opacity" aria-hidden="true">
        <div className="absolute -left-14 -top-14 w-28 h-28 rounded-full border-2 border-white bg-white/30" />
        <div ref={knobRef} className="absolute -left-6 -top-6 w-12 h-12 rounded-full bg-white shadow-lg" />
      </div>

      <p
        role="status"
        className={`absolute bottom-24 left-36 right-3 mx-auto sm:left-4 sm:right-4 w-fit rounded-lg bg-white px-5 py-2.5 font-semibold text-slate-900 shadow-md pointer-events-none ${message ? "" : "invisible"}`}
      >
        {message?.text}
      </p>

      <IslandMap
        game={game}
        titles={TITLES}
        coinCount={coinCount}
        onJump={(place) => jumpTo(game, place)}
      />

      <button
        type="button"
        onClick={toggleEffects}
        aria-pressed={hasEffects}
        className="absolute bottom-3 left-14 rounded-lg bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 shadow-md"
      >
        Effects {hasEffects ? "on" : "off"}
      </button>

      {/* Without focus staying on a clicked button, Enter keeps opening the project */}
      <div className="absolute bottom-3 right-3 flex gap-2" onMouseDown={(e) => e.preventDefault()}>
        <button
          type="button"
          onClick={handleHonk}
          className="rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-[#246fdd] shadow-md"
        >
          Honk
        </button>
        <button
          type="button"
          onClick={() => nextStation(game)}
          className="rounded-lg bg-[#246fdd] px-4 py-2.5 text-sm font-semibold text-white shadow-md"
        >
          Next project
        </button>
      </div>
    </div>
  );
};

export default HomeScene;
