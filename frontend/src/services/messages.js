// Messages Service - MongoDB Backend
import apiClient from '../config/api';

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const getConversations = async (userId) => {
    await delay(300);
    return await apiClient(`/messages/conversations/${userId}`);
};

export const getMessages = async (conversationId) => {
    await delay(200);
    return await apiClient(`/messages/${conversationId}`);
};

export const sendMessage = async (conversationId, senderId, text) => {
    await delay(200);
    return await apiClient('/messages', {
        method: 'POST',
        body: JSON.stringify({
            conversationId,
            senderId,
            text
        }),
    });
};

export const startConversation = async (currentUserId, otherUser) => {
    await delay(300);
    const response = await apiClient('/messages/conversations', {
        method: 'POST',
        body: JSON.stringify({
            currentUserId,
            otherUser
        }),
    });
    return response.conversationId;
};
