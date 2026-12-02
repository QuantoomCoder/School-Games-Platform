# School Games Platform

Monorepo awal untuk menggabungkan Flappy Face dan Adventure of Patpullians dalam satu Cloudflare Pages project.

## Struktur

- `public/` — file statis website dan kedua game.
- `functions/` — Cloudflare Pages Functions (API).
- `migrations/` — SQL migration untuk Cloudflare D1.
- `source-notes/` — catatan sumber dari ZIP final.

## Deploy frontend pertama

1. Buat repository GitHub baru bernama `School-Games-Platform`.
2. Upload seluruh isi folder ini ke root repository (jangan upload folder pembungkus ZIP).
3. Di Cloudflare Dashboard buka Workers & Pages, lalu buat Pages project dari repository tersebut.
4. Build command: kosongkan.
5. Build output directory: `public`.
6. Root directory: `/` atau kosong (root repository).
7. Deploy.

Setelah deploy:
- Website utama: `https://NAMA-PROJECT.pages.dev`
- Flappy Face: `https://NAMA-PROJECT.pages.dev/games/flappy-face/`
- Adventure of Patpullians: `https://NAMA-PROJECT.pages.dev/games/patpullians/`
- API health check: `https://NAMA-PROJECT.pages.dev/api/health`

## Database

File `migrations/0001_init.sql` adalah rancangan schema D1 awal. Database binding dan migrasi akan diaktifkan pada tahap backend berikutnya.

## Penting

- ZIP ini adalah fondasi deployment awal. Leaderboard game masih menggunakan localStorage sampai tahap integrasi API selesai.
- Jangan menghapus folder `functions` dari root repository. Pages Functions harus berada di root project, bukan di dalam `public`.
- Kedua game bersumber dari repository publik masing-masing. Pertahankan file lisensi dan atribusi asli saat menyalin atau menggabungkan source.
