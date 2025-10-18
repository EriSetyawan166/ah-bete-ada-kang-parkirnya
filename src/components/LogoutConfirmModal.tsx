import React from 'react';

// Interface untuk props komponen
interface LogoutConfirmModalProps {
    isOpen: boolean;
    onConfirm: () => void;
    onCancel: () => void;
    userName?: string;
}

// Komponen popup konfirmasi logout
const LogoutConfirmModal: React.FC<LogoutConfirmModalProps> = ({
    isOpen,
    onConfirm,
    onCancel,
    userName
}) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200">
                <div className="p-6">
                    {/* Header */}
                    <div className="flex items-center space-x-3 mb-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-pink-600 rounded-xl flex items-center justify-center">
                            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                            </svg>
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-slate-800">
                                Konfirmasi Logout
                            </h3>
                            <p className="text-sm text-slate-600">
                                Apakah Anda yakin ingin keluar?
                            </p>
                        </div>
                    </div>

                    {/* Content */}
                    <div className="mb-6">
                        <p className="text-slate-700">
                            {userName ? `Halo ${userName}, ` : ''}Anda akan keluar dari akun dan perlu login kembali untuk menggunakan fitur laporan.
                        </p>
                    </div>

                    {/* Actions */}
                    <div className="flex space-x-3">
                        <button
                            onClick={onCancel}
                            className="flex-1 px-4 py-3 rounded-xl bg-slate-100 text-slate-700 font-semibold hover:bg-slate-200 transition-all duration-200"
                        >
                            Batal
                        </button>
                        <button
                            onClick={onConfirm}
                            className="flex-1 px-4 py-3 rounded-xl bg-gradient-to-r from-red-500 to-pink-600 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105"
                        >
                            Ya, Keluar
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LogoutConfirmModal;
