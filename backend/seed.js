import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Listing from './models/Listing.js';
import User from './models/User.js';
import { Message, Conversation } from './models/Message.js';

dotenv.config();

// Seed Users
const seedUsers = [
    {
        firebaseUid: 'seed_user_1',
        email: 'rajesh.kumar@example.com',
        displayName: 'Rajesh Kumar',
        photoURL: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Rajesh',
        bio: 'Property owner and real estate enthusiast',
        phone: '+91-98765-43210',
        age: 35,
        gender: 'Male',
        preferences: {
            budget: { min: 15000, max: 30000 },
            locations: ['Phagwara', 'Jalandhar City'],
            lifestyle: {
                smoking: 'No',
                pets: 'Yes',
                occupation: 'Software Engineer',
                cleanliness: 'Very Clean'
            }
        }
    },
    {
        firebaseUid: 'seed_user_2',
        email: 'priya.sharma@example.com',
        displayName: 'Priya Sharma',
        photoURL: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Priya',
        bio: 'Student looking for affordable housing',
        phone: '+91-98765-43211',
        age: 22,
        gender: 'Female',
        preferences: {
            budget: { min: 8000, max: 12000 },
            locations: ['Near LPU', 'Phagwara'],
            lifestyle: {
                smoking: 'No',
                pets: 'No',
                occupation: 'Student',
                cleanliness: 'Clean'
            }
        }
    },
    {
        firebaseUid: 'seed_user_3',
        email: 'amit.patel@example.com',
        displayName: 'Amit Patel',
        photoURL: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Amit',
        bio: 'Young professional seeking quality accommodation',
        phone: '+91-98765-43212',
        age: 28,
        gender: 'Male',
        preferences: {
            budget: { min: 20000, max: 40000 },
            locations: ['Jalandhar Cantt', 'Model Town'],
            lifestyle: {
                smoking: 'No',
                pets: 'No',
                occupation: 'Finance',
                cleanliness: 'Very Clean'
            }
        }
    }
];

