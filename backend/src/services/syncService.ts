import { google } from 'googleapis';
import { User } from '../models/User';
import { Event, IEvent } from '../models/Event';
import { SyncToken } from '../models/SyncToken';
import { authService } from './authService';
import { formatForGoogleCalendar, parseGoogleCalendarDate } from '../utils/timezone';

export class SyncService {
    /**
     * Perform initial full sync when user first connects
     */
    async performInitialSync(userId: string): Promise<void> {
        try {
            const user = await User.findById(userId);
            if (!user) {
                console.log(`User ${userId} not found, skipping initial sync`);
                return;
            }

            const authClient = await authService.getAuthClient(userId);
            const calendar = google.calendar({ version: 'v3', auth: authClient });

            console.log(`🔄 Starting initial full sync for user ${userId}`);

            let syncToken: string | null = null;
            let pageToken: string | undefined = undefined;
            let eventCount = 0;

            // Fetch all events with pagination
            do {
                const response: any = await (calendar.events as any).list({
                    calendarId: user.calendarId,
                    maxResults: 250,
                    singleEvents: true,
                    pageToken: pageToken
                });

                const events = response.data.items || [];

                // Process each event
                for (const googleEvent of events) {
                    await this.syncEventFromGoogle(userId, googleEvent);
                    eventCount++;
                }

                pageToken = response.data.nextPageToken || undefined;

                // Get sync token from last page
                if (!pageToken && response.data.nextSyncToken) {
                    syncToken = response.data.nextSyncToken;
                }
            } while (pageToken);

            // Save sync token for future delta syncs
            if (syncToken) {
                await SyncToken.findOneAndUpdate(
                    { userId },
                    { syncToken, lastSyncedAt: new Date() },
                    { upsert: true }
                );
            }

            console.log(`✅ Initial sync complete for user ${userId}, synced ${eventCount} events`);
        } catch (error: any) {
            console.error('Error performing initial sync:', error);
            throw new Error(`Initial sync failed: ${error.message}`);
        }
    }

    /**
     * Perform delta sync using syncToken (only fetch changes)
     */
    async performDeltaSync(userId: string): Promise<void> {
        try {
            const user = await User.findById(userId);
            if (!user) {
                console.log(`User ${userId} not found, skipping delta sync`);
                return;
            }

            // Get stored sync token
            const tokenDoc = await SyncToken.findOne({ userId });
            if (!tokenDoc || !tokenDoc.syncToken) {
                // No sync token, perform initial sync instead
                await this.performInitialSync(userId);
                return;
            }

            const authClient = await authService.getAuthClient(userId);
            const calendar = google.calendar({ version: 'v3', auth: authClient });

            console.log(`🔄 Starting delta sync for user ${userId}`);

            let newSyncToken: string | null = null;
            let pageToken: string | undefined = undefined;
            let changeCount = 0;

            // Fetch only changes since last sync
            do {
                try {
                    const response: any = await (calendar.events as any).list({
                        calendarId: user.calendarId,
                        syncToken: pageToken ? undefined : tokenDoc.syncToken,
                        pageToken: pageToken,
                        singleEvents: true
                    });

                    const events = response.data.items || [];

                    // Process each changed event
                    for (const googleEvent of events) {
                        if (googleEvent.status === 'cancelled') {
                            // Event was deleted
                            await this.deleteLocalEvent(userId, googleEvent.id || '');
                            changeCount++;
                        } else {
                            // Event was created or updated
                            await this.syncEventFromGoogle(userId, googleEvent);
                            changeCount++;
                        }
                    }

                    pageToken = response.data.nextPageToken || undefined;

                    // Get new sync token from last page
                    if (!pageToken && response.data.nextSyncToken) {
                        newSyncToken = response.data.nextSyncToken;
                    }
                } catch (error: any) {
                    if (error.code === 410) {
                        // Sync token expired, perform full sync
                        console.log('Sync token expired, performing full sync');
                        await this.performInitialSync(userId);
                        return;
                    }
                    throw error;
                }
            } while (pageToken);

            // Update sync token
            if (newSyncToken) {
                await SyncToken.findOneAndUpdate(
                    { userId },
                    { syncToken: newSyncToken, lastSyncedAt: new Date() },
                    { upsert: true }
                );
            }

            console.log(`✅ Delta sync complete for user ${userId}, processed ${changeCount} changes`);
        } catch (error: any) {
            console.error('Error performing delta sync:', error);
            throw new Error(`Delta sync failed: ${error.message}`);
        }
    }

