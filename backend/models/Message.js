import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
    conversationId: {
        type: String,
        required: true,
        index: true
    },
    senderId: {
        type: String,
        required: true
    },
    text: {
        type: String,
        required: true
    }
}, {
    timestamps: true
});

const conversationSchema = new mongoose.Schema({
    participants: [{
        type: String,
        required: true
    }],
    participantDetails: {
        type: Map,
        of: {
            name: String,
            photo: String
        }
    },
    lastMessage: String,
    lastMessageTime: Date
}, {
    timestamps: true
});

// Index for efficient queries
conversationSchema.index({ participants: 1 });
messageSchema.index({ conversationId: 1, createdAt: -1 });

export const Message = mongoose.model('Message', messageSchema);
export const Conversation = mongoose.model('Conversation', conversationSchema);
