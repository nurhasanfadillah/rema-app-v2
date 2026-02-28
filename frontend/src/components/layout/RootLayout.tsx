import { Outlet, Link, useLocation } from 'react-router-dom'
import { Menu, X, Home, Tags, Package, Users } from 'lucide-react'
import { useState } from 'react'
import { cn } from '../../lib/utils'

export default function RootLayout() {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false)
    const location = useLocation()

    const navItems = [
        { name: 'Dashboard', path: '/', icon: Home },
        { name: 'Data Mitra', path: '/mitra', icon: Users },
        { name: 'Kategori Produk', path: '/kategori', icon: Tags },
        { name: 'Data Produk', path: '/produk', icon: Package },
    ]

    return (
        <div className="flex min-h-screen w-full bg-[#0f172a] text-gray-100 overflow-hidden">

            {/* Mobile Sidebar Overlay */}
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden transition-opacity"
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}

            {/* Sidebar - Drawer for mobile, persistent for desktop */}
            <aside
                className={cn(
                    "fixed top-0 left-0 z-50 h-full w-[280px] bg-gray-900 border-r border-gray-800 transition-transform duration-300 ease-in-out lg:static lg:translate-x-0",
                    isSidebarOpen ? "translate-x-0" : "-translate-x-full"
                )}
            >
                <div className="flex h-[72px] items-center justify-between px-6 border-b border-gray-800">
                    <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-blue-600 bg-clip-text text-transparent">
                        REMA Master Data
                    </h1>
                    <button
                        className="lg:hidden p-2 -mr-2 text-gray-400 hover:text-white"
                        onClick={() => setIsSidebarOpen(false)}
                    >
                        <X size={24} />
                    </button>
                </div>

                <nav className="p-4 space-y-2">
                    {navItems.map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            onClick={() => setIsSidebarOpen(false)}
                            className={cn(
                                "flex items-center gap-3 px-4 py-3 rounded-xl transition-colors min-h-[44px]",
                                location.pathname === item.path
                                    ? "bg-blue-600/10 text-blue-500 font-medium"
                                    : "text-gray-400 hover:bg-gray-800 hover:text-gray-100"
                            )}
                        >
                            <item.icon size={20} />
                            <span>{item.name}</span>
                        </Link>
                    ))}
                </nav>
            </aside>

            {/* Main Content Area */}
            <main className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
                {/* Header - Native App Style Top Bar for mobile */}
                <header className="lg:hidden flex items-center h-[72px] px-4 border-b border-gray-800 bg-gray-900/80 backdrop-blur-md sticky top-0 z-30">
                    <button
                        onClick={() => setIsSidebarOpen(true)}
                        className="p-2 -ml-2 text-gray-300 hover:text-white"
                        aria-label="Open Menu"
                    >
                        <Menu size={28} />
                    </button>
                    <h2 className="ml-4 text-lg font-semibold truncate capitalize">
                        {navItems.find(i => i.path === location.pathname)?.name || 'REMA'}
                    </h2>
                </header>

                {/* Scrollable Content */}
                <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 lg:p-8 scroll-smooth pb-24">
                    <Outlet />
                </div>
            </main>

        </div>
    )
}
