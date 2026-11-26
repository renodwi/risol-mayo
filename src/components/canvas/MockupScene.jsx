import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows } from '@react-three/drei';
import { FoldingBox3D } from './FoldingBox3D';
import { CameraRig } from './CameraRig';

/**
 * Scene WebGL utama yang menampung pencahayaan studio, bayangan lantai lembut,
 * kontrol kamera 360 derajat, dan model 3D mockup kemasan.
 */
export function MockupScene({
  stepFloatRef,
  isPlaying,
  cameraSyncVersion,
  showLabels,
  activeTheme,
}) {
  return (
    <div className="canvas-layer">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 16.2, 5.4], fov: 42, near: 0.1, far: 100 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={[activeTheme.bg]} />

        {/* Three-point studio lighting yang seimbang agar tekstur 1-6 dan #ffeccc akurat */}
        <ambientLight intensity={activeTheme.isDark ? 0.72 : 1.05} />
        <hemisphereLight
          args={['#ffffff', activeTheme.isDark ? '#1e293b' : '#e6d3ad', 0.45]}
        />

        <directionalLight
          position={[6, 10, 6]}
          intensity={0.95}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-near={1}
          shadow-camera-far={25}
          shadow-camera-left={-7}
          shadow-camera-right={7}
          shadow-camera-top={7}
          shadow-camera-bottom={-7}
          shadow-bias={-0.0005}
        />

        <directionalLight position={[-6, 4, -5]} intensity={0.35} color="#fff9ed" />
        <directionalLight position={[0, -4, 5]} intensity={0.25} color="#ffffff" />

        {/* Model 3D Mockup Packaging */}
        <Suspense fallback={null}>
          <FoldingBox3D stepFloatRef={stepFloatRef} showLabels={showLabels} />
        </Suspense>

        {/* Bayangan kontak lembut di bawah objek */}
        <ContactShadows
          position={[0, -0.04, 0]}
          opacity={activeTheme.isDark ? 0.55 : 0.24}
          scale={15}
          blur={2.3}
          far={4.5}
          resolution={512}
          color={activeTheme.isDark ? '#000000' : '#5e4314'}
        />

        {/* OrbitControls 360° + Camera Framing Sync */}
        <CameraRig
          stepFloatRef={stepFloatRef}
          isPlaying={isPlaying}
          cameraSyncVersion={cameraSyncVersion}
        />
      </Canvas>
    </div>
  );
}
