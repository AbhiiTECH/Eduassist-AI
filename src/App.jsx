import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ChatProvider } from './context/ChatContext';
import { DocumentProvider } from './context/DocumentContext';
import { NoticeProvider } from './context/NoticeContext';

import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import AIChat from './pages/AIChat';
import DocSearch from './pages/DocSearch';
import ChatHistory from './pages/ChatHistory';
import Notices from './pages/Notices';
import Profile from './pages/Profile';
import Settings from './pages/Settings';

export default function App() {
  return (
    <AuthProvider>
      <ChatProvider>
        <DocumentProvider>
          <NoticeProvider>
            <Router>
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Landing />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                {/* Authenticated Student Routes */}
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/chat" element={<AIChat />} />
                <Route path="/search" element={<DocSearch />} />
                <Route path="/history" element={<ChatHistory />} />
                <Route path="/notices" element={<Notices />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/settings" element={<Settings />} />

                {/* Fallback route */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Router>
          </NoticeProvider>
        </DocumentProvider>
      </ChatProvider>
    </AuthProvider>
  );
}
