import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';

import Login from './pages/Login';
import CommandCenter from './pages/CommandCenter';
import EmployeeProfile from './pages/EmployeeProfile';
import MyAttendance from './pages/MyAttendance';
import MyLeaves from './pages/MyLeaves';
import { Loader2 } from 'lucide-react';

function IndexRedirect() {
  const { isAuthenticated, isHR, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-slate-400 space-y-4">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
        <p className="text-sm font-medium">Loading Dayflow...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return isHR ? <Navigate to="/command-center" replace /> : <Navigate to="/profile" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Public Login */}
        <Route path="/login" element={<Login />} />

        {/* Index Root Redirect */}
        <Route path="/" element={<IndexRedirect />} />

        {/* Protected HR Command Center */}
        <Route
          path="/command-center"
          element={
            <ProtectedRoute requireHR={true}>
              <CommandCenter />
            </ProtectedRoute>
          }
        />

        {/* Protected Employee Pages */}
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <EmployeeProfile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-attendance"
          element={
            <ProtectedRoute>
              <MyAttendance />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-leaves"
          element={
            <ProtectedRoute>
              <MyLeaves />
            </ProtectedRoute>
          }
        />

        {/* Fallback Catch-All */}
        <Route path="*" element={<IndexRedirect />} />
      </Routes>
    </AuthProvider>
  );
}
