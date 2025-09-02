'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import PropertyCard from '../../components/PropertyCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import AuthGuard from '../../components/AuthGuard';
import Link from 'next/link';

export default function FavoritesPage() {
  const { data: session } = useSession();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (session) {
      fetchFavorites();
    }
  }, [session]);

  const fetchFavorites = async () => {
    try {
      const favoritesRes = await fetch('/api/favorites');
      const favoritesData = await favoritesRes.json();
      
      if (favoritesRes.ok && favoritesData.favorites.length > 0) {
        // Fetch full property details for each favorite
        const propertyPromises = favoritesData.favorites.map(id =>
          fetch(`/api/properties/${id}`).then(res => res.json())
        );
        
        const propertyResults = await Promise.all(propertyPromises);
        const validProperties = propertyResults
          .filter(result => result.property)
          .map(result => result.property);
        
        setFavorites(validProperties);
      }
    } catch (error) {
      console.error('Error fetching favorites:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFavorite = (propertyId) => {
    setFavorites(favorites.filter(p => p._id !== propertyId));
  };

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">My Favorites</h1>
            <p className="text-gray-600">Properties you've saved for later</p>
          </div>

          {/* Content */}
          {loading ? (
            <LoadingSpinner text="Loading your favorites..." />
          ) : favorites.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {favorites.map((property) => (
                <PropertyCard
                  key={property._id}
                  property={property}
                  onDelete={handleRemoveFavorite}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path>
              </svg>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No favorites yet</h3>
              <p className="text-gray-600 mb-6">Start browsing properties and save your favorites</p>
              <Link
                href="/properties"
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                Browse Properties
              </Link>
            </div>
          )}
        </div>
      </div>
    </AuthGuard>
  );
}
