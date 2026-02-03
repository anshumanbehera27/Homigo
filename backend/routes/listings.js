import express from 'express';
import Listing from '../models/Listing.js';

const router = express.Router();

const MOCK_BASE = [
    {
        id: 'mock_1',
        title: 'Cozy Room in Phagwara',
        description: 'Perfect for LPU students! Single room in a shared house.',
        price: 9000,
        location: 'Phagwara',
        type: 'Room',
        amenities: ['WiFi', 'Laundry', 'Garden'],
        images: [
            'https://picsum.photos/seed/phagwara-a/1200/800',
            'https://picsum.photos/seed/phagwara-b/1200/800',
            'https://picsum.photos/seed/phagwara-c/1200/800'
        ],
        ownerId: 'seed_user_2',
        ownerName: 'Priya Sharma',
        ownerPhoto: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Priya',
        status: 'active'
    },
    {
        id: 'mock_2',
        title: 'Modern Apartment near LPU Gate',
        description: 'Spacious 2BHK just 5 minutes from LPU main gate.',
        price: 18000,
        location: 'Near LPU',
        type: 'Apartment',
        amenities: ['WiFi', 'AC', 'Gym', 'Parking'],
        images: [
            'https://picsum.photos/seed/lpu-a/1200/800',
            'https://picsum.photos/seed/lpu-b/1200/800',
            'https://picsum.photos/seed/lpu-c/1200/800'
        ],
        ownerId: 'seed_user_1',
        ownerName: 'Rajesh Kumar',
        ownerPhoto: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Rajesh',
        status: 'active'
    },
    {
        id: 'mock_3',
        title: 'Luxury Studio in Model Town',
        description: 'High-end studio ideal for young professionals.',
        price: 27000,
        location: 'Model Town',
        type: 'Studio',
        amenities: ['WiFi', 'AC', 'Pool'],
        images: [
            'https://picsum.photos/seed/modeltown-a/1200/800',
            'https://picsum.photos/seed/modeltown-b/1200/800',
            'https://picsum.photos/seed/modeltown-c/1200/800'
        ],
        ownerId: 'seed_user_3',
        ownerName: 'Amit Patel',
        ownerPhoto: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Amit',
        status: 'active'
    }
];
const categoryImages = (type, i) => {
    const sig = i + 1;
    if (type === 'Room') {
        return [
            `https://source.unsplash.com/1200x800/?bedroom,room&sig=${sig}`,
            `https://source.unsplash.com/1200x800/?room,interior&sig=${sig + 100}`,
            `https://source.unsplash.com/1200x800/?bed,cozy&sig=${sig + 200}`
        ];
    }
    if (type === 'Apartment') {
        return [
            `https://source.unsplash.com/1200x800/?apartment,interior&sig=${sig}`,
            `https://source.unsplash.com/1200x800/?living-room,apartment&sig=${sig + 100}`,
            `https://source.unsplash.com/1200x800/?apartment,kitchen&sig=${sig + 200}`
        ];
    }
    if (type === 'House') {
        return [
            `https://source.unsplash.com/1200x800/?house,home&sig=${sig}`,
            `https://source.unsplash.com/1200x800/?house,exterior&sig=${sig + 100}`,
            `https://source.unsplash.com/1200x800/?home,interior&sig=${sig + 200}`
        ];
    }
    if (type === 'Studio') {
        return [
            `https://source.unsplash.com/1200x800/?studio,apartment&sig=${sig}`,
            `https://source.unsplash.com/1200x800/?studio,interior&sig=${sig + 100}`,
            `https://source.unsplash.com/1200x800/?studio,living&sig=${sig + 200}`
        ];
    }
    return [`https://source.unsplash.com/1200x800/?interior&sig=${sig}`];
};

const MOCK_LISTINGS = Array.from({ length: 60 }, (_, i) => {
    const b = MOCK_BASE[i % MOCK_BASE.length];
    return {
        ...b,
        id: `mock_${i + 1}`,
        title: `${b.title} #${i + 1}`,
        price: b.price + ((i % 5) * 500),
        images: categoryImages(b.type, i)
    };
});

// Get all listings with filters
router.get('/', async (req, res) => {
    try {
        const { location, minPrice, maxPrice, type, page: pageQ, limit: limitQ } = req.query;
        const page = Number(pageQ) || 1;
        const limit = Number(limitQ) || 12;
        const skip = (page - 1) * limit;

        if (process.env.MOCK_MODE === 'true') {
            let filtered = [...MOCK_LISTINGS];
            if (location) {
                const lc = String(location).toLowerCase();
                filtered = filtered.filter(l =>
                    l.location.toLowerCase().includes(lc) ||
                    l.title.toLowerCase().includes(lc)
                );
            }
            if (minPrice) filtered = filtered.filter(l => l.price >= Number(minPrice));
            if (maxPrice) filtered = filtered.filter(l => l.price <= Number(maxPrice));
            if (type && type !== 'Any') filtered = filtered.filter(l => l.type === type);
            const total = filtered.length;
            const data = filtered.slice(skip, skip + limit);
            return res.json({ data, page, limit, total, totalPages: Math.ceil(total / limit) });
        }

        let query = { status: 'active' };

        if (location) {
            query.$or = [
                { location: { $regex: location, $options: 'i' } },
                { title: { $regex: location, $options: 'i' } }
            ];
        }
        if (minPrice) query.price = { ...query.price, $gte: Number(minPrice) };
        if (maxPrice) query.price = { ...query.price, $lte: Number(maxPrice) };
        if (type && type !== 'Any') query.type = type;

        const total = await Listing.countDocuments(query);
        const listings = await Listing.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit);

        // Transform _id to id for frontend compatibility
        const transformedListings = listings.map(listing => ({
            ...listing.toObject(),
            id: listing._id.toString()
        }));

        res.json({ data: transformedListings, page, limit, total, totalPages: Math.ceil(total / limit) });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get single listing
router.get('/:id', async (req, res) => {
    try {
        if (process.env.MOCK_MODE === 'true') {
            const mock = MOCK_LISTINGS.find(l => l.id === req.params.id);
            if (!mock) return res.status(404).json({ message: 'Listing not found' });
            return res.json(mock);
        }

        const listing = await Listing.findById(req.params.id);
        if (!listing) {
            return res.status(404).json({ message: 'Listing not found' });
        }

        // Transform _id to id for frontend compatibility
        const transformedListing = {
            ...listing.toObject(),
            id: listing._id.toString()
        };

        res.json(transformedListing);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Create listing
router.post('/', async (req, res) => {
    try {
        const listing = new Listing(req.body);
        const newListing = await listing.save();
        res.status(201).json(newListing);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Update listing
router.put('/:id', async (req, res) => {
    try {
        const listing = await Listing.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true }
        );
        if (!listing) {
            return res.status(404).json({ message: 'Listing not found' });
        }
        res.json(listing);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Delete listing
router.delete('/:id', async (req, res) => {
    try {
        const listing = await Listing.findByIdAndDelete(req.params.id);
        if (!listing) {
            return res.status(404).json({ message: 'Listing not found' });
        }
        res.json({ message: 'Listing deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

export default router;
