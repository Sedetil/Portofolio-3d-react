import { lazy, Suspense, useEffect, useRef, useState } from "react";
import PageLoader from "../components/PageLoader";
import HomeInfo from "../components/HomeInfo";

import sakura from "../assets/sakura.m4a";
import { soundoff, soundon } from "../assets/icons";
import worldStatic from "../assets/images/world-static.webp";
import { canRender3D } from "../utils/canRender3D";

// three.js and the 3D models load separately so the intro shows right away
const HomeScene = lazy(() => import("../components/HomeScene"));

const Home = () => {
  const audioRef = useRef(null);
  const [show3D, setShow3D] = useState(null);
  const [nearPlace, setNearPlace] = useState(null);
  const [hasStarted, setHasStarted] = useState(false);
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);

  // The GPU check is slow enough to delay the intro, so it waits for first paint
  useEffect(() => {
    const timer = setTimeout(() => setShow3D(canRender3D()), 50);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isPlayingMusic) return;

    // Created on first play so the music is only downloaded when requested
    if (!audioRef.current) {
      audioRef.current = new Audio(sakura);
      audioRef.current.volume = 0.4;
      audioRef.current.loop = true;
    }
    const audio = audioRef.current;
    audio.play();

    return () => audio.pause();
  }, [isPlayingMusic]);

  return (
    <section className="w-full h-screen relative overflow-hidden bg-gradient-to-b from-[#a3a6f0] via-[#f9aab4] to-[#ffcfa6]">
      <div className="absolute top-28 left-0 right-0 z-10 flex items-center justify-center">
        {(nearPlace || !hasStarted) && <HomeInfo place={nearPlace} />}
      </div>

      {show3D === null && <PageLoader />}
      {show3D === true && (
        <Suspense fallback={<PageLoader />}>
          <HomeScene
            onNear={setNearPlace}
            onStart={() => setHasStarted(true)}
          />
        </Suspense>
      )}
      {show3D === false && (
        <img
          src={worldStatic}
          alt="A tropical island at sunset with a small car, a golden Siger gate, and a volcano on the horizon"
          className="w-full h-screen object-cover"
        />
      )}

      {show3D && !hasStarted && (
        <p className="absolute bottom-20 left-36 right-3 mx-auto sm:left-4 sm:right-4 w-fit rounded-lg bg-white px-4 py-2 text-center text-sm font-medium text-slate-600 pointer-events-none [@media(max-height:480px)]:hidden">
          <span className="[@media(pointer:coarse)]:hidden">Drive with the arrow keys or WASD, honk with H, open the map with M</span>
          <span className="hidden [@media(pointer:coarse)]:inline">Drag anywhere to drive</span>
        </p>
      )}

      <div className="absolute bottom-2 left-2">
        <img
          src={!isPlayingMusic ? soundoff : soundon}
          alt="sound"
          className="w-10 h-10 cursor-pointer object-contain"
          onClick={() => setIsPlayingMusic(!isPlayingMusic)}
        />
      </div>
    </section>
  );
};

export default Home;
