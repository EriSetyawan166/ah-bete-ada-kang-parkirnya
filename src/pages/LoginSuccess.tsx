import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { authService } from '../services/authService';

// Komponen untuk handle callback dari Google OAuth
const LoginSuccess: React.FC = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const { refreshAuthState } = useAuth();
    const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
    const [errorMessage, setErrorMessage] = useState<string>('');

    useEffect(() => {
        const handleLoginCallback = async () => {
            try {
                const token = searchParams.get('token');
                
                if (!token) {
                    setStatus('error');
                    setErrorMessage('Token tidak ditemukan. Silakan coba lagi.');
                    return;
                }

                // Simpan token sementara
                localStorage.setItem('temp_token', token);

                // Verifikasi token dengan backend
                console.log('Verifying token:', token);
                const user = await authService.verifyToken(token);
                console.log('User data received:', user);
                
                if (user) {
                    // Simpan data user dan token
                    console.log('Saving auth data...');
                    authService.saveAuthData(token, user);
                    
                    // Verifikasi data tersimpan
                    const savedToken = authService.getToken();
                    const savedUser = authService.getUser();
                    console.log('Verification - saved token:', savedToken);
                    console.log('Verification - saved user:', savedUser);
                    
                    // Refresh auth state di context
                    console.log('Refreshing auth state...');
                    await refreshAuthState();
                    
                    setStatus('success');
                    
                    // Redirect ke halaman utama setelah 2 detik
                    setTimeout(() => {
                        navigate('/', { replace: true });
                    }, 2000);
                } else {
                    setStatus('error');
                    setErrorMessage('Gagal memverifikasi token. Silakan coba lagi.');
                }
            } catch (error) {
                console.error('Login callback error:', error);
                setStatus('error');
                setErrorMessage('Terjadi kesalahan saat memproses login. Silakan coba lagi.');
            }
        };

        handleLoginCallback();
    }, [searchParams, navigate]);

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
            <div className="max-w-md w-full mx-4">
                <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-2xl border border-slate-200 p-8 text-center">
                    {/* Loading State */}
                    {status === 'loading' && (
                        <>
                            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
                            </div>
                            <h2 className="text-2xl font-bold text-slate-800 mb-2">
                                Memproses Login...
                            </h2>
                            <p className="text-slate-600">
                                Mohon tunggu sebentar, kami sedang memverifikasi akun Anda.
                            </p>
                        </>
                    )}

                    {/* Success State */}
                    {status === 'success' && (
                        <>
                            <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                            <h2 className="text-2xl font-bold text-slate-800 mb-2">
                                Login Berhasil! 🎉
                            </h2>
                            <p className="text-slate-600 mb-4">
                                Selamat datang! Anda akan diarahkan ke halaman utama.
                            </p>
                            <div className="animate-pulse">
                                <div className="w-full bg-slate-200 rounded-full h-2">
                                    <div className="bg-gradient-to-r from-green-500 to-emerald-600 h-2 rounded-full animate-pulse"></div>
                                </div>
                            </div>
                        </>
                    )}

                    {/* Error State */}
                    {status === 'error' && (
                        <>
                            <div className="w-16 h-16 bg-gradient-to-br from-red-500 to-pink-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </div>
                            <h2 className="text-2xl font-bold text-slate-800 mb-2">
                                Login Gagal 😔
                            </h2>
                            <p className="text-slate-600 mb-6">
                                {errorMessage}
                            </p>
                            <div className="space-y-3">
                                <button
                                    onClick={() => navigate('/login')}
                                    className="w-full px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-semibold rounded-xl hover:shadow-lg transition-all duration-200 hover:scale-105"
                                >
                                    Coba Lagi
                                </button>
                                <button
                                    onClick={() => navigate('/')}
                                    className="w-full px-6 py-3 bg-slate-100 text-slate-700 font-semibold rounded-xl hover:bg-slate-200 transition-all duration-200"
                                >
                                    Kembali ke Beranda
                                </button>
                            </div>
                        </>
                    )}
                </div>

                {/* Debug Info (hanya untuk development) */}
                {process.env.NODE_ENV === 'development' && (
                    <div className="mt-4 p-4 bg-slate-100 rounded-lg text-xs text-slate-600">
                        <strong>Debug Info:</strong><br />
                        Token: {searchParams.get('token') ? '✅ Ada' : '❌ Tidak ada'}<br />
                        Status: {status}<br />
                        Error: {errorMessage || 'Tidak ada'}
                    </div>
                )}
            </div>
        </div>
    );
};

export default LoginSuccess;
