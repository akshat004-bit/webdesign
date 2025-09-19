import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { ToastProvider } from './context/ToastContext';
import { ThemeProvider } from './context/ThemeContext';

// Layout Components
import Layout from './components/Layout/Layout';
import ProtectedRoute from './components/Auth/ProtectedRoute';

// Pages
import Home from './pages/Home';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import ForgotPassword from './pages/Auth/ForgotPassword';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import Teams from './pages/Teams';
import CreateTeam from './pages/Teams/CreateTeam';
import JoinTeam from './pages/Teams/JoinTeam';
import TeamDashboard from './pages/Teams/TeamDashboard';
import Themes from './pages/Themes';
import Schedule from './pages/Schedule';
import Leaderboard from './pages/Leaderboard';
import Submissions from './pages/Submissions';
import CreateSubmission from './pages/Submissions/CreateSubmission';
import JudgeDashboard from './pages/Judge/JudgeDashboard';
import AdminDashboard from './pages/Admin/AdminDashboard';
import VerifyEmail from './pages/Auth/VerifyEmail';
import ResetPassword from './pages/Auth/ResetPassword';
import NotFound from './pages/NotFound';

// Error Boundary
import ErrorBoundary from './components/Common/ErrorBoundary';

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <SocketProvider>
            <ToastProvider>
              <Router>
                <div className="min-h-screen bg-white text-gray-900 transition-colors duration-200">
                  <Routes>
                    {/* Public Routes */}
                    <Route path="/" element={<Layout><Home /></Layout>} />
                    <Route path="/login" element={<Layout><Login /></Layout>} />
                    <Route path="/register" element={<Layout><Register /></Layout>} />
                    <Route path="/forgot-password" element={<Layout><ForgotPassword /></Layout>} />
                    <Route path="/verify-email/:token" element={<Layout><VerifyEmail /></Layout>} />
                    <Route path="/reset-password/:token" element={<Layout><ResetPassword /></Layout>} />
                    <Route path="/themes" element={<Layout><Themes /></Layout>} />
                    <Route path="/schedule" element={<Layout><Schedule /></Layout>} />
                    <Route path="/leaderboard" element={<Layout><Leaderboard /></Layout>} />
                    
                    {/* Protected Routes */}
                    <Route 
                      path="/dashboard" 
                      element={
                        <ProtectedRoute>
                          <Layout><Dashboard /></Layout>
                        </ProtectedRoute>
                      } 
                    />
                    <Route 
                      path="/profile" 
                      element={
                        <ProtectedRoute>
                          <Layout><Profile /></Layout>
                        </ProtectedRoute>
                      } 
                    />
                    <Route 
                      path="/teams" 
                      element={
                        <ProtectedRoute>
                          <Layout><Teams /></Layout>
                        </ProtectedRoute>
                      } 
                    />
                    <Route 
                      path="/teams/create" 
                      element={
                        <ProtectedRoute>
                          <Layout><CreateTeam /></Layout>
                        </ProtectedRoute>
                      } 
                    />
                    <Route 
                      path="/teams/join" 
                      element={
                        <ProtectedRoute>
                          <Layout><JoinTeam /></Layout>
                        </ProtectedRoute>
                      } 
                    />
                    <Route 
                      path="/join-team/:teamCode" 
                      element={
                        <ProtectedRoute>
                          <Layout><JoinTeam /></Layout>
                        </ProtectedRoute>
                      } 
                    />
                    <Route 
                      path="/team/:teamId" 
                      element={
                        <ProtectedRoute>
                          <Layout><TeamDashboard /></Layout>
                        </ProtectedRoute>
                      } 
                    />
                    <Route 
                      path="/submissions" 
                      element={
                        <ProtectedRoute>
                          <Layout><Submissions /></Layout>
                        </ProtectedRoute>
                      } 
                    />
                    <Route 
                      path="/submissions/create" 
                      element={
                        <ProtectedRoute>
                          <Layout><CreateSubmission /></Layout>
                        </ProtectedRoute>
                      } 
                    />
                    
                    {/* Judge Routes */}
                    <Route 
                      path="/judge" 
                      element={
                        <ProtectedRoute allowedRoles={['judge', 'admin']}>
                          <Layout><JudgeDashboard /></Layout>
                        </ProtectedRoute>
                      } 
                    />
                    
                    {/* Admin Routes */}
                    <Route 
                      path="/admin" 
                      element={
                        <ProtectedRoute allowedRoles={['admin']}>
                          <Layout><AdminDashboard /></Layout>
                        </ProtectedRoute>
                      } 
                    />
                    
                    {/* 404 Route */}
                    <Route path="*" element={<Layout><NotFound /></Layout>} />
                  </Routes>
                </div>
              </Router>
            </ToastProvider>
          </SocketProvider>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
