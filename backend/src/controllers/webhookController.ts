import { Request, Response } from 'express';
import { webhookService } from '../services/webhookService';

export class WebhookController {
    /**
     * Handle incoming Google Calendar webhook notifications
     */
    async handleGoogleWebhook(req: Request, res: Response): Promise<void> {
        try {
            const headers = req.headers;
            const body = req.body;

            // Process webhook notification (async, don't wait)
            webhookService.handleWebhookNotification(headers, body).catch(error => {
                console.error('Error processing webhook:', error);
            });

            // Respond immediately to Google
            res.status(200).send('OK');
        } catch (error: any) {
            console.error('Webhook handler error:', error);
            res.status(500).json({ error: error.message });
        }
    }
}

export const webhookController = new WebhookController();
