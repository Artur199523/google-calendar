import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Event } from '../types/event';
import EventList from './EventList';
import EventForm from './EventForm';
import MeetingRoom from './MeetingRoom';

const Dashboard: React.FC = () => {
    const [events, setEvents] = useState<Event[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [activeEvent, setActiveEvent] = useState<Event | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [calendarEnabled, setCalendarEnabled] = useState(true);

    useEffect(() => {
        checkStatus();
        loadEvents();
    }, []);

    const checkStatus = async () => {
        try {
            const status = await api.auth.getStatus();
            setCalendarEnabled(status.calendarEnabled);
        } catch (err) {
            console.error('Failed to check status:', err);
        }
    };

    const loadEvents = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await api.events.getAll();
            setEvents(data);
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to load events');
            console.error('Error loading events:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateEvent = async (eventData: any) => {
        try {
            await api.events.create(eventData);
            setShowForm(false);
            loadEvents(); // Reload events
        } catch (err: any) {
            alert(err.response?.data?.error || 'Failed to create event');
        }
    };

    const handleDeleteEvent = async (id: string) => {
        if (!confirm('Are you sure you want to delete this event?')) {
            return;
        }

        try {
            await api.events.delete(id);
            loadEvents(); // Reload events
        } catch (err: any) {
            alert(err.response?.data?.error || 'Failed to delete event');
        }
    };

    const handleLogout = async () => {
        try {
            await api.auth.logout();
            window.location.href = '/';
        } catch (err) {
            console.error('Logout error:', err);
        }
    };

    return (
        <div className="h-screen flex flex-col bg-slate-50 overflow-hidden">
            <header className="flex-shrink-0 bg-white px-10 h-[70px] flex justify-between items-center shadow-sm z-[100] transition-[height] duration-500 overflow-hidden">
                <h1 className="text-xl font-bold text-slate-800 tracking-tight">📅 Workspace Cockpit</h1>
                <div className="flex gap-2">
                    <button onClick={handleLogout} className="btn btn-secondary">
                        Logout
                    </button>
                </div>
            </header>

            <div className="flex flex-1 overflow-hidden h-[calc(100vh-70px)]">
                <main className={`flex-1 overflow-y-auto bg-slate-50 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${activeEvent ? 'p-5 lg:p-7' : 'p-7 lg:p-10'}`}>
                    {error && (
                        <div className="mb-5 p-4 rounded-lg bg-red-50 border border-red-100 text-red-600 flex items-center gap-2 animate-fade-in shadow-sm">
                            ❌ {error}
                        </div>
                    )}

                    <div className="flex justify-between items-center bg-white p-3 px-5 rounded-xl mb-6 shadow-sm border border-slate-100 transition-all duration-300">
                        <div className="flex flex-wrap gap-3 items-center">
                            <button
                                onClick={() => setShowForm(!showForm)}
                                className="btn btn-primary btn-mgmt"
                            >
                                {showForm ? '✕ Cancel' : '➕ Create New Event'}
                            </button>
                            <button onClick={loadEvents} className="btn btn-secondary btn-mgmt">
                                🔄 Refresh Sync
                            </button>

                            {!calendarEnabled && (
                                <button
                                    onClick={() => api.auth.login(true)}
                                    className="btn btn-mgmt bg-orange-400 hover:bg-orange-500 text-white shadow-sm"
                                    title="Google Calendar access is missing. Click to grant access."
                                >
                                    ⚠️ Grant Calendar Access
                                </button>
                            )}
                        </div>
                        <div className="hidden sm:block text-slate-500 text-sm font-medium">
                            <span className="bg-slate-100 px-2 py-1 rounded-md">{events.length} Events Synced</span>
                        </div>
                    </div>

                    {showForm && (
                        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[1000] animate-fade-in" onClick={() => setShowForm(false)}>
                            <div className="bg-white w-[600px] max-w-[90vw] max-h-[90vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-slide-up" onClick={e => e.stopPropagation()}>
                                <div className="p-5 px-7 border-border-slate-100 border-b flex justify-between items-center bg-slate-50/50">
                                    <h2 className="text-xl font-bold text-slate-800">➕ Create New Event</h2>
                                    <button className="text-2xl text-slate-400 hover:text-slate-600 transition-colors leading-none" onClick={() => setShowForm(false)}>×</button>
                                </div>
                                <div className="p-7 overflow-y-auto">
                                    <EventForm
                                        onSubmit={handleCreateEvent}
                                        onCancel={() => setShowForm(false)}
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-20 text-slate-400 gap-4 animate-pulse">
                            <div className="w-10 h-10 border-4 border-slate-200 border-t-blue-500 rounded-full animate-spin"></div>
                            <div className="text-lg font-medium">Gathering your schedule...</div>
                        </div>
                    ) : (
                        <EventList
                            events={events}
                            onDelete={handleDeleteEvent}
                            onJoinMeet={(event) => setActiveEvent(event)}
                        />
                    )}
                </main>

                <aside
                    className={`bg-cockpit-dark border-l border-cockpit-accent flex flex-col transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] shadow-2xl z-50 overflow-hidden ${activeEvent ? 'flex-basis-[450px] w-[450px] opacity-100 translate-x-0' : 'flex-basis-0 w-0 opacity-0 translate-x-full'
                        }`}
                >
                    {activeEvent && (
                        <MeetingRoom
                            event={activeEvent}
                            onClose={() => setActiveEvent(null)}
                        />
                    )}
                </aside>
            </div>
        </div>
    );
};

export default Dashboard;
