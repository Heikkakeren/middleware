// pages/motorcycles.js
import { useEffect } from 'react';
import { useRouter } from 'next/router';

export default function MotorcyclesRedirect() {
  const router = useRouter();
  
  useEffect(() => {
    // Redirect ke halaman user motorcycles yang sudah ada
    router.push('/user/motorcycles');
  }, [router]);
  
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Redirecting to motorcycles page...</p>
      </div>
    </div>
  );
}