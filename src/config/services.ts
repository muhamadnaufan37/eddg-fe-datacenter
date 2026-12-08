import { FEATURE_FLAGS } from "./features";

export type ServiceCategory =
  | "Layanan Utama"
  | "Layanan Khusus"
  | "Data Referensi"
  | "Layanan Sosial"
  | "Utilitas";

export type ServiceIconKey =
  | "sensus"
  | "cai"
  | "presensi"
  | "pengaduan"
  | "wilayah"
  | "ziswaf"
  | "sambara"
  | "device-id";

export interface ServiceEntry {
  id: ServiceIconKey;
  code: string;
  title: string;
  shortTitle: string;
  category: ServiceCategory;
  description: string;
  path: string;
  tags: string[];
  accent?: "emerald" | "blue";
  featured?: boolean;
}

export interface CommandQuickAction {
  id: string;
  title: string;
  subtitle: string;
  group: "Aksi Cepat" | "Layanan";
  path: string;
  keywords: string[];
  iconKey: ServiceIconKey;
}

const ALL_SIPANDA_SERVICES: ServiceEntry[] = [
  {
    id: "sensus",
    code: "SRV-01",
    title: "Menu Sensus",
    shortTitle: "Sensus",
    category: "Layanan Utama",
    description:
      "Pencatatan, pendaftaran baru, dan pencarian data sensus generus secara terpusat.",
    path: "/digital-data/sensus",
    tags: ["Pencarian Data", "Registrasi Baru", "Portofolio"],
    accent: "blue",
    featured: true,
  },
  {
    id: "ziswaf",
    code: "SRV-02",
    title: "ZISWAF Digital",
    shortTitle: "ZISWAF",
    category: "Layanan Sosial",
    description:
      "Salurkan Zakat, Infaq, Sodakoh, dan Wakaf secara online melalui Midtrans (Snap, QRIS, Virtual Account, E-Wallet).",
    path: "/digital-data/ziswaf",
    tags: ["Zakat", "Infaq", "Sodakoh", "Wakaf"],
    accent: "emerald",
    featured: true,
  },
  {
    id: "cai",
    code: "SRV-03",
    title: "Menu CAI",
    shortTitle: "CAI",
    category: "Layanan Utama",
    description:
      "Pengelolaan data peserta kegiatan CAI, pendaftaran peserta, dan pemulihan data tahunan.",
    path: "/digital-data/cai",
    tags: ["Pencarian Peserta", "Registrasi CAI", "Pemulihan Tahun"],
    accent: "blue",
  },
  {
    id: "presensi",
    code: "SRV-04",
    title: "Presensi Kegiatan",
    shortTitle: "Presensi",
    category: "Layanan Utama",
    description:
      "Pencatatan kehadiran peserta kegiatan Sensus dan CAI melalui daftar nama atau tapping RFID.",
    path: "/digital-data/presensi",
    tags: ["Presensi Manual", "Tapping RFID", "Kode Kegiatan"],
    accent: "blue",
  },
  {
    id: "pengaduan",
    code: "SRV-05",
    title: "Menu Pengaduan",
    shortTitle: "Pengaduan",
    category: "Layanan Khusus",
    description:
      "Pelaporan kendala data, kritik dan saran lewat e-ticket, serta pelacakan status tindak lanjut.",
    path: "/digital-data/pengaduan",
    tags: ["Buat E-Ticket", "Lacak Status", "Bantuan"],
    accent: "blue",
  },
  {
    id: "wilayah",
    code: "SRV-06",
    title: "Data Wilayah",
    shortTitle: "Wilayah",
    category: "Data Referensi",
    description:
      "Direktori struktur wilayah Daerah, Desa, dan Kelompok lengkap dengan alamat serta peta lokasi.",
    path: "/digital-data/wilayah",
    tags: ["Daerah", "Desa", "Kelompok", "Peta"],
    accent: "blue",
  },
  {
    id: "sambara",
    code: "SRV-07",
    title: "Cek Pajak Kendaraan",
    shortTitle: "Cek Pajak",
    category: "Utilitas",
    description:
      "Pengecekan informasi tagihan pajak kendaraan bermotor (PKB) khusus wilayah Jawa Barat.",
    path: "/digital-data/sambara/cek-pajak-kendaraan",
    tags: ["Pajak", "PKB", "Jawa Barat"],
    accent: "blue",
  },
  {
    id: "device-id",
    code: "SRV-08",
    title: "Cek Device ID",
    shortTitle: "Device ID",
    category: "Utilitas",
    description:
      "Periksa dan salin identitas perangkat (Device UUID) serta informasi browser yang sedang digunakan.",
    path: "/digital-data/device-id",
    tags: ["Device UUID", "Browser", "Diagnostik"],
    accent: "blue",
  },
];