    /**
     * Sync a single event from Google Calendar to MongoDB
     */
    async syncEventFromGoogle(userId: string, googleEvent: any): Promise<void> {
        try {
            if (!googleEvent.id) {
                return; // Skip events without ID
            }

            // Parse event data
            const startTime = googleEvent.start ? parseGoogleCalendarDate(googleEvent.start) : new Date();
            const endTime = googleEvent.end ? parseGoogleCalendarDate(googleEvent.end) : new Date();
            const isAllDay = !!(googleEvent.start?.date);

            // Check if event already exists
            const existingEvent = await Event.findOne({
                userId,
                googleEventId: googleEvent.id
            });

            // Loop prevention: Skip if event was just modified locally
            if (existingEvent && existingEvent.lastModifiedBy === 'local') {
                const timeDiff = Date.now() - existingEvent.updatedAt.getTime();
                if (timeDiff < 5000) { // 5 seconds cooldown
                    console.log(`⏭️  Skipping event ${googleEvent.id} (recently modified locally)`);
                    return;
                }
            }

            // Prepare event data
            const eventData: any = {
                userId,
                googleEventId: googleEvent.id,
                title: googleEvent.summary || 'Untitled Event',
                description: googleEvent.description,
                startTime,
                endTime,
                timezone: googleEvent.start?.timeZone || 'UTC',
                location: googleEvent.location,
                isAllDay,
                attendees: (googleEvent.attendees || []).map((a: any) => a.email).filter(Boolean),
                recurrence: googleEvent.recurrence,
                status: googleEvent.status || 'confirmed',
                lastModifiedBy: 'google' as const,
                lastSyncedAt: new Date()
            };

            // Extract meeting data if available
            if (googleEvent.hangoutLink) {
                eventData.meetingData = {
                    link: googleEvent.hangoutLink,
                    conferenceId: googleEvent.conferenceData?.conferenceId || '',
                    entryPoints: googleEvent.conferenceData?.entryPoints || []
                };
            }

            // Update or create event
            await Event.findOneAndUpdate(
                { userId, googleEventId: googleEvent.id },
                eventData,
                { upsert: true, new: true }
            );
        } catch (error: any) {
            console.error(`Error syncing event ${googleEvent?.id} from Google:`, error);
            // Don't throw - continue processing other events
        }
    }

    /**
     * Sync a local event to Google Calendar
     */
    async syncEventToGoogle(eventId: string): Promise<void> {
        try {
            const event = await Event.findById(eventId);
            if (!event) {
                throw new Error('Event not found');
            }

            // Loop prevention: Only sync if event was modified locally
            if (!this.shouldSyncToGoogle(event)) {
                console.log(`⏭️  Skipping sync to Google for event ${eventId} (not modified locally)`);
                return;
            }

            const user = await User.findById(event.userId);
            if (!user) {
                throw new Error('User not found');
            }

            const authClient = await authService.getAuthClient(event.userId.toString());
            const calendar = google.calendar({ version: 'v3', auth: authClient });

            // Prepare Google Calendar event
            const googleEventData: any = {
                summary: event.title,
                description: event.description,
                location: event.location,
                start: formatForGoogleCalendar(event.startTime, event.timezone, event.isAllDay),
                end: formatForGoogleCalendar(event.endTime, event.timezone, event.isAllDay),
                attendees: event.attendees.map(email => ({ email })),
                status: event.status
            };

            if (event.recurrence && event.recurrence.length > 0) {
                googleEventData.recurrence = event.recurrence;
            }

            let googleEventId = event.googleEventId;

            if (googleEventId) {
                // Update existing Google Calendar event
                await (calendar.events as any).update({
                    calendarId: user.calendarId,
                    eventId: googleEventId,
                    requestBody: googleEventData,
                    conferenceDataVersion: 1
                });
            } else {
                // Check if we should create a meeting
                if ((event as any).createMeeting) {
                    googleEventData.conferenceData = {
                        createRequest: {
                            requestId: `meet-${event._id.toString()}-${Date.now()}`,
                            conferenceSolutionKey: { type: 'hangoutsMeet' }
                        }
                    };
                }

                // Create new Google Calendar event
                const response = await (calendar.events as any).insert({
                    calendarId: user.calendarId,
                    requestBody: googleEventData,
                    conferenceDataVersion: 1
                });

                googleEventId = response.data.id || undefined;

                // Capture meeting link from response
                if (response.data.hangoutLink) {
                    event.meetingData = {
                        link: response.data.hangoutLink,
                        conferenceId: response.data.conferenceData?.conferenceId || '',
                        entryPoints: response.data.conferenceData?.entryPoints || []
                    };
                }

                // Update local event with Google ID
                event.googleEventId = googleEventId;
            }

            // Update sync metadata
            event.lastSyncedAt = new Date();
            await event.save();

            console.log(`✅ Event ${eventId} synced to Google Calendar`);
        } catch (error: any) {
            console.error(`Error syncing event ${eventId} to Google:`, error);
            throw new Error(`Sync to Google failed: ${error.message}`);
        }
    }

    /**
     * Delete event from Google Calendar
     */
    async deleteGoogleEvent(eventId: string): Promise<void> {
        try {
            const event = await Event.findById(eventId);
            if (!event || !event.googleEventId) {
                return; // Nothing to delete from Google
            }

            const user = await User.findById(event.userId);
            if (!user) {
                return;
            }

            const authClient = await authService.getAuthClient(event.userId.toString());
            const calendar = google.calendar({ version: 'v3', auth: authClient });

            await (calendar.events as any).delete({
                calendarId: user.calendarId,
                eventId: event.googleEventId
            });

            console.log(`✅ Event ${eventId} deleted from Google Calendar`);
        } catch (error: any) {
            if (error.code === 404 || error.code === 410) {
                // Event already deleted, ignore
                return;
            }
            console.error(`Error deleting event ${eventId} from Google:`, error);
            // Don't throw - local deletion should succeed even if Google fails
        }
    }

    /**
     * Delete local event by Google Event ID
     */
    private async deleteLocalEvent(userId: string, googleEventId: string): Promise<void> {
        try {
            await Event.deleteOne({ userId, googleEventId });
            console.log(`🗑️  Local event deleted: ${googleEventId}`);
        } catch (error: any) {
            console.error(`Error deleting local event ${googleEventId}:`, error);
        }
    }

    /**
     * Loop prevention: Check if event should be synced to Google
     */
    shouldSyncToGoogle(event: IEvent): boolean {
        // Only sync if event was last modified locally
        return event.lastModifiedBy === 'local';
    }
}

export const syncService = new SyncService();
