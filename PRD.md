# Product Requirements Document (PRD)
## Website Visualisasi Mockup 3D Interaktif — Packaging Box Dieline

**Lokasi Project:** `C:\Users\Reno Dwi Setyangga\Downloads\mockup`  
**Status Dokumen:** Menunggu Review & Persetujuan Pengguna  
**Tanggal:** 26 November 2026  

---

## 1. Ringkasan Eksekutif

Proyek ini bertujuan membangun sebuah halaman website interaktif berbasis **React + Vite + Three.js** untuk memvisualisasikan gambar mockup **jaring-jaring kemasan kotak (*tuck-top folding box dieline*)** menjadi model **3D interaktif** yang dapat diputar **360 derajat** dan dikendalikan melalui **timeline animasi *step-by-step*** di bagian bawah layar.

Website dirancang responsif agar nyaman digunakan di layar desktop maupun perangkat mobile, dengan antarmuka yang bersih, modern, serta mempertahankan identitas visual dan palet warna dari gambar input (`1.png`).

---

## 2. Analisis Input Gambar Mockup (`1.png`)

Berdasarkan inspeksi visual dan pengukuran piksel terhadap file input (`1414 × 2000 px`), berikut identifikasi bentuk, warna, dan proporsi objek:

### 2.1 Jenis Objek
- **Jenis:** Jaring-jaring kemasan kotak karton (*tuck-top packaging box / mailer box dieline*) yang dapat dilipat dari bidang 2D menjadi sebuah kotak 3D tertutup dengan lidah pengunci atas (*tuck flap*).
- **Total Komponen:** 14 panel yang saling terhubung melalui garis lipatan (*crease lines*):
  - **5 Panel Inti (Kolom Tengah, warna Putih `#FFFFFF`)** — kecuali lidah pengunci paling atas.
  - **8 Panel Sayap / Flap Samping (Kiri & Kanan, warna Kuning Pastel `#FBF386`)**.
  - **1 Panel Lidah Pengunci Trapesium (Atas, warna Kuning Pastel `#FBF386`)**.

### 2.2 Palet Warna Dominan
| Elemen | Kode Hex | Deskripsi Warna |
| :--- | :--- | :--- |
| Latar Belakang Input | `#F6C30A` | Kuning Emas (*Golden Amber*) |
| Panel Inti (Depan, Belakang, Atas, Bawah) | `#FFFFFF` | Putih Solid |
| Flap Samping & Lidah Pengunci Atas | `#FBF386` | Kuning Lemon Pastel |
| Garis Potong & Garis Lipatan (*Outline*) | `#000000` | Hitam Solid |

### 2.3 Proporsi Dimensi Panel (Hasil Pengukuran Gambar `1414 × 2000 px`)
Jika tinggi dinding/ketebalan kotak dijadikan basis unit (`1.0 unit ≈ 202 px`):
1. **Kolom Tengah (Lebar seragam `~825 px` / `4.08 unit`):**
   - *Top Tuck Flap* (Trapesium): tinggi `~173 px` (`0.86 unit`), lebar bawah `~825 px`, lebar atas `~636 px` (`3.15 unit`).
   - *Upper Main Panel / Tutup Atas*: tinggi `~599 px` (`2.97 unit`), lebar `~825 px` (`4.08 unit`).
   - *Middle Spine / Dinding Belakang*: tinggi `~204 px` (`1.01 unit`), lebar `~825 px` (`4.08 unit`).
   - *Lower Main Panel / Alas Bawah*: tinggi `~605 px` (`3.00 unit`), lebar `~825 px` (`4.08 unit`).
   - *Bottom Front Wall / Dinding Depan*: tinggi `~201 px` (`1.00 unit`), lebar `~825 px` (`4.08 unit`).
2. **Flap Samping Kiri & Kanan (Simetris):**
   - *Upper Side Flaps* (pada Tutup Atas): lebar `~241.5 px` (`1.20 unit`), tinggi `~599 px`.
   - *Middle Dust Flaps* (pada Dinding Belakang): lebar `~141 px` (`0.70 unit`), tinggi `~204 px`.
   - *Lower Side Flaps* (pada Alas Bawah): lebar `~241.5 px` (`1.20 unit`), tinggi `~605 px`.
   - *Bottom Dust Flaps* (pada Dinding Depan): lebar `~141 px` (`0.70 unit`), tinggi `~201 px`.

### 2.4 Strategi Rekonstruksi Geometri 3D
- Seluruh 14 panel akan dimodelkan secara **hierarkis berbasis engsel (*pivot groups*)** agar dapat beranimasi mulus dari kondisi **2D terbuka datar (100% menyerupai gambar input)** menjadi **kotak kemasan 3D terlipat sempurna**.
- Setiap panel diberi ketebalan karton tipis (mis. `0.025 unit`) dengan material matte/semi-satin serta garis tepi hitam (`Edges` / *crease outline*) agar batas tiap panel tampak tegas seperti ilustrasi aslinya.
- **Catatan Proporsi Flap (`1.20 unit` vs tinggi dinding `1.00 unit`):** Pada gambar 2D, lebar sayap samping utama sedikit lebih lebar (~19%) dibanding tinggi dinding depan/belakang. Saat dilipat 90°, struktur engsel akan diatur dengan *offset* lipatan rapi (atau sedikit penyesuaian sudut/overlap seperti tutup kotak kemasan sesungguhnya) agar tidak terjadi tabrakan permukaan (*z-fighting*).

