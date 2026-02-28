export interface Mitra {
    id: string
    nama_mitra: string
    kontak: string
    alamat: string
    status: 'Aktif' | 'Tidak Aktif'
    Limit: number
    created_at: string
    updated_at: string
}

export interface Kategori {
    id: string
    nama_kategori: string
    created_at: string
    updated_at: string
}

export interface Produk {
    id: string
    category_id: string
    nama_produk: string
    deskripsi: string
    harga_default: number
    status: 'Aktif' | 'Tidak Aktif'
    foto_produk: string | null
    created_at: string
    updated_at: string
}
