import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './hooks/useAuth';
import { ProtectedRoute } from './components/ProtectedRoute';
import Landing from './pages/Landing';
import StudentLogin from './pages/student/Login';
import AdminLogin from './pages/admin/Login';
import ChangePassword from './pages/student/ChangePassword';

import AdminLayout from './layouts/AdminLayout';
import StudentLayout from './layouts/StudentLayout';

import AddStudent from './pages/admin/AddStudent';
import ManualEntry from './pages/admin/ManualEntry';
import UploadData from './pages/admin/UploadData';
import StudentDetail from './pages/admin/StudentDetail';
import Analytics from './pages/admin/Analytics';
import Settings from './pages/admin/Settings';
import SystemStatus from './pages/admin/SystemStatus';

import StudentDashboard from './pages/student/Dashboard';
import AptitudeAnalysis from './pages/student/AptitudeAnalysis';
import ProgrammingProfile from './pages/student/ProgrammingProfile';
import DomainRecommendation from './pages/student/DomainRecommendation';
import ImprovementPlan from './pages/student/ImprovementPlan';

import AdminDashboard from './pages/admin/Dashboard';
import StudentsList from './pages/admin/StudentsList';

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Landing />} />
          <Route path="/student/login" element={<StudentLogin />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          
          {/* Student Routes */}
          <Route 
            path="/student/change-password" 
            element={
              <ProtectedRoute allowedRoles={['student']} requirePasswordChange={false}>
                <ChangePassword />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/student" 
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentLayout />
              </ProtectedRoute>
            } 
          >
            <Route path="dashboard" element={<StudentDashboard />} />
            <Route path="aptitude" element={<AptitudeAnalysis />} />
            <Route path="programming" element={<ProgrammingProfile />} />
            <Route path="domains" element={<DomainRecommendation />} />
            <Route path="improvement" element={<ImprovementPlan />} />
          </Route>
          
          {/* Admin Routes */}
          <Route 
            path="/admin" 
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminLayout />
              </ProtectedRoute>
            } 
          >
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="students" element={<StudentsList />} />
            <Route path="students/new" element={<AddStudent />} />
            <Route path="students/:id" element={<StudentDetail />} />
            <Route path="upload" element={<UploadData />} />
            <Route path="manual-entry" element={<ManualEntry />} />
            <Route path="system-status" element={<SystemStatus />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="settings" element={<Settings />} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}
