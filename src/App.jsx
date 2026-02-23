import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { ToastProvider } from './context/ToastContext';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import SkillFeed from './pages/SkillFeed';
import JobPage from './pages/JobPage';
import MessagePage from './pages/MessagePage';
import ProfilePage from './pages/ProfilePage';
import AdminDashboard from './pages/AdminDashboard';
import SettingsPage from './pages/SettingsPage';
import VerifyPage from './pages/VerifyPage';
import ContactPage from './pages/ContactPage';
import RecruiterAccessPage from './pages/RecruiterAccessPage';
import TermsPage from './pages/TermsPage';
import PeoplePage from './pages/PeoplePage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import FAQPage from './pages/FAQPage';

import ScrollToTop from './components/ScrollToTop';

function App() {
  return (
    <ToastProvider>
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
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/recruiter-access" element={<RecruiterAccessPage />} />
              <Route path="/terms" element={<TermsPage />} />
              <Route path="/people" element={<PeoplePage />} />
              <Route path="/privacy" element={<PrivacyPolicyPage />} />
              <Route path="/faq" element={<FAQPage />} />
            </Routes>
          </Router>
        </NotificationProvider>
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
