import mongoose, { Schema, Document, Types } from 'mongoose';

export type EventStatus = 'confirmed' | 'cancelled' | 'tentative';
export type LastModifiedBy = 'local' | 'google';

export interface IEvent extends Document {
    userId: Types.ObjectId;
    googleEventId?: string;
    title: string;
    description?: string;
    startTime: Date;
    endTime: Date;
    timezone: string;
    location?: string;
    isAllDay: boolean;
    attendees: string[];
    recurrence?: string[];
    status: EventStatus;
    lastModifiedBy: LastModifiedBy;
    createMeeting?: boolean;
    meetingData?: {
        link: string;
        conferenceId: string;
        entryPoints: any[];
    };
    lastSyncedAt?: Date;
    createdAt: Date;
    updatedAt: Date;
}

const EventSchema = new Schema<IEvent>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        googleEventId: {
            type: String,
            sparse: true
        },
        title: {
            type: String,
            required: true,
            trim: true
        },
        description: {
            type: String,
            trim: true
        },
        startTime: {
            type: Date,
            required: true
        },
        endTime: {
            type: Date,
            required: true
        },
        timezone: {
            type: String,
            default: 'UTC'
        },
        location: {
            type: String,
            trim: true
        },
        isAllDay: {
            type: Boolean,
            default: false
        },
        attendees: {
            type: [String],
            default: []
        },
        recurrence: {
            type: [String],
            default: undefined
        },
        status: {
            type: String,
            enum: ['confirmed', 'cancelled', 'tentative'],
            default: 'confirmed'
        },
        lastModifiedBy: {
            type: String,
            enum: ['local', 'google'],
            required: true,
            default: 'local'
        },
        createMeeting: {
            type: Boolean,
            default: false
        },
        meetingData: {
            link: String,
            conferenceId: String,
            entryPoints: Schema.Types.Mixed
        },
        lastSyncedAt: {
            type: Date
        }
    },
    {
        timestamps: true
    }
);

// Compound indexes
EventSchema.index(
    { userId: 1, googleEventId: 1 },
    {
        unique: true,
        partialFilterExpression: { googleEventId: { $type: "string" } }
    }
);
EventSchema.index({ userId: 1, startTime: 1 });
EventSchema.index({ lastSyncedAt: 1 });

// Validation
EventSchema.pre('save', function (next) {
    if (this.endTime <= this.startTime) {
        next(new Error('End time must be after start time'));
    } else {
        next();
    }
});

export const Event = mongoose.model<IEvent>('Event', EventSchema);
