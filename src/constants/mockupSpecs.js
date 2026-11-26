/**
 * Spesifikasi geometri, proporsi panel, dan palet warna
 * berdasarkan desain mockup Risol Mayo Mow Mow (mockup.png & 1.jpeg - 6.jpeg).
 * Rasio dimensi diselaraskan persis dengan rasio piksel tekstur:
 * - 5.jpeg & 6.jpeg: 1562 x 1065 (4.40 : 3.00)
 * - 3.jpeg & 4.jpeg: 1562 x 355  (4.40 : 1.00)
 * - 1.jpeg & 2.jpeg: 1383 x 461  (3.00 : 1.00)
 */

export const BOX_COLORS = {
  unnumberedCream: '#ffeccc',
  creaseBlack: '#141414',
};

export const THEMES = [
  {
    id: 'cream',
    label: 'Warm Cream',
    bg: '#FFF3CB',
    isDark: false,
    swatch: '#FFF3CB',
  },
  {
    id: 'amber',
    label: 'Brand Amber',
    bg: '#F6C30A',
    isDark: false,
    swatch: '#F6C30A',
  },
  {
    id: 'light',
    label: 'Light Studio',
    bg: '#EEF1F5',
    isDark: false,
    swatch: '#EEF1F5',
  },
  {
    id: 'dark',
    label: 'Dark Studio',
    bg: '#13161F',
    isDark: true,
    swatch: '#13161F',
  },
];

// Dimensi terukur (dalam unit Three.js) sesuai proporsi akurat tekstur
export const BOX_DIMS = {
  width: 4.40,         // Lebar panel 3, 4, 5, 6 (1562 px / 355 px = 4.40)
  length: 3.00,        // Panjang panel 1, 2, 5, 6 (1065 px / 355 px = 3.00)
  wallHeight: 1.00,    // Tinggi dinding panel 3 & 4 (355 px = 1.00)
  lowerSideWidth: 1.00,// Lebar flap samping bawah 1 & 2 (1383 / 461 = 3.00 : 1.00)
  upperSideWidth: 0.94,// Lebar flap samping tutup atas (#ffeccc, menyelip ke dalam 1 & 2)
  dustFlapWidth: 0.72, // Lebar dust flap sempit (#ffeccc)
  tuckHeight: 0.86,    // Tinggi lidah pengunci trapesium (#ffeccc)
  tuckTopWidth: 3.38,  // Lebar sisi atas trapesium (#ffeccc)
  thickness: 0.026,    // Ketebalan karton fisik
};

// Durasi per-step saat Play otomatis (detik)
export const STEP_DURATION_SECONDS = 3.8;
