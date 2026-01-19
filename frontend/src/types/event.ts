export type EventStatus = 'confirmed' | 'cancelled' | 'tentative';

export interface Event {
    _id: string;
    userId: string;
    googleEventId?: string;
    title: string;
    description?: string;
    startTime: string;
    endTime: string;
    timezone: string;
    location?: string;
    isAllDay: boolean;
    attendees: string[];
    recurrence?: string[];
    status: EventStatus;
    lastModifiedBy: 'local' | 'google';
    meetingData?: {
        link: string;
        conferenceId: string;
        entryPoints: any[];
    };
    lastSyncedAt?: string;
    createdAt: string;
    updatedAt: string;
}

export interface CreateEventData {
    title: string;
    description?: string;
    startTime: Date;
    endTime: Date;
    timezone?: string;
    location?: string;
    isAllDay?: boolean;
    attendees?: string[];
    recurrence?: string[];
    createMeeting?: boolean;
}
