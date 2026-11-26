import { Pause, Play, Repeat, RotateCcw, SkipBack, SkipForward } from 'lucide-react';

/**
 * Bar kontrol timeline "Play Step by Step" di bagian bawah layar.
 * Menyediakan kontrol Play/Pause, Prev, Next, Slider Progres,
 * penanda tiap langkah yang dapat diklik, serta opsi Loop.
 */
export function TimelineBar({
  steps,
  activeStepIndex,
  activeStep,
  progress,
  isPlaying,
  isLooping,
  onTogglePlay,
  onNext,
  onPrev,
  onGoToStep,
  onScrub,
  onToggleLoop,
}) {
  const progressPct = Math.round(progress * 100);
  const isAtStart = activeStepIndex === 0 && progress <= 0.01;
  const isAtEnd = activeStepIndex === steps.length - 1 && progress >= 0.99;

  return (
    <div className="timeline-dock-wrapper">
      <section className="hud-card timeline-dock" aria-label="Kontrol Timeline Animasi 3D">
        <div className="step-header-row">
          <div className="step-title-group">
            <div className="step-kicker">
              <span>
                Step {activeStep.id} / {steps.length}
              </span>
              <span className="step-badge-chip">{activeStep.badge}</span>
            </div>
            <h2 className="step-title">{activeStep.title}</h2>
          </div>

          <span
            style={{
              fontSize: '0.74rem',
              fontWeight: 700,
              color: 'var(--text-secondary)',
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {progressPct}%
          </span>
        </div>

        <p className="step-description">{activeStep.description}</p>

        {/* Progress Slider + Step Markers */}
        <div className="slider-track-container">
          <input
            type="range"
            min={0}
            max={1000}
            value={Math.round(progress * 1000)}
            onChange={(e) => onScrub(Number(e.target.value) / 1000)}
            className="timeline-range"
            aria-label="Slider progres timeline animasi"
            style={{
              background: `linear-gradient(to right, var(--accent) ${progressPct}%, var(--marker-bg) ${progressPct}%)`,
            }}
          />

          <div className="step-markers" role="tablist" aria-label="Langkah animasi">
            {steps.map((step, idx) => {
              const isActive = idx === activeStepIndex;
              const isPassed = progress * (steps.length - 1) >= idx - 0.05;
              return (
                <button
                  key={step.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`step-marker-btn ${isActive ? 'active' : ''} ${isPassed ? 'passed' : ''}`}
                  onClick={() => onGoToStep(idx)}
                  title={`Step ${step.id}: ${step.title}`}
                >
                  <span className="step-marker-dot" />
                  <span className="step-marker-label">
                    {step.id}. {step.shortTitle}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tombol Transport (Prev / Play-Pause / Next / Loop / Restart) */}
        <div className="controls-row">
          <div className="transport-buttons">
            <button
              type="button"
              className="ctrl-btn"
              onClick={onPrev}
              disabled={isAtStart}
              title="Langkah Sebelumnya"
              aria-label="Langkah Sebelumnya"
            >
              <SkipBack size={16} />
              <span className="btn-text-hide-sm">Prev</span>
            </button>

            <button
              type="button"
              className="ctrl-btn play-primary"
              onClick={onTogglePlay}
              aria-label={isPlaying ? 'Pause Animasi' : 'Play Step by Step'}
            >
              {isPlaying ? <Pause size={17} /> : <Play size={17} fill="currentColor" />}
              <span>{isPlaying ? 'Pause' : isAtEnd ? 'Replay' : 'Play'}</span>
            </button>

            <button
              type="button"
              className="ctrl-btn"
              onClick={onNext}
              disabled={isAtEnd}
              title="Langkah Berikutnya"
              aria-label="Langkah Berikutnya"
            >
              <span className="btn-text-hide-sm">Next</span>
              <SkipForward size={16} />
            </button>
          </div>

          <div className="secondary-toggles">
            <button
              type="button"
              className={`ctrl-btn ${isLooping ? 'compact-active' : ''}`}
              onClick={onToggleLoop}
              title="Putar berulang otomatis"
              aria-pressed={isLooping}
            >
              <Repeat size={15} />
              <span className="btn-text-hide-sm">Loop</span>
            </button>

            <button
              type="button"
              className="ctrl-btn"
              onClick={() => onGoToStep(0)}
              title="Kembali ke Step 1 (Bentangan 2D)"
              aria-label="Kembali ke Step 1"
            >
              <RotateCcw size={15} />
              <span className="btn-text-hide-sm">Awal</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
