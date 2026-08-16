import React from 'react';
import Navbar from '../components/common/Navbar';

export const PublicLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar />
      <main className="flex-1">{children}</main>
      <footer className="border-t border-slate-200 bg-white py-8 text-center text-xs text-slate-500">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 EduAssist AI — IBM Generative AI Internship Project. All rights reserved.</p>
          <div className="flex items-center gap-6 text-slate-500">
            <span className="hover:text-slate-900 cursor-pointer">Privacy Policy</span>
            <span className="hover:text-slate-900 cursor-pointer">Academic Guidelines</span>
            <span className="hover:text-slate-900 cursor-pointer">Support Desk</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default PublicLayout;
