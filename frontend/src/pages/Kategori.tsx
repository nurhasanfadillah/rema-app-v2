import { useEffect, useState } from 'react'
import { Plus, Edit2, Trash2 } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { supabase } from '../lib/supabase'
import type { Kategori as KategoriType } from '../types/database'
import { X } from 'lucide-react'

export default function Kategori() {
    const [data, setData] = useState<KategoriType[]>([])
    const [loading, setLoading] = useState(true)

    // Form Modal States
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [editingId, setEditingId] = useState<string | null>(null)
    const [namaKategori, setNamaKategori] = useState('')

    useEffect(() => {
        fetchKategori()
    }, [])

    const fetchKategori = async () => {
        try {
            setLoading(true)
            const { data, error } = await supabase
                .from('categories')
                .select('*')
                .order('created_at', { ascending: false })

            if (error) throw error
            setData(data || [])
        } catch (error) {
            console.error('Error fetching kategori:', error)
        } finally {
            setLoading(false)
        }
    }

    const openForm = (kategori?: KategoriType) => {
        if (kategori) {
            setEditingId(kategori.id)
            setNamaKategori(kategori.nama_kategori)
        } else {
            setEditingId(null)
            setNamaKategori('')
        }
        setIsModalOpen(true)
    }

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault()

        const payload = {
            nama_kategori: namaKategori,
            updated_at: new Date().toISOString()
        }

        try {
            setLoading(true)
            if (editingId) {
                const { error } = await supabase.from('categories').update(payload).eq('id', editingId)
                if (error) throw error
            } else {
                const { error } = await supabase.from('categories').insert([payload])
                if (error) throw error
            }
            setIsModalOpen(false)
            fetchKategori()
        } catch (error) {
            console.error('Error saving:', error)
            alert('Gagal menyimpan data kategori')
        } finally {
            setLoading(false)
        }
    }

    const handleDelete = async (id: string, name: string) => {
        if (window.confirm(`Hapus kategori "${name}"? Ini mungkin akan memengaruhi produk yang berkaitan.`)) {
            try {
                setLoading(true)
                const { error } = await supabase.from('categories').delete().eq('id', id)
                if (error) throw error
                fetchKategori()
            } catch (error) {
                console.error('Error deleting:', error)
                alert('Gagal menghapus data')
            } finally {
                setLoading(false)
            }
        }
    }

    return (
        <div className="space-y-6 max-w-4xl mx-auto h-full flex flex-col">
            {/* Header Native-ish */}
            <div className="flex justify-between items-center bg-gray-900/40 p-5 rounded-2xl glass-card relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1 h-full bg-blue-500"></div>
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Kategori Produk</h1>
                    <p className="text-sm text-gray-400 mt-1">Kelola jenis produk ({data.length})</p>
                </div>
                <Button onClick={() => openForm()} size="icon" className="sm:hidden rounded-full">
                    <Plus size={20} />
                </Button>
                <Button onClick={() => openForm()} className="hidden sm:inline-flex gap-2">
                    <Plus size={18} />
                    <span>Tambah</span>
                </Button>
            </div>

            {/* Grid List */}
            <div className="flex-1 overflow-y-auto pb-6">
                {loading && data.length === 0 ? (
                    <div className="p-8 text-center text-gray-400 glass-card">Memuat data...</div>
                ) : data.length === 0 ? (
                    <div className="p-8 text-center text-gray-500 glass-card">Belum ada data kategori</div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {data.map((item) => (
                            <div key={item.id} className="glass-card p-5 flex items-center justify-between hover:bg-gray-800/60 transition-colors">
                                <div className="font-medium text-gray-100 text-lg">{item.nama_kategori}</div>
                                <div className="flex items-center gap-1">
                                    <Button variant="ghost" size="icon" onClick={() => openForm(item)} title="Edit">
                                        <Edit2 size={16} className="text-gray-400" />
                                    </Button>
                                    <Button variant="ghost" size="icon" onClick={() => handleDelete(item.id, item.nama_kategori)} title="Hapus">
                                        <Trash2 size={16} className="text-red-400" />
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Native-style Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-4 sm:p-0 transition-opacity">
                    <div className="bg-[#1e293b] w-full sm:w-[400px] flex flex-col rounded-t-3xl sm:rounded-2xl shadow-2xl border border-gray-700/50 overflow-hidden animate-in slide-in-from-bottom-5 sm:slide-in-from-bottom-0 sm:zoom-in-95 duration-200">
                        <div className="px-6 py-4 border-b border-gray-800 flex justify-between items-center bg-gray-900/40">
                            <h2 className="text-lg font-bold text-white">
                                {editingId ? 'Edit Kategori' : 'Tambah Kategori'}
                            </h2>
                            <button type="button" onClick={() => setIsModalOpen(false)} className="p-2 text-gray-400 hover:text-white rounded-full hover:bg-gray-800 transition-colors">
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSave} className="p-6 space-y-4">
                            <div className="space-y-1.5">
                                <label className="text-sm font-medium text-gray-300 pl-1">Nama Kategori <span className="text-red-400">*</span></label>
                                <Input
                                    required
                                    autoFocus
                                    placeholder="Misal: Tas Wanita"
                                    value={namaKategori}
                                    onChange={(e) => setNamaKategori(e.target.value)}
                                />
                            </div>

                            <div className="pt-6 flex gap-3">
                                <Button type="button" variant="outline" className="flex-1" onClick={() => setIsModalOpen(false)}>
                                    Batal
                                </Button>
                                <Button type="submit" className="flex-1" disabled={loading || !namaKategori.trim()}>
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
