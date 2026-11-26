import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Edges, Html, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { BOX_COLORS, BOX_DIMS } from '../../constants/mockupSpecs';
import { evaluateTimelineState } from '../../utils/poseInterpolator';

import tex1Url from '../../../1.jpeg';
import tex2Url from '../../../2.jpeg';
import tex3Url from '../../../3.jpeg';
import tex4Url from '../../../4.jpeg';
import tex5Url from '../../../5.jpeg';
import tex6Url from '../../../6.jpeg';

const HALF_PI = Math.PI / 2;

/**
 * Membuat salinan tekstur dengan orientasi UV dan color space sRGB yang presisi.
 */
function cloneWithRotation(baseTexture, rotationRad, maxAnisotropy) {
  const tex = baseTexture.clone();
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.center.set(0.5, 0.5);
  tex.rotation = rotationRad;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Panel karton persegi panjang:
 * - Panel bernomor (1..6) menampilkan tekstur pada sisi luar (-Y saat datar -> luar kotak saat terlipat)
 *   serta pada sisi atas datar (+Y) di Step 1, lalu memudar mulus ke #ffeccc di sisi interior saat kotak terlipat.
 * - Panel tanpa nomor memakai warna solid #ffeccc pada seluruh sisinya.
 */
function CartonPanel({
  width,
  height,
  thickness = BOX_DIMS.thickness,
  flatTexture = null,
  exteriorTexture = null,
  interiorFadeRef = null,
  position = [0, 0, 0],
  label,
  showLabels,
  labelOffset = [0, 0.08, 0],
}) {
  const isTextured = Boolean(flatTexture || exteriorTexture);
  const cream = BOX_COLORS.unnumberedCream;

  // Susunan 6 material slot BoxGeometry: [0:+X, 1:-X, 2:+Y, 3:-Y, 4:+Z, 5:-Z]
  const materials = useMemo(() => {
    const edgeMat = new THREE.MeshStandardMaterial({
      color: cream,
      roughness: 0.62,
      metalness: 0.02,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    });

    const topMat = flatTexture
      ? new THREE.MeshStandardMaterial({
          map: flatTexture,
          color: '#ffffff',
          roughness: 0.52,
          metalness: 0.03,
          polygonOffset: true,
          polygonOffsetFactor: 1,
          polygonOffsetUnits: 1,
        })
      : edgeMat;

    const extMat = exteriorTexture
      ? new THREE.MeshStandardMaterial({
          map: exteriorTexture,
          color: '#ffffff',
          roughness: 0.52,
          metalness: 0.03,
          polygonOffset: true,
          polygonOffsetFactor: 1,
          polygonOffsetUnits: 1,
        })
      : edgeMat;

    return [edgeMat, edgeMat, topMat, extMat, edgeMat, edgeMat];
  }, [cream, flatTexture, exteriorTexture]);

  useEffect(() => {
    return () => {
      const unique = new Set(materials);
      unique.forEach((m) => m.dispose());
    };
  }, [materials]);

  return (
    <group position={position}>
      <mesh material={materials} castShadow receiveShadow>
        <boxGeometry args={[width, thickness, height]} />
        <Edges threshold={15} lineWidth={2} color={BOX_COLORS.creaseBlack} />
      </mesh>

      {/* Lapisan interior #ffeccc pada sisi +Y yang muncul halus saat kotak mulai terlipat */}
      {isTextured && (
        <mesh
          ref={(mesh) => {
            if (interiorFadeRef && mesh) {
              interiorFadeRef.current = mesh;
            }
          }}
          position={[0, thickness / 2 + 0.0012, 0]}
          rotation={[-HALF_PI, 0, 0]}
          visible={false}
          receiveShadow
        >
          <planeGeometry args={[Math.max(0.05, width - 0.012), Math.max(0.05, height - 0.012)]} />
          <meshStandardMaterial
            color={cream}
            roughness={0.65}
            metalness={0.02}
            transparent
            opacity={0}
          />
        </mesh>
      )}

      {showLabels && label && (
        <Html position={labelOffset} center distanceFactor={9} zIndexRange={[10, 0]}>
          <div className="annotation-tag">{label}</div>
        </Html>
      )}
    </group>
  );
}

/**
 * Model 3D hierarkis kemasan kotak 14 panel (berbasis referensi nomor tekstur 1..6 & #ffeccc).
 */
export function FoldingBox3D({ stepFloatRef, showLabels }) {
  const { gl } = useThree();
  const maxAnisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy?.() || 4);

  const [raw1, raw2, raw3, raw4, raw5, raw6] = useTexture([
    tex1Url,
    tex2Url,
    tex3Url,
    tex4Url,
    tex5Url,
    tex6Url,
  ]);

  // Siapkan tekstur dengan rotasi UV tepat untuk bentangan datar (+Y) maupun luar kotak (-Y)
  const textures = useMemo(() => {
    const t = {
      p1Flat: cloneWithRotation(raw1, -HALF_PI, maxAnisotropy),
      p1Ext: cloneWithRotation(raw1, -HALF_PI, maxAnisotropy),
      p2Flat: cloneWithRotation(raw2, HALF_PI, maxAnisotropy),
      p2Ext: cloneWithRotation(raw2, HALF_PI, maxAnisotropy),
      p3Flat: cloneWithRotation(raw3, 0, maxAnisotropy),
      p3Ext: cloneWithRotation(raw3, 0, maxAnisotropy),
      p4Flat: cloneWithRotation(raw4, 0, maxAnisotropy),
      p4Ext: cloneWithRotation(raw4, Math.PI, maxAnisotropy),
      p5Flat: cloneWithRotation(raw5, 0, maxAnisotropy),
      p5Ext: cloneWithRotation(raw5, 0, maxAnisotropy),
      p6Flat: cloneWithRotation(raw6, 0, maxAnisotropy),
      p6Ext: cloneWithRotation(raw6, 0, maxAnisotropy),
    };
    return t;
  }, [raw1, raw2, raw3, raw4, raw5, raw6, maxAnisotropy]);

  useEffect(() => {
    return () => {
      Object.values(textures).forEach((tex) => tex.dispose());
    };
  }, [textures]);

  const rootRef = useRef();
  const baseGroupRef = useRef();

  // Refs lapisan interior #ffeccc pada 6 panel bertekstur
  const fadeRefs = [
    useRef(null),
    useRef(null),
    useRef(null),
    useRef(null),
    useRef(null),
    useRef(null),
  ];

  // Engsel dinding & flap bagian bawah
  const lowerLeftFlapRef = useRef();
  const lowerRightFlapRef = useRef();
  const frontWallRef = useRef();
  const frontLeftDustRef = useRef();
  const frontRightDustRef = useRef();
  const backWallRef = useRef();
  const backLeftDustRef = useRef();
  const backRightDustRef = useRef();

  // Engsel tutup atas & pengunci trapesium
  const topLidRef = useRef();
  const upperLeftFlapRef = useRef();
  const upperRightFlapRef = useRef();
  const tuckFlapRef = useRef();

  const {
    width: W,
    length: L,
    wallHeight: H,
    lowerSideWidth: LSW,
    upperSideWidth: USW,
    dustFlapWidth: DW,
    tuckHeight: TH,
    tuckTopWidth: TTW,
    thickness: T,
  } = BOX_DIMS;

  // Geometri trapesium untuk Top Tuck Flap (#ffeccc)
  const tuckGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    const halfBot = W / 2;
    const halfTop = TTW / 2;
    shape.moveTo(-halfBot, 0);
    shape.lineTo(halfBot, 0);
    shape.lineTo(halfTop, TH);
    shape.lineTo(-halfTop, TH);
    shape.closePath();

    const geom = new THREE.ExtrudeGeometry(shape, {
      depth: T,
      bevelEnabled: false,
      curveSegments: 1,
    });
    geom.rotateX(-HALF_PI);
    geom.translate(0, -T, 0);
    geom.computeVertexNormals();
    return geom;
  }, [W, TTW, TH, T]);

  useEffect(() => {
    return () => tuckGeometry.dispose();
  }, [tuckGeometry]);

  useFrame(() => {
    const stepVal = stepFloatRef.current;
    const { pose } = evaluateTimelineState(stepVal);
    const e = pose.explode;

    // Transisi halus lapisan interior #ffeccc saat berpindah dari bentangan datar (Step 1) ke bentuk lipatan 3D
    const interiorAlpha = Math.max(0, Math.min(1, (stepVal - 0.06) / 0.34));
    for (let i = 0; i < fadeRefs.length; i++) {
      const mesh = fadeRefs[i].current;
      if (mesh) {
        mesh.visible = interiorAlpha > 0.01;
        mesh.material.opacity = interiorAlpha;
        mesh.material.transparent = interiorAlpha < 0.99;
      }
    }

    if (rootRef.current) {
      rootRef.current.position.set(pose.rootPos[0], pose.rootPos[1], pose.rootPos[2]);
      rootRef.current.rotation.y = pose.rootRotY;
    }

    if (baseGroupRef.current) {
      baseGroupRef.current.position.y = -0.45 * e;
    }

    // Flap samping bawah 1 (kanan) & 2 (kiri) berada di lapisan terluar agar desain 1 & 2 tetap terlihat utuh
    if (lowerLeftFlapRef.current) {
      lowerLeftFlapRef.current.rotation.z = -pose.lowerSideFlaps;
      lowerLeftFlapRef.current.position.x = -W / 2 - 0.55 * e;
    }
    if (lowerRightFlapRef.current) {
      lowerRightFlapRef.current.rotation.z = pose.lowerSideFlaps;
      lowerRightFlapRef.current.position.x = W / 2 + 0.55 * e;
    }

    // Dust flaps masuk ke lapisan terdalam (#ffeccc)
    const dustRatio = Math.min(
      1,
      Math.max(0, Math.abs(pose.frontDustFlaps) / HALF_PI)
    );
    const dustClearance = dustRatio * T * 1.18;

    // Dinding depan (3) & 2 dust flap (#ffeccc)
    if (frontWallRef.current) {
      frontWallRef.current.rotation.x = pose.frontWall;
      frontWallRef.current.position.z = L / 2 + 0.55 * e;
    }
    if (frontLeftDustRef.current) {
      frontLeftDustRef.current.rotation.z = -pose.frontDustFlaps;
      frontLeftDustRef.current.position.x = -W / 2 + dustClearance - 0.35 * e;
    }
    if (frontRightDustRef.current) {
      frontRightDustRef.current.rotation.z = pose.frontDustFlaps;
      frontRightDustRef.current.position.x = W / 2 - dustClearance + 0.35 * e;
    }

    // Dinding belakang (4) & 2 dust flap (#ffeccc)
    const backDustRatio = Math.min(
      1,
      Math.max(0, Math.abs(pose.backDustFlaps) / HALF_PI)
    );
    const backDustClearance = backDustRatio * T * 1.18;

    if (backWallRef.current) {
      backWallRef.current.rotation.x = pose.backWall;
      backWallRef.current.position.z = -L / 2 - 0.55 * e;
    }
    if (backLeftDustRef.current) {
      backLeftDustRef.current.rotation.z = -pose.backDustFlaps;
      backLeftDustRef.current.position.x = -W / 2 + backDustClearance - 0.35 * e;
    }
    if (backRightDustRef.current) {
      backRightDustRef.current.rotation.z = pose.backDustFlaps;
      backRightDustRef.current.position.x = W / 2 - backDustClearance + 0.35 * e;
    }

    // Tutup atas (6)
    if (topLidRef.current) {
      topLidRef.current.rotation.x = pose.topLid;
      topLidRef.current.position.set(0, 0.55 * e, -H - 0.85 * e);
    }

    // Sayap samping atas (#ffeccc) bergeser ke DALAM agar menyelip rapi di balik dinding 1 & 2
    const upperSideRatio = Math.min(
      1,
      Math.max(0, Math.abs(pose.upperSideFlaps) / HALF_PI)
    );
    const upperSideInset = upperSideRatio * T * 1.15;

    if (upperLeftFlapRef.current) {
      upperLeftFlapRef.current.rotation.z = -pose.upperSideFlaps;
      upperLeftFlapRef.current.position.x = -W / 2 + upperSideInset - 0.55 * e;
    }
    if (upperRightFlapRef.current) {
      upperRightFlapRef.current.rotation.z = pose.upperSideFlaps;
      upperRightFlapRef.current.position.x = W / 2 - upperSideInset + 0.55 * e;
    }

    // Lidah trapesium (#ffeccc) menyelip ke dalam dinding depan (3)
    const tuckRatio = Math.min(1, Math.max(0, Math.abs(pose.tuckFlap) / HALF_PI));
    if (tuckFlapRef.current) {
      tuckFlapRef.current.rotation.x = pose.tuckFlap;
      tuckFlapRef.current.position.set(
        0,
        tuckRatio * T * 0.4,
        -L + tuckRatio * T * 1.15 - 0.48 * e
      );
    }
  });

  return (
    <group ref={rootRef}>
      {/* Panel 5: Alas Bawah */}
      <group ref={baseGroupRef}>
        <CartonPanel
          width={W}
          height={L}
          flatTexture={textures.p5Flat}
          exteriorTexture={textures.p5Ext}
          interiorFadeRef={fadeRefs[4]}
          position={[0, -T / 2, 0]}
          label="5 • Alas Bawah"
          showLabels={showLabels}
          labelOffset={[0, 0.14, 0]}
        />

        {/* Panel 2: Sayap Samping Kiri */}
        <group ref={lowerLeftFlapRef} position={[-W / 2, 0, 0]}>
          <CartonPanel
            width={LSW}
            height={L}
            flatTexture={textures.p2Flat}
            exteriorTexture={textures.p2Ext}
            interiorFadeRef={fadeRefs[1]}
            position={[-LSW / 2, -T / 2, 0]}
            label="2 • Sisi Brand"
            showLabels={showLabels}
            labelOffset={[0, 0.14, 0]}
          />
        </group>

        {/* Panel 1: Sayap Samping Kanan */}
        <group ref={lowerRightFlapRef} position={[W / 2, 0, 0]}>
          <CartonPanel
            width={LSW}
            height={L}
            flatTexture={textures.p1Flat}
            exteriorTexture={textures.p1Ext}
            interiorFadeRef={fadeRefs[0]}
            position={[LSW / 2, -T / 2, 0]}
            label="1 • Komposisi"
            showLabels={showLabels}
            labelOffset={[0, 0.14, 0]}
          />
        </group>

        {/* Panel 3: Dinding Depan + 2 Dust Flaps (#ffeccc) */}
        <group ref={frontWallRef} position={[0, 0, L / 2]}>
          <CartonPanel
            width={W}
            height={H}
            flatTexture={textures.p3Flat}
            exteriorTexture={textures.p3Ext}
            interiorFadeRef={fadeRefs[2]}
            position={[0, -T / 2, H / 2]}
            label="3 • Dinding Depan"
            showLabels={showLabels}
            labelOffset={[0, 0.12, 0]}
          />

          <group ref={frontLeftDustRef} position={[-W / 2, 0, H / 2]}>
            <CartonPanel width={DW} height={H} position={[-DW / 2, T / 2, 0]} />
          </group>

          <group ref={frontRightDustRef} position={[W / 2, 0, H / 2]}>
            <CartonPanel width={DW} height={H} position={[DW / 2, T / 2, 0]} />
          </group>
        </group>
      </group>

      {/* Panel 4: Dinding Belakang / Punggung + 2 Dust Flaps (#ffeccc) + Tutup Atas */}
      <group ref={backWallRef} position={[0, 0, -L / 2]}>
        <CartonPanel
          width={W}
          height={H}
          flatTexture={textures.p4Flat}
          exteriorTexture={textures.p4Ext}
          interiorFadeRef={fadeRefs[3]}
          position={[0, -T / 2, -H / 2]}
          label="4 • Punggung Belakang"
          showLabels={showLabels}
          labelOffset={[0, 0.12, 0]}
        />

        <group ref={backLeftDustRef} position={[-W / 2, 0, -H / 2]}>
          <CartonPanel
            width={DW}
            height={H}
            position={[-DW / 2, T / 2, 0]}
            label="Dust Flap (#ffeccc)"
            showLabels={showLabels}
            labelOffset={[0, 0.14, 0]}
          />
        </group>

        <group ref={backRightDustRef} position={[W / 2, 0, -H / 2]}>
          <CartonPanel width={DW} height={H} position={[DW / 2, T / 2, 0]} />
        </group>

        {/* Panel 6: Tutup Atas */}
        <group ref={topLidRef} position={[0, 0, -H]}>
          <CartonPanel
            width={W}
            height={L}
            flatTexture={textures.p6Flat}
            exteriorTexture={textures.p6Ext}
            interiorFadeRef={fadeRefs[5]}
            position={[0, -T / 2, -L / 2]}
            label="6 • Tutup Utama"
            showLabels={showLabels}
            labelOffset={[0, -0.14, 0]}
          />

          {/* Sayap Samping Tutup Atas (#ffeccc) */}
          <group ref={upperLeftFlapRef} position={[-W / 2, 0, -L / 2]}>
            <CartonPanel
              width={USW}
              height={L}
              position={[-USW / 2, -T / 2, 0]}
              label="Flap Tutup (#ffeccc)"
              showLabels={showLabels}
              labelOffset={[0, -0.14, 0]}
            />
          </group>

          <group ref={upperRightFlapRef} position={[W / 2, 0, -L / 2]}>
            <CartonPanel width={USW} height={L} position={[USW / 2, -T / 2, 0]} />
          </group>

          {/* Lidah Pengunci Trapesium (#ffeccc) */}
          <group ref={tuckFlapRef} position={[0, 0, -L]}>
            <mesh geometry={tuckGeometry} castShadow receiveShadow>
              <meshStandardMaterial
                color={BOX_COLORS.unnumberedCream}
                roughness={0.62}
                metalness={0.02}
                polygonOffset
                polygonOffsetFactor={1}
                polygonOffsetUnits={1}
              />
              <Edges threshold={15} lineWidth={2} color={BOX_COLORS.creaseBlack} />
              {showLabels && (
                <Html
                  position={[0, -0.12, -TH / 2]}
                  center
                  distanceFactor={9}
                  zIndexRange={[10, 0]}
                >
                  <div className="annotation-tag">Tuck Flap (#ffeccc)</div>
                </Html>
              )}
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}
