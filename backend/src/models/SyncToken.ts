import mongoose, { Schema, Document, Types } from 'mongoose';

export interface ISyncToken extends Document {
    userId: Types.ObjectId;
    syncToken: string;
    lastSyncedAt: Date;
    createdAt: Date;
    updatedAt: Date;
}

const SyncTokenSchema = new Schema<ISyncToken>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            unique: true
        },
        syncToken: {
            type: String,
            required: true
        },
        lastSyncedAt: {
            type: Date,
            required: true,
            default: Date.now
        }
    },
    {
        timestamps: true
    }
);

// Index handled by unique: true on userId

export const SyncToken = mongoose.model<ISyncToken>('SyncToken', SyncTokenSchema);