// Seed Listings - Punjab/Jalandhar locations
const seedListings = [
    {
        title: 'Modern Apartment near LPU Gate',
        description: 'Spacious 2 bedroom apartment just 5 minutes from LPU main gate. Close to markets and public transport. Fully furnished with modern amenities.',
        price: 18000,
        location: 'Near LPU',
        type: 'Apartment',
        amenities: ['WiFi', 'AC', 'Gym', 'Parking'],
        images: [
            'https://source.unsplash.com/1200x800/?apartment,interior',
            'https://source.unsplash.com/1200x800/?living-room,apartment',
            'https://source.unsplash.com/1200x800/?apartment,kitchen'
        ],
        ownerId: 'seed_user_1',
        ownerName: 'Rajesh Kumar',
        ownerPhoto: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Rajesh',
        status: 'active'
    },
    {
        title: 'Cozy Room in Phagwara',
        description: 'Perfect for LPU students! Single room in a shared house. Walking distance to university campus. Shared kitchen and bathroom.',
        price: 9000,
        location: 'Phagwara',
        type: 'Room',
        amenities: ['WiFi', 'Laundry', 'Garden'],
        images: [
            'https://source.unsplash.com/1200x800/?bedroom,room',
            'https://source.unsplash.com/1200x800/?room,interior',
            'https://source.unsplash.com/1200x800/?bed,cozy'
        ],
        ownerId: 'seed_user_2',
        ownerName: 'Priya Sharma',
        ownerPhoto: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Priya',
        status: 'active'
    },
    {
        title: 'Luxury Studio in Model Town',
        description: 'High-end studio in Jalandhar Model Town. Open floor plan, high ceilings, and premium appliances. Ideal for young professionals.',
        price: 27000,
        location: 'Model Town',
        type: 'Studio',
        amenities: ['WiFi', 'AC', 'Pool', 'Concierge'],
        images: [
            'https://source.unsplash.com/1200x800/?studio,apartment',
            'https://source.unsplash.com/1200x800/?studio,interior',
            'https://source.unsplash.com/1200x800/?studio,living'
        ],
        ownerId: 'seed_user_3',
        ownerName: 'Amit Patel',
        ownerPhoto: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Amit',
        status: 'active'
    },
    {
        title: 'Penthouse in Jalandhar Cantt',
        description: 'Stunning penthouse with rooftop terrace in Cantonment area. Panoramic city views, 3 bedrooms, modern kitchen, and luxury finishes.',
        price: 37500,
        location: 'Jalandhar Cantt',
        type: 'Apartment',
        amenities: ['WiFi', 'AC', 'Rooftop', 'Parking', 'Gym', 'Elevator'],
        images: [
            'https://source.unsplash.com/1200x800/?house,home',
            'https://source.unsplash.com/1200x800/?house,exterior',
            'https://source.unsplash.com/1200x800/?home,interior'
        ],
        ownerId: 'seed_user_1',
        ownerName: 'Vikram Singh',
        ownerPhoto: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Vikram',
        status: 'active'
    },
    {
        title: 'Spacious House in Adampur',
        description: 'Beautiful 4 bedroom house in peaceful Adampur locality. Large garden, modern amenities. Perfect for families.',
        price: 33000,
        location: 'Adampur',
        type: 'House',
        amenities: ['WiFi', 'Garden', 'Fireplace', 'Parking', 'Pet-Friendly'],
        images: [
            'https://source.unsplash.com/1200x800/?house,home',
            'https://source.unsplash.com/1200x800/?house,exterior',
            'https://source.unsplash.com/1200x800/?home,interior'
        ],
        ownerId: 'seed_user_2',
        ownerName: 'Ananya Reddy',
        ownerPhoto: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Ananya',
        status: 'active'
    },
    {
        title: 'Student Studio near LPU',
        description: 'Affordable studio perfect for students. Just 10 minutes walk from LPU. High-speed internet, study desk, and modern amenities.',
        price: 14000,
        location: 'Near LPU',
        type: 'Studio',
        amenities: ['WiFi', 'AC', 'Workspace', 'Laundry'],
        images: [
            'https://source.unsplash.com/1200x800/?studio,apartment',
            'https://source.unsplash.com/1200x800/?studio,interior',
            'https://source.unsplash.com/1200x800/?studio,living'
        ],
        ownerId: 'seed_user_3',
        ownerName: 'Gurpreet Singh',
        ownerPhoto: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Gurpreet',
        status: 'active'
    },
    {
        title: 'Shared Room in Phagwara Market',
        description: 'Budget-friendly shared room near Phagwara market. Close to LPU, shops, and restaurants. Great for students.',
        price: 11000,
        location: 'Phagwara',
        type: 'Room',
        amenities: ['WiFi', 'Shared Kitchen', 'Laundry', 'Market Access'],
        images: [
            'https://source.unsplash.com/1200x800/?bedroom,room',
            'https://source.unsplash.com/1200x800/?room,interior',
            'https://source.unsplash.com/1200x800/?bed,cozy'
        ],
        ownerId: 'seed_user_1',
        ownerName: 'Harpreet Kaur',
        ownerPhoto: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Harpreet',
        status: 'active'
    },
    {
        title: 'Premium Flat in Jalandhar City',
        description: '2 bedroom premium flat in central Jalandhar. Close to shopping malls, restaurants, and entertainment. Fully furnished.',
        price: 24000,
        location: 'Jalandhar City',
        type: 'Apartment',
        amenities: ['WiFi', 'AC', 'Balcony', 'Parking', 'Security'],
        images: [
            'https://source.unsplash.com/1200x800/?apartment,interior',
            'https://source.unsplash.com/1200x800/?living-room,apartment',
            'https://source.unsplash.com/1200x800/?apartment,kitchen'
        ],
        ownerId: 'seed_user_2',
        ownerName: 'Simran Bhatia',
        ownerPhoto: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Simran',
        status: 'active'
    },
    {
        title: 'Independent House in Kapurthala',
        description: 'Peaceful independent house in Kapurthala. Eco-friendly design, solar panels, and garden. Perfect for nature lovers.',
        price: 12000,
        location: 'Kapurthala',
        type: 'House',
        amenities: ['WiFi', 'Solar Power', 'Garden', 'Eco-Friendly', 'Pet-Friendly'],
        images: [
            'https://source.unsplash.com/1200x800/?house,home',
            'https://source.unsplash.com/1200x800/?house,exterior',
            'https://source.unsplash.com/1200x800/?home,interior'
        ],
        ownerId: 'seed_user_3',
        ownerName: 'Navdeep Gill',
        ownerPhoto: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Navdeep',
        status: 'active'
    },
    {
        title: 'Luxury Apartment in Civil Lines',
        description: 'Premium 2 bedroom apartment in Civil Lines, Jalandhar. Modern amenities, gym, and parking. Perfect for professionals.',
        price: 31500,
        location: 'Civil Lines',
        type: 'Apartment',
        amenities: ['WiFi', 'AC', 'Gym', 'Pool', 'Concierge', 'Parking', 'Security'],
        images: [
            'https://source.unsplash.com/1200x800/?apartment,interior',
            'https://source.unsplash.com/1200x800/?living-room,apartment',
            'https://source.unsplash.com/1200x800/?apartment,kitchen'
        ],
        ownerId: 'seed_user_1',
        ownerName: 'Manpreet Dhillon',
        ownerPhoto: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Manpreet',
        status: 'active'
    },
    {
        title: 'Budget Room near LPU Campus',
        description: 'Affordable single room with private entrance. Just 5 minutes from LPU. Includes kitchenette and bathroom.',
        price: 10500,
        location: 'Near LPU',
        type: 'Room',
        amenities: ['WiFi', 'Kitchenette', 'Private Entrance', 'Laundry'],
        images: [
            'https://source.unsplash.com/1200x800/?bedroom,room',
            'https://source.unsplash.com/1200x800/?room,interior',
            'https://source.unsplash.com/1200x800/?bed,cozy'
        ],
        ownerId: 'seed_user_2',
        ownerName: 'Jaspreet Sandhu',
        ownerPhoto: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Jaspreet',
        status: 'active'
    },
    {
        title: 'Modern Flat in Nakodar Road',
        description: 'Contemporary 1BHK flat on Nakodar Road. High-speed internet, workspace, and modern amenities. Great for IT professionals.',
        price: 21000,
        location: 'Nakodar Road',
        type: 'Studio',
        amenities: ['WiFi', 'Fiber Internet', 'AC', 'Workspace', 'Gym', 'Parking'],
        images: [
            'https://source.unsplash.com/1200x800/?studio,apartment',
            'https://source.unsplash.com/1200x800/?studio,interior',
            'https://source.unsplash.com/1200x800/?studio,living'
        ],
        ownerId: 'seed_user_3',
        ownerName: 'Kuldeep Sharma',
        ownerPhoto: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Kuldeep',
        status: 'active'
    },
    {
        title: 'Garden Apartment in Hoshiarpur Road',
        description: 'Ground floor apartment with private garden on Hoshiarpur Road. Pet-friendly, utilities included. Peaceful and green.',
        price: 16500,
        location: 'Hoshiarpur Road',
        type: 'Apartment',
        amenities: ['WiFi', 'Garden', 'Patio', 'Pet-Friendly', 'Utilities Included'],
        images: [
            'https://source.unsplash.com/1200x800/?apartment,interior,garden',
            'https://source.unsplash.com/1200x800/?apartment,patio',
            'https://source.unsplash.com/1200x800/?apartment,balcony'
        ],
        ownerId: 'seed_user_1',
        ownerName: 'Rupinder Bajwa',
        ownerPhoto: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Rupinder',
        status: 'active'
    },
    {
        title: 'Co-Living Space in Phagwara',
        description: 'Modern co-living space for students and young professionals. All amenities included, cleaning service, and community events.',
        price: 7500,
        location: 'Phagwara',
        type: 'Room',
        amenities: ['WiFi', 'Cleaning Service', 'Community Events', 'Gym', 'Lounge'],
        images: [
            'https://source.unsplash.com/1200x800/?bedroom,room',
            'https://source.unsplash.com/1200x800/?room,interior',
            'https://source.unsplash.com/1200x800/?bed,cozy'
        ],
        ownerId: 'seed_user_2',
        ownerName: 'Arjun Malhotra',
        ownerPhoto: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Arjun',
        status: 'active'
    },
    {
        title: 'Premium Villa in Ludhiana Road',
        description: 'Beautifully designed 3 bedroom villa on Ludhiana Road. Modern kitchen, parking, and premium finishes throughout.',
        price: 28500,
        location: 'Ludhiana Road',
        type: 'Apartment',
        amenities: ['WiFi', 'Laundry In-Unit', 'Modern Kitchen', 'Parking', 'Storage'],
        images: [
            'https://source.unsplash.com/1200x800/?house,home',
            'https://source.unsplash.com/1200x800/?house,exterior',
            'https://source.unsplash.com/1200x800/?home,interior'
        ],
        ownerId: 'seed_user_3',
        ownerName: 'Tejinder Brar',
        ownerPhoto: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Tejinder',
        status: 'active'
    }
];

const seedDatabase = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        // Clear existing data
        await User.deleteMany({});
        await Listing.deleteMany({});
        await Conversation.deleteMany({});
        await Message.deleteMany({});
        console.log('🗑️  Cleared existing data');

        // Insert users
        await User.insertMany(seedUsers);
        console.log(`✅ Inserted ${seedUsers.length} users`);

        // Insert listings
        await Listing.insertMany(seedListings);
        console.log(`✅ Inserted ${seedListings.length} listings`);

        console.log('🎉 Database seeded successfully!');
        console.log('\n📊 Summary:');
        console.log(`   - ${seedUsers.length} users`);
        console.log(`   - ${seedListings.length} listings`);
        console.log('\n📍 Locations:');
        console.log('   - Near LPU, Phagwara, Model Town, Jalandhar Cantt');
        console.log('   - Adampur, Jalandhar City, Kapurthala, Civil Lines');
        console.log('   - Nakodar Road, Hoshiarpur Road, Ludhiana Road');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding database:', error);
        process.exit(1);
    }
};

seedDatabase();
