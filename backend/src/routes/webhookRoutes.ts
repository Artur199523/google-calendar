import { Router } from 'express';
import { webhookController } from '../controllers/webhookController';

const router = Router();

// Webhook endpoint (no authentication required - Google sends these)
router.post('/webhooks/google', webhookController.handleGoogleWebhook.bind(webhookController));

export default router;
