import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getUserProfile, updateUserProfile, updatePreferences } from '../services/user';
import { User, MapPin, DollarSign, Save, Loader, Camera } from 'lucide-react';

const Profile = () => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [activeTab, setActiveTab] = useState('personal'); // 'personal' or 'preferences'
    const [profileData, setProfileData] = useState(null);
    const [message, setMessage] = useState({ type: '', text: '' });

    useEffect(() => {
        const fetchProfile = async () => {
            if (user?.uid) {
                try {
                    const data = await getUserProfile(user.uid);
                    // Merge with auth user data to ensure email/name are up to date if not in DB
                    setProfileData({
                        ...data,
                        email: user.email,
                        displayName: data.displayName || user.displayName,
                        photoURL: data.photoURL || user.photoURL
                    });
                } catch (error) {
                    console.error("Failed to fetch profile", error);
                } finally {
                    setLoading(false);
                }
            }
        };

        fetchProfile();
    }, [user]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setProfileData(prev => ({ ...prev, [name]: value }));
    };

    const handlePreferenceChange = (e) => {
        const { name, value } = e.target;
        setProfileData(prev => ({
            ...prev,
            preferences: {
                ...prev.preferences,
                [name]: value
            }
        }));
    };

    const handleSave = async () => {
        setSaving(true);
        setMessage({ type: '', text: '' });
        try {
            if (activeTab === 'personal') {
                await updateUserProfile(user.uid, {
                    displayName: profileData.displayName,
                    bio: profileData.bio,
                    phone: profileData.phone,
                    age: profileData.age,
                    gender: profileData.gender
                });
            } else {
                await updatePreferences(user.uid, profileData.preferences);
            }
            setMessage({ type: 'success', text: 'Changes saved successfully!' });
        } catch (error) {
            setMessage({ type: 'error', text: 'Failed to save changes.' });
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="container" style={{ padding: '4rem', textAlign: 'center' }}><Loader className="animate-spin" /></div>;

    return (
        <div className="container" style={{ padding: '2rem 0', maxWidth: '800px' }}>
            <div className="glass-panel" style={{ overflow: 'hidden' }}>
                {/* Header / Tabs */}
                <div style={{ borderBottom: '1px solid var(--border)', display: 'flex' }}>
                    <button
                        onClick={() => setActiveTab('personal')}
                        style={{
                            flex: 1,
                            padding: '1rem',
                            background: activeTab === 'personal' ? 'var(--primary)' : 'transparent',
                            color: activeTab === 'personal' ? 'white' : 'var(--text-muted)',
                            fontWeight: '600',
                            transition: 'all 0.2s'
                        }}
                    >
                        Personal Info
                    </button>
                    <button
                        onClick={() => setActiveTab('preferences')}
                        style={{
                            flex: 1,
                            padding: '1rem',
                            background: activeTab === 'preferences' ? 'var(--primary)' : 'transparent',
                            color: activeTab === 'preferences' ? 'white' : 'var(--text-muted)',
                            fontWeight: '600',
                            transition: 'all 0.2s'
                        }}
                    >
                        Roommate Preferences
                    </button>
                </div>

                <div style={{ padding: '2rem' }}>
                    {/* Avatar Section (Always visible) */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '2rem' }}>
                        <div style={{ position: 'relative' }}>
                            <img
                                src={profileData.photoURL}
                                alt="Profile"
                                style={{ width: '80px', height: '80px', borderRadius: '50%', border: '3px solid var(--surface-hover)' }}
                            />
                            <button style={{
                                position: 'absolute',
                                bottom: 0,
                                right: 0,
                                background: 'var(--primary)',
                                borderRadius: '50%',
                                width: '28px',
                                height: '28px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: 'white'
                            }}>
                                <Camera size={14} />
                            </button>
                        </div>
                        <div>
                            <h2 style={{ fontSize: '1.5rem' }}>{profileData.displayName}</h2>
                            <p style={{ color: 'var(--text-muted)' }}>{profileData.email}</p>
                        </div>
                    </div>

                    {message.text && (
                        <div style={{
                            padding: '0.75rem',
                            borderRadius: 'var(--radius-md)',
                            marginBottom: '1.5rem',
                            background: message.type === 'success' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                            color: message.type === 'success' ? 'var(--success)' : 'var(--error)',
                            border: `1px solid ${message.type === 'success' ? 'var(--success)' : 'var(--error)'}`
                        }}>
                            {message.text}
                        </div>
                    )}

                    {activeTab === 'personal' ? (
                        <div style={{ display: 'grid', gap: '1.5rem' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Full Name</label>
                                    <input
                                        type="text"
                                        name="displayName"
                                        value={profileData.displayName || ''}
                                        onChange={handleInputChange}
                                        style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', background: 'var(--surface)', color: 'white' }}
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Phone Number</label>
                                    <input
                                        type="tel"
                                        name="phone"
                                        value={profileData.phone || ''}
                                        onChange={handleInputChange}
                                        style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', background: 'var(--surface)', color: 'white' }}
                                    />
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Age</label>
                                    <input
                                        type="number"
                                        name="age"
                                        value={profileData.age || ''}
                                        onChange={handleInputChange}
                                        style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', background: 'var(--surface)', color: 'white' }}
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Gender</label>
                                    <select
                                        name="gender"
                                        value={profileData.gender || ''}
                                        onChange={handleInputChange}
                                        style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', background: 'var(--surface)', color: 'white' }}
                                    >
                                        <option value="">Select Gender</option>
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                        <option value="Non-binary">Non-binary</option>
                                        <option value="Prefer not to say">Prefer not to say</option>
                                    </select>
                                </div>
                            </div>



                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Occupation</label>
                                    <input
                                        type="text"
                                        name="occupation"
                                        value={profileData.occupation || ''}
                                        onChange={handleInputChange}
                                        style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', background: 'var(--surface)', color: 'white' }}
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>College/University</label>
                                    <input
                                        type="text"
                                        name="college"
                                        value={profileData.college || ''}
                                        onChange={handleInputChange}
                                        style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', background: 'var(--surface)', color: 'white' }}
                                    />
                                </div>
                            </div>

                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Interests (Comma separated)</label>
                                <input
                                    type="text"
                                    name="interests"
                                    value={Array.isArray(profileData.interests) ? profileData.interests.join(', ') : profileData.interests || ''}
                                    onChange={(e) => handleInputChange({ target: { name: 'interests', value: e.target.value.split(',').map(s => s.trim()) } })}
                                    placeholder="e.g. Music, Gym, Gaming, Reading"
                                    style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', background: 'var(--surface)', color: 'white' }}
                                />
                            </div>

                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Bio</label>
                                <textarea
                                    name="bio"
                                    value={profileData.bio || ''}
                                    onChange={handleInputChange}
                                    rows="4"
                                    style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', background: 'var(--surface)', color: 'white', resize: 'vertical' }}
                                />
                            </div>
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gap: '1.5rem' }}>
                            {/* Budget & Locations */}
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Budget Range (₹/month)</label>
                                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                                        <div style={{ position: 'relative', flex: 1 }}>
                                            <DollarSign size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                                            <input
                                                type="number"
                                                name="budgetMin"
                                                placeholder="Min"
                                                value={profileData.preferences?.budgetMin || ''}
                                                onChange={handlePreferenceChange}
                                                style={{ width: '100%', padding: '0.75rem 0.75rem 0.75rem 2.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', background: 'var(--surface)', color: 'white' }}
                                            />
                                        </div>
                                        <span>to</span>
                                        <div style={{ position: 'relative', flex: 1 }}>
                                            <DollarSign size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                                            <input
                                                type="number"
                                                name="budgetMax"
                                                placeholder="Max"
                                                value={profileData.preferences?.budgetMax || ''}
                                                onChange={handlePreferenceChange}
                                                style={{ width: '100%', padding: '0.75rem 0.75rem 0.75rem 2.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', background: 'var(--surface)', color: 'white' }}
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Preferred Locations</label>
                                    <div style={{ position: 'relative' }}>
                                        <MapPin size={16} style={{ position: 'absolute', left: '0.75rem', top: '1rem', color: 'var(--text-muted)' }} />
                                        <input
                                            type="text"
                                            name="locations"
                                            placeholder="e.g. Downtown, West End"
                                            value={Array.isArray(profileData.preferences?.locations) ? profileData.preferences.locations.join(', ') : profileData.preferences?.locations || ''}
                                            onChange={(e) => handlePreferenceChange({ target: { name: 'locations', value: e.target.value.split(',').map(s => s.trim()) } })}
                                            style={{ width: '100%', padding: '0.75rem 0.75rem 0.75rem 2.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', background: 'var(--surface)', color: 'white' }}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Lifestyle: Smoking, Pets, Drinking, Dietary */}
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Smoking</label>
                                    <select
                                        name="smoking"
                                        value={profileData.preferences?.lifestyle?.smoking || ''}
                                        onChange={(e) => handlePreferenceChange({ target: { name: 'lifestyle', value: { ...profileData.preferences?.lifestyle, smoking: e.target.value } } })}
                                        style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', background: 'var(--surface)', color: 'white' }}
                                    >
                                        <option value="">Select...</option>
                                        <option value="Non-smoker">Non-smoker</option>
                                        <option value="Smoker">Smoker</option>
                                        <option value="Occasional">Occasional</option>
                                    </select>
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Pets</label>
                                    <select
                                        name="pets"
                                        value={profileData.preferences?.lifestyle?.pets || ''}
                                        onChange={(e) => handlePreferenceChange({ target: { name: 'lifestyle', value: { ...profileData.preferences?.lifestyle, pets: e.target.value } } })}
                                        style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', background: 'var(--surface)', color: 'white' }}
                                    >
                                        <option value="">Select...</option>
                                        <option value="No pets">No pets</option>
                                        <option value="Has pets">Has pets</option>
                                        <option value="Pet friendly">Pet friendly</option>
                                    </select>
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Drinking</label>
                                    <select
                                        name="drinking"
                                        value={profileData.preferences?.lifestyle?.drinking || ''}
                                        onChange={(e) => handlePreferenceChange({ target: { name: 'lifestyle', value: { ...profileData.preferences?.lifestyle, drinking: e.target.value } } })}
                                        style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', background: 'var(--surface)', color: 'white' }}
                                    >
                                        <option value="">Select...</option>
                                        <option value="Non-drinker">Non-drinker</option>
                                        <option value="Drinker">Drinker</option>
                                        <option value="Social">Social</option>
                                    </select>
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Dietary Preference</label>
                                    <input
                                        type="text"
                                        name="dietary"
                                        placeholder="e.g. Vegetarian, Vegan"
                                        value={profileData.preferences?.lifestyle?.dietary || ''}
                                        onChange={(e) => handlePreferenceChange({ target: { name: 'lifestyle', value: { ...profileData.preferences?.lifestyle, dietary: e.target.value } } })}
                                        style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', background: 'var(--surface)', color: 'white' }}
                                    />
                                </div>
                            </div>

                            {/* Routine & Personality */}
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Daily Routine</label>
                                    <select
                                        name="routine"
                                        value={profileData.preferences?.routine || ''}
                                        onChange={handlePreferenceChange}
                                        style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', background: 'var(--surface)', color: 'white' }}
                                    >
                                        <option value="">Select...</option>
                                        <option value="Early Bird">Early Bird</option>
                                        <option value="Night Owl">Night Owl</option>
                                        <option value="Flexible">Flexible</option>
                                    </select>
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Personality</label>
                                    <select
                                        name="personality"
                                        value={profileData.preferences?.personality || ''}
                                        onChange={handlePreferenceChange}
                                        style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', background: 'var(--surface)', color: 'white' }}
                                    >
                                        <option value="">Select...</option>
                                        <option value="Introvert">Introvert</option>
                                        <option value="Extrovert">Extrovert</option>
                                        <option value="Ambivert">Ambivert</option>
                                    </select>
                                </div>
                            </div>

                            {/* Cleanliness Slider */}
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                                    Cleanliness Level (1 = Messy, 5 = Neat Freak): {profileData.preferences?.cleanliness || 3}
                                </label>
                                <input
                                    type="range"
                                    name="cleanliness"
                                    min="1"
                                    max="5"
                                    step="1"
                                    value={profileData.preferences?.cleanliness || 3}
                                    onChange={handlePreferenceChange}
                                    style={{ width: '100%', accentColor: 'var(--primary)' }}
                                />
                            </div>
                        </div>
                    )}

                    <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'flex-end' }}>
                        <button
                            onClick={handleSave}
                            disabled={saving}
                            className="btn btn-primary"
                            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', opacity: saving ? 0.7 : 1 }}
                        >
                            {saving ? <Loader className="animate-spin" size={18} /> : <Save size={18} />}
                            Save Changes
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
