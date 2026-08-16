import React, { useRef, useEffect } from 'react';
import AppLayout from '../layouts/AppLayout';
import ChatSidebar from '../components/chat/ChatSidebar';
import ChatMessage from '../components/chat/ChatMessage';
import ChatInput from '../components/chat/ChatInput';
import SuggestedQuestions from '../components/chat/SuggestedQuestions';
import SourcePanel from '../components/chat/SourcePanel';
import { useChat } from '../context/ChatContext';
import { Bot, PanelLeftClose, PanelLeftOpen, FileText } from 'lucide-react';

export const AIChat = () => {
  const {
    sessions,
    activeSessionId,
    setActiveSessionId,
    activeMessages,
    isLoading,
    createNewChat,
    deleteSession,
    clearCurrentChat,
    sendMessage,
    regenerateResponse,
    activeSources,
    isSourcePanelOpen,
    setIsSourcePanelOpen,
    openSourceModal,
    suggestedQuestions,
  } = useChat();

  const [showSidebar, setShowSidebar] = React.useState(true);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [activeMessages, isLoading]);

  return (
    <AppLayout>
      <div className="flex h-[calc(100vh-6.5rem)] rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs relative">
        {/* Chat History Inner Sidebar */}
        {showSidebar && (
          <div className="hidden md:block">
            <ChatSidebar
              sessions={sessions}
              activeSessionId={activeSessionId}
              onSelectSession={setActiveSessionId}
              onNewChat={createNewChat}
              onDeleteSession={deleteSession}
            />
          </div>
        )}

        {/* Main Conversation Window */}
        <div className="flex flex-1 flex-col min-w-0 bg-white">
          {/* Top Bar for Chat Controls */}
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 bg-slate-50/60">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowSidebar(!showSidebar)}
                className="hidden md:flex rounded-lg p-1.5 text-slate-500 hover:bg-slate-200 hover:text-slate-800 transition-colors"
                title="Toggle History Sidebar"
              >
                {showSidebar ? <PanelLeftClose className="h-4 w-4" /> : <PanelLeftOpen className="h-4 w-4" />}
              </button>
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></div>
                <span className="text-xs font-bold text-slate-900">
                  EduAssist RAG Engine Active
                </span>
              </div>
            </div>

            {activeSources && activeSources.length > 0 && (
              <button
                onClick={() => setIsSourcePanelOpen(!isSourcePanelOpen)}
                className="flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-100 transition-colors"
              >
                <FileText className="h-3.5 w-3.5" />
                <span>{activeSources.length} Source Citations</span>
              </button>
            )}
          </div>

          {/* Messages Container */}
          <div className="flex-1 overflow-y-auto">
            {activeMessages.length === 1 && activeMessages[0].id === 'msg-1' ? (
              <div className="space-y-4">
                <ChatMessage
                  message={activeMessages[0]}
                  isLast={false}
                  onOpenSources={openSourceModal}
                />
                <SuggestedQuestions
                  questions={suggestedQuestions}
                  onSelectQuestion={sendMessage}
                />
              </div>
            ) : (
              <div>
                {activeMessages.map((msg, index) => (
                  <ChatMessage
                    key={msg.id || index}
                    message={msg}
                    isLast={index === activeMessages.length - 1}
                    onRegenerate={regenerateResponse}
                    onOpenSources={openSourceModal}
                  />
                ))}

                {/* Loading / Typing Indicator */}
                {isLoading && (
                  <div className="py-5 px-4 sm:px-6 bg-slate-50/70 border-b border-slate-100">
                    <div className="mx-auto max-w-4xl flex gap-4 text-left items-center">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white shadow-xs">
                        <Bot className="h-4.5 w-4.5" />
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                        <div className="h-2 w-2 rounded-full bg-blue-600 animate-bounce"></div>
                        <div className="h-2 w-2 rounded-full bg-blue-600 animate-bounce [animation-delay:0.2s]"></div>
                        <div className="h-2 w-2 rounded-full bg-blue-600 animate-bounce [animation-delay:0.4s]"></div>
                        <span className="ml-2 text-slate-600">Retrieving FAISS embeddings & grounding response...</span>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>

          {/* Chat Input Field */}
          <ChatInput
            onSendMessage={sendMessage}
            isLoading={isLoading}
            onClearChat={clearCurrentChat}
          />
        </div>

        {/* Source Citations Drawer Panel */}
        <SourcePanel
          isOpen={isSourcePanelOpen}
          onClose={() => setIsSourcePanelOpen(false)}
          sources={activeSources}
        />
      </div>
    </AppLayout>
  );
};

export default AIChat;
