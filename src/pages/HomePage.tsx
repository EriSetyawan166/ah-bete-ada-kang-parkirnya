import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import SimpleMapComponent from '../components/SimpleMapComponent';
import SearchPanel from '../components/SearchPanel';
import LogoutConfirmModal from '../components/LogoutConfirmModal';
import LogoutSuccessNotification from '../components/LogoutSuccessNotification';

// Komponen HomePage untuk user yang belum login atau sudah login
const HomePage: React.FC = () => {
    const { authState, logout } = useAuth();
    const navigate = useNavigate();
    const [mapCenter, setMapCenter] = useState<[number, number]>([-6.9, 107.6]);
    const [mapZoom, setMapZoom] = useState(14);
    const [selectedParkingSpot, setSelectedParkingSpot] = useState<any>(null);
    
    // State untuk popup konfirmasi logout dan notifikasi
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
    const [showLogoutNotification, setShowLogoutNotification] = useState(false);

    // Handler untuk perubahan lokasi
    const handleLocationChange = (lat: number, lon: number) => {
        setMapCenter([lat, lon]);
        setMapZoom(15);
    };

    // Handler untuk pemilihan lokasi dari klik peta
    const handleLocationSelect = (location: any) => {
        setSelectedParkingSpot(location);
    };

    // Handler untuk klik pada peta
    const handleMapClick = (lat: number, lon: number) => {
        console.log('Map clicked at:', lat, lon);
    };

    // Handler untuk tombol laporan - cek apakah sudah login
    const handleReportClick = () => {
        if (!authState.isAuthenticated) {
            navigate('/login');
        } else {
            // User sudah login, bisa langsung lapor
            console.log('User bisa melaporkan:', selectedParkingSpot);
        }
    };

    // Handler untuk logout dengan konfirmasi
    const handleLogoutClick = () => {
        setShowLogoutConfirm(true);
    };

    // Handler untuk konfirmasi logout
    const handleConfirmLogout = () => {
        setShowLogoutConfirm(false);
        logout();
        setShowLogoutNotification(true);
    };

    // Handler untuk membatalkan logout
    const handleCancelLogout = () => {
        setShowLogoutConfirm(false);
    };

    // Handler untuk menutup notifikasi logout
    const handleCloseLogoutNotification = () => {
        setShowLogoutNotification(false);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex flex-col">
            {/* Header */}
            <header className="bg-white/80 backdrop-blur-sm shadow-lg border-b border-slate-200">
                <div className="w-full px-4 py-2">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                            <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg">
                                <span className="text-white font-bold text-xl">P</span>
                            </div>
                            <div>
                                <h1 className="text-2xl lg:text-3xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
                                    Ah Bete Ada Kang Parkirnya
                                </h1>
                                <p className="text-sm text-slate-600 hidden sm:block">
                                    Lihat dan laporkan keberadaan tukang parkir liar di sekitar kamu
                                </p>
                            </div>
                        </div>
                        
                        {/* Auth Section */}
                        <div className="flex items-center space-x-3">
                            {authState.isAuthenticated ? (
                                // User sudah login
                                <div className="flex items-center space-x-3">
                                    <div className="flex items-center space-x-2 bg-slate-100 rounded-lg px-3 py-2">
                                        {authState.user?.picture && (
                                            <img 
                                                src={authState.user.picture} 
                                                alt="Profile" 
                                                className="w-8 h-8 rounded-full"
                                            />
                                        )}
                                        <div className="hidden sm:block">
                                            <p className="text-sm font-medium text-slate-800">
                                                {authState.user?.name}
                                            </p>
                                            <p className="text-xs text-slate-600">
                                                {authState.user?.email}
                                            </p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={handleLogoutClick}
                                        className="px-4 py-2 rounded-lg border-2 border-red-500 text-red-600 font-medium hover:bg-red-50 transition-all duration-200 hover:scale-105"
                                    >
                                        Keluar
                                    </button>
                                </div>
                            ) : (
                                // User belum login
                                <div className="flex items-center space-x-3">
                                    <button
                                        onClick={() => navigate('/login')}
                                        className="px-4 py-2 rounded-lg border-2 border-emerald-500 text-emerald-600 font-medium hover:bg-emerald-50 transition-all duration-200 hover:scale-105"
                                    >
                                        Masuk
                                    </button>
                                    <button
                                        onClick={() => navigate('/login')}
                                        className="px-4 py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-medium shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105"
                                    >
                                        Daftar
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 w-full px-4 py-6">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[calc(100vh-200px)]">
                    {/* Search Panel */}
                    <div className="lg:col-span-4 xl:col-span-3">
                        <div className="sticky top-6">
                            <SearchPanel
                                onLocationChange={handleLocationChange}
                                selectedPOI={selectedParkingSpot}
                                onPOISelect={handleLocationSelect}
                                onReportClick={handleReportClick}
                                isAuthenticated={authState.isAuthenticated}
                            />
                        </div>
                    </div>

                    {/* Map */}
                    <div className="lg:col-span-8 xl:col-span-9">
                        <div className="h-full rounded-2xl shadow-2xl overflow-hidden border border-slate-200 bg-white">
                            <SimpleMapComponent
                                center={mapCenter}
                                zoom={mapZoom}
                                onLocationSelect={handleLocationSelect}
                                onMapClick={handleMapClick}
                            />
                        </div>
                    </div>
                </div>
            </main>

            {/* Footer */}
            <footer className="bg-white/80 backdrop-blur-sm border-t border-slate-200 mt-auto">
                <div className="w-full px-4 py-4">
                    <div className="text-center">
                        <p className="text-sm text-slate-600">
                            © 2025 Ah Bete Ada Kang Parkirnya. Semua hak dilindungi.
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                            Dibuat dengan ❤️ untuk komunitas Indonesia
                        </p>
                    </div>
                </div>
            </footer>

            {/* Popup Konfirmasi Logout */}
            <LogoutConfirmModal
                isOpen={showLogoutConfirm}
                onConfirm={handleConfirmLogout}
                onCancel={handleCancelLogout}
                userName={authState.user?.name}
            />

            {/* Notifikasi Berhasil Logout */}
            <LogoutSuccessNotification
                isVisible={showLogoutNotification}
                onClose={handleCloseLogoutNotification}
                userName={authState.user?.name}
            />

        </div>
    );
};

export default HomePage;
