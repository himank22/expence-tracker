import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/src/components/AuthContext';
import { Dashboard } from '@/src/views/Dashboard';
import { GroupDetail } from '@/src/views/GroupDetail';
import { Login } from '@/src/views/Login';
import { Navbar } from '@/src/components/Navbar';
import { AnimatePresence } from 'motion/react';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }
  
  if (!user) {
    return <Navigate to="/login" />;
  }
  
  return <>{children}</>;
};

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-[#F8F9FA] text-slate-900 font-sans selection:bg-indigo-100 italic-serif:font-serif italic-serif:italic">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route
              path="/*"
              element={
                <ProtectedRoute>
                  <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
                    <Navbar />
                    <AnimatePresence mode="wait">
                      <Routes>
                        <Route path="/" element={<Dashboard />} />
                        <Route path="/group/:id" element={<GroupDetail />} />
                        <Route path="*" element={<Navigate to="/" />} />
                      </Routes>
                    </AnimatePresence>
                  </div>
                </ProtectedRoute>
              }
            />
          </Routes>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
