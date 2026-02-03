import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Loader, MessageCircle, MapPin, Briefcase, GraduationCap, Heart, User } from 'lucide-react';
import { Link } from 'react-router-dom';

const Matches = () => {
    const { user, getIdToken } = useAuth();
    const [matches, setMatches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchMatches = async () => {
            if (!user?.uid) return;
            try {
                const token = await getIdToken();
                const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5001';
                const response = await fetch(`${apiUrl}/api/matches`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (!response.ok) throw new Error('Failed to fetch matches');

                const data = await response.json();
                setMatches(data);
            } catch (err) {
                console.error(err);
                setError('Could not load matches. Please try again.');
            } finally {
                setLoading(false);
            }
        };

        fetchMatches();
    }, [user, getIdToken]);

    if (loading) return (
        <div className="container" style={{ padding: '4rem', textAlign: 'center' }}>
            <Loader className="animate-spin" size={40} style={{ margin: '0 auto', color: 'var(--primary)' }} />
            <p style={{ marginTop: '1rem', color: 'var(--text-muted)' }}>Finding your perfect roommates...</p>
        </div>
    );

    if (error) return (
        <div className="container" style={{ padding: '4rem', textAlign: 'center' }}>
            <p style={{ color: 'var(--error)' }}>{error}</p>
        </div>
    );

    return (
        <div className="container" style={{ padding: '2rem 0' }}>
            <div style={{ marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>Roommate Matches</h1>
                <p style={{ color: 'var(--text-muted)' }}>Based on your lifestyle, budget, and interests.</p>
            </div>

            {matches.length === 0 ? (
                <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center' }}>
                    <User size={48} style={{ margin: '0 auto 1rem', color: 'var(--text-muted)' }} />
                    <h3>No matches found yet</h3>
                    <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>Try updating your profile with more details to get better matches.</p>
                    <Link to="/profile" className="btn btn-primary">Update Profile</Link>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '2rem' }}>
                    {matches.map(({ user: matchUser, score }) => (
                        <div key={matchUser._id} className="glass-panel" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                            <div style={{ position: 'relative', height: '200px' }}>
                                <img
                                    src={matchUser.photoURL || `https://ui-avatars.com/api/?name=${matchUser.displayName}&background=random`}
                                    alt={matchUser.displayName}
                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                />
                                <div style={{
                                    position: 'absolute',
                                    top: '1rem',
                                    right: '1rem',
                                    background: 'rgba(0,0,0,0.7)',
                                    color: score >= 80 ? '#10B981' : score >= 50 ? '#F59E0B' : '#EF4444',
                                    padding: '0.5rem 1rem',
                                    borderRadius: '2rem',
                                    fontWeight: 'bold',
                                    backdropFilter: 'blur(4px)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.25rem'
                                }}>
                                    <span>{score}% Match</span>
                                </div>
                            </div>

                            <div style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '0.5rem' }}>
                                    <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>{matchUser.displayName}, {matchUser.age}</h3>
                                    <span style={{ fontSize: '1.25rem' }}>{matchUser.gender === 'Male' ? '♂️' : matchUser.gender === 'Female' ? '♀️' : '⚥'}</span>
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                                    {matchUser.occupation && (
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <Briefcase size={14} />
                                            <span>{matchUser.occupation}</span>
                                        </div>
                                    )}
                                    {matchUser.college && (
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <GraduationCap size={14} />
                                            <span>{matchUser.college}</span>
                                        </div>
                                    )}
                                    {matchUser.preferences?.locations && matchUser.preferences.locations.length > 0 && (
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <MapPin size={14} />
                                            <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                {matchUser.preferences.locations.join(', ')}
                                            </span>
                                        </div>
                                    )}
                                </div>

                                <p style={{ fontSize: '0.9rem', marginBottom: '1.5rem', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                    {matchUser.bio || "No bio available."}
                                </p>

                                <div style={{ marginTop: 'auto' }}>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.5rem' }}>
                                        {matchUser.interests?.slice(0, 3).map((interest, i) => (
                                            <span key={i} style={{ fontSize: '0.75rem', padding: '0.25rem 0.75rem', background: 'var(--surface-hover)', borderRadius: '1rem' }}>
                                                {interest}
                                            </span>
                                        ))}
                                        {matchUser.interests?.length > 3 && (
                                            <span style={{ fontSize: '0.75rem', padding: '0.25rem 0.75rem', background: 'var(--surface-hover)', borderRadius: '1rem' }}>
                                                +{matchUser.interests.length - 3} more
                                            </span>
                                        )}
                                    </div>

                                    <Link
                                        to={`/messages/${matchUser._id}`}
                                        className="btn btn-primary"
                                        style={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem' }}
                                    >
                                        <MessageCircle size={18} />
                                        Connect
                                    </Link>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Matches;
