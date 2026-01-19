import React, { useState, useEffect, useRef } from 'react';
import { Event } from '../types/event';

interface MeetingRoomProps {
    event: Event;
    onClose: () => void;
}

const MeetingRoom: React.FC<MeetingRoomProps> = ({ event, onClose }) => {
    const [isLaunched, setIsLaunched] = useState(false);
    const [seconds, setSeconds] = useState(0);
    const popupRef = useRef<Window | null>(null);

    useEffect(() => {
        let interval: any;
        if (isLaunched) {
            interval = setInterval(() => {
                setSeconds(s => s + 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [isLaunched]);

    // Cleanup: Ensure popup closes when component unmounts
    useEffect(() => {
        return () => {
            if (popupRef.current && !popupRef.current.closed) {
                popupRef.current.close();
            }
        };
    }, []);

    const formatTime = (totalSeconds: number) => {
        const mins = Math.floor(totalSeconds / 60);
        const secs = totalSeconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const handleEndSession = () => {
        if (popupRef.current && !popupRef.current.closed) {
            popupRef.current.close();
        }
        onClose();
    };

    const launchMeeting = () => {
        const url = event.meetingData?.link;
        if (!url) return;

        // If already launched and window is still open, just focus it
        if (popupRef.current && !popupRef.current.closed) {
            popupRef.current.focus();
            return;
        }

        const width = 1200;
        const height = 800;
        const left = (window.screen.width - width) / 2;
        const top = (window.screen.height - height) / 2;

        const popup = window.open(
            url,
            'GoogleMeetPopup',
            `width=${width},height=${height},top=${top},left=${left},menubar=no,toolbar=no,location=no,status=no`
        );

        if (popup) {
            popupRef.current = popup;
            popup.focus();
            setIsLaunched(true);

            const timer = setInterval(() => {
                if (popup.closed) {
                    clearInterval(timer);
                    setIsLaunched(false);
                    popupRef.current = null;
                }
            }, 1000);
        }
    };

    return (
        <div className="flex flex-col h-full bg-cockpit-dark text-slate-300 animate-fade-in overflow-hidden">
            <header className="flex justify-between items-center p-5 border-b border-cockpit-accent">
                <div className="flex items-center gap-2">
                    {isLaunched ? (
                        <div className="bg-red-500/10 text-red-500 border border-red-500/20 px-3 py-1 rounded-full text-[10px] font-bold tracking-widest flex items-center gap-2">
                            <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                            LIVE • {formatTime(seconds)}
                        </div>
                    ) : (
                        <div className="bg-slate-500/10 text-slate-400 border border-slate-500/20 px-3 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase">
                            Standby
                        </div>
                    )}
                </div>
                <button
                    onClick={handleEndSession}
                    className="text-xs font-bold text-slate-500 hover:text-slate-300 transition-colors uppercase tracking-wider"
                >
                    Close Cockpit
                </button>
            </header>

            <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
                <section className="space-y-4">
                    <h2 className="text-2xl font-bold text-white leading-tight">{event.title}</h2>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-cockpit-accent/30 p-3 rounded-lg border border-cockpit-accent/50">
                            <span className="block text-[10px] uppercase tracking-wider text-slate-500 font-bold mb-1">Location</span>
                            <span className="text-sm font-medium text-slate-300 truncate block">{event.location || 'Not Specified'}</span>
                        </div>
                        <div className="bg-cockpit-accent/30 p-3 rounded-lg border border-cockpit-accent/50">
                            <span className="block text-[10px] uppercase tracking-wider text-slate-500 font-bold mb-1">Status</span>
                            <span className="text-sm font-medium text-slate-300 capitalize block">{event.status}</span>
                        </div>
                    </div>
                </section>

                <section className="space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">Meeting Agenda</h3>
                    <div className="bg-gradient-to-br from-cockpit-accent/40 to-transparent p-5 rounded-xl border border-cockpit-accent/50 text-sm leading-relaxed text-slate-400">
                        {event.description || 'No description provided for this meeting.'}
                    </div>
                </section>

                <section className="space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">Attendees ({event.attendees?.length || 0})</h3>
                    <div className="space-y-2">
                        {event.attendees?.map((email, idx) => (
                            <div key={idx} className="flex items-center gap-3 p-3 bg-cockpit-accent/20 rounded-lg hover:bg-cockpit-accent/40 transition-colors border border-transparent hover:border-cockpit-accent/50">
                                <div className="w-8 h-8 rounded-full bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-xs font-bold text-blue-400 pb-0.5">
                                    {email[0].toUpperCase()}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <span className="text-sm font-medium text-slate-300 block truncate">{email}</span>
                                    <span className="text-[10px] text-slate-500 font-medium">Invited Participant</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </div>

            <footer className="p-6 border-t border-cockpit-accent bg-cockpit-dark/50 backdrop-blur-md">
                {!isLaunched ? (
                    <button
                        onClick={launchMeeting}
                        className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition-all shadow-lg shadow-blue-900/20 active:scale-[0.98] flex items-center justify-center gap-3"
                    >
                        <span className="text-xl">🚀</span> Start Studio Session
                    </button>
                ) : (
                    <div className="flex gap-3">
                        <button
                            onClick={launchMeeting}
                            className="flex-1 py-3 bg-cockpit-accent hover:bg-slate-700 text-white rounded-xl font-bold transition-all active:scale-[0.98]"
                        >
                            Refocus Window
                        </button>
                        <button
                            onClick={handleEndSession}
                            className="flex-1 py-3 bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white border border-red-600/30 rounded-xl font-bold transition-all active:scale-[0.98]"
                        >
                            End Session
                        </button>
                    </div>
                )}
            </footer>
        </div>
    );
};

export default MeetingRoom;
