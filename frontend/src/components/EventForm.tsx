import React, { useState } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { CreateEventData } from '../types/event';

interface EventFormProps {
    onSubmit: (data: CreateEventData) => void;
    onCancel: () => void;
}

const EventForm: React.FC<EventFormProps> = ({ onSubmit, onCancel }) => {
    const [formData, setFormData] = useState<CreateEventData>({
        title: '',
        description: '',
        startTime: new Date(),
        endTime: new Date(Date.now() + 60 * 60 * 1000), // 1 hour later
        timezone: 'UTC',
        location: '',
        isAllDay: false,
        attendees: [],
        recurrence: [],
        createMeeting: true
    });
    const [attendeesInput, setAttendeesInput] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.title.trim()) {
            alert('Please enter an event title');
            return;
        }

        if (formData.endTime <= formData.startTime) {
            alert('End time must be after start time');
            return;
        }

        // Parse attendees
        const attendees = attendeesInput
            .split(',')
            .map(email => email.trim())
            .filter(email => email.length > 0);

        onSubmit({
            ...formData,
            attendees
        });
    };

    const handleAllDayChange = (checked: boolean) => {
        setFormData({
            ...formData,
            isAllDay: checked
        });

        if (checked) {
            // Set times to start and end of day
            const start = new Date(formData.startTime);
            start.setHours(0, 0, 0, 0);
            const end = new Date(formData.startTime);
            end.setHours(23, 59, 59, 999);

            setFormData(prev => ({
                ...prev,
                startTime: start,
                endTime: end
            }));
        }
    };

    return (
        <form className="flex flex-col gap-6" onSubmit={handleSubmit}>
            <div className="flex flex-col gap-1.5">
                <label htmlFor="title" className="text-sm font-bold text-slate-700">Title *</label>
                <input
                    type="text"
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Enter event title"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all placeholder:text-slate-300"
                    required
                />
            </div>

            <div className="flex flex-col gap-1.5">
                <label htmlFor="description" className="text-sm font-bold text-slate-700">Description</label>
                <textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Add meeting details or agenda..."
                    rows={3}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all placeholder:text-slate-300 resize-none"
                />
            </div>

            <div className="flex items-center gap-2">
                <input
                    type="checkbox"
                    id="isAllDay"
                    checked={formData.isAllDay}
                    onChange={(e) => handleAllDayChange(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <label htmlFor="isAllDay" className="text-sm font-medium text-slate-600 select-none cursor-pointer">All-day event</label>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-bold text-slate-700">Start Time *</label>
                    <DatePicker
                        selected={formData.startTime}
                        onChange={(date) => date && setFormData({ ...formData, startTime: date })}
                        showTimeSelect={!formData.isAllDay}
                        dateFormat={formData.isAllDay ? 'MMMM d, yyyy' : 'MMMM d, yyyy h:mm aa'}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all"
                    />
                </div>

                <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-bold text-slate-700">End Time *</label>
                    <DatePicker
                        selected={formData.endTime}
                        onChange={(date) => date && setFormData({ ...formData, endTime: date })}
                        showTimeSelect={!formData.isAllDay}
                        dateFormat={formData.isAllDay ? 'MMMM d, yyyy' : 'MMMM d, yyyy h:mm aa'}
                        minDate={formData.startTime}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all"
                    />
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                    <label htmlFor="location" className="text-sm font-bold text-slate-700">Location</label>
                    <input
                        type="text"
                        id="location"
                        value={formData.location}
                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                        placeholder="Room or Address"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all placeholder:text-slate-300"
                    />
                </div>

                <div className="flex flex-col gap-1.5">
                    <label htmlFor="timezone" className="text-sm font-bold text-slate-700">Timezone</label>
                    <select
                        id="timezone"
                        value={formData.timezone}
                        onChange={(e) => setFormData({ ...formData, timezone: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all bg-white"
                    >
                        <option value="UTC">UTC</option>
                        <option value="America/New_York">New York</option>
                        <option value="America/Los_Angeles">Los Angeles</option>
                        <option value="Europe/London">London</option>
                        <option value="Asia/Tokyo">Tokyo</option>
                    </select>
                </div>
            </div>

            <div className="flex flex-col gap-1.5">
                <label htmlFor="attendees" className="text-sm font-bold text-slate-700">Attendees</label>
                <input
                    type="text"
                    id="attendees"
                    value={attendeesInput}
                    onChange={(e) => setAttendeesInput(e.target.value)}
                    placeholder="email1@example.com, email2@example.com"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all placeholder:text-slate-300"
                />
            </div>

            <div className="flex justify-end gap-3 mt-4 border-t border-slate-100 pt-6">
                <button type="button" onClick={onCancel} className="btn btn-secondary px-6">
                    Cancel
                </button>
                <button type="submit" className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition-all shadow-lg shadow-blue-900/10 active:scale-[0.98]">
                    Create Event
                </button>
            </div>
        </form>
    );
};

export default EventForm;