const ALL_COMMAND_QUICK_ACTIONS: CommandQuickAction[] = [
  {
    id: "quick-sensus-search",
    title: "Cari Data Sensus",
    subtitle: "Pencarian peserta sensus berdasarkan nama & orang tua",
    group: "Aksi Cepat",
    path: "/digital-data/sensus/search",
    keywords: ["sensus", "cari", "peserta", "generus"],
    iconKey: "sensus",
  },
  {
    id: "quick-sensus-register",
    title: "Registrasi Sensus Baru",
    subtitle: "Formulir pendaftaran data sensus baru",
    group: "Aksi Cepat",
    path: "/digital-data/sensus/registration",
    keywords: ["sensus", "daftar", "registrasi", "baru"],
    iconKey: "sensus",
  },
  {
    id: "quick-cai-search",
    title: "Cari Peserta CAI",
    subtitle: "Pencarian data & pemulihan tahun peserta CAI",
    group: "Aksi Cepat",
    path: "/digital-data/cai/search",
    keywords: ["cai", "cari", "peserta", "pulihkan"],
    iconKey: "cai",
  },
  {
    id: "quick-cai-register",
    title: "Registrasi Peserta CAI",
    subtitle: "Formulir pendaftaran kegiatan CAI",
    group: "Aksi Cepat",
    path: "/digital-data/cai/registration",
    keywords: ["cai", "daftar", "registrasi"],
    iconKey: "cai",
  },
  {
    id: "quick-eticket",
    title: "Buat E-Ticket Pengaduan",
    subtitle: "Laporkan kendala data atau kirim kritik & saran",
    group: "Aksi Cepat",
    path: "/digital-data/pengaduan/eticket",
    keywords: ["eticket", "pengaduan", "keluhan", "lapor", "helpdesk"],
    iconKey: "pengaduan",
  },
  {
    id: "quick-lacak-tiket",
    title: "Lacak Status Pengaduan",
    subtitle: "Cek balasan admin dengan nomor kontak pelapor",
    group: "Aksi Cepat",
    path: "/digital-data/pengaduan/search",
    keywords: ["lacak", "tiket", "pengaduan", "status"],
    iconKey: "pengaduan",
  },
  {
    id: "quick-ziswaf",
    title: "Donasi ZISWAF Digital",
    subtitle: "Zakat, Infaq, Sodakoh, Wakaf via Midtrans",
    group: "Aksi Cepat",
    path: "/digital-data/ziswaf",
    keywords: ["ziswaf", "donasi", "zakat", "infaq", "sodakoh", "wakaf", "qris", "midtrans"],
    iconKey: "ziswaf",
  },
];

export const SIPANDA_SERVICES: ServiceEntry[] = ALL_SIPANDA_SERVICES.filter(
  (service) => {
    if (!FEATURE_FLAGS.ziswafEnabled && service.id === "ziswaf") return false;
    if (!FEATURE_FLAGS.deviceIdVisibleInMenu && service.id === "device-id") {
      return false;
    }
    return true;
  },
);

export const COMMAND_QUICK_ACTIONS: CommandQuickAction[] =
  ALL_COMMAND_QUICK_ACTIONS.filter(
    (action) => FEATURE_FLAGS.ziswafEnabled || action.iconKey !== "ziswaf",
  );
