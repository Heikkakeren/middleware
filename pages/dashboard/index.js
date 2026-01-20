// pages/dashboard/index.js - UPDATED WITH DEBUG
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';

export default function DashboardRedirect() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [debugInfo, setDebugInfo] = useState('');

  useEffect(() => {
    console.log('Session Status:', status);
    console.log('Session Data:', session);
    
    if (status === 'loading') {
      setDebugInfo('Loading session...');
      return;
    }
    
    if (!session) {
      setDebugInfo('No session found, redirecting to login...');
      router.push('/dashboard/login');
      return;
    }
    
    // Debug: Log user role
    console.log('User Role:', session?.user?.role);
    console.log('User Email:', session?.user?.email);
    
    if (session?.user?.role === 'ADMIN') {
      setDebugInfo(`Admin detected (${session.user.email}), redirecting to admin dashboard...`);
      router.push('/dashboard/admin');
    } else if (session?.user?.role === 'USER') {
      setDebugInfo(`User detected (${session.user.email}), redirecting to user dashboard...`);
      router.push('/dashboard/user');
    } else {
      setDebugInfo('No role found, redirecting to login...');
      router.push('/dashboard/login');
    }
  }, [session, status, router]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-8">
      <div className="text-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-red-600 mx-auto mb-4"></div>
        <p className="text-lg font-semibold text-gray-800 mb-2">Redirecting to your dashboard...</p>
        <p className="text-sm text-gray-600 mb-4">Please wait a moment</p>
        
        {/* Debug Info */}
        <div className="mt-8 p-4 bg-gray-100 rounded-lg max-w-md text-left">
          <p className="font-semibold text-gray-800">Debug Information:</p>
          <p className="text-sm text-gray-600 mt-1">Status: {status}</p>
          <p className="text-sm text-gray-600">Email: {session?.user?.email || 'Not logged in'}</p>
          <p className="text-sm text-gray-600">Role: {session?.user?.role || 'No role found'}</p>
          <p className="text-sm text-gray-600 mt-2">{debugInfo}</p>
        </div>
        
        {/* Manual Navigation Links */}
        <div className="mt-6 space-x-4">
          <button 
            onClick={() => router.push('/dashboard/admin')}
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded"
          >
            Go to Admin Dashboard
          </button>
          <button 
            onClick={() => router.push('/dashboard/user')}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
          >
            Go to User Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}