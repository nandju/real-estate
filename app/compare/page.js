'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import AuthGuard from '../../components/AuthGuard';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function ComparePage() {
  const { data: session } = useSession();
  const searchParams = useSearchParams();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProperties, setSelectedProperties] = useState([]);

  useEffect(() => {
    const propertyIds = searchParams.get('properties')?.split(',') || [];
    if (propertyIds.length > 0) {
      fetchProperties(propertyIds);
    } else {
      fetchAllProperties();
    }
  }, [searchParams]);

  const fetchProperties = async (propertyIds) => {
    try {
      const promises = propertyIds.map(id => 
        fetch(`/api/properties/${id}`).then(res => res.json())
      );
      const results = await Promise.all(promises);
      const validProperties = results
        .filter(result => result.property)
        .map(result => result.property);
      
      setSelectedProperties(validProperties);
    } catch (error) {
      console.error('Error fetching properties:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAllProperties = async () => {
    try {
      const response = await fetch('/api/properties?limit=20');
      const data = await response.json();
      setProperties(data.properties || []);
    } catch (error) {
      console.error('Error fetching properties:', error);
    } finally {
      setLoading(false);
    }
  };

  const addToComparison = (property) => {
    if (selectedProperties.length >= 3) {
      alert('You can compare up to 3 properties at once.');
      return;
    }
    if (!selectedProperties.find(p => p._id === property._id)) {
      setSelectedProperties([...selectedProperties, property]);
    }
  };

  const removeFromComparison = (propertyId) => {
    setSelectedProperties(selectedProperties.filter(p => p._id !== propertyId));
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  const comparisonFields = [
    { key: 'price', label: 'Price', format: formatPrice },
    { key: 'type', label: 'Type', format: (value) => value.charAt(0).toUpperCase() + value.slice(1) },
    { key: 'status', label: 'Status', format: (value) => value.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ') },
    { key: 'bedrooms', label: 'Bedrooms', format: (value) => value },
    { key: 'bathrooms', label: 'Bathrooms', format: (value) => value },
    { key: 'area', label: 'Area (sq ft)', format: (value) => value?.toLocaleString() },
    { key: 'address', label: 'Location', format: (value) => `${value?.city}, ${value?.state}` },
    { key: 'amenities', label: 'Amenities', format: (value) => value?.length || 0 }
  ];

  if (loading) {
    return (
      <AuthGuard>
        <div className="min-h-screen bg-gray-50 py-8">
          <LoadingSpinner text="Loading comparison..." />
        </div>
      </AuthGuard>
    );
  }

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Property Comparison</h1>
            <p className="text-gray-600">Compare up to 3 properties side by side</p>
          </div>

          {selectedProperties.length === 0 ? (
            /* Property Selection */
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Select Properties to Compare</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {properties.map((property) => (
                  <div key={property._id} className="bg-white rounded-lg shadow-md overflow-hidden">
                    <div className="h-48 bg-gray-200">
                      {property.images && property.images.length > 0 ? (
                        <img
                          src={property.images[0]}
                          alt={property.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z"></path>
                          </svg>
                        </div>
                      )}
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold text-gray-900 mb-2">{property.title}</h3>
                      <p className="text-blue-600 font-bold mb-3">{formatPrice(property.price)}</p>
                      <button
                        onClick={() => addToComparison(property)}
                        className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                      >
                        Add to Compare
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            /* Comparison Table */
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold text-gray-900">
                  Comparing {selectedProperties.length} Properties
                </h2>
                <button
                  onClick={() => setSelectedProperties([])}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                >
                  Start Over
                </button>
              </div>

              <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-4 text-left text-sm font-medium text-gray-900 w-32">
                          Feature
                        </th>
                        {selectedProperties.map((property) => (
                          <th key={property._id} className="px-6 py-4 text-center min-w-64">
                            <div className="space-y-2">
                              <div className="h-32 bg-gray-200 rounded-lg overflow-hidden">
                                {property.images && property.images.length > 0 ? (
                                  <img
                                    src={property.images[0]}
                                    alt={property.title}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center">
                                    <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z"></path>
                                    </svg>
                                  </div>
                                )}
                              </div>
                              <div>
                                <h3 className="font-semibold text-gray-900 text-sm">{property.title}</h3>
                                <div className="flex justify-center space-x-2 mt-2">
                                  <Link
                                    href={`/properties/${property._id}`}
                                    className="px-3 py-1 bg-blue-600 text-white rounded text-xs hover:bg-blue-700 transition-colors"
                                  >
                                    View Details
                                  </Link>
                                  <button
                                    onClick={() => removeFromComparison(property._id)}
                                    className="px-3 py-1 bg-red-600 text-white rounded text-xs hover:bg-red-700 transition-colors"
                                  >
                                    Remove
                                  </button>
                                </div>
                              </div>
                            </div>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {comparisonFields.map((field) => (
                        <tr key={field.key} className="hover:bg-gray-50">
                          <td className="px-6 py-4 text-sm font-medium text-gray-900 bg-gray-50">
                            {field.label}
                          </td>
                          {selectedProperties.map((property) => (
                            <td key={property._id} className="px-6 py-4 text-sm text-gray-700 text-center">
                              {field.format(property[field.key])}
                            </td>
                          ))}
                        </tr>
                      ))}
                      
                      {/* Amenities Detailed View */}
                      <tr className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-sm font-medium text-gray-900 bg-gray-50">
                          Amenities List
                        </td>
                        {selectedProperties.map((property) => (
                          <td key={property._id} className="px-6 py-4 text-sm text-gray-700">
                            <div className="space-y-1">
                              {property.amenities?.length > 0 ? (
                                property.amenities.map((amenity, index) => (
                                  <span
                                    key={index}
                                    className="inline-block px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs mr-1 mb-1"
                                  >
                                    {amenity}
                                  </span>
                                ))
                              ) : (
                                <span className="text-gray-400 text-xs">No amenities listed</span>
                              )}
                            </div>
                          </td>
                        ))}
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Add More Properties */}
              {selectedProperties.length < 3 && properties.length > selectedProperties.length && (
                <div className="mt-8">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Add More Properties</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {properties
                      .filter(p => !selectedProperties.find(sp => sp._id === p._id))
                      .slice(0, 6)
                      .map((property) => (
                        <div key={property._id} className="bg-white rounded-lg shadow p-4">
                          <h4 className="font-medium text-gray-900 mb-2">{property.title}</h4>
                          <p className="text-blue-600 font-semibold mb-3">{formatPrice(property.price)}</p>
                          <button
                            onClick={() => addToComparison(property)}
                            className="w-full px-3 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 transition-colors text-sm"
                          >
                            Add to Compare
                          </button>
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </AuthGuard>
  );
}
