import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, ShieldCheck, Trash2 } from 'lucide-react';

export const ChatInput = ({ onSendMessage, isLoading, onClearChat }) => {
  const [text, setText] = useState('');
  const textareaRef = useRef(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [text]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (text.trim() && !isLoading) {
      onSendMessage(text.trim());
      setText('');
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="border-t border-slate-200 bg-white p-4">
      <div className="mx-auto max-w-4xl space-y-2">
        <form onSubmit={handleSubmit} className="relative rounded-xl border border-slate-300 bg-white shadow-xs focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500">
          <textarea
            ref={textareaRef}
            rows={1}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask anything regarding academic regulations, attendance, exam schedules..."
            className="w-full resize-none bg-transparent py-3 pl-4 pr-12 text-sm text-slate-900 placeholder-slate-400 focus:outline-none max-h-32"
          />
          <div className="absolute right-2 bottom-2 flex items-center gap-1">
            <button
              type="submit"
              disabled={!text.trim() || isLoading}
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white transition-colors hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </form>

        <div className="flex items-center justify-between text-[11px] text-slate-400 px-1">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-blue-600" />
            <span>EduAssist AI answers strictly based on official university PDFs</span>
          </div>
          <button
            onClick={onClearChat}
            className="flex items-center gap-1 hover:text-rose-600 transition-colors"
          >
            <Trash2 className="h-3 w-3" />
            <span>Clear Conversation</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatInput;
