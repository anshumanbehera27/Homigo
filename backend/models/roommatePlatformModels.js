import mongoose from 'mongoose';

const { Schema } = mongoose;

// 1. Users
const userSchema = new Schema({
    firebaseUid: { type: String, unique: true, sparse: true, index: true },
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    password: { type: String },
    phone: { type: String, trim: true },
    role: { type: String, enum: ['seeker', 'owner', 'both'], required: true },
    profilePhoto: { type: Schema.Types.ObjectId, ref: 'Media' },
    lastLoginAt: { type: Date },
    isActive: { type: Boolean, default: true }
}, { timestamps: true });

// 2. Media Storage
const mediaSchema = new Schema({
    url: { type: String, required: true },
    type: { type: String, enum: ['image', 'video', 'document'], required: true },
    uploadedBy: { type: Schema.Types.ObjectId, ref: 'PlatformUser', required: true },
    uploadedAt: { type: Date, default: Date.now },
    sizeBytes: { type: Number },
    metadata: { type: Schema.Types.Mixed }
});

// 3. Owner Profiles
const ownerProfileSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: 'PlatformUser', required: true, unique: true },
    kycVerified: { type: Boolean, default: false },
    rating: { type: Schema.Types.Decimal128, default: 0 },
    totalProperties: { type: Number, default: 0 }
}, { timestamps: { createdAt: 'createdAt', updatedAt: false } });

// 4. Seeker Profiles
const seekerProfileSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: 'PlatformUser', required: true, unique: true },
    gender: { type: String },
    age: { type: Number, min: 0 },
    occupation: { type: String },
    college: { type: String },
    interests: [{ type: String }],
    bio: { type: String, maxlength: 2000 }
}, { timestamps: true });

// 5. Lifestyle Preferences
const lifestyleCatalogSchema = new Schema({
    key: { type: String, required: true, unique: true, trim: true },
    label: { type: String, required: true, trim: true },
    description: { type: String }
}, { timestamps: { createdAt: 'createdAt', updatedAt: false } });

const lifestyleSchema = new Schema({
    seekerId: { type: Schema.Types.ObjectId, ref: 'SeekerProfile', required: true },
    lifestyleKey: { type: String, required: true, index: true },
    details: { type: String }
}, { timestamps: { createdAt: 'createdAt', updatedAt: false } });

// 6. Roommate Preferences
const roommatePreferenceSchema = new Schema({
    seekerId: { type: Schema.Types.ObjectId, ref: 'SeekerProfile', required: true, unique: true },
    minAge: { type: Number, min: 0 },
    maxAge: { type: Number, min: 0 },
    preferredGender: { type: String, enum: ['male', 'female', 'any'], default: 'any' },
    allowPets: { type: Boolean, default: false },
    budgetMin: { type: Number, min: 0 },
    budgetMax: { type: Number, min: 0 },
    routine: { type: String, enum: ['Early Bird', 'Night Owl', 'Flexible'] },
    cleanliness: { type: Number, min: 1, max: 5 },
    personality: { type: String, enum: ['Introvert', 'Extrovert', 'Ambivert'] },
    notes: { type: String }
}, { timestamps: { createdAt: 'createdAt', updatedAt: false } });

// 7. Preferred Locations
const preferredLocationSchema = new Schema({
    seekerId: { type: Schema.Types.ObjectId, ref: 'SeekerProfile', required: true },
    locationName: { type: String, required: true },
    latitude: { type: Number },
    longitude: { type: Number },
    priority: { type: Number, default: 0 }
}, { timestamps: { createdAt: 'createdAt', updatedAt: false } });
preferredLocationSchema.index({ seekerId: 1, priority: -1 });

// 8. Properties
const propertySchema = new Schema({
    ownerId: { type: Schema.Types.ObjectId, ref: 'OwnerProfile', required: true, index: true },
    title: { type: String, required: true },
    description: { type: String },
    city: { type: String, required: true },
    address: { type: String },
    latitude: { type: Number },
    longitude: { type: Number },
    rent: { type: Number, required: true, min: 0 },
    propertyType: { type: String, enum: ['1BHK', '2BHK', 'Shared', 'PG'], required: true },
    availableFor: { type: String, enum: ['male', 'female', 'any'], default: 'any' },
    isAvailable: { type: Boolean, default: true }
}, { timestamps: true });

