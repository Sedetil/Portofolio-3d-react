import { lazy, Suspense, useEffect, useRef, useState } from "react";
import PageLoader from "../components/PageLoader";
import Homeinfo from "../components/HomeInfo";

import sakura from "../assets/sakura.m4a";
import { soundoff, soundon } from "../assets/icons";

// three.js and the 3D models load separately so the intro shows right away
const HomeScene = lazy(() => import("../components/HomeScene"));

const Home = () => {
  const audioRef = useRef(null);
  const [isRotating, setIsRotating] = useState(false);
  const [currentStage, setCurrentStage] = useState(1);
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);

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
    <section className="w-full h-screen relative">
      <div className="absolute top-28 left-0 right-0 z-10 flex items-center justify-center">
        {currentStage && <Homeinfo currentStage={currentStage} />}
      </div>

      <Suspense fallback={<PageLoader />}>
        <HomeScene
          isRotating={isRotating}
          setIsRotating={setIsRotating}
          setCurrentStage={setCurrentStage}
        />
      </Suspense>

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
