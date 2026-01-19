import { google } from 'googleapis';
import { User } from '../models/User';
import { authService } from './authService';
import crypto from 'crypto';

export class WebhookService {
    private webhookUrl: string;

    constructor() {
        this.webhookUrl = process.env.WEBHOOK_URL || '';

        if (!this.webhookUrl) {
            console.warn('⚠️  WEBHOOK_URL not configured. Push notifications disabled.');
        }
    }

    /**
     * Subscribe to calendar changes via webhook
     */
    async subscribeToCalendar(userId: string): Promise<void> {
        try {
            if (!this.webhookUrl) {
                console.log('Webhooks not configured, skipping subscription');
                return;
            }

            const user = await User.findById(userId);
            if (!user) {
                throw new Error('User not found');
            }

            // Get authenticated client
            const authClient = await authService.getAuthClient(userId);
            const calendar = google.calendar({ version: 'v3', auth: authClient });

            // Generate unique channel ID
            const channelId = `calendar-sync-${userId}-${Date.now()}`;
            const token = this.generateVerificationToken();

            // Create webhook subscription
            const response = await calendar.events.watch({
                calendarId: user.calendarId,
                requestBody: {
                    id: channelId,
                    type: 'web_hook',
                    address: this.webhookUrl,
                    token: token,
                    expiration: (Date.now() + 7 * 24 * 60 * 60 * 1000).toString() // 7 days
                }
            });

            // Save webhook info to user
            user.webhookChannelId = response.data.id ?? channelId;
            user.webhookResourceId = response.data.resourceId ?? undefined;
            user.webhookExpiration = response.data.expiration
                ? new Date(parseInt(response.data.expiration))
                : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

            await user.save();

            console.log(`✅ Webhook subscribed for user ${userId}, channel: ${channelId}`);

            // Schedule renewal before expiration
            this.scheduleWebhookRenewal(userId, user.webhookExpiration);
        } catch (error: any) {
            console.error('Error subscribing to calendar webhook:', error);
            throw new Error(`Webhook subscription failed: ${error.message}`);
        }
    }

    /**
     * Unsubscribe from calendar changes
     */
    async unsubscribeFromCalendar(userId: string): Promise<void> {
        try {
            const user = await User.findById(userId);
            if (!user || !user.webhookChannelId || !user.webhookResourceId) {
                return; // No active subscription
            }

            const authClient = await authService.getAuthClient(userId);
            const calendar = google.calendar({ version: 'v3', auth: authClient });

            await calendar.channels.stop({
                requestBody: {
                    id: user.webhookChannelId,
                    resourceId: user.webhookResourceId
                }
            });

            // Clear webhook info
            user.webhookChannelId = undefined;
            user.webhookResourceId = undefined;
            user.webhookExpiration = undefined;
            await user.save();

            console.log(`✅ Webhook unsubscribed for user ${userId}`);
        } catch (error: any) {
            console.error('Error unsubscribing from webhook:', error);
            // Don't throw - webhook may already be expired
        }
    }

    /**
     * Renew webhook subscription before expiration
     */
    async renewWebhookSubscription(userId: string): Promise<void> {
        try {
            // Unsubscribe old webhook
            await this.unsubscribeFromCalendar(userId);

            // Subscribe with new webhook
            await this.subscribeToCalendar(userId);

            console.log(`✅ Webhook renewed for user ${userId}`);
        } catch (error: any) {
            console.error('Error renewing webhook:', error);
            throw new Error(`Webhook renewal failed: ${error.message}`);
        }
    }

    /**
     * Schedule automatic webhook renewal
     */
    private scheduleWebhookRenewal(userId: string, expiration: Date): void {
        // Renew 1 day before expiration
        const renewTime = expiration.getTime() - (24 * 60 * 60 * 1000);
        const delay = renewTime - Date.now();

        if (delay > 0 && delay < 30 * 24 * 60 * 60 * 1000) { // Max 30 days
            setTimeout(async () => {
                try {
                    await this.renewWebhookSubscription(userId);
                } catch (error) {
                    console.error(`Failed to auto-renew webhook for user ${userId}:`, error);
                }
            }, delay);
        }
    }

    /**
     * Handle incoming webhook notification
     */
    async handleWebhookNotification(headers: any, _body: any): Promise<void> {
        try {
            // Verify this is a Google notification
            const channelId = headers['x-goog-channel-id'];
            const resourceState = headers['x-goog-resource-state'];

            if (!channelId) {
                console.warn('Webhook notification missing channel ID');
                return;
            }

            // Extract userId from channelId (format: calendar-sync-{userId}-{timestamp})
            const parts = channelId.split('-');
            if (parts.length < 3) {
                console.warn('Invalid channel ID format');
                return;
            }
            const userId = parts[2];

            console.log(`📬 Webhook notification received for user ${userId}, state: ${resourceState}`);

            // Ignore sync state (initial notification)
            if (resourceState === 'sync') {
                return;
            }

            // Import syncService here to avoid circular dependency
            const { syncService } = await import('./syncService');

            // Trigger delta sync
            await syncService.performDeltaSync(userId);
        } catch (error: any) {
            console.error('Error handling webhook notification:', error);
            // Don't throw - we don't want to fail the webhook endpoint
        }
    }

    /**
     * Generate verification token for webhook
     */
    private generateVerificationToken(): string {
        return crypto.randomBytes(32).toString('hex');
    }
}

export const webhookService = new WebhookService();
