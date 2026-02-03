import express from 'express';
import {
    PlatformUser,
    Media,
    Chat,
    ChatParticipant,
    ChatMessage
} from '../models/roommatePlatformModels.js';

const router = express.Router();

const getProfilePhotoUrl = async (user) => {
    if (!user?.profilePhoto) return null;
    const media = await Media.findById(user.profilePhoto);
    return media?.url || null;
};

const findOrCreateUserByFirebaseUid = async (firebaseUid, fallback = {}) => {
    let user = await PlatformUser.findOne({ firebaseUid });
    if (!user) {
        user = new PlatformUser({
            firebaseUid,
            email: fallback.email || 'user@example.com',
            fullName: fallback.displayName || 'User',
            role: 'seeker'
        });
        await user.save();
    }
    return user;
};

const buildParticipantDetails = async (users) => {
    const details = {};
    for (const user of users) {
        details[user.firebaseUid] = {
            name: user.fullName,
            photo: await getProfilePhotoUrl(user),
            uid: user.firebaseUid
        };
    }
    return details;
};

// Get user conversations
router.get('/conversations/:userId', async (req, res) => {
    try {
        const currentUser = await PlatformUser.findOne({ firebaseUid: req.params.userId });
        if (!currentUser) return res.json([]);

        const chatIds = await ChatParticipant.find({ userId: currentUser._id }).distinct('chatId');
        const chats = await Chat.find({ _id: { $in: chatIds } }).sort({ updatedAt: -1 });

        const conversations = await Promise.all(chats.map(async (chat) => {
            const participants = await ChatParticipant.find({ chatId: chat._id });
            const participantUsers = await PlatformUser.find({ _id: { $in: participants.map(p => p.userId) } });

            const participantDetails = await buildParticipantDetails(participantUsers);
            const participantUids = participantUsers.map(u => u.firebaseUid);

            let lastMessage = '';
            let lastMessageTime = null;
            if (chat.lastMessageId) {
                const lastMsg = await ChatMessage.findById(chat.lastMessageId);
                if (lastMsg) {
                    lastMessage = lastMsg.content || '';
                    lastMessageTime = lastMsg.timestamp;
                }
            } else {
                const lastMsg = await ChatMessage.findOne({ chatId: chat._id }).sort({ timestamp: -1 });
                if (lastMsg) {
                    lastMessage = lastMsg.content || '';
                    lastMessageTime = lastMsg.timestamp;
                }
            }

            return {
                _id: chat._id,
                participants: participantUids,
                participantDetails,
                lastMessage,
                lastMessageTime
            };
        }));

        res.json(conversations);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get messages for a conversation
router.get('/:conversationId', async (req, res) => {
    try {
        const messages = await ChatMessage.find({
            chatId: req.params.conversationId
        }).sort({ timestamp: 1 });

        const senderIds = [...new Set(messages.map(m => m.senderId.toString()))];
        const senderUsers = await PlatformUser.find({ _id: { $in: senderIds } });
        const senderMap = senderUsers.reduce((acc, user) => {
            acc[user._id.toString()] = user.firebaseUid;
            return acc;
        }, {});

        const mapped = messages.map(msg => ({
            id: msg._id,
            senderId: senderMap[msg.senderId.toString()] || '',
            text: msg.content,
            timestamp: msg.timestamp
        }));

        res.json(mapped);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Send message
router.post('/', async (req, res) => {
    try {
        const { conversationId, senderId, text } = req.body;
        const senderUser = await findOrCreateUserByFirebaseUid(senderId);

        const message = new ChatMessage({
            chatId: conversationId,
            senderId: senderUser._id,
            content: text,
            messageType: 'text',
            timestamp: new Date()
        });

        const newMessage = await message.save();

        await Chat.findByIdAndUpdate(
            conversationId,
            {
                lastMessageId: newMessage._id,
                updatedAt: new Date()
            }
        );

        res.status(201).json({
            id: newMessage._id,
            senderId,
            text: newMessage.content,
            timestamp: newMessage.timestamp
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Start conversation
router.post('/conversations', async (req, res) => {
    try {
        const { currentUserId, otherUser } = req.body;

        const currentUser = await findOrCreateUserByFirebaseUid(currentUserId, {
            displayName: 'User'
        });
        const otherUserRecord = await findOrCreateUserByFirebaseUid(otherUser.uid, {
            displayName: otherUser.displayName || otherUser.ownerName || 'User',
            email: otherUser.email
        });

        const [currentChatIds, otherChatIds] = await Promise.all([
            ChatParticipant.find({ userId: currentUser._id }).distinct('chatId'),
            ChatParticipant.find({ userId: otherUserRecord._id }).distinct('chatId')
        ]);

        const existingChatId = currentChatIds.find(id => otherChatIds.some(oid => oid.toString() === id.toString()));
        if (existingChatId) {
            return res.json({ conversationId: existingChatId });
        }

        const chat = new Chat({
            propertyId: null
        });
        const newChat = await chat.save();

        await ChatParticipant.insertMany([
            {
                chatId: newChat._id,
                userId: currentUser._id,
                role: 'seeker'
            },
            {
                chatId: newChat._id,
                userId: otherUserRecord._id,
                role: 'owner'
            }
        ]);

        const welcomeMessage = new ChatMessage({
            chatId: newChat._id,
            senderId: currentUser._id,
            content: 'Started a new conversation',
            messageType: 'system',
            timestamp: new Date()
        });
        const savedWelcome = await welcomeMessage.save();

        await Chat.findByIdAndUpdate(newChat._id, {
            lastMessageId: savedWelcome._id,
            updatedAt: new Date()
        });

        res.status(201).json({ conversationId: newChat._id });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

export default router;
