import React from 'react';
import { api } from '../services/api';

const LoginButton: React.FC = () => {
    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 bg-gradient-to-br from-blue-50 to-white">
            <div className="bg-white p-10 rounded-3xl shadow-2xl border border-slate-100 max-w-md w-full text-center space-y-8 animate-fade-in">
                <div className="space-y-2">
                    <h1 className="text-4xl font-black text-slate-800 tracking-tight">📅 Calendar Sync</h1>
                    <p className="text-slate-500 font-medium">Elevate your workspace with high-performance Google Calendar synchronization.</p>
                </div>

                <button
                    onClick={() => api.auth.login()}
                    className="w-full flex items-center justify-center gap-4 bg-white hover:bg-slate-50 border-2 border-slate-100 p-4 rounded-2xl font-bold text-slate-700 transition-all shadow-sm hover:shadow-md active:scale-[0.98]"
                >
                    <svg viewBox="0 0 24 24" width="24" height="24">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                    </svg>
                    Sign in with Google
                </button>

                <div className="grid grid-cols-1 gap-3 pt-6 border-t border-slate-50">
                    <div className="flex items-center gap-3 text-slate-500 text-sm font-semibold bg-slate-50/50 p-3 rounded-xl">
                        <span className="text-xl">✅</span> High-Fidelity Two-Way Sync
                    </div>
                    <div className="flex items-center gap-3 text-slate-500 text-sm font-semibold bg-slate-50/50 p-3 rounded-xl">
                        <span className="text-xl">🔄</span> Real-Time Webhook Engine
                    </div>
                    <div className="flex items-center gap-3 text-slate-500 text-sm font-semibold bg-slate-50/50 p-3 rounded-xl">
                        <span className="text-xl">🔒</span> Enterprise OAuth2 Security
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoginButton;
