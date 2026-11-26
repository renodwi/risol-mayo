import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { STEP_DURATION_SECONDS } from '../constants/mockupSpecs';
import { TIMELINE_STEPS } from '../data/timelineSteps';

const MAX_STEP_INDEX = TIMELINE_STEPS.length - 1;
const STEP_DWELL_MS = 850;

/**
 * Mengatur seluruh logika timeline "play step by step":
 * - Play/Pause otomatis berurutan dengan jeda singkat di setiap langkah
 * - Next / Prev / Lompat ke langkah tertentu dengan transisi GSAP mulus
 * - Progress slider scrubbing kontinu (0..1)
 */
export function useTimelineController() {
  const [stepFloat, setStepFloat] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLooping, setIsLooping] = useState(true);
  const [cameraSyncVersion, setCameraSyncVersion] = useState(0);

  const stepFloatRef = useRef(0);
  const tweenRef = useRef(null);
  const dwellTimeoutRef = useRef(null);
  const isPlayingRef = useRef(false);
  const isLoopingRef = useRef(true);

  isPlayingRef.current = isPlaying;
  isLoopingRef.current = isLooping;

  const updateStepFloat = useCallback((val) => {
    const clamped = Math.max(0, Math.min(MAX_STEP_INDEX, val));
    stepFloatRef.current = clamped;
    setStepFloat(clamped);
  }, []);

  const clearScheduledPlayback = useCallback(() => {
    if (tweenRef.current) {
      tweenRef.current.kill();
      tweenRef.current = null;
    }
    if (dwellTimeoutRef.current) {
      clearTimeout(dwellTimeoutRef.current);
      dwellTimeoutRef.current = null;
    }
  }, []);

  const animateToStep = useCallback(
    (targetStepIndex, { duration = 1.15, onComplete } = {}) => {
      clearScheduledPlayback();
      const target = Math.max(0, Math.min(MAX_STEP_INDEX, targetStepIndex));
      const proxy = { value: stepFloatRef.current };
      const dist = Math.abs(target - proxy.value);

      if (dist < 0.001) {
        updateStepFloat(target);
        onComplete?.();
        return;
      }

      tweenRef.current = gsap.to(proxy, {
        value: target,
        duration: Math.max(0.35, duration * Math.max(0.45, dist)),
        ease: 'power2.inOut',
        onUpdate: () => {
          updateStepFloat(proxy.value);
        },
        onComplete: () => {
          tweenRef.current = null;
          updateStepFloat(target);
          onComplete?.();
        },
      });
    },
    [clearScheduledPlayback, updateStepFloat]
  );

  // Rantai pemutaran step-by-step saat isPlaying aktif
  const scheduleNextStep = useCallback(() => {
    if (!isPlayingRef.current) return;

    const current = stepFloatRef.current;
    // Jika masih di tengah transisi, lanjutkan ke integer berikutnya terlebih dulu
    const nextIdx =
      Math.abs(current - Math.round(current)) > 0.02
        ? Math.ceil(current)
        : Math.round(current) + 1;

    if (nextIdx > MAX_STEP_INDEX) {
      if (isLoopingRef.current) {
        dwellTimeoutRef.current = setTimeout(() => {
          if (!isPlayingRef.current) return;
          animateToStep(0, {
            duration: 1.35,
            onComplete: () => {
              if (!isPlayingRef.current) return;
              dwellTimeoutRef.current = setTimeout(scheduleNextStep, STEP_DWELL_MS);
            },
          });
        }, STEP_DWELL_MS + 300);
      } else {
        setIsPlaying(false);
      }
      return;
    }

    // Durasi khusus Step 4 (rotasi 360°) dibuat sedikit lebih panjang agar elegan
    const duration = nextIdx === 3 ? STEP_DURATION_SECONDS : 2.6;

    animateToStep(nextIdx, {
      duration,
      onComplete: () => {
        if (!isPlayingRef.current) return;
        dwellTimeoutRef.current = setTimeout(scheduleNextStep, STEP_DWELL_MS);
      },
    });
  }, [animateToStep]);

  useEffect(() => {
    if (isPlaying) {
      // Jika sudah berada di langkah terakhir ketika tombol Play ditekan, mulai dari Step 1
      if (stepFloatRef.current >= MAX_STEP_INDEX - 0.01) {
        animateToStep(0, {
          duration: 1.0,
          onComplete: () => {
            if (isPlayingRef.current) {
              dwellTimeoutRef.current = setTimeout(scheduleNextStep, 400);
            }
          },
        });
      } else {
        scheduleNextStep();
      }
    } else {
      clearScheduledPlayback();
    }

    return () => {
      clearScheduledPlayback();
    };
  }, [isPlaying, animateToStep, scheduleNextStep, clearScheduledPlayback]);

  const togglePlay = useCallback(() => {
    setCameraSyncVersion((v) => v + 1);
    setIsPlaying((prev) => !prev);
  }, []);

  const pause = useCallback(() => {
    setIsPlaying(false);
  }, []);

  const goToStep = useCallback(
    (index) => {
      setIsPlaying(false);
      setCameraSyncVersion((v) => v + 1);
      animateToStep(index, { duration: 1.15 });
    },
    [animateToStep]
  );

  const nextStep = useCallback(() => {
    const currentNearest = Math.round(stepFloatRef.current);
    const target = Math.min(MAX_STEP_INDEX, currentNearest + 1);
    goToStep(target);
  }, [goToStep]);

  const prevStep = useCallback(() => {
    const currentNearest = Math.round(stepFloatRef.current);
    const target = Math.max(0, currentNearest - 1);
    goToStep(target);
  }, [goToStep]);

  const scrubToProgress = useCallback(
    (normalizedProgress) => {
      setIsPlaying(false);
      clearScheduledPlayback();
      const targetFloat = clampProgress(normalizedProgress) * MAX_STEP_INDEX;
      updateStepFloat(targetFloat);
    },
    [clearScheduledPlayback, updateStepFloat]
  );

  const resetCamera = useCallback(() => {
    setCameraSyncVersion((v) => v + 1);
  }, []);

  const activeStepIndex = Math.round(stepFloat);
  const activeStep = TIMELINE_STEPS[activeStepIndex];
  const progress = stepFloat / MAX_STEP_INDEX;

  return {
    steps: TIMELINE_STEPS,
    stepFloat,
    stepFloatRef,
    progress,
    activeStepIndex,
    activeStep,
    isPlaying,
    isLooping,
    setIsLooping,
    cameraSyncVersion,
    togglePlay,
    pause,
    nextStep,
    prevStep,
    goToStep,
    scrubToProgress,
    resetCamera,
  };
}

function clampProgress(val) {
  return Math.max(0, Math.min(1, val));
}
