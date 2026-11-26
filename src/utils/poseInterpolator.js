import { TIMELINE_STEPS } from '../data/timelineSteps';

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const lerp = (a, b, t) => a + (b - a) * t;

function subEase(t, start, end) {
  const u = clamp01((t - start) / (end - start));
  return u * u * (3 - 2 * u);
}

function easeInOut(t) {
  const u = clamp01(t);
  return u * u * (3 - 2 * u);
}

/**
 * Menghitung pose lengkap model 3D serta target kamera untuk nilai stepFloat ∈ [0, N-1].
 */
export function evaluateTimelineState(stepFloat) {
  const maxIdx = TIMELINE_STEPS.length - 1;
  const clamped = Math.max(0, Math.min(maxIdx, stepFloat));
  const seg = Math.min(maxIdx - 1, Math.floor(clamped));
  const t = clamped - seg;

  const from = TIMELINE_STEPS[seg];
  const to = TIMELINE_STEPS[seg + 1];

  const fp = from.pose;
  const tp = to.pose;

  const baseEase = easeInOut(t);

  let frontDustT = baseEase;
  let backDustT = baseEase;
  let frontWallT = baseEase;
  let backWallT = baseEase;
  let lowerSideT = baseEase;
  let topLidT = baseEase;
  let upperSideT = baseEase;
  let tuckT = baseEase;

  if (seg === 0) {
    // Step 1 -> Step 2: Dust flap melipat dulu, diikuti dinding 3 & 4, lalu dinding samping 1 & 2
    frontDustT = subEase(t, 0.0, 0.45);
    backDustT = subEase(t, 0.05, 0.50);
    frontWallT = subEase(t, 0.25, 0.72);
    backWallT = subEase(t, 0.28, 0.75);
    lowerSideT = subEase(t, 0.52, 0.96);
    topLidT = subEase(t, 0.35, 0.95);
    upperSideT = subEase(t, 0.45, 1.0);
    tuckT = subEase(t, 0.50, 1.0);
  } else if (seg === 1) {
    // Step 2 -> Step 3: Sayap atas (#ffeccc) terlipat dulu agar menyelip mulus ke dalam dinding 1 & 2 saat tutup (6) turun
    upperSideT = subEase(t, 0.0, 0.48);
    topLidT = subEase(t, 0.20, 0.84);
    tuckT = subEase(t, 0.58, 1.0);
  } else if (seg === 3) {
    // Step 4 -> Step 5: Lidah pengunci lepas, tutup terangkat dulu, baru sayap samping mengembang
    tuckT = subEase(t, 0.0, 0.38);
    topLidT = subEase(t, 0.20, 1.0);
    upperSideT = subEase(t, 0.35, 1.0);
  } else if (seg === 4) {
    // Step 5 -> Step 6: Tutup kembali menutup rapi sembari komponen terurai (exploded)
    upperSideT = subEase(t, 0.0, 0.45);
    topLidT = subEase(t, 0.12, 0.55);
    tuckT = subEase(t, 0.25, 0.65);
  }

  const pose = {
    rootPos: [
      lerp(fp.rootPos[0], tp.rootPos[0], baseEase),
      lerp(fp.rootPos[1], tp.rootPos[1], baseEase),
      lerp(fp.rootPos[2], tp.rootPos[2], baseEase),
    ],
    rootRotY: lerp(fp.rootRotY, tp.rootRotY, baseEase),
    frontWall: lerp(fp.frontWall, tp.frontWall, frontWallT),
    frontDustFlaps: lerp(fp.frontDustFlaps, tp.frontDustFlaps, frontDustT),
    backWall: lerp(fp.backWall, tp.backWall, backWallT),
    backDustFlaps: lerp(fp.backDustFlaps, tp.backDustFlaps, backDustT),
    lowerSideFlaps: lerp(fp.lowerSideFlaps, tp.lowerSideFlaps, lowerSideT),
    topLid: lerp(fp.topLid, tp.topLid, topLidT),
    upperSideFlaps: lerp(fp.upperSideFlaps, tp.upperSideFlaps, upperSideT),
    tuckFlap: lerp(fp.tuckFlap, tp.tuckFlap, tuckT),
    explode: lerp(fp.explode, tp.explode, baseEase),
  };

  const cameraPos = [
    lerp(from.cameraPos[0], to.cameraPos[0], baseEase),
    lerp(from.cameraPos[1], to.cameraPos[1], baseEase),
    lerp(from.cameraPos[2], to.cameraPos[2], baseEase),
  ];

  const cameraTarget = [
    lerp(from.cameraTarget[0], to.cameraTarget[0], baseEase),
    lerp(from.cameraTarget[1], to.cameraTarget[1], baseEase),
    lerp(from.cameraTarget[2], to.cameraTarget[2], baseEase),
  ];

  return { pose, cameraPos, cameraTarget };
}
