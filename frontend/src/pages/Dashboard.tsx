export default function Dashboard() {
    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold">Dashboard</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="glass-card p-6">
                    <h3 className="text-gray-400 font-medium text-sm">Total Mitra</h3>
                    <p className="text-3xl font-bold mt-2 text-white">0</p>
                </div>
                <div className="glass-card p-6">
                    <h3 className="text-gray-400 font-medium text-sm">Kategori Produk</h3>
                    <p className="text-3xl font-bold mt-2 text-white">0</p>
                </div>
                <div className="glass-card p-6">
                    <h3 className="text-gray-400 font-medium text-sm">Total Produk</h3>
                    <p className="text-3xl font-bold mt-2 text-white">0</p>
                </div>
            </div>
        </div>
    )
}
