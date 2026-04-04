# Dokumentasi Kodebase

Dokumentasi fungsi, komponen, dan konfigurasi untuk project ini. Tersusun per folder dan file.

## Struktur & Ringkasan

- `src/assets/` – kumpulan aset gambar, ikon, 3D, dan audio; `index.js` mengkonsolidasi ekspor.
- `src/components/` – komponen UI reusable: `Navbar`, `Alert`, `CTA`, `HomeInfo`, `Loader`, `Statistic`.
- `src/constants/` – data statis: `skills`, `experiences`, `socialLinks`, `projects`.
- `src/hooks/` – custom hook: `useAlert`.
- `src/models/` – komponen 3D (React Three Fiber / Drei): `Bird`, `Fox`, `Island`, `Plane`, `Sky`.
- `src/pages/` – halaman aplikasi: `Home`, `About`, `Projects`, `Contact`, `StatisticPage`, `Soon`.
- `src/App.jsx` – routing utama dengan `react-router-dom`.
- `src/index.css` – gaya global dan utilitas Tailwind yang diperluas.
- `src/main.jsx` – entry point React.
- `tailwind.config.js` – konfigurasi Tailwind (content, theme.extend).

## src/assets

**icons/index.js**

- Mengimpor dan mengekspor ikon sebagai named exports untuk kemudahan impor di seluruh app.
- Referensi: `src/assets/icons/index.js:30-58`.

**images/index.js**

- Mengimpor dan mengekspor gambar sebagai named exports.
- Referensi: `src/assets/images/index.js:16-31`.

