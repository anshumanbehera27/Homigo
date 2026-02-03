import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getListingById } from '../services/listings';
import { startConversation } from '../services/messages';
import { useAuth } from '../context/AuthContext';
import { MapPin, Check, User, MessageSquare, ArrowLeft, Loader } from 'lucide-react';

const ListingDetails = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [listing, setListing] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeImage, setActiveImage] = useState(0);

    useEffect(() => {
        const fetchListing = async () => {
            try {
                const data = await getListingById(id);
                setListing(data);
            } catch (error) {
                console.error("Failed to fetch listing details", error);
            } finally {
                setLoading(false);
            }
        };

        fetchListing();
    }, [id]);

    const handleContactOwner = async () => {
        if (!user) {
            navigate('/login');
            return;
        }

        try {
            const conversationId = await startConversation(user.uid, {
                uid: listing.ownerId,
                displayName: listing.ownerName,
                photoURL: listing.ownerPhoto
            });
            navigate('/messages');
        } catch (error) {
            console.error("Failed to start conversation", error);
        }
    };

    if (loading) return <div className="container" style={{ padding: '4rem', textAlign: 'center' }}><Loader className="animate-spin" /></div>;
    if (!listing) return <div className="container" style={{ padding: '4rem', textAlign: 'center' }}>Listing not found.</div>;

    return (
        <div className="container" style={{ padding: '2rem 0' }}>
            <Link to="/listings" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
                <ArrowLeft size={18} />
                Back to Listings
            </Link>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
                {/* Main Content */}
                <div>
                    {/* Image Gallery */}
                    <div style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden', marginBottom: '1.5rem', border: '1px solid var(--border)' }}>
                        <div className="listing-gallery" style={{ height: '400px', background: 'var(--surface-hover)' }}>
                            <img src={listing.images[activeImage]} alt={listing.title} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        </div>
                        {listing.images.length > 1 && (
                            <div style={{ display: 'flex', gap: '0.5rem', padding: '0.5rem', background: 'var(--surface)' }}>
                                {listing.images.map((img, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => setActiveImage(idx)}
                                        style={{
                                            width: '80px',
                                            height: '60px',
                                            borderRadius: 'var(--radius-sm)',
                                            overflow: 'hidden',
                                            border: activeImage === idx ? '2px solid var(--primary)' : '2px solid transparent',
                                            opacity: activeImage === idx ? 1 : 0.6
                                        }}
                                    >
                                        <img src={img} alt={`Thumbnail ${idx}`} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="glass-panel" style={{ padding: '2rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1rem' }}>
                            <div>
                                <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{listing.title}</h1>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)' }}>
                                    <MapPin size={18} />
                                    {listing.location}
                                </div>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                                <div style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--primary)' }}>₹{listing.price}</div>
                                <div style={{ color: 'var(--text-muted)' }}>per month</div>
                            </div>
                        </div>

                        <div style={{ marginBottom: '2rem' }}>
                            <h3 style={{ marginBottom: '1rem', fontSize: '1.25rem' }}>About this place</h3>
                            <p style={{ color: 'var(--text-muted)', lineHeight: '1.6' }}>{listing.description}</p>
                        </div>

                        <div>
                            <h3 style={{ marginBottom: '1rem', fontSize: '1.25rem' }}>Amenities</h3>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '1rem' }}>
                                {listing.amenities.map((amenity, idx) => (
                                    <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-main)' }}>
                                        <Check size={16} color="var(--success)" />
                                        {amenity}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Sidebar */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div className="glass-panel" style={{ padding: '1.5rem' }}>
                        <h3 style={{ marginBottom: '1.5rem' }}>Property Owner</h3>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                            <img
                                src={listing.ownerPhoto}
                                alt={listing.ownerName}
                                style={{ width: '60px', height: '60px', borderRadius: '50%', border: '2px solid var(--primary)' }}
                            />
                            <div>
                                <div style={{ fontWeight: '600', fontSize: '1.1rem' }}>{listing.ownerName}</div>
                                <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Property Owner</div>
                            </div>
                        </div>
                        <button
                            onClick={handleContactOwner}
                            className="btn btn-primary"
                            style={{ width: '100%', display: 'flex', justifyContent: 'center', gap: '0.5rem' }}
                        >
                            <MessageSquare size={18} />
                            Contact Owner
                        </button>
                    </div>

                    <div className="glass-panel" style={{ padding: '1.5rem' }}>
                        <h3 style={{ marginBottom: '1rem' }}>Safety & Rules</h3>
                        <ul style={{ paddingLeft: '1.5rem', color: 'var(--text-muted)', lineHeight: '1.6' }}>
                            <li>Verified Listing</li>
                            <li>Identity Checked</li>
                            <li>Secure Payment</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ListingDetails;
