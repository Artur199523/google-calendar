import { Router } from 'express';
import { eventController } from '../controllers/eventController';
import { authenticate } from '../middleware/authenticate';

const router = Router();

// All event routes require authentication
router.post('/api/events', authenticate, eventController.createEvent.bind(eventController));
router.get('/api/events', authenticate, eventController.getEvents.bind(eventController));
router.get('/api/events/:id', authenticate, eventController.getEvent.bind(eventController));
router.put('/api/events/:id', authenticate, eventController.updateEvent.bind(eventController));
router.delete('/api/events/:id', authenticate, eventController.deleteEvent.bind(eventController));

export default router;
