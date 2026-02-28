-- Tabel Kategori Produk
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nama_kategori VARCHAR(255) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabel Mitra
CREATE TABLE IF NOT EXISTS public.mitra (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nama_mitra VARCHAR(255) NOT NULL,
  kontak VARCHAR(50),
  alamat TEXT,
  status VARCHAR(20) CHECK (status IN ('Aktif', 'Tidak Aktif')) DEFAULT 'Aktif',
  "Limit" NUMERIC(15, 2) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabel Produk
CREATE TABLE IF NOT EXISTS public.products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  nama_produk VARCHAR(255) NOT NULL,
  deskripsi TEXT,
  harga_default NUMERIC(15, 2) DEFAULT 0,
  status VARCHAR(20) CHECK (status IN ('Aktif', 'Tidak Aktif')) DEFAULT 'Aktif',
  foto_produk TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Aturan Row Level Security (RLS) - Izinkan akses tanpa autentikasi penuh jika dibutukan, atau matikan RLS sementara untuk fase development jika diinginkan.
-- ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
-- CREATE POLICY "Allow public read categories" ON public.categories FOR SELECT USING (true);
-- CREATE POLICY "Allow public write categories" ON public.categories FOR INSERT WITH CHECK (true);
-- CREATE POLICY "Allow public update categories" ON public.categories FOR UPDATE USING (true);
-- CREATE POLICY "Allow public delete categories" ON public.categories FOR DELETE USING (true);
