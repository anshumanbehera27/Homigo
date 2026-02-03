import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';

dotenv.config();

const seedUsers = [
    {
        firebaseUid: 'seed_match_1',
        email: 'rahul.verma@example.com',
        displayName: 'Rahul Verma',
        photoURL: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Rahul',
        bio: 'Computer Science student at LPU. Love gaming and coding late at night.',
        phone: '+91-98765-11111',
        age: 21,
        gender: 'Male',
        occupation: 'Student',
        college: 'Lovely Professional University',
        interests: ['Gaming', 'Coding', 'Anime', 'Tech'],
        preferences: {
            budget: { min: 5000, max: 10000 },
            locations: ['Phagwara', 'Near LPU'],
            lifestyle: {
                smoking: 'Non-smoker',
                pets: 'No pets',
                drinking: 'Social',
                dietary: 'Vegetarian'
            },
            routine: 'Night Owl',
            cleanliness: 3,
            personality: 'Introvert'
        }
    },
    {
        firebaseUid: 'seed_match_2',
        email: 'sneha.gupta@example.com',
        displayName: 'Sneha Gupta',
        photoURL: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sneha',
        bio: 'MBA student. Early riser, love yoga and reading.',
        phone: '+91-98765-22222',
        age: 23,
        gender: 'Female',
        occupation: 'Student',
        college: 'LPU',
        interests: ['Yoga', 'Reading', 'Coffee', 'Travel'],
        preferences: {
            budget: { min: 8000, max: 15000 },
            locations: ['Phagwara', 'Jalandhar City'],
            lifestyle: {
                smoking: 'Non-smoker',
                pets: 'Pet friendly',
                drinking: 'Non-drinker',
                dietary: 'Vegan'
            },
            routine: 'Early Bird',
            cleanliness: 5,
            personality: 'Ambivert'
        }
    },
    {
        firebaseUid: 'seed_match_3',
        email: 'arjun.singh@example.com',
        displayName: 'Arjun Singh',
        photoURL: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Arjun',
        bio: 'Working professional. Chill vibes, love music and gym.',
        phone: '+91-98765-33333',
        age: 26,
        gender: 'Male',
        occupation: 'Software Engineer',
        college: 'NIT Jalandhar',
        interests: ['Gym', 'Music', 'Photography', 'Gaming'],
        preferences: {
            budget: { min: 12000, max: 20000 },
            locations: ['Model Town', 'Jalandhar City'],
            lifestyle: {
                smoking: 'Occasional',
                pets: 'Has pets',
                drinking: 'Social',
                dietary: 'Non-vegetarian'
            },
            routine: 'Flexible',
            cleanliness: 4,
            personality: 'Extrovert'
        }
    },
    {
        firebaseUid: 'seed_match_4',
        email: 'zara.khan@example.com',
        displayName: 'Zara Khan',
        photoURL: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Zara',
        bio: 'Fashion design student. Creative and messy but fun.',
        phone: '+91-98765-44444',
        age: 20,
        gender: 'Female',
        occupation: 'Student',
        college: 'LPU',
        interests: ['Fashion', 'Art', 'Movies', 'Shopping'],
        preferences: {
            budget: { min: 6000, max: 12000 },
            locations: ['Near LPU', 'Phagwara'],
            lifestyle: {
                smoking: 'Non-smoker',
                pets: 'No pets',
                drinking: 'Social',
                dietary: 'Non-vegetarian'
            },
            routine: 'Night Owl',
            cleanliness: 2,
            personality: 'Extrovert'
        }
    },
    {
        firebaseUid: 'seed_match_5',
        email: 'vikram.malhotra@example.com',
        displayName: 'Vikram Malhotra',
        photoURL: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Vikram',
        bio: 'Fitness trainer. Disciplined routine, clean freak.',
        phone: '+91-98765-55555',
        age: 28,
        gender: 'Male',
        occupation: 'Fitness Trainer',
        college: 'N/A',
        interests: ['Gym', 'Nutrition', 'Hiking', 'Sports'],
        preferences: {
            budget: { min: 10000, max: 18000 },
            locations: ['Model Town', 'Jalandhar Cantt'],
            lifestyle: {
                smoking: 'Non-smoker',
                pets: 'Pet friendly',
                drinking: 'Non-drinker',
                dietary: 'High Protein'
            },
            routine: 'Early Bird',
            cleanliness: 5,
            personality: 'Ambivert'
        }
    }
];

const seedMatches = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        // Note: Not deleting existing users to preserve current login if any, 
        // but removing these specific seed users if they exist to avoid duplicates
        const uids = seedUsers.map(u => u.firebaseUid);
        await User.deleteMany({ firebaseUid: { $in: uids } });
        console.log('🗑️  Cleared previous match seed data');

        // Insert users
        await User.insertMany(seedUsers);
        console.log(`✅ Inserted ${seedUsers.length} users for matching`);

        console.log('🎉 Match data seeded successfully!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding match data:', error);
        process.exit(1);
    }
};

seedMatches();
