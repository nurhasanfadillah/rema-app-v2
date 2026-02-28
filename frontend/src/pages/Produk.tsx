import { useEffect, useState } from 'react'
import { Plus, Search, Edit2, Trash2, Image as ImageIcon } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { supabase } from '../lib/supabase'
import type { Produk as ProdukType, Kategori as KategoriType } from '../types/database'
import { cn } from '../lib/utils'
import { X } from 'lucide-react'

export default function Produk() {
    const [data, setData] = useState<ProdukType[]>([])
    const [kategoriList, setKategoriList] = useState<KategoriType[]>([])
    const [loading, setLoading] = useState(true)
    const [searchQuery, setSearchQuery] = useState('')

    // Form Modal States
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [editingId, setEditingId] = useState<string | null>(null)

    const [formData, setFormData] = useState({
        nama_produk: '',
        category_id: '',
        deskripsi: '',
        harga_default: '', // Text representation for Number input handler
        status: 'Aktif' as 'Aktif' | 'Tidak Aktif',
        foto_produk: ''
    })

    useEffect(() => {
        fetchData()
    }, [])

    const fetchData = async () => {
        try {
            setLoading(true)
            const [produkRes, kategoriRes] = await Promise.all([
                supabase.from('products').select('*, categories(nama_kategori)').order('created_at', { ascending: false }),
                supabase.from('categories').select('*').order('nama_kategori', { ascending: true })
            ])

            if (produkRes.error) throw produkRes.error
            if (kategoriRes.error) throw kategoriRes.error

            setData(produkRes.data || [])
            setKategoriList(kategoriRes.data || [])
        } catch (error) {
            console.error('Error fetching data:', error)
        } finally {
            setLoading(false)
        }
    }

    // --- Handlers ---
    const handleNumericInput = (e: React.ChangeEvent<HTMLInputElement>, field: string) => {
        let value = e.target.value.replace(/[^0-9]/g, '')
        if (value.length > 1 && value.startsWith('0')) {
            value = value.replace(/^0+/, '')
        }
        const formatted = value ? new Intl.NumberFormat('id-ID').format(Number(value)) : ''
        setFormData(prev => ({ ...prev, [field]: formatted }))
    }

    const openForm = (produk?: ProdukType) => {
        if (produk) {
            setEditingId(produk.id)
            setFormData({
                nama_produk: produk.nama_produk,
                category_id: produk.category_id || '',
                deskripsi: produk.deskripsi || '',
                status: produk.status,
                foto_produk: produk.foto_produk || '',
                harga_default: produk.harga_default ? new Intl.NumberFormat('id-ID').format(produk.harga_default) : ''
            })
        } else {
            setEditingId(null)
            setFormData({
                nama_produk: '',
                category_id: kategoriList.length > 0 ? kategoriList[0].id : '',
                deskripsi: '',
                status: 'Aktif',
                harga_default: '',
                foto_produk: ''
            })
        }
        setIsModalOpen(true)
    }

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault()

        const parsedHarga = formData.harga_default ? parseInt(formData.harga_default.replace(/\./g, ''), 10) : 0

        const payload = {
            nama_produk: formData.nama_produk,
            category_id: formData.category_id || null,
            deskripsi: formData.deskripsi,
            status: formData.status,
            foto_produk: formData.foto_produk,
            harga_default: parsedHarga,
            updated_at: new Date().toISOString()
        }

        try {
            setLoading(true)
            if (editingId) {
                const { error } = await supabase.from('products').update(payload).eq('id', editingId)
                if (error) throw error
            } else {
                const { error } = await supabase.from('products').insert([payload])
                if (error) throw error
            }
            setIsModalOpen(false)
            fetchData()
        } catch (error) {
            console.error('Error saving:', error)
            alert('Gagal menyimpan data produk')
        } finally {
            setLoading(false)
        }
    }

    const handleDelete = async (id: string, name: string) => {
        if (window.confirm(`Hapus produk "${name}"?`)) {
            try {
                setLoading(true)
                const { error } = await supabase.from('products').delete().eq('id', id)
                if (error) throw error
                fetchData()
            } catch (error) {
                console.error('Error deleting:', error)
            } finally {
                setLoading(false)
            }
        }
    }


    // --- Render ---
    const filteredData = data.filter(item =>
        item.nama_produk.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item as any).categories?.nama_kategori?.toLowerCase().includes(searchQuery.toLowerCase())
    )

    return (
        <div className="space-y-6 max-w-7xl mx-auto h-full flex flex-col">
            {/* Header Native-ish */}
            <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center bg-gray-900/40 p-5 rounded-2xl glass-card relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1 h-full bg-blue-500"></div>
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Data Produk</h1>
                    <p className="text-sm text-gray-400 mt-1">Kelola katalog barang ({data.length})</p>
                </div>
                <Button onClick={() => openForm()} className="w-full sm:w-auto gap-2">
                    <Plus size={18} />
                    <span>Tambah Produk</span>
                </Button>
            </div>

            {/* Search Bar */}
            <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <Input
                    placeholder="Cari nama produk atau kategori..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-12 bg-gray-900/60 border-gray-800"
                />
            </div>

            {/* List / Cards for Mobile, Table for Desktop */}
            <div className="flex-1 glass-card overflow-hidden flex flex-col">
                {loading && data.length === 0 ? (
                    <div className="p-8 text-center text-gray-400">Memuat data...</div>
                ) : filteredData.length === 0 ? (
                    <div className="p-8 text-center text-gray-500 bg-gray-900/30 flex-1 flex items-center justify-center">
                        {searchQuery ? 'Produk tidak ditemukan' : 'Belum ada data produk'}
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="text-xs uppercase bg-gray-900/80 text-gray-400 border-b border-gray-800">
                                <tr>
                                    <th className="px-6 py-4 font-medium w-16">Foto</th>
                                    <th className="px-6 py-4 font-medium">Produk</th>
                                    <th className="px-6 py-4 font-medium hidden md:table-cell">Kategori</th>
                                    <th className="px-6 py-4 font-medium">Harga Default</th>
                                    <th className="px-6 py-4 font-medium hidden lg:table-cell">Status</th>
                                    <th className="px-6 py-4 font-medium text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-800">
                                {filteredData.map((item) => (
                                    <tr key={item.id} className="hover:bg-gray-800/30 transition-colors">
                                        <td className="px-6 py-4">
                                            {item.foto_produk ? (
                                                <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-800 border border-gray-700">
                                                    <img src={item.foto_produk} alt={item.nama_produk} className="w-full h-full object-cover" />
                                                </div>
                                            ) : (
                                                <div className="w-12 h-12 rounded-lg bg-gray-800 border border-gray-700 flex items-center justify-center text-gray-500">
                                                    <ImageIcon size={20} />
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="font-medium text-gray-100 text-base">{item.nama_produk}</div>
                                            <div className="text-xs text-blue-400 md:hidden mt-1">{(item as any).categories?.nama_kategori || 'Tanpa Kategori'}</div>
                                        </td>
                                        <td className="px-6 py-4 hidden md:table-cell text-gray-300">
                                            <span className="bg-gray-800 text-gray-300 px-2.5 py-1 rounded-md text-xs border border-gray-700">
                                                {(item as any).categories?.nama_kategori || 'Tanpa Kategori'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-emerald-400 font-medium">
                                            Rp {new Intl.NumberFormat('id-ID').format(item.harga_default)}
                                        </td>
                                        <td className="px-6 py-4 hidden lg:table-cell">
                                            <span className={cn(
                                                "px-2.5 py-1 rounded-full text-xs font-medium border",
                                                item.status === 'Aktif'
                                                    ? "bg-green-500/10 text-green-400 border-green-500/20"
                                                    : "bg-red-500/10 text-red-400 border-red-500/20"
                                            )}>
                                                {item.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <Button variant="ghost" size="icon" onClick={() => openForm(item)} title="Edit">
                                                    <Edit2 size={16} className="text-gray-400" />
                                                </Button>
                                                <Button variant="ghost" size="icon" onClick={() => handleDelete(item.id, item.nama_produk)} title="Hapus">
                                                    <Trash2 size={16} className="text-red-400" />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Native-style Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-4 sm:p-0 transition-opacity">
                    <div className="bg-[#1e293b] w-full sm:w-[500px] max-h-[90vh] flex flex-col rounded-t-3xl sm:rounded-2xl shadow-2xl border border-gray-700/50 overflow-hidden animate-in slide-in-from-bottom-5 sm:slide-in-from-bottom-0 sm:zoom-in-95 duration-200">
                        <div className="px-6 py-4 border-b border-gray-800 flex justify-between items-center bg-gray-900/40">
                            <h2 className="text-lg font-bold text-white">
                                {editingId ? 'Edit Produk' : 'Tambah Produk Baru'}
                            </h2>
                            <button type="button" onClick={() => setIsModalOpen(false)} className="p-2 text-gray-400 hover:text-white rounded-full hover:bg-gray-800 transition-colors">
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSave} className="p-6 flex-1 overflow-y-auto space-y-4">
                            <div className="space-y-1.5">
                                <label className="text-sm font-medium text-gray-300 pl-1">Nama Produk <span className="text-red-400">*</span></label>
                                <Input
                                    required
                                    placeholder="Misal: Tote Bag Kanvas"
                                    value={formData.nama_produk}
                                    onChange={(e) => setFormData({ ...formData, nama_produk: e.target.value })}
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-sm font-medium text-gray-300 pl-1">Kategori</label>
                                <div className="relative">
                                    <select
                                        className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-base text-gray-100 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 appearance-none transition-all min-h-[44px]"
                                        value={formData.category_id}
                                        onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                                    >
                                        <option value="">-- Pilih Kategori --</option>
                                        {kategoriList.map(cat => (
                                            <option key={cat.id} value={cat.id}>{cat.nama_kategori}</option>
                                        ))}
                                    </select>
                                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-400">
                                        <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" /></svg>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-sm font-medium text-gray-300 pl-1">Harga Default (Rp)</label>
                                <Input
                                    type="text"
                                    inputMode="numeric"
                                    onlyNumbers
                                    placeholder="0"
                                    value={formData.harga_default}
                                    onChange={(e) => handleNumericInput(e, 'harga_default')}
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-sm font-medium text-gray-300 pl-1">URL Foto Produk</label>
                                <Input
                                    type="url"
                                    placeholder="https://..."
                                    value={formData.foto_produk}
                                    onChange={(e) => setFormData({ ...formData, foto_produk: e.target.value })}
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-sm font-medium text-gray-300 pl-1">Deskripsi Spesifikasi</label>
                                <textarea
                                    className="w-full bg-gray-800/50 border border-gray-700 rounded-xl px-4 py-3 text-base text-gray-100 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 min-h-[100px] resize-none"
                                    placeholder="Detail bahan, ukuran, warna..."
                                    value={formData.deskripsi}
                                    onChange={(e) => setFormData({ ...formData, deskripsi: e.target.value })}
                                />
                            </div>

                            <div className="space-y-1.5 pt-2">
                                <label className="text-sm font-medium text-gray-300 pl-1">Status</label>
                                <div className="flex gap-4">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="radio"
                                            name="status"
                                            value="Aktif"
                                            checked={formData.status === 'Aktif'}
                                            onChange={() => setFormData({ ...formData, status: 'Aktif' })}
                                            className="text-blue-500 focus:ring-blue-500 bg-gray-800 border-gray-700"
                                        />
                                        <span className="text-gray-300">Aktif</span>
                                    </label>
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="radio"
                                            name="status"
                                            value="Tidak Aktif"
                                            checked={formData.status === 'Tidak Aktif'}
                                            onChange={() => setFormData({ ...formData, status: 'Tidak Aktif' })}
                                            className="text-blue-500 focus:ring-blue-500 bg-gray-800 border-gray-700"
                                        />
                                        <span className="text-gray-300">Tidak Aktif</span>
                                    </label>
                                </div>
                            </div>

                            <div className="pt-6 flex gap-3">
                                <Button type="button" variant="outline" className="flex-1" onClick={() => setIsModalOpen(false)}>
                                    Batal
                                </Button>
                                <Button type="submit" className="flex-1" disabled={loading}>
                                    {loading ? 'Menyimpan...' : 'Simpan'}
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