// 9. Property Photos
const propertyPhotoSchema = new Schema({
    propertyId: { type: Schema.Types.ObjectId, ref: 'Property', required: true, index: true },
    mediaId: { type: Schema.Types.ObjectId, ref: 'Media', required: true },
    caption: { type: String },
    sortOrder: { type: Number, default: 0 },
    uploadedAt: { type: Date, default: Date.now }
});

// 10. Amenities
const amenityCatalogSchema = new Schema({
    key: { type: String, required: true, unique: true, trim: true },
    label: { type: String, required: true, trim: true },
    description: { type: String }
}, { timestamps: { createdAt: 'createdAt', updatedAt: false } });

const propertyAmenitySchema = new Schema({
    propertyId: { type: Schema.Types.ObjectId, ref: 'Property', required: true, index: true },
    amenityId: { type: Schema.Types.ObjectId, ref: 'AmenityCatalog', required: true },
    details: { type: String }
}, { timestamps: { createdAt: 'createdAt', updatedAt: false } });
propertyAmenitySchema.index({ propertyId: 1, amenityId: 1 }, { unique: true });

// 11. Chat System
const chatSchema = new Schema({
    propertyId: { type: Schema.Types.ObjectId, ref: 'Property' },
    lastMessageId: { type: Schema.Types.ObjectId, ref: 'ChatMessage' }
}, { timestamps: true });

const chatParticipantSchema = new Schema({
    chatId: { type: Schema.Types.ObjectId, ref: 'Chat', required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'PlatformUser', required: true },
    joinedAt: { type: Date, default: Date.now },
    role: { type: String, enum: ['owner', 'seeker'], required: true },
    isMuted: { type: Boolean, default: false }
});
chatParticipantSchema.index({ chatId: 1, userId: 1 }, { unique: true });

const chatMessageSchema = new Schema({
    chatId: { type: Schema.Types.ObjectId, ref: 'Chat', required: true, index: true },
    senderId: { type: Schema.Types.ObjectId, ref: 'PlatformUser', required: true },
    content: { type: String },
    mediaId: { type: Schema.Types.ObjectId, ref: 'Media' },
    messageType: { type: String, enum: ['text', 'image', 'video', 'system'], default: 'text' },
    timestamp: { type: Date, default: Date.now },
    read: { type: Boolean, default: false }
});
chatMessageSchema.index({ chatId: 1, timestamp: 1 });

// 12. Match Requests
const matchRequestSchema = new Schema({
    seekerId: { type: Schema.Types.ObjectId, ref: 'SeekerProfile', required: true, index: true },
    targetType: { type: String, enum: ['user', 'property'], required: true },
    targetId: { type: Schema.Types.ObjectId, required: true },
    type: { type: String, enum: ['roommate', 'property'], required: true },
    status: { type: String, enum: ['pending', 'accepted', 'rejected', 'cancelled'], default: 'pending' },
    compatibilityScore: { type: Schema.Types.Decimal128 }
}, { timestamps: { createdAt: 'createdAt', updatedAt: false } });
matchRequestSchema.index({ targetType: 1, targetId: 1 });

export const PlatformUser = mongoose.model('PlatformUser', userSchema);
export const Media = mongoose.model('Media', mediaSchema);
export const OwnerProfile = mongoose.model('OwnerProfile', ownerProfileSchema);
export const SeekerProfile = mongoose.model('SeekerProfile', seekerProfileSchema);
export const LifestyleCatalog = mongoose.model('LifestyleCatalog', lifestyleCatalogSchema);
export const Lifestyle = mongoose.model('Lifestyle', lifestyleSchema);
export const RoommatePreference = mongoose.model('RoommatePreference', roommatePreferenceSchema);
export const PreferredLocation = mongoose.model('PreferredLocation', preferredLocationSchema);
export const Property = mongoose.model('Property', propertySchema);
export const PropertyPhoto = mongoose.model('PropertyPhoto', propertyPhotoSchema);
export const AmenityCatalog = mongoose.model('AmenityCatalog', amenityCatalogSchema);
export const PropertyAmenity = mongoose.model('PropertyAmenity', propertyAmenitySchema);
export const Chat = mongoose.model('Chat', chatSchema);
export const ChatParticipant = mongoose.model('ChatParticipant', chatParticipantSchema);
export const ChatMessage = mongoose.model('ChatMessage', chatMessageSchema);
export const MatchRequest = mongoose.model('MatchRequest', matchRequestSchema);
