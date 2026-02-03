import mongoose from 'mongoose';

const listingSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true
    },
    location: {
        type: String,
        required: true
    },
    type: {
        type: String,
        enum: ['Room', 'Apartment', 'House', 'Studio'],
        required: true
    },
    amenities: [String],
    images: [String],
    ownerId: {
        type: String,
        required: true,
        index: true
    },
    ownerName: String,
    ownerPhoto: String,
    status: {
        type: String,
        enum: ['active', 'inactive', 'rented'],
        default: 'active'
    }
}, {
    timestamps: true
});

// Index for search
listingSchema.index({ location: 'text', title: 'text', description: 'text' });
listingSchema.index({ price: 1, type: 1 });

export default mongoose.model('Listing', listingSchema);
