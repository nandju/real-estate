'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import Link from 'next/link';

export default function AuthGuard({ children, requireAuth = true, redirectTo = '/auth/signin' }) {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    console.log('AuthGuard - Session status:', status);
    console.log('AuthGuard - Session data:', session);
    
    if (status === 'loading') return; // Still loading

    if (requireAuth && !session) {
      console.log('AuthGuard - No session, redirecting to:', redirectTo);
      router.push(redirectTo);
    }
  }, [session, status, requireAuth, redirectTo, router]);

  // Show loading spinner while checking authentication
  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // If auth is required but user is not authenticated, show login message
  if (requireAuth && !session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="mb-4">
            <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path>
            </svg>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Please login to add a property</h2>
            <p className="text-gray-600 mb-6">You need to be authenticated to access this page</p>
            <Link
              href="/auth/signin"
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              Sign In
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // If auth is not required or user is authenticated, render children
  return children;
}
