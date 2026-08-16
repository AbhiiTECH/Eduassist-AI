import React, { useState } from 'react';
import { Plus, MessageSquare, Trash2, Edit3, Check, X, Search } from 'lucide-react';
import Button from '../common/Button';

export const ChatSidebar = ({
  sessions,
  activeSessionId,
  onSelectSession,
  onNewChat,
  onRenameSession,
  onDeleteSession,
}) => {
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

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

  const handleStartRename = (s, e) => {
    e.stopPropagation();
    setEditingId(s.id);
    setEditTitle(s.title);
  };

  const handleSaveRename = (id, e) => {
    e.stopPropagation();
    if (editTitle.trim()) {
      onRenameSession(id, editTitle.trim());
    }
    setEditingId(null);
  };

  return (
    <div className="flex h-full w-64 flex-col border-r border-slate-200 bg-slate-50/50 p-3 space-y-3">
      {/* New Chat Button */}
      <Button
        variant="primary"
        fullWidth
        icon={Plus}
        onClick={onNewChat}
        className="justify-start shadow-2xs"
      >
        New Chat
      </Button>

      {/* Search Input */}
      <div className="relative">
        <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
        <input
          type="text"
          placeholder="Search chats..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-2.5 text-xs text-slate-800 placeholder-slate-400 focus:border-blue-500 focus:outline-none"
        />
      </div>

      {/* Sessions Group List */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-1 text-left">
        {Object.entries(grouped).map(([groupName, list]) => {
          if (list.length === 0) return null;
          return (
            <div key={groupName} className="space-y-1">
              <h4 className="px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {groupName}
              </h4>
              <div className="space-y-0.5">
                {list.map((s) => {
                  const isActive = s.id === activeSessionId;
                  const isEditing = editingId === s.id;

                  return (
                    <div
                      key={s.id}
                      onClick={() => onSelectSession(s.id)}
                      className={`group relative flex items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-white text-blue-700 shadow-xs border border-slate-200/80 font-semibold'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0 pr-12">
                        <MessageSquare className={`h-3.5 w-3.5 shrink-0 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                        {isEditing ? (
                          <input
                            type="text"
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            onClick={(e) => e.stopPropagation()}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleSaveRename(s.id, e);
                              if (e.key === 'Escape') setEditingId(null);
                            }}
                            className="w-full rounded border border-blue-400 bg-white px-1 py-0.5 text-xs font-normal focus:outline-none"
                            autoFocus
                          />
                        ) : (
                          <span className="truncate">{s.title}</span>
                        )}
                      </div>

                      {/* Action Buttons */}
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                        {isEditing ? (
                          <button
                            onClick={(e) => handleSaveRename(s.id, e)}
                            className="text-emerald-600 hover:text-emerald-700 p-0.5"
                            title="Save Title"
                          >
                            <Check className="h-3 w-3" />
                          </button>
                        ) : (
                          <>
                            <button
                              onClick={(e) => handleStartRename(s, e)}
                              className="text-slate-400 hover:text-blue-600 p-0.5"
                              title="Rename Chat"
                            >
                              <Edit3 className="h-3 w-3" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onDeleteSession(s.id);
                              }}
                              className="text-slate-400 hover:text-rose-600 p-0.5"
                              title="Delete Chat"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ChatSidebar;
