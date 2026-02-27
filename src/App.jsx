import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { ToastProvider } from './context/ToastContext';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import SkillFeed from './pages/SkillFeed';
import JobPage from './pages/JobPage';
import MessagePage from './pages/MessagePage';
import ProfilePage from './pages/ProfilePage';
import SettingsPage from './pages/SettingsPage';
import VerifyPage from './pages/VerifyPage';
import ContactPage from './pages/ContactPage';
import RecruiterAccessPage from './pages/RecruiterAccessPage';
import TermsPage from './pages/TermsPage';
import PeoplePage from './pages/PeoplePage';
import FAQPage from './pages/FAQPage';
import ScrollToTop from './components/ScrollToTop';
import { AdminAuthProvider } from './context/AdminAuthContext';
import AdminRoute from './components/AdminRoute';
import AdminLayout from './pages/admin/AdminLayout';
import AdminLaunchDashboard from './pages/admin/AdminLaunchDashboard';
import AdminPhase2Dashboard from './pages/admin/AdminPhase2Dashboard';
import AdminContentReview from './pages/admin/AdminContentReview';
import AdminLogin from './pages/admin/AdminLogin';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';

function App() {
  return (
    <ToastProvider>
      <AdminAuthProvider>
        <AuthProvider>
          <NotificationProvider>
            <Router>
              <ScrollToTop />
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/auth" element={<AuthPage />} />
                <Route path="/verify" element={<VerifyPage />} />
                <Route path="/feed" element={<SkillFeed />} />
                <Route path="/jobs" element={<JobPage />} />
                <Route path="/messages" element={<MessagePage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/profile/:id" element={<ProfilePage />} />

                {/* Admin Routes */}
                <Route path="/admin/login" element={<AdminLogin />} />
                <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
                  <Route index element={<Navigate to="/admin/launch" replace />} />
                  <Route path="launch" element={<AdminLaunchDashboard />} />
                  <Route path="phase2" element={<AdminPhase2Dashboard />} />
                  <Route path="videos" element={<AdminContentReview mediaTypeFilter="video" />} />
                  <Route path="audios" element={<AdminContentReview mediaTypeFilter="audio" />} />
                </Route>
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/recruiter-access" element={<RecruiterAccessPage />} />
                <Route path="/terms" element={<TermsPage />} />
                <Route path="/people" element={<PeoplePage />} />
                <Route path="/privacy" element={<PrivacyPolicyPage />} />
                <Route path="/faq" element={<FAQPage />} />
                {/* Catch-all route to handle unknown paths and prevent warnings */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Router>
          </NotificationProvider>
        </AuthProvider>
      </AdminAuthProvider>
    </ToastProvider>
  );
}

export default App;
