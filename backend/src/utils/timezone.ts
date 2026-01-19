import { DateTime } from 'luxon';

export const convertToTimezone = (date: Date | string, timezone: string): DateTime => {
    return DateTime.fromJSDate(new Date(date)).setZone(timezone);
};

export const convertToUTC = (date: Date | string): DateTime => {
    return DateTime.fromJSDate(new Date(date)).toUTC();
};

export const formatForGoogleCalendar = (date: Date | string, timezone: string, isAllDay: boolean = false): any => {
    if (isAllDay) {
        // All-day events use date only (no time)
        return {
            date: DateTime.fromJSDate(new Date(date)).toISODate()
        };
    } else {
        // Timed events use dateTime with timezone
        return {
            dateTime: new Date(date).toISOString(),
            timeZone: timezone
        };
    }
};

export const parseGoogleCalendarDate = (googleDate: any): Date => {
    if (googleDate.dateTime) {
        return new Date(googleDate.dateTime);
    } else if (googleDate.date) {
        // All-day event
        return new Date(googleDate.date);
    }
    throw new Error('Invalid Google Calendar date format');
};
