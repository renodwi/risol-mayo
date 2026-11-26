import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { evaluateTimelineState } from '../../utils/poseInterpolator';

/**
 * Mengatur OrbitControls 360° sekaligus mengarahkan kamera mengikuti jalur timeline
 * apabila pengguna belum mengambil alih rotasi secara manual.
 */
export function CameraRig({ stepFloatRef, isPlaying, cameraSyncVersion }) {
  const controlsRef = useRef();
  const { camera, size } = useThree();
  const userHasOrbitedRef = useRef(false);
  const isUserDraggingRef = useRef(false);

  const desiredPos = useRef(new THREE.Vector3());
  const desiredTarget = useRef(new THREE.Vector3());

  // Ketika pengguna memilih step baru, menekan play, atau klik Reset View,
  // izinkan kamera melakukan framing ulang menuju sudut langkah aktif.
  useEffect(() => {
    userHasOrbitedRef.current = false;
  }, [cameraSyncVersion]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    if (!userHasOrbitedRef.current && !isUserDraggingRef.current) {
      const { cameraPos, cameraTarget } = evaluateTimelineState(stepFloatRef.current);

      // Jarak kamera adaptif untuk layar sempit (mobile portrait) agar model tidak terpotong
      const aspect = size.width / Math.max(1, size.height);
      const mobileZoomOut =
        aspect < 0.65 ? 1.92 : aspect < 0.85 ? 1.55 : aspect < 1.1 ? 1.22 : 1.0;

      desiredPos.current.set(
        cameraPos[0] * mobileZoomOut,
        cameraPos[1] * mobileZoomOut,
        cameraPos[2] * mobileZoomOut
      );
      desiredTarget.current.set(cameraTarget[0], cameraTarget[1], cameraTarget[2]);

      const lerpAlpha = 1 - Math.exp(-5.5 * Math.min(delta, 0.05));
      camera.position.lerp(desiredPos.current, lerpAlpha);
      controls.target.lerp(desiredTarget.current, lerpAlpha);
    }

    controls.update();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      enablePan={false}
      minDistance={3.0}
      maxDistance={40}
      minPolarAngle={0.05}
      maxPolarAngle={Math.PI * 0.88}
      onStart={() => {
        isUserDraggingRef.current = true;
        userHasOrbitedRef.current = true;
      }}
      onEnd={() => {
        isUserDraggingRef.current = false;
      }}
      autoRotate={false}
    />
  );
}
