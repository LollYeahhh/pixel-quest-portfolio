# Pixel Quest Portfolio

Website portfolio bergaya pixel milik Erik Widianto, dibuat dari desain Figma
"UI/UX PORTO". Tahap ini berisi **dashboard admin**. Situs publik menyusul.

**Stack:** Next.js (App Router) · TypeScript · Tailwind CSS v4 · Supabase (database, login, penyimpanan file).

---

## 1. Setup pertama kali

1. **Install paket**
   ```bash
   npm install
   ```
2. **Buat project Supabase** di https://supabase.com (gratis).
3. **Buat tabel**: buka Supabase → *SQL Editor*, lalu jalankan isi
   `supabase/schema.sql`. Setelah itu jalankan `supabase/seed.sql` (kategori skill + section homepage), lalu `supabase/migrations/002_design_fields.sql` dan `003_maintenance.sql`. Semua konten diisi lewat admin.
4. **Matikan pendaftaran publik**: *Authentication → Sign In / Providers →* matikan
   "Allow new users to sign up". (Kalaupun lupa, akun baru tetap tidak bisa
   masuk admin, tapi lebih rapi dimatikan.)
5. **Buat akun admin**: *Authentication → Users → Add user*, lalu isi email dan password-mu.
6. **Jadikan akun itu admin**: di SQL Editor jalankan (ganti emailnya):
   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'email-kamu@contoh.com';
   ```
7. **Isi environment**: salin `.env.example` menjadi `.env.local`, lalu isi URL dan
   publishable key dari tombol *Connect → App Frameworks → Next.js*.
8. **Jalankan**
   ```bash
   npm run dev
   ```
   Buka http://localhost:3000/admin dan login.

---

## 2. Struktur folder

```
supabase/
  schema.sql            Tabel, aturan keamanan (RLS) dan bucket file
  seed.sql              Kategori skill + section homepage (tanpa konten)
  reset_content.sql     Hapus semua konten (mulai dari 0)
src/
  proxy.ts              Jalan di setiap request /admin: cek login
  app/
    globals.css         Token warna/font dari design system + kelas .btn, .input, .panel
    layout.tsx          Memuat 3 font pixel
    admin/
      login/            Halaman login + aksi sign in / sign out
      (panel)/          Semua halaman admin yang punya sidebar
        layout.tsx      Sidebar + cek admin
        page.tsx        Dashboard
        projects/       Daftar, tambah, edit, hapus proyek
        skills/         Item dropdown Skills
        homepage/       Nyalakan/matikan dan urutkan section beranda
        media/          Foto untuk halaman Photography
        profile/        Player card + level World map
        messages/       Pesan dari form Contact
  components/admin/     Komponen UI kecil yang dipakai ulang (Toggle, Modal, TagInput, …)
  lib/
    supabase/           Koneksi Supabase (server + proxy)
    auth.ts             requireAdmin(): cek akses di setiap halaman dan aksi
    storage.ts          Upload / hapus file
    constants.ts        Daftar tetap (album foto)
    types.ts            Tipe data tiap tabel
    utils.ts            Fungsi bantu kecil (slugify, moveItem, …)
```

## 3. Pola yang dipakai di seluruh kode

- **Halaman (`page.tsx`)** adalah *Server Component*: mengambil data langsung dari Supabase.
- **Perubahan data** lewat *Server Action* di file `actions.ts` di folder yang sama.
  Setiap aksi diawali `requireAdmin()`, karena Server Action bisa dipanggil langsung dari luar.
- **Filter, pencarian, dan item terpilih** disimpan di URL (`?skill=uiux`, `?photo=…`),
  jadi cukup pakai link biasa tanpa state di browser.
- **Komponen interaktif** (form dengan preview, editor urutan) diberi `"use client"` dan
  dipisah ke file sendiri.
- **Keamanan berlapis**: proxy (harus login) → `requireAdmin()` (harus ada di tabel
  `admins`) → RLS database (yang terakhir menentukan).

## 4. Perintah

| Perintah        | Fungsi                          |
|-----------------|---------------------------------|
| `npm run dev`   | Server lokal untuk development  |
| `npm run build` | Build produksi + cek tipe       |
| `npm run lint`  | Cek gaya dan kesalahan kode     |
| `npm test`      | Tes untuk fungsi di `lib/utils` |

## 5. Deploy

Push ke GitHub, import di https://vercel.com, lalu isi dua environment variable yang
sama seperti di `.env.local`.