---

## 3. Arsitektur Teknis & Modul yang Digunakan

### 3.1 Stack Teknologi Utama
- **Framework:** React + Vite
- **3D Engine & Renderer:**
  - `three` — WebGL 3D core
  - `@react-three/fiber` — Declarative React renderer untuk Three.js
  - `@react-three/drei` — Komponen utilitas 3D (`OrbitControls`, `Environment`, `ContactShadows`, `Edges`, `Html`)
- **Animasi & Transisi:**
  - `gsap` — Mengatur interpolasi presisi sudut lipatan tiap engsel kotak, posisi kamera, rotasi 360°, serta *scrubbing* timeline secara real-time.
- **Ikon UI:**
  - `lucide-react` — Ikon kontrol media dan navigasi UI.

### 3.2 Rencana Struktur Folder (`C:\Users\Reno Dwi Setyangga\Downloads\mockup`)
```text
mockup/
├── 1.png                          # Gambar input referensi (tetap dipertahankan)
├── PRD.md                         # Dokumen spesifikasi ini
├── package.json
├── vite.config.js
├── index.html
└── src/
    ├── main.jsx                   # Entry point React
    ├── App.jsx                    # Orkestrator layout utama (Viewport 3D + HUD + Timeline Bar)
    ├── index.css                  # Gaya global & responsif (desktop & mobile)
    ├── constants/
    │   └── mockupSpecs.js         # Konstanta dimensi panel, warna hex, dan konfigurasi engsel
    ├── data/
    │   └── timelineSteps.js       # Definisi 6 langkah animasi (target sudut lipatan, posisi kamera, deskripsi)
    ├── hooks/
    │   └── useTimelineController.js # State management play/pause, next/prev, progress slider, auto-advance
    └── components/
        ├── canvas/
        │   ├── MockupScene.jsx    # Canvas Three.js, pencahayaan studio, bayangan, OrbitControls
        │   ├── FoldingBox3D.jsx   # Model 3D hierarkis 14 panel + garis tepi hitam + logika lipatan & exploded view
        │   └── CameraRig.jsx      # Sinkronisasi transisi kamera per-step tanpa mengunci OrbitControls user
        └── ui/
            ├── HeaderBar.jsx      # HUD atas (judul, badge langkah aktif, reset view, theme/label toggle)
            └── TimelineBar.jsx    # Control bar bawah (Play/Pause, Prev, Next, Progress Slider & Step Markers)
```

---

## 4. Spesifikasi Fitur & Antarmuka (UI/UX)

### 4.1 Area Visualisasi 3D (Tengah Layar)
1. **Posisi & Skalabilitas:** Model mockup ditempatkan tepat di tengah layar dengan *viewport* penuh (`100dvh`), kamera menyesuaikan rasio layar secara otomatis agar proporsional di desktop maupun mobile.
2. **Rotasi 360 Derajat (`OrbitControls`):**
   - Mendukung putar 360° secara horizontal maupun vertikal dengan efek *damping* (lembut saat dilepas).
   - Mendukung zoom-in dan zoom-out (scroll mouse / *pinch gesture* di layar sentuh).
   - Pengguna dapat memutar model secara manual kapan saja; kontrol kamera otomatis hanya berjalan saat berpindah langkah atau tombol *Reset View* ditekan agar tidak bertabrakan dengan interaksi tangan pengguna.
3. **Pencahayaan & Latar Belakang:**
   - Pencahayaan studio (*ambient + key directional light + fill light*) untuk menonjolkan kontras antara panel putih (`#FFFFFF`) dan kuning pastel (`#FBF386`), serta *ContactShadows* di bawah objek.
   - Menyediakan **Background Switcher** di HUD atas:
     - *Brand Amber* (`#F6C30A`, sesuai gambar asli)
     - *Light Studio* (abu-abu/putih lembut untuk kontras maksimal)
     - *Dark Studio* (gelap elegan)

### 4.2 Timeline Control Bar — "Play Step by Step" (Bagian Bawah)
Bar kontrol *floating glassmorphism* di bagian bawah layar berisi:
1. **Tombol `Prev`:** Berpindah ke langkah animasi sebelumnya.
2. **Tombol `Play / Pause`:** Memutar langkah secara berurutan dari langkah aktif hingga selesai (dengan opsi *loop* atau berhenti di akhir), atau menjeda kapan saja.
3. **Tombol `Next`:** Berpindah ke langkah animasi berikutnya.
4. **Slider Progres Interaktif:**
   - Slider kontinu (`0%` hingga `100%`) yang dapat digeser (*scrubbing*) secara halus di antara transisi langkah mana pun.
   - Titik penanda langkah (*step dots/markers*) yang dapat diklik langsung untuk melompat ke langkah spesifik.
