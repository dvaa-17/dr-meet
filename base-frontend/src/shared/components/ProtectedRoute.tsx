import React from 'react';
import { Navigate } from 'react-router-dom';

interface ProtectedRouteProps {
  children: React.ReactElement;
  role: 'doctor' | 'patient' | 'pre-examiner' | 'reception';
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, role }) => {
  const token = localStorage.getItem('dr_meet_token');
  const userStr = localStorage.getItem('dr_meet_user');
  
  if (!token || !userStr || token === 'undefined' || userStr === 'undefined' || token === 'null' || userStr === 'null') {
    // If session is incomplete, redirect to the portal-specific login
    // We stop clearing localStorage here to allow the portal-specific Login page 
    // to attempt a high-fidelity session recovery if the data is just slightly inconsistent.
    const loginPath = `/${role}/login`;
    return <Navigate to={loginPath} replace />;
  }

  try {
    const user = JSON.parse(userStr);
    if (user.role.toLowerCase() !== role.toLowerCase()) {
      // If role mismatch, redirect to appropriate login
      const loginPath = `/${role}/login`;
      return <Navigate to={loginPath} replace />;
    }
  } catch (e) {
    return <Navigate to={`/${role}/login`} replace />;
  }

  return children;
};

export default ProtectedRoute;
