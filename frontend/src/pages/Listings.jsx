import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getListings } from '../services/listings';
import { Search, Filter, MapPin, DollarSign, Home } from 'lucide-react';

const Listings = () => {
    const [listings, setListings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [limit] = useState(12);
    const [hasMore, setHasMore] = useState(true);
    const [filters, setFilters] = useState({
        location: '',
        minPrice: '',
        maxPrice: '',
        type: 'Any'
    });
    const [showFilters, setShowFilters] = useState(false);

    useEffect(() => {
        fetchListings({ append: page > 1 });
    }, [page]);

    const fetchListings = async ({ append = false } = {}) => {
        setLoading(true);
        try {
            const res = await getListings(filters, { page, limit });
            setListings(prev => append ? [...prev, ...res.data] : res.data);
            setHasMore(page < res.totalPages);
        } catch (error) {
            console.error("Failed to fetch listings", error);
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };

    const handleSearch = (e) => {
        e.preventDefault();
        setPage(1);
        fetchListings({ append: false });
    };

    return (
        <div className="container" style={{ padding: '2rem 0' }}>
            {/* Search & Filter Bar */}
            <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
                <form onSubmit={handleSearch} style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    <div style={{ flex: 1, minWidth: '200px', position: 'relative' }}>
                        <Search size={20} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                        <input
                            type="text"
                            name="location"
                            placeholder="Search by location..."
                            value={filters.location}
                            onChange={handleFilterChange}
                            style={{ width: '100%', padding: '0.875rem 1rem 0.875rem 3rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', background: 'var(--surface)', color: 'white' }}
                        />
                    </div>

                    <button
                        type="button"
                        onClick={() => setShowFilters(!showFilters)}
                        className="btn btn-outline"
                        style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}
                    >
                        <Filter size={18} />
                        Filters
                    </button>

                    <button type="submit" className="btn btn-primary">
                        Search
                    </button>
                </form>

                {/* Expanded Filters */}
                {showFilters && (
                    <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border)', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Price Range</label>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <input
                                    type="number"
                                    name="minPrice"
                                    placeholder="Min"
                                    value={filters.minPrice}
                                    onChange={handleFilterChange}
                                    style={{ width: '100%', padding: '0.5rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: 'var(--surface)', color: 'white' }}
                                />
                                <input
                                    type="number"
                                    name="maxPrice"
                                    placeholder="Max"
                                    value={filters.maxPrice}
                                    onChange={handleFilterChange}
                                    style={{ width: '100%', padding: '0.5rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: 'var(--surface)', color: 'white' }}
                                />
                            </div>
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Property Type</label>
                            <select
                                name="type"
                                value={filters.type}
                                onChange={handleFilterChange}
                                style={{ width: '100%', padding: '0.65rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: 'var(--surface)', color: 'white' }}
                            >
                                <option value="Any">Any Type</option>
                                <option value="Room">Room</option>
                                <option value="Apartment">Apartment</option>
                                <option value="House">House</option>
                                <option value="Studio">Studio</option>
                            </select>
                        </div>
                    </div>
                )}
            </div>

            {/* Listings Grid */}
            {loading ? (
                <div style={{ textAlign: 'center', padding: '4rem' }}>Loading listings...</div>
            ) : listings.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>No listings found matching your criteria.</div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '2rem' }}>
                    {listings.map((listing, index) => (
                        <Link to={`/listings/${listing.id}`} key={listing.id} style={{ textDecoration: 'none' }} aria-label={`View details for ${listing.title}`}>
                            <div
                                className="glass-panel fade-in listing-card"
                                style={{
                                    overflow: 'hidden',
                                    height: '100%',
                                    transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                                    cursor: 'pointer',
                                    animationDelay: `${index * 0.1}s`
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.transform = 'translateY(-10px) scale(1.02)';
                                    e.currentTarget.style.boxShadow = '0 20px 40px rgba(99, 102, 241, 0.3)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.transform = 'translateY(0) scale(1)';
                                    e.currentTarget.style.boxShadow = '';
                                }}
                            >
                                <div style={{ height: '200px', background: 'var(--surface-hover)', position: 'relative', overflow: 'hidden' }}>
                                    <img src={listing.images[0]} alt={listing.title} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s ease' }}
                                        onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
                                        onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                                    />
                                    <div style={{
                                        position: 'absolute',
                                        top: 0,
                                        left: 0,
                                        right: 0,
                                        bottom: 0,
                                        background: 'linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.3) 100%)'
                                    }} />
                                    <div style={{
                                        position: 'absolute',
                                        top: '1rem',
                                        right: '1rem',
                                        background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.9), rgba(139, 92, 246, 0.9))',
                                        padding: '0.25rem 0.75rem',
                                        borderRadius: 'var(--radius-xl)',
                                        fontSize: '0.875rem',
                                        fontWeight: '600',
                                        boxShadow: '0 4px 10px rgba(0,0,0,0.3)'
                                    }}>
                                        {listing.type}
                                    </div>
                                </div>
                                <div style={{ padding: '1.5rem' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '0.5rem' }}>
                                        <h3 style={{ fontSize: '1.25rem', lineHeight: '1.4', fontWeight: '600' }}>{listing.title}</h3>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', marginBottom: '1rem', fontSize: '0.875rem' }}>
                                        <MapPin size={16} />
                                        {listing.location}
                                    </div>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.5rem' }}>
                                        {listing.amenities.slice(0, 3).map((amenity, idx) => (
                                            <span key={idx} style={{
                                                background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.15), rgba(139, 92, 246, 0.15))',
                                                color: 'var(--primary)',
                                                padding: '0.25rem 0.5rem',
                                                borderRadius: 'var(--radius-sm)',
                                                fontSize: '0.75rem',
                                                border: '1px solid rgba(99, 102, 241, 0.2)'
                                            }}>
                                                {amenity}
                                            </span>
                                        ))}
                                        {listing.amenities.length > 3 && (
                                            <span style={{ background: 'var(--surface-hover)', color: 'var(--text-muted)', padding: '0.25rem 0.5rem', borderRadius: 'var(--radius-sm)', fontSize: '0.75rem' }}>
                                                +{listing.amenities.length - 3} more
                                            </span>
                                        )}
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
                                        <span style={{
                                            fontSize: '1.5rem',
                                            fontWeight: '700',
                                            background: 'linear-gradient(135deg, #6366f1, #ec4899)',
                                            WebkitBackgroundClip: 'text',
                                            WebkitTextFillColor: 'transparent',
                                            backgroundClip: 'text'
                                        }}>
                                            ₹{listing.price}
                                            <span style={{ fontSize: '0.875rem', fontWeight: '400', color: 'var(--text-muted)' }}>/mo</span>
                                        </span>
                                        <span style={{
                                            color: 'var(--primary)',
                                            fontSize: '0.875rem',
                                            fontWeight: '500',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '0.25rem'
                                        }}>
                                            View Details
                                            <span style={{ transition: 'transform 0.3s ease', display: 'inline-block' }}>→</span>
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
            {!loading && hasMore && (
                <div style={{ display: 'flex', justifyContent: 'center', marginTop: '2rem' }}>
                    <button className="btn btn-outline" onClick={() => setPage(p => p + 1)} aria-label="Load more listings">
                        Load More
                    </button>
                </div>
            )}
        </div>
    );
};

export default Listings;