5. **Indikator Langkah Aktif:** Menampilkan nomor langkah (`Step X / 6`), nama langkah, dan deskripsi singkat animasi yang sedang berjalan.

### 4.3 Skenario Timeline Animasi (6 Langkah)
Setiap langkah memiliki durasi dan karakter animasi mockup yang berbeda:

| Langkah | Judul Langkah | Animasi Model 3D & Kamera |
| :--- | :--- | :--- |
| **Step 1** | **2D Dieline Layout** | Seluruh 14 panel terbentang datar (`0°` lipatan) menampilkan bentuk jaring-jaring persis seperti gambar input `1.png`. Kamera melakukan *zoom-in* halus dari sudut atas-depan. |
| **Step 2** | **Base & Dust Flaps Fold** | Komponen *dust flaps* sempit melipat ke dalam `90°`, disusul dinding depan, dinding punggung belakang, dan sayap samping bawah melipat ke atas `90°` membentuk wadah dasar kotak. Kamera bergeser ke sudut isometrik 3/4. |
| **Step 3** | **Lid & Tuck Closure** | Tutup atas berayun menutup `90°`, kedua sayap samping atas melipat ke bawah mengapit sisi kotak, dan lidah trapesium (*tuck flap*) masuk mengunci ke dalam dinding depan. Kamera mendekat (*zoom-in*) ke area tutup depan. |
| **Step 4** | **360° Product Showcase** | Dalam kondisi kotak tertutup sempurna, model melakukan rotasi penuh **360°** secara halus agar seluruh sisi (depan, samping kuning pastel, belakang, atas, dan bawah) terlihat utuh. |
| **Step 5** | **Lid Open & Interior View** | Lidah pengunci terbuka dan tutup atas terangkat sekitar `110°` ke belakang; kamera melakukan *zoom-in* mengarah ke bagian dalam kotak untuk memperlihatkan ruang interior dan posisi *dust flaps*. |
| **Step 6** | **Exploded Anatomy View** | Seluruh komponen utama (tutup atas, sayap kiri/kanan, dinding depan/belakang, alas bawah) memisah secara spasial (*exploded view*) sambil berputar perlahan untuk menunjukkan struktur susunan komponen kotak. |

---

## 5. Rencana Pengerjaan & Verifikasi

1. **Setup Project:** Inisialisasi project React + Vite di `C:\Users\Reno Dwi Setyangga\Downloads\mockup` (tanpa menimpa `1.png` dan `PRD.md`), lalu instalasi modul `three`, `@react-three/fiber`, `@react-three/drei`, `gsap`, `lucide-react`.
2. **Konstruksi Model 3D:** Implementasi `FoldingBox3D.jsx` berdasarkan koordinat & warna terukur dari `1.png`, verifikasi tidak ada *flickering / z-fighting*.
3. **Integrasi Timeline & OrbitControls:** Menghubungkan `useTimelineController` dengan interpolasi GSAP/per-frame pada sudut engsel panel dan kamera.
4. **Polishing & Responsivitas:** Penyesuaian tampilan HUD dan Timeline Bar pada breakpoint mobile (`< 640px`) dan desktop.
5. **Verifikasi Akhir:**
   - Menjalankan `npm run build` dan `npm run dev`.
   - Memastikan tidak ada error kompilasi maupun runtime di console browser.
   - Memastikan interaksi drag 360° (`OrbitControls`), seluruh kontrol timeline (`Play/Pause/Next/Prev/Slider`), dan animasi di setiap langkah berjalan mulus.

---

## 6. Poin Konfirmasi Sebelum Implementasi

Mohon periksa PRD ini. Apabila ada penyesuaian, silakan beri tahu sebelum eksekusi dimulai:
1. **Interpretasi Objek:** Apakah struktur lipatan **kotak kemasan *tuck-top* 14 panel** di atas sudah sesuai dengan mockup yang Anda maksud?
2. **Proporsi Sayap Samping (`241.5 px` vs tinggi dinding `202 px`):** Saat kotak menutup di Step 3 & 4, apakah sayap samping ingin dibuat **presisi rata dengan tinggi dinding (di-trim ke `1.00 unit` saat tertutup / atau sedikit dilipat)** agar tertutup rata tanpa menyembul ke bawah/atas, atau dibiarkan sesuai ukuran mentah gambar 2D? *(Rekomendasi default: bagian sayap tutup atas diselaraskan rapi agar menyelimuti dinding samping tanpa menonjol melebihi alas).*
3. **Warna Latar Default:** Apakah Anda setuju menggunakan warna latar **Kuning Emas (`#F6C30A`)** sebagai tema default (dengan opsi *switcher* ke Studio Light / Studio Dark di pojok atas)?
4. **Skenario 6 Langkah Timeline:** Apakah ke-6 langkah animasi di Bagian 4.3 sudah sesuai, atau ada langkah khusus yang ingin ditambah/ubah?
