# Bekasbagus — Platform Jual Beli Barang Second (Fullstack)

**Tugas Perkuliahan Bab 10 — Implementasi REST API + PostgreSQL + ORM (Prisma)**  
**Nama:** Steven Taufik Fajar  
**NIM:** 103122400068  
**Kelas:** S1SE-08-02  

## Deskripsi Proyek
**Bekasbagus** adalah aplikasi web *marketplace* jual beli barang bekas (*second-hand*) yang mengutamakan keamanan transaksi **COD (Cash on Delivery) ketemuan langsung**, dilengkapi opsi pengiriman reguler. Pada pengembangan Bab 10 ini, backend REST API berbasis **NestJS** yang sebelumnya menyimpan data di array memori telah ditingkatkan agar terhubung ke basis data **PostgreSQL** (`bekasbagus_db`) menggunakan **Prisma ORM**, sehingga seluruh data katalog tersimpan secara permanen meskipun server di-*restart*.

## Teknologi & Fitur Utama
- **Frontend:** React, Vite, Tailwind CSS (Desain responsif Desktop & Mobile).
- **Backend:** NestJS (Arsitektur MVC: Controller, Service, DTO, Global ValidationPipe).
- **Database & ORM:** PostgreSQL & Prisma ORM (`schema.prisma`, `PrismaService`, `PrismaModule`).
- **Operasi CRUD Permanen:** `POST /products`, `GET /products`, `GET /products/:id`, `PATCH /products/:id`, dan `DELETE /products/:id` menggunakan Prisma Client.
- **Query Lanjutan (Filter & Statistik):**
  - Filter kategori dinamis menggunakan klausa `where` (`GET /products?kategori=Furnitur`).
  - Ringkasan statistik katalog menggunakan `count()` dan `groupBy()` (`GET /products/stats`).

## Struktur Folder
```text
bekasbagus-fullstack/
├── backend/
│   ├── prisma/
│   │   ├── migrations/       # Riwayat migrasi tabel PostgreSQL
│   │   └── schema.prisma     # Definisi model Product
│   └── src/
│       ├── prisma/           # PrismaService & PrismaModule (Global Provider)
│       └── products/         # Controller, Service (Prisma Client), & DTO
├── frontend/                 # Antarmuka Web React + Vite + Tailwind CSS
├── docs/
│   └── screenshots/          # Bukti pengujian API, PostgreSQL, Desktop, & Mobile
└── README.md