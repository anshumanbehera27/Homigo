import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Search, Home as HomeIcon, MessageSquare, Shield, Users, MapPin, Heart, ArrowRight } from 'lucide-react';

const Home = () => {
    const { user } = useAuth();

    const features = [
        {
            icon: <Search size={32} />,
            title: 'Smart Search',
            description: 'Find your perfect room with advanced filters for location, price, and amenities.'
        },
        {
            icon: <Users size={32} />,
            title: 'Find Roommates',
            description: 'Set preferences and match with compatible roommates based on lifestyle.'
        },
        {
            icon: <MessageSquare size={32} />,
            title: 'Direct Messaging',
            description: 'Connect instantly with property owners and potential roommates.'
        },
        {
            icon: <Shield size={32} />,
            title: 'Verified Listings',
            description: 'All listings are verified for safety and authenticity.'
        }
    ];

    return (
        <div>
            {/* Hero Section */}
            <section style={{
                background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(168, 85, 247, 0.1) 100%)',
                padding: '6rem 0',
                textAlign: 'center'
            }}>
                <div className="container">
                    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
                        <h1 style={{
                            fontSize: 'clamp(2.5rem, 5vw, 4rem)',
                            fontWeight: '800',
                            marginBottom: '1.5rem',
                            background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                            backgroundClip: 'text'
                        }}>
                            Find Your Perfect Room & Roommate
                        </h1>
                        <p style={{
                            fontSize: '1.25rem',
                            color: 'var(--text-muted)',
                            marginBottom: '3rem',
                            lineHeight: '1.6'
                        }}>
                            Connect with verified property owners and compatible roommates. Your next home is just a click away.
                        </p>
                        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                            <Link to="/listings" className="btn btn-primary" style={{
                                padding: '1rem 2.5rem',
                                fontSize: '1.1rem',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem'
                            }}>
                                <Search size={20} />
                                Browse Rooms
                                <ArrowRight size={20} />
                            </Link>
                            {user ? (
                                <Link to="/create-listing" className="btn btn-outline" style={{
                                    padding: '1rem 2.5rem',
                                    fontSize: '1.1rem',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.5rem'
                                }}>
                                    <HomeIcon size={20} />
                                    List Your Property
                                </Link>
                            ) : (
                                <Link to="/login" className="btn btn-outline" style={{
                                    padding: '1rem 2.5rem',
                                    fontSize: '1.1rem'
                                }}>
                                    Get Started
                                </Link>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section style={{ padding: '5rem 0' }}>
                <div className="container">
                    <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
                        <h2 style={{ fontSize: '2.5rem', fontWeight: '700', marginBottom: '1rem' }}>
                            Why Choose Homigo?
                        </h2>
                        <p style={{ fontSize: '1.1rem', color: 'var(--text-muted)', maxWidth: '600px', margin: '0 auto' }}>
                            We make finding accommodation and roommates simple, safe, and stress-free.
                        </p>
                    </div>

                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                        gap: '2rem'
                    }}>
                        {features.map((feature, idx) => (
                            <div
                                key={idx}
                                className="glass-panel"
                                style={{
                                    padding: '2rem',
                                    textAlign: 'center',
                                    transition: 'transform 0.3s ease',
                                    cursor: 'default'
                                }}
                                onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-8px)'}
                                onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                            >
                                <div style={{
                                    color: 'var(--primary)',
                                    marginBottom: '1.5rem',
                                    display: 'flex',
                                    justifyContent: 'center'
                                }}>
                                    {feature.icon}
                                </div>
                                <h3 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '1rem' }}>
                                    {feature.title}
                                </h3>
                                <p style={{ color: 'var(--text-muted)', lineHeight: '1.6' }}>
                                    {feature.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* How It Works Section */}
            <section style={{
                padding: '5rem 0',
                background: 'rgba(0, 0, 0, 0.2)'
            }}>
                <div className="container">
                    <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
                        <h2 style={{ fontSize: '2.5rem', fontWeight: '700', marginBottom: '1rem' }}>
                            How It Works
                        </h2>
                        <p style={{ fontSize: '1.1rem', color: 'var(--text-muted)' }}>
                            Get started in three simple steps
                        </p>
                    </div>

                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                        gap: '3rem',
                        maxWidth: '1000px',
                        margin: '0 auto'
                    }}>
                        <div style={{ textAlign: 'center' }}>
                            <div style={{
                                width: '80px',
                                height: '80px',
                                borderRadius: '50%',
                                background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '2rem',
                                fontWeight: '700',
                                margin: '0 auto 1.5rem'
                            }}>
                                1
                            </div>
                            <h3 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '1rem' }}>
                                Create Your Profile
                            </h3>
                            <p style={{ color: 'var(--text-muted)', lineHeight: '1.6' }}>
                                Sign up and set your preferences to find the perfect match.
                            </p>
                        </div>

                        <div style={{ textAlign: 'center' }}>
                            <div style={{
                                width: '80px',
                                height: '80px',
                                borderRadius: '50%',
                                background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '2rem',
                                fontWeight: '700',
                                margin: '0 auto 1.5rem'
                            }}>
                                2
                            </div>
                            <h3 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '1rem' }}>
                                Browse & Search
                            </h3>
                            <p style={{ color: 'var(--text-muted)', lineHeight: '1.6' }}>
                                Explore verified listings with advanced filters and detailed information.
                            </p>
                        </div>

                        <div style={{ textAlign: 'center' }}>
                            <div style={{
                                width: '80px',
                                height: '80px',
                                borderRadius: '50%',
                                background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '2rem',
                                fontWeight: '700',
                                margin: '0 auto 1.5rem'
                            }}>
                                3
                            </div>
                            <h3 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '1rem' }}>
                                Connect & Move In
                            </h3>
                            <p style={{ color: 'var(--text-muted)', lineHeight: '1.6' }}>
                                Message property owners directly and find your new home.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section style={{ padding: '5rem 0', textAlign: 'center' }}>
                <div className="container">
                    <div className="glass-panel" style={{
                        padding: '4rem 2rem',
                        maxWidth: '800px',
                        margin: '0 auto',
                        background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(168, 85, 247, 0.1) 100%)'
                    }}>
                        <Heart size={48} style={{ color: 'var(--primary)', margin: '0 auto 1.5rem' }} />
                        <h2 style={{ fontSize: '2.5rem', fontWeight: '700', marginBottom: '1rem' }}>
                            Ready to Find Your Home?
                        </h2>
                        <p style={{ fontSize: '1.1rem', color: 'var(--text-muted)', marginBottom: '2rem' }}>
                            Join thousands of happy users who found their perfect accommodation through Homigo.
                        </p>
                        <Link to="/listings" className="btn btn-primary" style={{
                            padding: '1rem 3rem',
                            fontSize: '1.1rem',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.5rem'
                        }}>
                            Start Your Search
                            <ArrowRight size={20} />
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Home;
