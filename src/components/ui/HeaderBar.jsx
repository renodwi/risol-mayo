import { Box, RotateCcw, Tag } from 'lucide-react';
import { THEMES } from '../../constants/mockupSpecs';

/**
 * Header HUD mengambang di bagian atas:
 * - Identitas mockup & jumlah panel
 * - Switcher tema latar (Brand Amber, Light Studio, Dark Studio)
 * - Toggle label komponen 3D & tombol Reset Camera
 */
export function HeaderBar({
  activeTheme,
  onSelectTheme,
  showLabels,
  onToggleLabels,
  onResetCamera,
}) {
  return (
    <header className="hud-header">
      <div className="hud-card brand-card">
        <div className="brand-badge" aria-hidden="true">
          <Box size={19} strokeWidth={2.2} />
        </div>
        <div className="brand-text">
          <h1>Risol Mayo 3D Mockup</h1>
          <p>Kemasan 14 Panel • Tekstur 1–6 &amp; #FFECCC</p>
        </div>
      </div>

      <div className="hud-actions">
        <div className="hud-card theme-pills" role="group" aria-label="Pilih tema latar">
          {THEMES.map((theme) => (
            <button
              key={theme.id}
              type="button"
              className={`theme-dot-btn ${activeTheme.id === theme.id ? 'active' : ''}`}
              style={{ backgroundColor: theme.swatch }}
              onClick={() => onSelectTheme(theme)}
              title={`Tema ${theme.label}`}
              aria-label={`Tema ${theme.label}`}
              aria-pressed={activeTheme.id === theme.id}
            />
          ))}
        </div>

        <button
          type="button"
          className={`icon-pill-btn ${showLabels ? 'active-toggle' : ''}`}
          onClick={onToggleLabels}
          title="Tampilkan atau sembunyikan label panel"
          aria-pressed={showLabels}
        >
          <Tag size={15} />
          <span>Label Panel</span>
        </button>

        <button
          type="button"
          className="icon-pill-btn"
          onClick={onResetCamera}
          title="Kembalikan sudut kamera ke posisi langkah aktif"
        >
          <RotateCcw size={15} />
          <span>Reset Kamera</span>
        </button>
      </div>
    </header>
  );
}
