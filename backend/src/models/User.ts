import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
    email: string;
    googleId: string;
    accessToken: string;
    refreshToken: string;
    tokenExpiry: Date;
    calendarId: string;
    calendarEnabled: boolean;
    webhookChannelId?: string;
    webhookResourceId?: string;
    webhookExpiration?: Date;
    createdAt: Date;
    updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
    {
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },
        googleId: {
            type: String,
            required: true,
            unique: true
        },
        accessToken: {
            type: String,
            required: true
        },
        refreshToken: {
            type: String,
            required: true
        },
        tokenExpiry: {
            type: Date,
            required: true
        },
        calendarId: {
            type: String,
            required: true,
            default: 'primary'
        },
        calendarEnabled: {
            type: Boolean,
            required: true,
            default: false
        },
        webhookChannelId: {
            type: String
        },
        webhookResourceId: {
            type: String
        },
        webhookExpiration: {
            type: Date
        }
    },
    {
        timestamps: true
    }
);

// No redundant indexes here as unique: true already handles email and googleId

export const User = mongoose.model<IUser>('User', UserSchema);
