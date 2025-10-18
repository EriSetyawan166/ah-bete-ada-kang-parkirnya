import React, { useEffect, useState } from 'react';

// Interface untuk props komponen
interface LogoutSuccessNotificationProps {
    isVisible: boolean;
    onClose: () => void;
    userName?: string;
}

// Komponen notifikasi berhasil logout
const LogoutSuccessNotification: React.FC<LogoutSuccessNotificationProps> = ({
    isVisible,
    onClose,
    userName
}) => {
    const [isAnimating, setIsAnimating] = useState(false);

    useEffect(() => {
        if (isVisible) {
            setIsAnimating(true);
            // Auto close setelah 3 detik
            const timer = setTimeout(() => {
                handleClose();
            }, 3000);

            return () => clearTimeout(timer);
        }
    }, [isVisible]);

    const handleClose = () => {
        setIsAnimating(false);
        setTimeout(() => {
            onClose();
        }, 300); // Wait for animation to complete
    };

    if (!isVisible) return null;

    return (
        <div className={`fixed top-4 right-4 z-50 transition-all duration-300 ${
            isAnimating ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
        }`}>
            <div className="bg-white rounded-xl shadow-2xl border border-slate-200 p-4 max-w-sm">
                <div className="flex items-center space-x-3">
                    {/* Success Icon */}
                    <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center flex-shrink-0">
                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                    </div>

                    {/* Content */}
                    <div className="flex-1">
                        <h4 className="font-semibold text-slate-800 text-sm">
                            Logout Berhasil!
                        </h4>
                        <p className="text-xs text-slate-600 mt-1">
                            {userName ? `${userName} berhasil keluar dari akun.` : 'Anda berhasil keluar dari akun.'}
                        </p>
                    </div>

                    {/* Close Button */}
                    <button
                        onClick={handleClose}
                        className="text-slate-400 hover:text-slate-600 transition-colors"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Progress Bar */}
                <div className="mt-3 w-full bg-slate-200 rounded-full h-1">
                    <div className="bg-gradient-to-r from-green-500 to-emerald-600 h-1 rounded-full animate-pulse"></div>
                </div>
            </div>
        </div>
    );
};

export default LogoutSuccessNotification;