**3d/**

- Berisi file `.glb` untuk model 3D yang digunakan oleh komponen di `src/models/`.

**Lainnya**

- `sakura.mp3` diputar di halaman `Home` untuk background music.

## src/components

**Navbar**

- Fungsi: menampilkan header dengan logo dan navigasi.
- API: tanpa props; memakai `NavLink` untuk highlight route aktif.
- Referensi: `src/components/Navbar.jsx:3-22`.

**Alert**

- Fungsi: banner alert di atas halaman.
- Props: `type` (`'danger'|'success'`), `text` (string).
- Perilaku: mengubah warna dan label berdasarkan `type`.
- Referensi: `src/components/Alert.jsx:1-12`.

**CTA**

- Fungsi: section ajakan beraksi dengan link ke `/contact`.
- API: tanpa props.
- Referensi: `src/components/CTA.jsx:4-16`.

**HomeInfo**

- Fungsi: menampilkan konten sesuai tahap (`currentStage`).
- API: `currentStage` (number 1–4).
- Internal: `InfoBox` komponen kecil dengan tombol dan ikon panah.
- Referensi: `src/components/HomeInfo.jsx:5-13`, `src/components/HomeInfo.jsx:15-43`, `src/components/HomeInfo.jsx:45-49`.

**Loader**

- Fungsi: spinner loading di tengah canvas 3D (`<Html center>` dari Drei).
- API: tanpa props.
- Referensi: `src/components/Loader.jsx:3-13`.

**Statistic (komponen)**

- Fungsi: menampilkan kartu statistik (Project, Tahun Pengalaman, Sertifikat).
- API: tanpa props; menggunakan data lokal `stats`.
- Referensi: `src/components/Statistic.jsx:9-25`, `src/components/Statistic.jsx:27-42`.

## src/constants

**index.js**

- `skills`: daftar kemampuan dengan `imageUrl`, `name`, `type`. Referensi: `src/constants/index.js:23-104`.
- `experiences`: timeline pendidikan dengan `title`, `company_name`, `icon`, `iconBg`, `date`, `points[]`. Referensi: `src/constants/index.js:106-159`.
- `socialLinks`: link kontak, GitHub, LinkedIn. Referensi: `src/constants/index.js:161-177`.
- `projects`: daftar project dengan gambar (bisa `imageUrl` tunggal atau `images[]`), `theme`, `name`, `description`, `link`. Referensi: `src/constants/index.js:179-230`.

## src/hooks

**useAlert**

- Fungsi: custom hook untuk alert sederhana.
- State: `{ show: boolean, text: string, type: 'danger'|'success' }`.
- API:
  - `showAlert({ text, type = 'danger' })` – menampilkan alert. Referensi: `src/hooks/useAlert.js:6-10`.
  - `hideAlert()` – menyembunyikan alert. Referensi: `src/hooks/useAlert.js:12-16`.
  - Mengembalikan `{ alert, showAlert, hideAlert }`. Referensi: `src/hooks/useAlert.js:18-21`.

## src/models (3D)

Semua komponen adalah React components yang merender objek 3D dengan React Three Fiber/Drei.

**Bird**

- Perilaku: memutar animasi `'Take 001'` dan menggerakkan posisi berdasar waktu; membalik arah bila melewati batas relatif kamera.
- API: tanpa props.
- Referensi: `src/models/Bird.jsx:7-14`, `src/models/Bird.jsx:16-39`, `src/models/Bird.jsx:41-46`.

**Fox**

- Props: `currentAnimation` (string) – memilih animasi aktif.
- Perilaku: menghentikan semua aksi, lalu `play()` animasi yang dipilih bila tersedia.
- Referensi: `src/models/Fox.jsx:14-18`, `src/models/Fox.jsx:19-25`, `src/models/Fox.jsx:27-63`.

**Island**

- Props: `isRotating`, `setIsRotating`, `setCurrentStage`, plus `...props` untuk posisi/scale/rotasi.
- Perilaku:
  - Pointer & keyboard handler untuk rotasi; inersia dengan `dampingFactor`.
  - Menetapkan `currentStage` berdasarkan orientasi pulau.
- Referensi: `src/models/Island.jsx:16-25`, `src/models/Island.jsx:26-59`, `src/models/Island.jsx:61-77`, `src/models/Island.jsx:79-112`, `src/models/Island.jsx:114-129`, `src/models/Island.jsx:131-161`.

**Plane**

- Props: `isRotating` (boolean) – mengontrol play/stop animasi `'Take 001'`.
- Referensi: `src/models/Plane.jsx:6-10`, `src/models/Plane.jsx:11-18`, `src/models/Plane.jsx:20-26`.

**Sky**

- Props: `isRotating` (boolean) – bila true, rotasi `y` bertambah tiap frame.
- Referensi: `src/models/Sky.jsx:7-15`, `src/models/Sky.jsx:17-21`.

## src/pages

**Home**

- State: `isRotating`, `currentStage`, `isPlayingMusic`; `audioRef` untuk `sakura.mp3`.
- Fungsi:
  - `adjustIslandForScreenSize()` – menentukan `scale`, `position`, `rotation` pulau. Referensi: `src/pages/Home.jsx:32-44`.
  - `adjustPlaneForScreenSize()` – menentukan `scale` dan `position` pesawat. Referensi: `src/pages/Home.jsx:46-58`.
- Render: `Canvas` dengan `Bird`, `Sky`, `Island`, `Plane`; overlay `Homeinfo`. Tombol toggle musik di kiri bawah.
- Referensi: `src/pages/Home.jsx:1-13`, `src/pages/Home.jsx:14-31`, `src/pages/Home.jsx:60-103`, `src/pages/Home.jsx:104-112`.

**About**

- Menampilkan profil singkat, daftar skills dari `constants.skills`, dan timeline pendidikan dari `constants.experiences` menggunakan `react-vertical-timeline-component`.
- Referensi: `src/pages/About.jsx:8-10`, `src/pages/About.jsx:11-39`, `src/pages/About.jsx:41-58`, `src/pages/About.jsx:60-118`, `src/pages/About.jsx:120-123`.

**Projects**

- Menampilkan daftar project dari `constants.projects`.
- Komponen internal `ProjectCard` dengan image scroller horizontal bila `images[]` tersedia.
- Fungsi: `scrollNext()`, `scrollPrev()`, `updateEdges()` untuk kontrol scroller; efek mendaftar event scroll & resize.
- Referensi: `src/pages/Projects.jsx:1-6`, `src/pages/Projects.jsx:7-22`, `src/pages/Projects.jsx:23-45`, `src/pages/Projects.jsx:46-119`, `src/pages/Projects.jsx:121-153`.

**Contact**

- Form kontak memakai `emailjs` dan hook `useAlert`.
- State: `form`, `isLoading`, `currentAnimation` (mengontrol animasi `Fox`).
- Fungsi:
  - `handleChange(e)` – update field form. Referensi: `src/pages/Contact.jsx:19-21`.
  - `handleSubmit(e)` – kirim email via `emailjs`; show/hide alert; reset form & animasi. Referensi: `src/pages/Contact.jsx:23-55`.
  - `handleFocus()` / `handleBlur()` – set animasi `walk`/`idle`. Referensi: `src/pages/Contact.jsx:57-58`.
- Konfigurasi env yang diperlukan: `VITE_APP_EMAILJS_SERVICE_ID`, `VITE_APP_EMAILJS_TEMPLATE_ID`, `VITE_APP_EMAILJS_PUBLIC_KEY`.
- Render: form di kiri, canvas `Fox` di kanan.
- Referensi: `src/pages/Contact.jsx:1-10`, `src/pages/Contact.jsx:11-18`, `src/pages/Contact.jsx:60-147`.

**StatisticPage**

- Menampilkan komponen `Statistic` dan grafik menggunakan `recharts`.
- Data lokal: `projectData`, `experienceData`, `certificateData`.
- Fitur: menghitung jumlah pengunjung halaman dengan `localStorage`.
- Referensi: `src/pages/Statistic.jsx:1-14`, `src/pages/Statistic.jsx:16-54`, `src/pages/Statistic.jsx:56-66`, `src/pages/Statistic.jsx:68-170`.

**Soon**

- Halaman placeholder “Coming Soon” dengan tautan navigasi cepat.
- Referensi: `src/pages/Soon.jsx:4-32`.

**index.js (pages)**

- Mengekspor semua halaman sebagai named exports untuk kemudahan impor.
- Referensi: `src/pages/index.js:1-7`.

## src/App.jsx

- Routing utama aplikasi dengan `react-router-dom`.
- Rute: `/`, `/about`, `/projects`, `/statistic`, `/contact`, `/soon`.
- Referensi: `src/App.jsx:11-23`.

## src/index.css

- Mengimpor font Google `Poppins` dan `Work Sans`; mendefinisikan Tailwind layers dan utilitas kustom.
- Utilitas penting: `.max-container`, `.head-text`, `.subhead-text`, `.blue-gradient_text`, `.input`, `.textarea`, `.btn`, `.header`, `.footer`, `.info-box`, `.neo-btn`, `.cta`, `.cta-text`, `.no-scrollbar`, `.glassmorphism`, `.logo`, `.block-container` + variasi `.btn-back-*`, `.btn-front`, `.neo-brutalism-*`.
- Efek global: perubahan background saat hover `.card[data-color]` menggunakan `:has()`.
- Referensi: `src/index.css:1-107`, `src/index.css:110-179`, `src/index.css:181-196`.

## src/main.jsx

- Entry point: render `<App />` ke elemen `#root`.
- Referensi: `src/main.jsx:6`.

## tailwind.config.js

- `content`: memindai `index.html` dan `src/**/*.{js,ts,jsx,tsx}`.
- `theme.extend`:
  - `colors`: `gray.200`, `black.DEFAULT`, `black.500`, `blue.500`.
  - `fontFamily`: `worksans`, `poppins`.
  - `boxShadow`: `card`.
- Referensi: `tailwind.config.js:1-31`.
