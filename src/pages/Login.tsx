import React from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';

// Komponen Login dengan Google Auth
const Login: React.FC = () => {
    const navigate = useNavigate();
    
    const handleGoogleLogin = () => {
        authService.loginWithGoogle();
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
            <div className="max-w-md w-full mx-4">
                {/* Card Login */}
                <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-2xl border border-slate-200 p-8">
                    {/* Back Button */}
                    <div className="mb-6">
                        <button
                            onClick={() => navigate('/')}
                            className="flex items-center space-x-2 px-3 py-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-all duration-200"
                        >
                            <span>←</span>
                            <span className="text-sm font-medium">Kembali ke Beranda</span>
                        </button>
                    </div>
                    {/* Header */}
                    <div className="text-center mb-8">
                        <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                            <span className="text-white font-bold text-2xl">P</span>
                        </div>
                        <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent mb-2">
                            Ah Bete Ada Kang Parkirnya
                        </h1>
                        <p className="text-slate-600">
                            Masuk untuk melaporkan dan melihat status tukang parkir
                        </p>
                    </div>

                    {/* Google Login Button */}
                    <div className="space-y-4">
                        <button
                            onClick={handleGoogleLogin}
                            className="w-full flex items-center justify-center space-x-3 px-6 py-4 bg-white border-2 border-slate-200 rounded-xl hover:border-blue-300 hover:shadow-lg transition-all duration-200 hover:scale-105 group"
                        >
                            <svg className="w-6 h-6" viewBox="0 0 24 24">
                                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                            </svg>
                            <span className="text-slate-700 font-semibold group-hover:text-blue-600 transition-colors">
                                Masuk dengan Google
                            </span>
                        </button>

                        {/* Divider */}
                        <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-slate-200"></div>
                            </div>
                            <div className="relative flex justify-center text-sm">
                                <span className="px-2 bg-white text-slate-500">atau</span>
                            </div>
                        </div>

                        {/* Info */}
                        <div className="text-center">
                            <p className="text-sm text-slate-600">
                                Dengan masuk, Anda menyetujui{' '}
                                <a href="#" className="text-blue-600 hover:underline">Syarat & Ketentuan</a>
                                {' '}dan{' '}
                                <a href="#" className="text-blue-600 hover:underline">Kebijakan Privasi</a>
                            </p>
                        </div>
                    </div>

                    {/* Features */}
                    <div className="mt-8 pt-6 border-t border-slate-200">
                        <h3 className="text-sm font-semibold text-slate-700 mb-3">Fitur yang bisa Anda nikmati:</h3>
                        <div className="space-y-2">
                            <div className="flex items-center space-x-2 text-sm text-slate-600">
                                <span className="text-green-500">✅</span>
                                <span>Laporkan status tukang parkir</span>
                            </div>
                            <div className="flex items-center space-x-2 text-sm text-slate-600">
                                <span className="text-green-500">✅</span>
                                <span>Lihat laporan dari pengguna lain</span>
                            </div>
                            <div className="flex items-center space-x-2 text-sm text-slate-600">
                                <span className="text-green-500">✅</span>
                                <span>Simpan lokasi favorit</span>
                            </div>
                            <div className="flex items-center space-x-2 text-sm text-slate-600">
                                <span className="text-green-500">✅</span>
                                <span>Dapatkan notifikasi real-time</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="text-center mt-6">
                    <p className="text-sm text-slate-500">
                        Belum punya akun? Tidak masalah! Akun akan dibuat otomatis saat pertama kali masuk.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;
