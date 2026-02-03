// Listings Service - MongoDB Backend
import apiClient from '../config/api';

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const getListings = async (filters = {}, pagination = {}) => {
    await delay(400);
    const queryParams = new URLSearchParams();

    if (filters.location) queryParams.append('location', filters.location);
    if (filters.minPrice) queryParams.append('minPrice', filters.minPrice);
    if (filters.maxPrice) queryParams.append('maxPrice', filters.maxPrice);
    if (filters.type) queryParams.append('type', filters.type);
    if (pagination.page) queryParams.append('page', pagination.page);
    if (pagination.limit) queryParams.append('limit', pagination.limit);

    const query = queryParams.toString();
    return await apiClient(`/listings${query ? `?${query}` : ''}`);
};

export const getListingById = async (id) => {
    await delay(300);
    return await apiClient(`/listings/${id}`);
};

export const createListing = async (listingData) => {
    await delay(500);
    return await apiClient('/listings', {
        method: 'POST',
        body: JSON.stringify(listingData),
    });
};

export const updateListing = async (id, listingData) => {
    await delay(500);
    return await apiClient(`/listings/${id}`, {
        method: 'PUT',
        body: JSON.stringify(listingData),
    });
};

export const deleteListing = async (id) => {
    await delay(400);
    return await apiClient(`/listings/${id}`, {
        method: 'DELETE',
    });
};
