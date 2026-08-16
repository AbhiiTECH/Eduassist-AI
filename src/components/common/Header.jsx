import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Menu, Bot, Search } from 'lucide-react';
import Button from './Button';
import { useAuth } from '../../context/AuthContext';

export const Header = ({ onOpenMobileMenu }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const getPageTitle = () => {
    switch (location.pathname) {
      case '/dashboard':
        return 'Student Dashboard';
      case '/chat':
        return 'AI Chatbot Support';
      case '/search':
        return 'Document Knowledge Base';
      case '/history':
        return 'Conversation History';
      case '/notices':
        return 'Academic Notices & Announcements';
      case '/profile':
        return 'Student Profile';
      case '/settings':
        return 'Account & App Settings';
      default:
        return 'EduAssist AI';
    }
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 w-full items-center justify-between border-b border-slate-200 bg-white/90 px-4 sm:px-6 backdrop-blur-md">
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileMenu}
          className="lg:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-base font-bold text-slate-900 leading-none sm:text-lg">
            {getPageTitle()}
          </h1>
          <p className="text-[11px] font-medium text-slate-500 hidden sm:block mt-0.5">
            Grounded AI support for {user?.department || 'Student Services'}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {location.pathname !== '/chat' && (
          <Button
            variant="primary"
            size="sm"
            icon={Bot}
            onClick={() => navigate('/chat')}
          >
            Ask EduAssist
          </Button>
        )}
        <div className="flex items-center gap-2 border-l border-slate-200 pl-3">
          <img
            src={user?.avatarUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150"}
            alt={user?.fullName}
            className="w-8 h-8 rounded-full border border-slate-200 object-cover"
          />
        </div>
      </div>
    </header>
  );
};

export default Header;
