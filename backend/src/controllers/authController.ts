import { Request, Response } from 'express';
import { authService } from '../services/authService';
import { syncService } from '../services/syncService';
import { webhookService } from '../services/webhookService';
import jwt from 'jsonwebtoken';

export class AuthController {
    /**
     * Redirect to Google OAuth consent screen
     */
    async googleAuth(_req: Request, res: Response): Promise<void> {
        try {
            const authUrl = authService.generateAuthUrl();
            res.redirect(authUrl);
        } catch (error: any) {
            res.status(500).json({ error: error.message });
        }
    }

    /**
     * Handle OAuth callback from Google
     */
    async googleCallback(req: Request, res: Response): Promise<void> {
        try {
            const code = req.query.code as string;

            if (!code) {
                res.status(400).json({ error: 'Authorization code not provided' });
                return;
            }

            // Exchange code for tokens and save user
            const user = await authService.exchangeCodeForTokens(code);

            // Start initial sync
            syncService.performInitialSync(user._id.toString()).catch(error => {
                console.error('Initial sync failed:', error);
            });

            // Subscribe to webhooks
            webhookService.subscribeToCalendar(user._id.toString()).catch(error => {
                console.error('Webhook subscription failed:', error);
            });

            // Generate JWT for frontend
            const jwtSecret = process.env.JWT_SECRET;
            if (!jwtSecret) {
                res.status(500).json({ error: 'Server configuration error' });
                return;
            }

            const token = jwt.sign(
                { userId: user._id.toString() },
                jwtSecret,
                { expiresIn: '7d' }
            );

            // Redirect to frontend with token
            const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
            res.redirect(`${frontendUrl}?token=${token}`);
        } catch (error: any) {
            console.error('OAuth callback error:', error);
            res.status(500).json({ error: error.message });
        }
    }

    /**
     * Get current user status (auth + permissions)
     */
    async getStatus(req: Request, res: Response): Promise<void> {
        try {
            const userId = (req as any).userId;
            const user = await authService.getUserById(userId);

            if (!user) {
                res.status(404).json({ error: 'User not found' });
                return;
            }

            res.json({
                email: user.email,
                calendarEnabled: user.calendarEnabled
            });
        } catch (error: any) {
            res.status(500).json({ error: error.message });
        }
    }

    /**
     * Logout user
     */
    async logout(req: Request, res: Response): Promise<void> {
        try {
            const userId = (req as any).userId;

            if (!userId) {
                res.status(401).json({ error: 'Not authenticated' });
                return;
            }

            // Unsubscribe from webhooks
            await webhookService.unsubscribeFromCalendar(userId);

            // Revoke tokens and delete user
            await authService.logout(userId);

            res.json({ message: 'Logged out successfully' });
        } catch (error: any) {
            res.status(500).json({ error: error.message });
        }
    }
}

export const authController = new AuthController();
