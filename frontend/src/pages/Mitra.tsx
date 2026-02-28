import { useEffect, useState } from 'react'
import { Plus, Search, Edit2, Trash2, X } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { supabase } from '../lib/supabase'
import type { Mitra as MitraType } from '../types/database'
import { cn } from '../lib/utils'

export default function Mitra() {
    const [data, setData] = useState<MitraType[]>([])
    const [loading, setLoading] = useState(true)
    const [searchQuery, setSearchQuery] = useState('')

    // Form Modal States
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [editingId, setEditingId] = useState<string | null>(null)

    const [formData, setFormData] = useState({
        nama_mitra: '',
        kontak: '',
        alamat: '',
        status: 'Aktif' as 'Aktif' | 'Tidak Aktif',
        Limit: '' // Text representation for Number input handler
    })

    useEffect(() => {
        fetchMitra()
    }, [])

    const fetchMitra = async () => {
        try {
            setLoading(true)
            const { data, error } = await supabase
                .from('mitra')
                .select('*')
                .order('created_at', { ascending: false })

            if (error) throw error
            setData(data || [])
        } catch (error) {
            console.error('Error fetching mitra:', error)
        } finally {
            setLoading(false)
        }
    }

    // --- Handlers ---
    const handleNumericInput = (e: React.ChangeEvent<HTMLInputElement>, field: string) => {
        // Only allow numbers and remove leading zeros if it's not the only digit
        let value = e.target.value.replace(/[^0-9]/g, '')
        if (value.length > 1 && value.startsWith('0')) {
            value = value.replace(/^0+/, '')
        }

        // Format to Rupiah
        const formatted = value ? new Intl.NumberFormat('id-ID').format(Number(value)) : ''
        setFormData(prev => ({ ...prev, [field]: formatted }))
    }

    const openForm = (mitra?: MitraType) => {
        if (mitra) {
            setEditingId(mitra.id)
            setFormData({
                nama_mitra: mitra.nama_mitra,
                kontak: mitra.kontak || '',
                alamat: mitra.alamat || '',
                status: mitra.status,
                Limit: mitra.Limit ? new Intl.NumberFormat('id-ID').format(mitra.Limit) : ''
            })
        } else {
            setEditingId(null)
            setFormData({ nama_mitra: '', kontak: '', alamat: '', status: 'Aktif', Limit: '' })
        }
        setIsModalOpen(true)
    }

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault()

        // Parse numeric string format id-ID back to raw number
        const parsedLimit = formData.Limit ? parseInt(formData.Limit.replace(/\./g, ''), 10) : 0

        const payload = {
            nama_mitra: formData.nama_mitra,
            kontak: formData.kontak,
            alamat: formData.alamat,
            status: formData.status,
            Limit: parsedLimit,
            updated_at: new Date().toISOString()
        }

        try {
            setLoading(true)
            if (editingId) {
                const { error } = await supabase.from('mitra').update(payload).eq('id', editingId)
                if (error) throw error
            } else {
                const { error } = await supabase.from('mitra').insert([payload])
                if (error) throw error
            }
            setIsModalOpen(false)
            fetchMitra()
        } catch (error) {
            console.error('Error saving:', error)
            alert('Gagal menyimpan data')
        } finally {
            setLoading(false)
        }
    }

    const handleDelete = async (id: string, name: string) => {
        if (window.confirm(`Hapus mitra "${name}"?`)) {
            try {
                setLoading(true)
                const { error } = await supabase.from('mitra').delete().eq('id', id)
                if (error) throw error
                fetchMitra()
            } catch (error) {
                console.error('Error deleting:', error)
            } finally {
                setLoading(false)
            }
        }
    }


    // --- Render ---
    const filteredData = data.filter(item =>
        item.nama_mitra.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.kontak?.toLowerCase().includes(searchQuery.toLowerCase())
    )

    return (
        <div className="space-y-6 max-w-7xl mx-auto h-full flex flex-col">
            {/* Header Native-ish */}
            <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center bg-gray-900/40 p-5 rounded-2xl glass-card relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1 h-full bg-blue-500"></div>
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Data Mitra</h1>
                    <p className="text-sm text-gray-400 mt-1">Kelola data mitra B2B Anda ({data.length})</p>
                </div>
                <Button onClick={() => openForm()} className="w-full sm:w-auto gap-2">
                    <Plus size={18} />
                    <span>Tambah Mitra</span>
                </Button>
            </div>

            {/* Search Bar */}
            <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <Input
                    placeholder="Cari nama atau kontak..."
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
                        {searchQuery ? 'Mitra tidak ditemukan' : 'Belum ada data mitra'}
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="text-xs uppercase bg-gray-900/80 text-gray-400 border-b border-gray-800">
                                <tr>
                                    <th className="px-6 py-4 font-medium">Mitra</th>
                                    <th className="px-6 py-4 font-medium hidden md:table-cell">Kontak</th>
                                    <th className="px-6 py-4 font-medium hidden lg:table-cell">Alamat</th>
                                    <th className="px-6 py-4 font-medium">Limit</th>
                                    <th className="px-6 py-4 font-medium">Status</th>
                                    <th className="px-6 py-4 font-medium text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-800">
                                {filteredData.map((item) => (
                                    <tr key={item.id} className="hover:bg-gray-800/30 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="font-medium text-gray-100">{item.nama_mitra}</div>
                                            <div className="text-xs text-gray-500 md:hidden mt-1">{item.kontak}</div>
                                        </td>
                                        <td className="px-6 py-4 hidden md:table-cell text-gray-300">{item.kontak || '-'}</td>
                                        <td className="px-6 py-4 hidden lg:table-cell text-gray-300 max-w-xs truncate" title={item.alamat}>{item.alamat || '-'}</td>
                                        <td className="px-6 py-4 text-blue-400 font-medium">
                                            Rp {new Intl.NumberFormat('id-ID').format(item.Limit)}
                                        </td>
                                        <td className="px-6 py-4">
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
                                                <Button variant="ghost" size="icon" onClick={() => handleDelete(item.id, item.nama_mitra)} title="Hapus">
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
                                {editingId ? 'Edit Mitra' : 'Tambah Mitra Baru'}
                            </h2>
                            <button onClick={() => setIsModalOpen(false)} className="p-2 text-gray-400 hover:text-white rounded-full hover:bg-gray-800 transition-colors">
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSave} className="p-6 flex-1 overflow-y-auto space-y-4">
                            <div className="space-y-1.5">
                                <label className="text-sm font-medium text-gray-300 pl-1">Nama Mitra <span className="text-red-400">*</span></label>
                                <Input
                                    required
                                    placeholder="Misal: PT Nusantara"
                                    value={formData.nama_mitra}
                                    onChange={(e) => setFormData({ ...formData, nama_mitra: e.target.value })}
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-sm font-medium text-gray-300 pl-1">Kontak / WhatsApp</label>
                                <Input
                                    placeholder="0812xxxxxx"
                                    value={formData.kontak}
                                    onChange={(e) => setFormData({ ...formData, kontak: e.target.value })}
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-sm font-medium text-gray-300 pl-1">Limit Credit (Rp)</label>
                                <Input
                                    type="text"
                                    inputMode="numeric"
                                    onlyNumbers
                                    placeholder="0"
                                    value={formData.Limit}
                                    onChange={(e) => handleNumericInput(e, 'Limit')}
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-sm font-medium text-gray-300 pl-1">Alamat</label>
                                <textarea
                                    className="w-full bg-gray-800/50 border border-gray-700 rounded-xl px-4 py-3 text-base text-gray-100 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 min-h-[100px] resize-none"
                                    placeholder="Alamat lengkap..."
                                    value={formData.alamat}
                                    onChange={(e) => setFormData({ ...formData, alamat: e.target.value })}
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
