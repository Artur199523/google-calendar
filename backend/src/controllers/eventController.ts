import { Response } from 'express';
import { AuthRequest } from '../middleware/authenticate';
import { eventService } from '../services/eventService';

export class EventController {
    /**
     * Create a new event
     */
    async createEvent(req: AuthRequest, res: Response): Promise<void> {
        try {
            const userId = req.userId;

            if (!userId) {
                res.status(401).json({ error: 'Not authenticated' });
                return;
            }

            const eventData = req.body;

            // Validate required fields
            if (!eventData.title || !eventData.startTime || !eventData.endTime) {
                res.status(400).json({ error: 'Missing required fields: title, startTime, endTime' });
                return;
            }

            const event = await eventService.createEvent(userId, eventData);
            res.status(201).json(event);
        } catch (error: any) {
            res.status(500).json({ error: error.message });
        }
    }

    /**
     * Get all events for authenticated user
     */
    async getEvents(req: AuthRequest, res: Response): Promise<void> {
        try {
            const userId = req.userId;

            if (!userId) {
                res.status(401).json({ error: 'Not authenticated' });
                return;
            }

            // Parse query filters
            const filters: any = {};

            if (req.query.startDate) {
                filters.startDate = new Date(req.query.startDate as string);
            }

            if (req.query.endDate) {
                filters.endDate = new Date(req.query.endDate as string);
            }

            if (req.query.status) {
                filters.status = req.query.status as string;
            }

            const events = await eventService.getEvents(userId, filters);
            res.json(events);
        } catch (error: any) {
            res.status(500).json({ error: error.message });
        }
    }

    /**
     * Get a single event by ID
     */
    async getEvent(req: AuthRequest, res: Response): Promise<void> {
        try {
            const userId = req.userId;
            const eventId = req.params.id;

            if (!userId) {
                res.status(401).json({ error: 'Not authenticated' });
                return;
            }

            const event = await eventService.getEventById(eventId, userId);

            if (!event) {
                res.status(404).json({ error: 'Event not found' });
                return;
            }

            res.json(event);
        } catch (error: any) {
            res.status(500).json({ error: error.message });
        }
    }

    /**
     * Update an event
     */
    async updateEvent(req: AuthRequest, res: Response): Promise<void> {
        try {
            const userId = req.userId;
            const eventId = req.params.id;
            const updateData = req.body;

            if (!userId) {
                res.status(401).json({ error: 'Not authenticated' });
                return;
            }

            const event = await eventService.updateEvent(eventId, userId, updateData);

            if (!event) {
                res.status(404).json({ error: 'Event not found' });
                return;
            }

            res.json(event);
        } catch (error: any) {
            res.status(500).json({ error: error.message });
        }
    }

    /**
     * Delete an event
     */
    async deleteEvent(req: AuthRequest, res: Response): Promise<void> {
        try {
            const userId = req.userId;
            const eventId = req.params.id;

            if (!userId) {
                res.status(401).json({ error: 'Not authenticated' });
                return;
            }

            const deleted = await eventService.deleteEvent(eventId, userId);

            if (!deleted) {
                res.status(404).json({ error: 'Event not found' });
                return;
            }

            res.json({ message: 'Event deleted successfully' });
        } catch (error: any) {
            res.status(500).json({ error: error.message });
        }
    }
}

export const eventController = new EventController();
