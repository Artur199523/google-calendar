import React from 'react';
import { Event } from '../types/event';
import { format } from 'date-fns';

interface EventListProps {
    events: Event[];
    onDelete: (id: string) => void;
    onJoinMeet: (event: Event) => void;
}

const EventList: React.FC<EventListProps> = ({ events, onDelete, onJoinMeet }) => {
    const formatEventTime = (event: Event) => {
        try {
            const start = new Date(event.startTime);
            const end = new Date(event.endTime);

            if (event.isAllDay) {
                return `All day - ${format(start, 'MMM d')}`;
            }

            const isSameDay = start.toDateString() === end.toDateString();

            if (isSameDay) {
                return `${format(start, 'MMM d')} • ${format(start, 'h:mm a')} - ${format(end, 'h:mm a')}`;
            } else {
                return `${format(start, 'MMM d, h:mm a')} - ${format(end, 'MMM d, h:mm a')}`;
            }
        } catch (err) {
            return 'Invalid date';
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'confirmed': return 'border-t-[#48bb78]';
            case 'tentative': return 'border-t-[#ecc94b]';
            case 'cancelled': return 'border-t-[#f56565]';
            default: return 'border-t-slate-300';
        }
    };

    if (events.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center w-full py-20 text-slate-400">
                <p className="text-lg">📭 No events yet. Create your first event!</p>
            </div>
        );
    }

    return (
        <div className="flex flex-wrap gap-5 justify-start">
            {events.map((event) => (
                <div
                    key={event._id}
                    className={`bg-white rounded-xl p-5 shadow-sm border border-slate-100 ${getStatusColor(event.status)} border-t-4 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 flex flex-col gap-4 w-[250px] h-[300px] overflow-hidden group`}
                >
                    <div className="flex flex-col gap-1">
                        <h3 className="text-base font-bold text-slate-800 line-clamp-2 leading-tight" title={event.title}>
                            {event.title}
                        </h3>
                        <div className="flex gap-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            <span className="bg-slate-50 px-1.5 py-0.5 rounded border border-slate-100">{event.lastModifiedBy === 'google' ? 'Google' : 'Local'}</span>
                            {event.googleEventId && <span className="bg-blue-50 text-blue-500 px-1.5 py-0.5 rounded border border-blue-100">Synced</span>}
                        </div>
                    </div>

                    <div className="flex-1 flex flex-col gap-3 border-t border-slate-50 pt-3 overflow-hidden">
                        <div className="flex flex-col gap-1 text-xs font-medium text-slate-500">
                            <span className="flex items-center gap-1.5">🕒 {formatEventTime(event)}</span>
                            {event.location && (
                                <span className="flex items-center gap-1.5 truncate">
                                    📍 {event.location}
                                </span>
                            )}
                        </div>
                        {event.description && (
                            <div className="text-xs text-slate-400 line-clamp-3 leading-relaxed italic">
                                "{event.description}"
                            </div>
                        )}
                    </div>

                    <div className="flex justify-between items-center pt-3 border-t border-slate-50 mt-auto">
                        {event.meetingData ? (
                            <button
                                onClick={() => onJoinMeet(event)}
                                className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-xs font-bold transition-all shadow-sm hover:shadow-md active:scale-95 flex items-center gap-1.5"
                            >
                                📹 Meet
                            </button>
                        ) : <div />}

                        <button
                            onClick={() => onDelete(event._id)}
                            className="bg-red-50 hover:bg-red-500 text-red-500 hover:text-white p-2 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                            title="Delete event"
                        >
                            🗑️
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default EventList;
