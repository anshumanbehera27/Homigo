import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Home, Search, User, LogIn, LogOut, Plus, MessageSquare, Heart } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const handleLogout = async () => {
        await logout();
        navigate('/');
    };

    return (
        <nav style={{
            padding: '1rem 2rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderBottom: '1px solid rgba(99, 102, 241, 0.2)',
            background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.95) 0%, rgba(30, 27, 75, 0.95) 100%)',
            backdropFilter: 'blur(20px)',
            position: 'sticky',
            top: 0,
            zIndex: 100,
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
            transition: 'all 0.3s ease'
        }}>
            <Link to="/" style={{
                fontSize: '1.5rem',
                fontWeight: 'bold',
                background: 'linear-gradient(135deg, #6366f1, #ec4899)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                transition: 'transform 0.3s ease'
            }}
                onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
            >
                <Home size={24} style={{ color: '#6366f1' }} />
                Homigo
            </Link>
            <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
                <Link to="/listings" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Search size={18} />
                    Find Rooms
                </Link>
                <Link to="/matches" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Heart size={18} />
                    Matches
                </Link>
                {user && (
                    <Link to="/create-listing" className="btn btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Plus size={16} />
                        List Property
                    </Link>
                )}
                {user ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                        <Link to="/messages" style={{
                            color: 'var(--text-muted)',
                            position: 'relative',
                            transition: 'all 0.3s ease'
                        }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.color = 'var(--primary)';
                                e.currentTarget.style.transform = 'scale(1.1)';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.color = 'var(--text-muted)';
                                e.currentTarget.style.transform = 'scale(1)';
                            }}
                        >
                            <MessageSquare size={20} />
                        </Link>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Link to="/profile" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <img
                                    src={user.photoURL}
                                    alt={user.displayName}
                                    style={{ width: '32px', height: '32px', borderRadius: '50%', border: '2px solid var(--primary)' }}
                                />
                                <span>{user.displayName}</span>
                            </Link>
                        </div>
                        <button onClick={handleLogout} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)' }}>
                            <LogOut size={18} />
                            Logout
                        </button>
                    </div>
                ) : (
                    <Link to="/login" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <LogIn size={18} />
                        Login
                    </Link>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
