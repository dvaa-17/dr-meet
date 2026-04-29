import React from 'react';
import { Link } from 'react-router-dom';

const NotFound: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-4">
      <div className="text-center space-y-6">
        <h1 className="text-9xl font-extrabold text-[#FF9933] opacity-20">404</h1>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Page Not Found</h2>
          <p className="text-gray-600 mb-8">The page you are looking for doesn't exist or has been moved.</p>
          <Link to="/" className="inline-flex items-center justify-center px-6 py-3 bg-[#FF9933] text-white font-semibold rounded-lg hover:bg-[#E68A2E] transition-colors">
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
