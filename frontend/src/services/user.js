// User Service - MongoDB Backend
import apiClient from '../config/api';

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const getUserProfile = async (firebaseUid, userInfo = {}) => {
    await delay(300);
    const queryParams = new URLSearchParams({
        email: userInfo.email || '',
        displayName: userInfo.displayName || '',
        photoURL: userInfo.photoURL || ''
    }).toString();

    return await apiClient(`/users/${firebaseUid}?${queryParams}`);
};

export const updateUserProfile = async (firebaseUid, data) => {
    await delay(300);
    return await apiClient(`/users/${firebaseUid}`, {
        method: 'PUT',
        body: JSON.stringify(data),
    });
};

export const updatePreferences = async (firebaseUid, preferences) => {
    await delay(300);
    return await apiClient(`/users/${firebaseUid}/preferences`, {
        method: 'PUT',
        body: JSON.stringify(preferences),
    });
};
