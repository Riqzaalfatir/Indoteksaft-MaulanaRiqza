# Fullstack Take-Home Starter (Node.js Mid) — 120 menit

Starter repo ini dibuat untuk **mengurangi waktu setup**, tapi tetap membiarkan kandidat mengerjakan bagian inti (API, transaksi, validasi, UI).
A

## Struktur
- `backend/` — Node.js (Express) + SQLite
- `frontend/` — React (Vite)

## Requirement ringkas
Backend:
- `GET /products` (pagination + search `q`)
- `POST /orders` (validasi + **transaction atomic** + stock tidak boleh minus)
- `GET /orders/:id`
- Error format konsisten

Frontend:
- Product list + search + pagination
- Cart (update qty, remove) + total
- Checkout (customer_name + submit) + loading/error/success

Testing:
- minimal 3 test sesuai README backend.

---

## Cara Menjalankan (lokal)
### Backend
```bash
cd backend
cp .env.example .env
npm i
npm run migrate
npm run seed
npm run dev
```

### Frontend
```bash
cd frontend
npm i
npm run dev
```

---

## Catatan Penilaian (untuk kandidat)
- Fokus: **kualitas kode**, integritas data, error handling, dan kemampuan menjelaskan keputusan.
- Boleh pakai AI/tools, tapi **wajib tulis di README** apa yang dipakai dan untuk apa.

## Jawaban
- Saya Membaca Dokumentasi Resmi SQlite sebagai referensi utama dalam pembuatan API dan validasi data. Saya juga menggunakan Github Copilot dan ChatGPT untuk membantu brainstorming logic transaction, validasi input, dan merapikan struktur kode agar lebih rapi.
---

## Pertanyaan Wajib di README kandidat
Jawab singkat (4–6 kalimat per poin):
1) Di mana potensi race condition pada `POST /orders`, dan bagaimana approach kamu mengatasinya?
2) Kenapa perlu `price_snapshot`?
3) Kalau ini production: apa yang kamu ubah untuk scaling & keamanan?
4) Kalau search produk jadi lambat, apa 2 langkah pertama yang kamu lakukan?

## Jawaban Pertanyaan Teknis
1) Terjadi saat dua user melakukan checkout produk yang sama secara bersamaan sementara stok terbatas. Jika tidak ditangani, stok bisa menjadi minus. Untuk mengatasinya saya menggunakan database transaction dan query update dengan kondisi `stock >= qty` agar proses pengurangan stok bersifat atomic. Jika stok tidak mencukupi maka update akan gagal dan transaksi di rollback.
2) Agar harga produk yang tersimpan di order tetap sama dengan harga saat user checkout. Karena harga produk di database bisa berubah sewaktu-waktu
3) saya akan memisahkan environment config dan memastikan semua secret seperti database credential tidak ditulis langsung di kode. Saya juga akan menambahkan validasi input yang lebih ketat, rate limiting, dan logging agar lebih aman dan mudah di monitor saat terjadinya error.
4) Cek performa query database yang dipakai untuk search dan memastikan apakah sudah menggunakan index pada kolom pencarian seperti name. Jika masih lambat, saya mengoptimalkan query + batasi hasil dengan pagination agar tidak load seluruh data sekaligus
