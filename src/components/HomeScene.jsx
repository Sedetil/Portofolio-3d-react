import { Suspense, useCallback, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import Loader from "./Loader";

import Island from "../models/Island";
import Sky from "../models/Sky";
import Bird from "../models/Bird";
import Plane from "../models/Plane";

// Effects inside a Suspense boundary only run once its content is shown,
// so this reports when the sky and island have finished loading.
const OnReady = ({ onReady }) => {
  useEffect(() => {
    onReady();
  }, [onReady]);

  return null;
};

const HomeScene = ({ isRotating, setIsRotating, setCurrentStage }) => {
  const [isIslandReady, setIsIslandReady] = useState(false);
  const handleIslandReady = useCallback(() => setIsIslandReady(true), []);

  const adjustIslandForScreenSize = () => {
    let screenScale = null;
    let screenPosition = [0, -6.5, -43];
    let rotation = [0.1, 4.7, 0];

    if (window.innerWidth < 768) {
      screenScale = [0.9, 0.9, 0.9];
    } else {
      screenScale = [1, 1, 1];
    }

    return [screenScale, screenPosition, rotation];
  };

  const adjustPlaneForScreenSize = () => {
    let screenScale, screenPosition;

    if (window.innerWidth < 768) {
      screenScale = [1.5, 1.5, 1.5];
      screenPosition = [0, -1.5, 0];
    } else {
      screenScale = [3, 3, 3];
      screenPosition = [0, -4, -4];
    }

    return [screenScale, screenPosition];
  };

  const [islandScale, islandPosition, islandRotation] =
    adjustIslandForScreenSize();
  const [planeScale, planePosition] = adjustPlaneForScreenSize();

  return (
    <Canvas
      className={`w-full h-screen bg-transparent touch-none select-none ${
        isRotating ? "cursor-grabbing" : "cursor-grab"
      }`}
      camera={{ near: 0.1, for: 1000 }}
      dpr={[1, 1.5]}
    >
      <directionalLight position={[1, 1, 1]} intensity={2} />
      <ambientLight intensity={0.5} />
      <hemisphereLight
        skyColor="#b1e1ff"
        groundColor="#000000"
        intensity={1}
      />

      <Suspense fallback={<Loader />}>
        <Sky isRotating={isRotating} />
        <Island
          position={islandPosition}
          scale={islandScale}
          rotation={islandRotation}
          isRotating={isRotating}
          setIsRotating={setIsRotating}
          setCurrentStage={setCurrentStage}
        />
        <OnReady onReady={handleIslandReady} />
      </Suspense>

      {/* The heaviest models: downloaded only after the island is visible */}
      {isIslandReady && (
        <>
          <Suspense fallback={null}>
            <Plane
              isRotating={isRotating}
              scale={planeScale}
              position={planePosition}
              rotation={[0, 20, 0]}
            />
          </Suspense>
          <Suspense fallback={null}>
            <Bird />
          </Suspense>
        </>
      )}
    </Canvas>
  );
};

export default HomeScene;
