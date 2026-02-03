import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
    firebaseUid: {
        type: String,
        required: true,
        unique: true,
        index: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    displayName: {
        type: String,
        required: true
    },
    photoURL: String,
    bio: String,
    phone: String,
    age: Number,
    gender: String,
    occupation: String,
    college: String,
    interests: [String],
    preferences: {
        budget: {
            min: Number,
            max: Number
        },
        locations: [String],
        lifestyle: {
            smoking: {
                type: String,
                enum: ['Smoker', 'Non-smoker', 'Occasional']
            },
            pets: {
                type: String,
                enum: ['Has pets', 'No pets', 'Pet friendly']
            },
            dietary: String,
            drinking: {
                type: String,
                enum: ['Drinker', 'Non-drinker', 'Social']
            }
        },
        routine: {
            type: String,
            enum: ['Early Bird', 'Night Owl', 'Flexible']
        },
        cleanliness: {
            type: Number,
            min: 1,
            max: 5
        },
        personality: {
            type: String,
            enum: ['Introvert', 'Extrovert', 'Ambivert']
        }
    }
}, {
    timestamps: true
});

export default mongoose.model('User', userSchema);
