import { Event, IEvent } from '../models/Event';
import { syncService } from './syncService';

export class EventService {
    /**
     * Create a new event
     */
    async createEvent(userId: string, eventData: Partial<IEvent>): Promise<IEvent> {
        try {
            // Create event in MongoDB
            const event = new Event({
                ...eventData,
                userId,
                lastModifiedBy: 'local',
                lastSyncedAt: new Date()
            });

            await event.save();

            // Wait for Google sync if meeting is needed so frontend gets link immediately
            if (eventData.createMeeting) {
                try {
                    await syncService.syncEventToGoogle(event._id.toString());
                } catch (error) {
                    console.error('Failed to sync new event to Google:', error);
                }
            } else {
                syncService.syncEventToGoogle(event._id.toString()).catch(error => {
                    console.error('Failed to sync event to Google:', error);
                });
            }

            // Re-fetch to return the event with meetingData/googleEventId
            const finalEvent = await Event.findById(event._id);
            return finalEvent || event;
        } catch (error: any) {
            console.error('Error creating event:', error);
            throw new Error(`Failed to create event: ${error.message}`);
        }
    }

    /**
     * Get all events for a user with optional filters
     */
    async getEvents(
        userId: string,
        filters: {
            startDate?: Date;
            endDate?: Date;
            status?: string;
        } = {}
    ): Promise<IEvent[]> {
        try {
            const query: any = { userId };

            if (filters.startDate || filters.endDate) {
                query.startTime = {};
                if (filters.startDate) {
                    query.startTime.$gte = filters.startDate;
                }
                if (filters.endDate) {
                    query.startTime.$lte = filters.endDate;
                }
            }

            if (filters.status) {
                query.status = filters.status;
            }

            const events = await Event.find(query).sort({ createdAt: -1 });
            return events;
        } catch (error: any) {
            console.error('Error getting events:', error);
            throw new Error(`Failed to get events: ${error.message}`);
        }
    }

    /**
     * Get a single event by ID
     */
    async getEventById(eventId: string, userId: string): Promise<IEvent | null> {
        try {
            const event = await Event.findOne({ _id: eventId, userId });
            return event;
        } catch (error: any) {
            console.error('Error getting event:', error);
            throw new Error(`Failed to get event: ${error.message}`);
        }
    }

    /**
     * Update an event
     */
    async updateEvent(
        eventId: string,
        userId: string,
        updateData: Partial<IEvent>
    ): Promise<IEvent | null> {
        try {
            const event = await Event.findOne({ _id: eventId, userId });

            if (!event) {
                return null;
            }

            // Update event fields
            Object.assign(event, updateData);
            event.lastModifiedBy = 'local';
            event.lastSyncedAt = new Date();

            await event.save();

            // Sync to Google Calendar (async, don't wait)
            syncService.syncEventToGoogle(event._id.toString()).catch(error => {
                console.error('Failed to sync updated event to Google:', error);
            });

            return event;
        } catch (error: any) {
            console.error('Error updating event:', error);
            throw new Error(`Failed to update event: ${error.message}`);
        }
    }

    /**
     * Delete an event
     */
    async deleteEvent(eventId: string, userId: string): Promise<boolean> {
        try {
            const event = await Event.findOne({ _id: eventId, userId });

            if (!event) {
                return false;
            }

            // Delete from Google Calendar first (async, don't wait)
            syncService.deleteGoogleEvent(eventId).catch(error => {
                console.error('Failed to delete event from Google:', error);
            });

            // Delete from MongoDB
            await Event.findByIdAndDelete(eventId);

            return true;
        } catch (error: any) {
            console.error('Error deleting event:', error);
            throw new Error(`Failed to delete event: ${error.message}`);
        }
    }
}

export const eventService = new EventService();
