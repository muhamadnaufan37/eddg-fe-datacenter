# Panduan Integrasi Frontend ZISWAF — Midtrans (Snap & Core API)

Dokumen ini adalah panduan integrasi **Frontend ZISWAF** setelah payment gateway donasi ZISWAF beralih ke **Midtrans** (mendukung **2 mode**: `snap` dan `core_api`).

---

## 1. Autentikasi Sesi ZISWAF

- **Publik / Browser Session (HttpOnly Cookie)**:
  1. `POST /api/v1/ziswaf/session` (`withCredentials: true`) → backend membuat cookie `ziswaf_session` (HttpOnly).
  2. Kirim semua request `/api/v1/ziswaf/*` dengan `withCredentials: true`.
  3. Logout sesi: `DELETE /api/v1/ziswaf/session`.
- **User Login / Admin ZISWAF (`role_id = 1, 3, 5`)**:
  - Kirim `Authorization: Bearer <jwt_token>` (prioritas di atas cookie).

---

## 2. Buat Donasi ZISWAF (`POST /api/v1/ziswaf/donations`)

Endpoint ini **idempoten** berdasarkan `request_id` (UUID v4 — generate baru untuk setiap transaksi baru; kirim UUID yang sama jika retry).

### Opsi A — Mode `snap` (Default, Popup / Redirect Midtrans)
```json
{
  "request_id": "550e8400-e29b-41d4-a716-446655440000",
  "donation_type": "infaq",
  "amount": 50000,
  "mode": "snap",
  "metode": "snap",
  "donor_name": "Hamba Allah",
  "donor_email": "donatur@example.com"
}
```
- Field respons utama:
  - `data.uuid` *(ID donasi untuk cek status)*
  - `data.order_id` *(contoh `ZISWAF-20261201-AB12CD34`)*
  - `data.snap_token` *(untuk `window.snap.pay(data.snap_token)`)*
  - `data.payment_url` *(redirect URL fallback)*
  - `data.client_key`, `data.is_production`, `data.payment_instructions.snap_js_url`

### Opsi B — Mode `core_api` (Custom UI di Frontend tanpa Popup Snap)
- **QRIS**:
  ```json
  {
    "request_id": "550e8400-e29b-41d4-a716-446655440001",
    "donation_type": "zakat",
    "amount": 100000,
    "mode": "core_api",
    "metode": "qris"
  }
  ```
  → Tampilkan gambar QR dari `data.qr_url` / `data.payment_instructions.qr_url` (atau render `data.payment_instructions.qr_string`).
- **Virtual Account**:
  ```json
  {
    "request_id": "550e8400-e29b-41d4-a716-446655440002",
    "donation_type": "sodakoh",
    "amount": 75000,
    "mode": "core_api",
    "metode": "va",
    "bank": "bca"
  }
  ```
  *(Pilihan `bank`: `bca`, `bni`, `bri`, `cimb`, `permata`, `mandiri`.)*
  → Tampilkan `data.payment_instructions.bank` dan `data.payment_instructions.va_number` *(khusus Mandiri: `biller_code` & `bill_key`)*.
- **E-Wallet (GoPay / ShopeePay)**:
  ```json
  {
    "request_id": "550e8400-e29b-41d4-a716-446655440003",
    "donation_type": "wakaf",
    "amount": 250000,
    "mode": "core_api",
    "metode": "ewallet",
    "ewallet_provider": "gopay"
  }
  ```
  → Tampilkan QR `data.payment_instructions.qr_url` atau tombol buka aplikasi ke `data.payment_instructions.deeplink_url`.

*Nilai `donation_type` yang didukung:* `zakat`, `infaq`, `sodakoh`, `wakaf`.

---

## 3. Cek Status & Auto-Sync Pembayaran (`GET /api/v1/ziswaf/donations/{uuid}`)

Setelah user selesai membayar (callback `onSuccess` / `onPending` Snap atau setelah transfer VA/QRIS), polling endpoint berikut setiap **3–5 detik**:

```http
GET /api/v1/ziswaf/donations/{uuid}
```

- **Dual Confirmation Aktif**: selama status masih `pending`, backend otomatis mengecek status terbaru ke Midtrans Core API (`GET /v2/{order_id}/status`, dengan cache 3 detik) sebagai fallback apabila webhook Midtrans belum masuk (atau saat testing di localhost tanpa ngrok).
- Status donasi:
  - `pending` → masih menunggu pembayaran
  - `success` → donasi berhasil masuk (`paid_at` terisi) — tampilkan halaman terima kasih & bukti donasi
  - `expired` → waktu bayar habis
  - `failed` → transaksi dibatalkan/ditolak

---

## 4. Riwayat Donasi & Laporan Admin

- **Riwayat Donasi User/Sesi**: `GET /api/v1/ziswaf/donations?per_page=15`
- **Admin Daftar Donasi (`role_id = 1, 3, 5`)**: `GET /api/v1/ziswaf/admin/donations?status=success&donation_type=zakat`
- **Admin Laporan Pendapatan (`role_id = 1, 3, 5`)**: `GET /api/v1/ziswaf/admin/revenue?start_date=2026-12-01&end_date=2026-12-31`

---

## 5. Konfigurasi Webhook Midtrans (Backend Only)

- URL Notification di Midtrans Dashboard:
  ```text
  https://apimain.digitaldatagenerus.com/api/v1/ziswaf/webhook
  ```
- Backend memverifikasi `signature_key` (`SHA512(order_id + status_code + gross_amount + server_key)`) secara otomatis dan idempoten. Frontend **tidak perlu** memanggil webhook ini.
- Secara default ZISWAF memakai kunci `MIDTRANS_*` yang sama dengan Barokahiin. Jika ingin memisahkan merchant Midtrans khusus ZISWAF, cukup tambahkan di `.env`:
  ```env
  ZISWAF_MIDTRANS_SERVER_KEY=
  ZISWAF_MIDTRANS_CLIENT_KEY=
  ZISWAF_MIDTRANS_IS_PRODUCTION=false
  ZISWAF_MIDTRANS_FINISH_URL=
  ```
