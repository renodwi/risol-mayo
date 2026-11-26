import { useEffect, useState } from 'react';
import { Move3d } from 'lucide-react';
import { THEMES } from './constants/mockupSpecs';
import { useTimelineController } from './hooks/useTimelineController';
import { MockupScene } from './components/canvas/MockupScene';
import { HeaderBar } from './components/ui/HeaderBar';
import { TimelineBar } from './components/ui/TimelineBar';

export function App() {
  const [activeTheme, setActiveTheme] = useState(THEMES[0]); // Default: Brand Amber (#F6C30A)
  const [showLabels, setShowLabels] = useState(false);

  const timeline = useTimelineController();

  // Sinkronkan atribut data-theme agar variabel CSS glassmorphism menyesuaikan latar terang/gelap
  useEffect(() => {
    document.documentElement.setAttribute(
      'data-theme',
      activeTheme.isDark ? 'dark' : 'light'
    );
  }, [activeTheme]);

  // Pintasan keyboard praktis (Space = Play/Pause, ArrowLeft/Right = Prev/Next)
  const { togglePlay, nextStep, prevStep } = timeline;
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.tagName === 'INPUT') return;
      if (e.code === 'Space') {
        e.preventDefault();
        togglePlay();
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        nextStep();
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        prevStep();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [togglePlay, nextStep, prevStep]);

  return (
    <main className="app-shell" style={{ backgroundColor: activeTheme.bg }}>
      <MockupScene
        stepFloatRef={timeline.stepFloatRef}
        isPlaying={timeline.isPlaying}
        cameraSyncVersion={timeline.cameraSyncVersion}
        showLabels={showLabels}
        activeTheme={activeTheme}
      />

      <HeaderBar
        activeTheme={activeTheme}
        onSelectTheme={setActiveTheme}
        showLabels={showLabels}
        onToggleLabels={() => setShowLabels((prev) => !prev)}
        onResetCamera={timeline.resetCamera}
      />

      <div className="orbit-hint" aria-hidden="true">
        <Move3d size={14} />
        <span>Seret untuk putar 360° • Scroll / cubit untuk zoom</span>
      </div>

      <TimelineBar
        steps={timeline.steps}
        activeStepIndex={timeline.activeStepIndex}
        activeStep={timeline.activeStep}
        progress={timeline.progress}
        isPlaying={timeline.isPlaying}
        isLooping={timeline.isLooping}
        onTogglePlay={timeline.togglePlay}
        onNext={timeline.nextStep}
        onPrev={timeline.prevStep}
        onGoToStep={timeline.goToStep}
        onScrub={timeline.scrubToProgress}
        onToggleLoop={() => timeline.setIsLooping((prev) => !prev)}
      />
    </main>
  );
}

export default App;
