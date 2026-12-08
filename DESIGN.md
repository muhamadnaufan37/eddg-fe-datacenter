# DESIGN.md: SIPANDA Data Center

## Identity & Personality

- **Product:** SIPANDA Data Center (Sistem Informasi Terpadu & Digital Data Generus).
- **Audience:** Masyarakat dan pengurus generus yang mengakses layanan publik (Sensus, CAI, Pengaduan, Presensi, Data Wilayah, Cek Pajak Kendaraan, Device ID, dan ZISWAF Digital) dari ponsel maupun desktop.
- **Personality:** Responsif, taktil, modern tanpa dekorasi kosong, cepat dinavigasi lewat sentuhan maupun pintasan keyboard.
- **Design Read:** Portal layanan publik digital interaktif dengan bahasa editorial yang bersih, navigasi floating pill + bottom tab bar + command palette, serta mikro-interaksi berbasis fisika pegas.
- **Dial:** `ENERGY 2 / RHYTHM 3 / MOTION 2`
  - **ENERGY 2 (Balanced):** Percaya diri dan hidup lewat hierarki tipografi tajam, permukaan kontras jelas, dan respons sentuhan taktil tanpa dekorasi glow/orb kosong.
  - **RHYTHM 3 (Varied):** Komposisi asimetris antar seksi (hero split editorial, sorotan layanan utama 2 kolom, direktori interaktif dengan tab animasi) agar tidak monoton seperti grid kartu seragam.
  - **MOTION 2 (Purposeful):** Smooth scroll Lenis, koreografi masuk GSAP ScrollTrigger yang halus, dan mikro-interaksi pegas Motion (`layoutId`, `whileTap`, `AnimatePresence` untuk Bottom Sheet, Side Drawer, Anchored Popover, dan Command Palette). Seluruh gerak non-esensial tunduk pada `prefers-reduced-motion: reduce`.

## Navigation Architecture

- **Desktop & Tablet (`md+`):** Floating Pill Navbar di bagian atas (`top-3`) dengan indikator aktif bergeser (`layoutId`), Anchored Popover untuk layanan utilitas/referensi, tombol Command Palette (`Ctrl+K` / `⌘K`), toggle tema beranimasi, dan pemicu Side Drawer.
- **Mobile (`< md`):** Top bar ringkas + **Bottom Tab Bar** melayang di bagian bawah (Beranda, Sensus, ZISWAF, Cari/Command Palette, Menu/Side Drawer) dengan safe-area inset dan padding bawah halaman agar konten tidak pernah tertutup.
- **Interactive Overlays:**
  - **Popup Bottom Sheet:** Modal meluncur dari bawah ke atas dengan pegas Motion, handle atas, dukungan drag-to-dismiss, `Escape`, dan focus trap.
  - **Side Drawer:** Panel samping geser dengan navigasi terkelompok untuk seluruh 8 layanan dan pengaturan tema.
  - **Anchored Popover:** Menu mengambang yang menempel pada tombol pemicu dengan penutupan klik-luar dan `Escape`.
  - **Command Palette (`Ctrl+K` / `⌘K`):** Pencarian cepat lintas seluruh layanan, sub-aksi (registrasi, pencarian, e-ticket, donasi), dan aksi sistem (ganti tema).

## Color Palette (Terverifikasi WCAG AA via `contrast-check.py`)

Maksimal 2 warna inti + 1 aksen fungsional (di luar netral):

- **Core Brand Blue (Aksi utama & navigasi):**
  - Light Primary: `#1d4ed8` (`6.70:1` terhadap `#ffffff`, PASS AA)
  - Light Primary Hover: `#1e40af` (`8.59:1`, PASS AA)
  - Dark Primary Text/Link: `#93c5fd` di atas `#0f172a` (`9.90:1`, PASS AA)
  - Dark Primary Button: `#60a5fa` dengan teks `#0f172a` (`7.02:1`, PASS AA)
- **Functional Accent (Layanan sosial ZISWAF & status sukses):**
  - Light Accent: `#047857` (`5.48:1` terhadap `#ffffff`, PASS AA)
  - Dark Accent: `#34d399` di atas `#0f172a` (`10.2:1`, PASS AA)
- **Neutrals:**
  - Light Canvas: `#f4f6f9`, Surface: `#ffffff`, Muted Surface: `#f8fafc`, Border: `#cbd5e1`, Text: `#0f172a`, Muted Text: `#475569` (`7.58:1` di atas putih, PASS AA)
  - Dark Canvas: `#0b1120`, Surface: `#151f32`, Elevated: `#1e293b`, Border: `#334155`, Text: `#f1f5f9`, Muted Text: `#cbd5e1` (`9.85:1` di atas `#1e293b`, PASS AA)

## Typography, Radius & Elevation

- **Typeface:** `Poppins` (satu pemuatan `<link>` di `index.html`).
- **Radius Scale:** `rounded-lg` (badge/chip), `rounded-xl` (tombol/input), `rounded-2xl` (kartu), `rounded-t-3xl` (bottom sheet), `rounded-full` (floating pill navbar & tab indikator).
- **Elevation & Glass Cap:** Kartu duduk datar dengan border tegas dan perubahan border/translasi halus saat hover; `backdrop-blur` dibatasi hanya pada floating navbar, bottom tab bar, dan overlay modal.
- **Identity Motif:** Floating pill navigation, kode layanan monospaced (`SRV-01`), dan aksen spring pill pada kontrol aktif.
