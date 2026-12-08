export const FEATURE_FLAGS = {
  /**
   * Nonaktifkan sementara layanan ZISWAF Digital.
   * Ubah ke `true` untuk mengaktifkan kembali rute, navigasi, pintasan, dan modal ZISWAF.
   */
  ziswafEnabled: false,

  /**
   * Sembunyikan "Cek Device ID" dari menu, katalog, popover, drawer, dan command palette.
   * Rute `/digital-data/device-id` tetap aktif dan dapat diakses langsung melalui URL.
   */
  deviceIdVisibleInMenu: false,
} as const;
