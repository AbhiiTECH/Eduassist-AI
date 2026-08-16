import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bot,
  FileText,
  MessageSquare,
  Bell,
  ArrowRight,
  Search,
  BookOpen,
  Sparkles,
  ChevronRight,
  ShieldCheck
} from 'lucide-react';
import AppLayout from '../layouts/AppLayout';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import { useAuth } from '../context/AuthContext';
import { useChat } from '../context/ChatContext';
import { useDocuments } from '../context/DocumentContext';
import { useNotices } from '../context/NoticeContext';

export const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { sessions, createNewChat, sendMessage } = useChat();
  const { documents } = useDocuments();
  const { notices } = useNotices();

  const handleQuickQuestion = (questionText) => {
    createNewChat();
    setTimeout(() => {
      sendMessage(questionText);
      navigate('/chat');
    }, 100);
  };

  return (
    <AppLayout>
      <div className="space-y-8 text-left">
        {/* Welcome Hero Card */}
        <div className="rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-600 to-indigo-700 p-6 sm:p-8 text-white shadow-xs">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-blue-100 backdrop-blur-xs border border-white/10">
                <Sparkles className="h-3.5 w-3.5" />
                <span>EduAssist AI • Active Student Session</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Welcome back, {user?.fullName || 'Student'}
              </h1>
              <p className="text-sm text-blue-100 leading-relaxed">
                Need answers regarding course regulations, examination weightage, attendance policies, or scholarships? Ask EduAssist AI for instant grounded guidance.
              </p>
            </div>

            <div className="shrink-0 flex items-center gap-3">
              <button
                onClick={() => {
                  createNewChat();
                  navigate('/chat');
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-blue-700 shadow-sm transition-transform hover:scale-105 hover:bg-blue-50"
              >
                <Bot className="h-4 w-4" />
                <span>Ask EduAssist</span>
              </button>
            </div>
          </div>
        </div>

        {/* Quick Actions Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div
            onClick={() => { createNewChat(); navigate('/chat'); }}
            className="group cursor-pointer rounded-xl border border-slate-200 bg-white p-4 transition-all hover:border-blue-300 hover:shadow-sm"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600 border border-blue-100">
                <Bot className="h-5 w-5" />
              </div>
              <ChevronRight className="h-4 w-4 text-slate-400 group-hover:text-blue-600 transition-colors" />
            </div>
            <h3 className="text-sm font-semibold text-slate-900">Start New AI Chat</h3>
            <p className="text-xs text-slate-500 mt-1">Get immediate answers from institutional docs</p>
          </div>

          <div
            onClick={() => navigate('/search')}
            className="group cursor-pointer rounded-xl border border-slate-200 bg-white p-4 transition-all hover:border-blue-300 hover:shadow-sm"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-100">
                <Search className="h-5 w-5" />
              </div>
              <ChevronRight className="h-4 w-4 text-slate-400 group-hover:text-emerald-600 transition-colors" />
            </div>
            <h3 className="text-sm font-semibold text-slate-900">Search Documents</h3>
            <p className="text-xs text-slate-500 mt-1">Browse official PDFs & academic regulations</p>
          </div>

          <div
            onClick={() => navigate('/notices')}
            className="group cursor-pointer rounded-xl border border-slate-200 bg-white p-4 transition-all hover:border-blue-300 hover:shadow-sm"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 text-amber-600 border border-amber-100">
                <Bell className="h-5 w-5" />
              </div>
              <ChevronRight className="h-4 w-4 text-slate-400 group-hover:text-amber-600 transition-colors" />
            </div>
            <h3 className="text-sm font-semibold text-slate-900">Campus Notices</h3>
            <p className="text-xs text-slate-500 mt-1">Check official exam dates & announcements</p>
          </div>

          <div
            onClick={() => navigate('/history')}
            className="group cursor-pointer rounded-xl border border-slate-200 bg-white p-4 transition-all hover:border-blue-300 hover:shadow-sm"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-50 text-purple-600 border border-purple-100">
                <MessageSquare className="h-5 w-5" />
              </div>
              <ChevronRight className="h-4 w-4 text-slate-400 group-hover:text-purple-600 transition-colors" />
            </div>
            <h3 className="text-sm font-semibold text-slate-900">Chat History</h3>
            <p className="text-xs text-slate-500 mt-1">Review saved assistant conversations</p>
          </div>
        </div>

        {/* Main Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Recent Conversations + Documents */}
          <div className="lg:col-span-8 space-y-8">
            {/* Recent Conversations Card */}
            <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Recent Conversations</h2>
                  <p className="text-xs text-slate-500">Your recent AI assistant sessions</p>
                </div>
                <Button variant="ghost" size="sm" onClick={() => navigate('/history')}>
                  View All
                </Button>
              </div>

              <div className="space-y-3">
                {sessions.slice(0, 3).map((session) => (
                  <div
                    key={session.id}
                    onClick={() => navigate('/chat')}
                    className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50/50 p-3.5 hover:bg-slate-100/80 cursor-pointer transition-colors"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
                        <MessageSquare className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-sm font-semibold text-slate-900 truncate">{session.title}</h4>
                        <p className="text-xs text-slate-500 truncate mt-0.5">{session.lastMessage}</p>
                      </div>
                    </div>
                    <span className="text-[11px] font-medium text-slate-400 shrink-0 ml-4">{session.updatedAt}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Knowledge Base Documents */}
            <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Recent Documents Knowledge Base</h2>
                  <p className="text-xs text-slate-500">Official indexed PDFs used for RAG grounding</p>
                </div>
                <Button variant="ghost" size="sm" onClick={() => navigate('/search')}>
                  Browse Knowledge Base
                </Button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {documents.slice(0, 4).map((doc) => (
                  <div
                    key={doc.id}
                    onClick={() => navigate('/search')}
                    className="rounded-lg border border-slate-200 p-4 hover:border-blue-300 hover:shadow-xs transition-all cursor-pointer space-y-2 bg-slate-50/30"
                  >
                    <div className="flex items-center justify-between">
                      <Badge variant="primary">{doc.category}</Badge>
                      <span className="text-[10px] text-slate-400">{doc.fileFormat} • {doc.totalPages} Pages</span>
                    </div>
                    <h4 className="text-sm font-bold text-slate-900 line-clamp-1">{doc.title}</h4>
                    <p className="text-xs text-slate-500 line-clamp-2">{doc.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Latest Notices & Suggested Prompts */}
          <div className="lg:col-span-4 space-y-8">
            {/* Latest Notices */}
            <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Bell className="h-4 w-4 text-amber-600" />
                  <h2 className="text-base font-bold text-slate-900">Latest Notices</h2>
                </div>
                <Button variant="ghost" size="sm" onClick={() => navigate('/notices')}>
                  All Notices
                </Button>
              </div>

              <div className="space-y-3">
                {notices.slice(0, 3).map((notice) => (
                  <div
                    key={notice.id}
                    onClick={() => navigate('/notices')}
                    className="rounded-lg border border-slate-100 bg-slate-50 p-3.5 space-y-1.5 hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-semibold text-slate-500">{notice.date}</span>
                      {notice.isImportant && (
                        <span className="text-[10px] font-bold text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200">
                          Important
                        </span>
                      )}
                    </div>
                    <h4 className="text-xs font-bold text-slate-900 line-clamp-1">{notice.title}</h4>
                    <p className="text-[11px] text-slate-500 line-clamp-2">{notice.description}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Suggested Prompts */}
            <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-6 space-y-3">
              <h3 className="text-xs font-bold text-blue-900 uppercase tracking-wider">Suggested Questions</h3>
              <p className="text-xs text-blue-700">Click any query below to launch instant grounded RAG search:</p>
              <div className="space-y-2">
                {[
                  "What is the minimum attendance requirement?",
                  "When are the semester examinations?",
                  "What are the scholarship requirements?",
                ].map((prompt, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleQuickQuestion(prompt)}
                    className="w-full text-left text-xs font-medium text-slate-800 bg-white p-2.5 rounded-lg border border-blue-200 hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-colors shadow-2xs"
                  >
                    "{prompt}"
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default Dashboard;
