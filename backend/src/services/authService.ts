import { oauth2Client, SCOPES } from '../config/google';
import { User, IUser } from '../models/User';
import { encrypt, decrypt } from '../utils/encryption';
import { google } from 'googleapis';

export class AuthService {
    /**
     * Generate OAuth2 authorization URL
     */
    generateAuthUrl(): string {
        return oauth2Client.generateAuthUrl({
            access_type: 'offline',
            scope: SCOPES,
            prompt: 'consent' // Force to get refresh token every time
        });
    }

    /**
     * Exchange authorization code for tokens and save user
     */
    async exchangeCodeForTokens(code: string): Promise<IUser> {
        try {
            // Exchange code for tokens
            const { tokens } = await oauth2Client.getToken(code);

            if (!tokens.access_token || !tokens.refresh_token) {
                throw new Error('Failed to obtain access or refresh token');
            }

            // Set credentials to get user info
            oauth2Client.setCredentials(tokens);

            // Get user info from Google
            const oauth2 = google.oauth2({ version: 'v2', auth: oauth2Client });
            const { data: userInfo } = await oauth2.userinfo.get();

            if (!userInfo.email || !userInfo.id) {
                throw new Error('Failed to get user info from Google');
            }

            // Calculate token expiry
            const expiryDate = tokens.expiry_date
                ? new Date(tokens.expiry_date)
                : new Date(Date.now() + 3600 * 1000); // Default 1 hour

            // Check if calendar scope was granted
            const hasCalendarScope = tokens.scope?.includes('https://www.googleapis.com/auth/calendar') || false;

            // Save or update user in database
            const user = await User.findOneAndUpdate(
                { googleId: userInfo.id },
                {
                    email: userInfo.email,
                    googleId: userInfo.id,
                    accessToken: encrypt(tokens.access_token),
                    refreshToken: encrypt(tokens.refresh_token),
                    tokenExpiry: expiryDate,
                    calendarId: 'primary',
                    calendarEnabled: hasCalendarScope
                },
                { upsert: true, new: true }
            );

            return user;
        } catch (error: any) {
            console.error('Error exchanging code for tokens:', error);
            throw new Error(`OAuth exchange failed: ${error.message}`);
        }
    }

    /**
     * Refresh access token if expired
     */
    async refreshAccessToken(userId: string): Promise<string> {
        try {
            const user = await User.findById(userId);

            if (!user) {
                throw new Error('User not found');
            }

            // Check if token is expired
            const now = new Date();
            if (user.tokenExpiry > now) {
                // Token still valid
                return decrypt(user.accessToken);
            }

            // Refresh the token
            oauth2Client.setCredentials({
                refresh_token: decrypt(user.refreshToken)
            });

            const { credentials } = await oauth2Client.refreshAccessToken();

            if (!credentials.access_token) {
                throw new Error('Failed to refresh access token');
            }

            // Update user with new tokens
            const expiryDate = credentials.expiry_date
                ? new Date(credentials.expiry_date)
                : new Date(Date.now() + 3600 * 1000);

            user.accessToken = encrypt(credentials.access_token);
            user.tokenExpiry = expiryDate;
            await user.save();

            return credentials.access_token;
        } catch (error: any) {
            console.error('Error refreshing access token:', error);
            throw new Error(`Token refresh failed: ${error.message}`);
        }
    }

    /**
     * Get authenticated OAuth2 client for a user
     */
    async getAuthClient(userId: string): Promise<typeof oauth2Client> {
        const user = await User.findById(userId);

        if (!user) {
            throw new Error('User not found');
        }

        // Check if we need to refresh
        const now = new Date();
        let accessToken = decrypt(user.accessToken);

        if (user.tokenExpiry <= now) {
            accessToken = await this.refreshAccessToken(userId);
        }

        const client = new google.auth.OAuth2(
            process.env.GOOGLE_CLIENT_ID,
            process.env.GOOGLE_CLIENT_SECRET,
            process.env.GOOGLE_REDIRECT_URI
        );

        client.setCredentials({
            access_token: accessToken,
            refresh_token: decrypt(user.refreshToken)
        });

        return client;
    }

    /**
     * Revoke tokens and delete user
     */
    async logout(userId: string): Promise<void> {
        try {
            const user = await User.findById(userId);

            if (!user) {
                return; // Already logged out
            }

            // Try to revoke token
            try {
                const accessToken = decrypt(user.accessToken);
                await oauth2Client.revokeToken(accessToken);
            } catch (error) {
                console.warn('Failed to revoke token (may already be invalid):', error);
            }

            // Delete user from database
            await User.findByIdAndDelete(userId);
        } catch (error: any) {
            console.error('Error during logout:', error);
            throw new Error(`Logout failed: ${error.message}`);
        }
    }

    /**
     * Get user by ID
     */
    async getUserById(userId: string): Promise<IUser | null> {
        return User.findById(userId);
    }
}

export const authService = new AuthService();
