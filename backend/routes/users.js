import express from 'express';
import {
    PlatformUser,
    Media,
    SeekerProfile,
    RoommatePreference,
    PreferredLocation,
    Lifestyle
} from '../models/roommatePlatformModels.js';

const router = express.Router();

const getProfilePhotoUrl = async (user) => {
    if (!user?.profilePhoto) return null;
    const media = await Media.findById(user.profilePhoto);
    return media?.url || null;
};

const ensureSeekerProfile = async (userId) => {
    let seeker = await SeekerProfile.findOne({ userId });
    if (!seeker) {
        seeker = new SeekerProfile({ userId });
        await seeker.save();
    }
    return seeker;
};

const buildPreferences = async (seeker) => {
    const [roommatePreference, locations, lifestyles] = await Promise.all([
        RoommatePreference.findOne({ seekerId: seeker._id }),
        PreferredLocation.find({ seekerId: seeker._id }).sort({ priority: -1 }),
        Lifestyle.find({ seekerId: seeker._id })
    ]);

    const lifestyleMap = lifestyles.reduce((acc, item) => {
        acc[item.lifestyleKey] = item.details;
        return acc;
    }, {});

    return {
        budget: {
            min: roommatePreference?.budgetMin ?? null,
            max: roommatePreference?.budgetMax ?? null
        },
        locations: locations.map(l => l.locationName),
        lifestyle: {
            smoking: lifestyleMap.smoking || '',
            pets: lifestyleMap.pets || '',
            dietary: lifestyleMap.dietary || '',
            drinking: lifestyleMap.drinking || ''
        },
        routine: roommatePreference?.routine || '',
        cleanliness: roommatePreference?.cleanliness || null,
        personality: roommatePreference?.personality || ''
    };
};

// Get user profile
router.get('/:firebaseUid', async (req, res) => {
    try {
        const { firebaseUid } = req.params;
        const { email, displayName, photoURL } = req.query;

        let user = await PlatformUser.findOne({ firebaseUid });

        if (!user) {
            user = new PlatformUser({
                firebaseUid,
                email: email || 'user@example.com',
                fullName: displayName || 'User',
                role: 'seeker'
            });
            await user.save();
        }

        if (photoURL && !user.profilePhoto) {
            const media = new Media({
                url: String(photoURL),
                type: 'image',
                uploadedBy: user._id
            });
            await media.save();
            user.profilePhoto = media._id;
            await user.save();
        }

        const seeker = await ensureSeekerProfile(user._id);
        const preferences = await buildPreferences(seeker);
        const resolvedPhotoUrl = await getProfilePhotoUrl(user);

        res.json({
            _id: user._id,
            firebaseUid: user.firebaseUid,
            displayName: user.fullName,
            photoURL: resolvedPhotoUrl || photoURL || null,
            email: user.email,
            phone: user.phone || '',
            age: seeker.age || null,
            gender: seeker.gender || '',
            occupation: seeker.occupation || '',
            college: seeker.college || '',
            bio: seeker.bio || '',
            interests: seeker.interests || [],
            preferences
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Update user profile
router.put('/:firebaseUid', async (req, res) => {
    try {
        const { firebaseUid } = req.params;
        const { displayName, phone, age, gender, occupation, college, bio, interests } = req.body;

        let user = await PlatformUser.findOne({ firebaseUid });
        if (!user) {
            user = new PlatformUser({
                firebaseUid,
                email: req.body.email || 'user@example.com',
                fullName: displayName || 'User',
                role: 'seeker'
            });
        }

        if (displayName) user.fullName = displayName;
        if (phone !== undefined) user.phone = phone;
        await user.save();

        const seeker = await ensureSeekerProfile(user._id);
        if (age !== undefined) seeker.age = age;
        if (gender !== undefined) seeker.gender = gender;
        if (occupation !== undefined) seeker.occupation = occupation;
        if (college !== undefined) seeker.college = college;
        if (bio !== undefined) seeker.bio = bio;
        if (interests !== undefined) seeker.interests = Array.isArray(interests) ? interests : [];
        await seeker.save();

        const preferences = await buildPreferences(seeker);
        const resolvedPhotoUrl = await getProfilePhotoUrl(user);

        res.json({
            _id: user._id,
            firebaseUid: user.firebaseUid,
            displayName: user.fullName,
            photoURL: resolvedPhotoUrl || null,
            email: user.email,
            phone: user.phone || '',
            age: seeker.age || null,
            gender: seeker.gender || '',
            occupation: seeker.occupation || '',
            college: seeker.college || '',
            bio: seeker.bio || '',
            interests: seeker.interests || [],
            preferences
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Update user preferences
router.put('/:firebaseUid/preferences', async (req, res) => {
    try {
        const { firebaseUid } = req.params;
        const preferences = req.body || {};

        let user = await PlatformUser.findOne({ firebaseUid });
        if (!user) {
            user = new PlatformUser({
                firebaseUid,
                email: req.body.email || 'user@example.com',
                fullName: 'User',
                role: 'seeker'
            });
            await user.save();
        }

        const seeker = await ensureSeekerProfile(user._id);

        const budgetMin = preferences?.budget?.min ?? null;
        const budgetMax = preferences?.budget?.max ?? null;
        const routine = preferences?.routine || '';
        const cleanliness = preferences?.cleanliness ?? null;
        const personality = preferences?.personality || '';

        await RoommatePreference.findOneAndUpdate(
            { seekerId: seeker._id },
            {
                $set: {
                    budgetMin,
                    budgetMax,
                    routine,
                    cleanliness,
                    personality,
                    allowPets: preferences?.lifestyle?.pets === 'Pet friendly' || preferences?.lifestyle?.pets === 'Has pets'
                }
            },
            { new: true, upsert: true }
        );

        if (Array.isArray(preferences.locations)) {
            await PreferredLocation.deleteMany({ seekerId: seeker._id });
            if (preferences.locations.length) {
                await PreferredLocation.insertMany(
                    preferences.locations
                        .filter(Boolean)
                        .map((locationName, index) => ({
                            seekerId: seeker._id,
                            locationName,
                            priority: preferences.locations.length - index
                        }))
                );
            }
        }

        const lifestyle = preferences.lifestyle || {};
        const lifestyleEntries = [
            { lifestyleKey: 'smoking', details: lifestyle.smoking },
            { lifestyleKey: 'pets', details: lifestyle.pets },
            { lifestyleKey: 'dietary', details: lifestyle.dietary },
            { lifestyleKey: 'drinking', details: lifestyle.drinking }
        ].filter(item => item.details !== undefined);

        for (const entry of lifestyleEntries) {
            await Lifestyle.findOneAndUpdate(
                { seekerId: seeker._id, lifestyleKey: entry.lifestyleKey },
                { $set: { details: entry.details } },
                { new: true, upsert: true }
            );
        }

        const resolvedPhotoUrl = await getProfilePhotoUrl(user);
        const responsePreferences = await buildPreferences(seeker);

        res.json({
            _id: user._id,
            firebaseUid: user.firebaseUid,
            displayName: user.fullName,
            photoURL: resolvedPhotoUrl || null,
            email: user.email,
            phone: user.phone || '',
            age: seeker.age || null,
            gender: seeker.gender || '',
            occupation: seeker.occupation || '',
            college: seeker.college || '',
            bio: seeker.bio || '',
            interests: seeker.interests || [],
            preferences: responsePreferences
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

export default router;
