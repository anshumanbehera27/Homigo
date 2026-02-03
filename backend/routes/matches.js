import express from 'express';
import { verifyToken } from '../middleware/auth.js';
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

const buildUserProfile = async (user) => {
    const seeker = await SeekerProfile.findOne({ userId: user._id });
    const [roommatePreference, locations, lifestyles] = await Promise.all([
        seeker ? RoommatePreference.findOne({ seekerId: seeker._id }) : null,
        seeker ? PreferredLocation.find({ seekerId: seeker._id }).sort({ priority: -1 }) : [],
        seeker ? Lifestyle.find({ seekerId: seeker._id }) : []
    ]);

    const lifestyleMap = lifestyles.reduce((acc, item) => {
        acc[item.lifestyleKey] = item.details;
        return acc;
    }, {});

    return {
        _id: user._id,
        displayName: user.fullName,
        photoURL: await getProfilePhotoUrl(user),
        age: seeker?.age || null,
        gender: seeker?.gender || '',
        occupation: seeker?.occupation || '',
        college: seeker?.college || '',
        bio: seeker?.bio || '',
        interests: seeker?.interests || [],
        preferences: {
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
            cleanliness: roommatePreference?.cleanliness ?? null,
            personality: roommatePreference?.personality || ''
        }
    };
};

// Calculate match score between two users
const calculateMatchScore = (userA, userB) => {
    let score = 0;
    let totalWeight = 0;

    // 1. Budget Compatibility (30%)
    const weightBudget = 30;
    totalWeight += weightBudget;

    const budgetA = userA.preferences?.budget || { min: 0, max: 0 };
    const budgetB = userB.preferences?.budget || { min: 0, max: 0 };

    // Check for overlap
    const overlapStart = Math.max(budgetA.min || 0, budgetB.min || 0);
    const overlapEnd = Math.min(budgetA.max || 0, budgetB.max || 0);

    if (overlapEnd >= overlapStart && overlapEnd !== 0) {
        score += weightBudget; // Full points for overlap
    } else if (overlapEnd !== 0 || overlapStart !== 0) {
        // Partial points if close (within 20%)
        const diff = overlapStart - overlapEnd;
        const avgBudget = (budgetA.max + budgetB.max) / 2 || 1;
        if (diff <= avgBudget * 0.2) {
            score += weightBudget * 0.5;
        }
    }

    // 2. Location (20%)
    const weightLocation = 20;
    totalWeight += weightLocation;

    const locsA = (userA.preferences?.locations || []).map(l => l.toLowerCase());
    const locsB = (userB.preferences?.locations || []).map(l => l.toLowerCase());

    const commonLocs = locsA.filter(l => locsB.some(lb => lb.includes(l) || l.includes(lb)));
    if (commonLocs.length > 0) {
        score += weightLocation;
    }

    // 3. Lifestyle & Habits (30%)
    const weightLifestyle = 30;
    totalWeight += weightLifestyle;
    let lifestyleScore = 0;
    const lifestyleItems = 5; // Smoking, Pets, Drinking, Routine, Cleanliness
    const itemWeight = weightLifestyle / lifestyleItems;

    // Smoking
    if (userA.preferences?.lifestyle?.smoking && userA.preferences?.lifestyle?.smoking === userB.preferences?.lifestyle?.smoking) lifestyleScore += itemWeight;
    else if (userA.preferences?.lifestyle?.smoking === 'Occasional' || userB.preferences?.lifestyle?.smoking === 'Occasional') lifestyleScore += itemWeight * 0.5;

    // Pets
    if (userA.preferences?.lifestyle?.pets && userA.preferences?.lifestyle?.pets === userB.preferences?.lifestyle?.pets) lifestyleScore += itemWeight;

    // Drinking
    if (userA.preferences?.lifestyle?.drinking && userA.preferences?.lifestyle?.drinking === userB.preferences?.lifestyle?.drinking) lifestyleScore += itemWeight;

    // Routine
    if (userA.preferences?.routine && userA.preferences?.routine === userB.preferences?.routine) lifestyleScore += itemWeight;
    else if (userA.preferences?.routine === 'Flexible' || userB.preferences?.routine === 'Flexible') lifestyleScore += itemWeight * 0.5;

    // Cleanliness (Distance)
    const cleanA = userA.preferences?.cleanliness || 3;
    const cleanB = userB.preferences?.cleanliness || 3;
    const cleanDiff = Math.abs(cleanA - cleanB);
    if (cleanDiff === 0) lifestyleScore += itemWeight;
    else if (cleanDiff === 1) lifestyleScore += itemWeight * 0.5;

    score += lifestyleScore;

    // 4. Interests & Personality (20%)
    const weightPersonal = 20;
    totalWeight += weightPersonal;
    let personalScore = 0;

    // Personality
    if (userA.preferences?.personality && userA.preferences?.personality === userB.preferences?.personality) personalScore += weightPersonal * 0.5;

    // Interests
    const interestsA = (userA.interests || []).map(i => i.toLowerCase());
    const interestsB = (userB.interests || []).map(i => i.toLowerCase());

    if (interestsA.length > 0 && interestsB.length > 0) {
        const commonInterests = interestsA.filter(i => interestsB.includes(i));
        const matchRatio = commonInterests.length / Math.max(interestsA.length, interestsB.length);
        personalScore += (weightPersonal * 0.5) * Math.min(matchRatio * 2, 1); // Cap at full points
    }

    score += personalScore;

    return Math.round(score);
};

// Get matches for current user
router.get('/', verifyToken, async (req, res) => {
    try {
        console.log('Matches route called for user:', req.user.uid);
        const currentUser = await PlatformUser.findOne({ firebaseUid: req.user.uid });
        if (!currentUser) {
            console.log('Current user not found in DB');
            return res.status(404).json({ message: 'User not found' });
        }
        console.log('Current user found:', currentUser.fullName);

        // Find all other users
        const allUsers = await PlatformUser.find({ firebaseUid: { $ne: req.user.uid } });
        console.log(`Found ${allUsers.length} other users`);

        const currentProfile = await buildUserProfile(currentUser);
        const profiles = await Promise.all(allUsers.map(buildUserProfile));

        const matches = profiles.map(profile => {
            const score = calculateMatchScore(currentProfile, profile);
            console.log(`Score for ${profile.displayName}: ${score}`);
            return {
                user: profile,
                score
            };
        });

        // Sort by score descending
        matches.sort((a, b) => b.score - a.score);

        res.json(matches);
    } catch (error) {
        console.error('Error fetching matches:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

export default router;
