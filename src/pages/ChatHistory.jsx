import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageSquare, Trash2, ExternalLink, Calendar, Plus, Edit3, Check, Search } from 'lucide-react';
import AppLayout from '../layouts/AppLayout';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import { useChat } from '../context/ChatContext';

export const ChatHistory = () => {
  const navigate = useNavigate();
  const { sessions, setActiveSessionId, renameSession, deleteSession, createNewChat } = useChat();

  const [searchQuery, setSearchQuery] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');

  const filteredSessions = sessions.filter(s =>
    s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (s.lastMessage && s.lastMessage.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const grouped = {
    Today: filteredSessions.filter((s) => s.group === 'Today' || (!s.group && s.updatedAt?.includes('Today'))),
    Yesterday: filteredSessions.filter((s) => s.group === 'Yesterday'),
    'Previous 7 days': filteredSessions.filter((s) => s.group === 'Previous 7 days'),
    Older: filteredSessions.filter((s) => s.group === 'Older'),
  };

  const handleOpenChat = (sessionId) => {
    setActiveSessionId(sessionId);
    navigate('/chat');
  };

  const handleStartRename = (s) => {
    setEditingId(s.id);
    setEditTitle(s.title);
  };

  const handleSaveRename = (id) => {
    if (editTitle.trim()) {
      renameSession(id, editTitle.trim());
    }
    setEditingId(null);
  };

  return (
    <AppLayout>
      <div className="space-y-8 text-left max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Conversation History</h1>
            <p className="text-xs text-slate-500 mt-1">
              Review, search, rename, and manage your past AI assistant interactions stored in PostgreSQL.
            </p>
          </div>

          <Button
            variant="primary"
            size="sm"
            icon={Plus}
            onClick={() => {
              createNewChat();
              navigate('/chat');
            }}
          >
            Start New Chat
          </Button>
        </div>

        {/* Search Input */}
        <div className="max-w-md">
          <Input
            id="search-history"
            type="text"
            placeholder="Search conversation titles or messages..."
            icon={Search}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* List of Grouped Sessions */}
        {sessions.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center space-y-3">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <MessageSquare className="h-6 w-6" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">No conversation history</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              You haven't started any AI assistant conversations yet.
            </p>
            <Button
              variant="primary"
              size="sm"
              icon={Plus}
              onClick={() => {
                createNewChat();
                navigate('/chat');
              }}
            >
              Start New Chat
            </Button>
          </div>
        ) : (
          <div className="space-y-8">
            {Object.entries(grouped).map(([groupName, list]) => {
              if (list.length === 0) return null;
              return (
                <div key={groupName} className="space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 pb-1.5 flex items-center gap-2">
                    <Calendar className="h-3.5 w-3.5 text-blue-600" />
                    {groupName}
                  </h3>

                  <div className="space-y-2.5">
                    {list.map((session) => {
                      const isEditing = editingId === session.id;
                      return (
                        <div
                          key={session.id}
                          className="group flex flex-col sm:flex-row sm:items-center justify-between rounded-xl border border-slate-200 bg-white p-4 transition-all hover:border-blue-300 hover:shadow-xs gap-4"
                        >
                          <div className="flex items-start gap-3.5 min-w-0 flex-1">
                            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 border border-blue-100">
                              <MessageSquare className="h-4.5 w-4.5" />
                            </div>
                            <div className="min-w-0 space-y-1 flex-1">
                              {isEditing ? (
                                <div className="flex items-center gap-2 max-w-md">
                                  <input
                                    type="text"
                                    value={editTitle}
                                    onChange={(e) => setEditTitle(e.target.value)}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter') handleSaveRename(session.id);
                                      if (e.key === 'Escape') setEditingId(null);
                                    }}
                                    className="w-full rounded border border-blue-400 bg-white px-2 py-1 text-xs font-bold text-slate-900 focus:outline-none"
                                    autoFocus
                                  />
                                  <button
                                    onClick={() => handleSaveRename(session.id)}
                                    className="rounded p-1 text-emerald-600 hover:bg-emerald-50"
                                    title="Save Title"
                                  >
                                    <Check className="h-4 w-4" />
                                  </button>
                                </div>
                              ) : (
                                <div className="flex items-center gap-2">
                                  <h4 className="text-sm font-bold text-slate-900 truncate">
                                    {session.title}
                                  </h4>
                                  <button
                                    onClick={() => handleStartRename(session)}
                                    className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-blue-600 transition-opacity p-1"
                                    title="Rename Conversation"
                                  >
                                    <Edit3 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              )}

                              <p className="text-xs text-slate-500 line-clamp-1">
                                {session.lastMessage}
                              </p>
                              <span className="text-[10px] text-slate-400 font-mono">
                                {session.updatedAt} • {session.messagesCount || 2} Messages
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                            <Button
                              variant="outline"
                              size="sm"
                              icon={ExternalLink}
                              onClick={() => handleOpenChat(session.id)}
                            >
                              Open Chat
                            </Button>
                            <button
                              onClick={() => deleteSession(session.id)}
                              className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                              title="Delete Conversation"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default ChatHistory;
