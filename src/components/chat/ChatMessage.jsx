import React, { useState } from 'react';
import { Bot, User, Copy, Check, RefreshCw, FileText, AlertTriangle, ShieldCheck } from 'lucide-react';

export const ChatMessage = ({ message, isLast, onRegenerate, onOpenSources }) => {
  const [copied, setCopied] = useState(false);
  const isUser = message.sender === 'user';

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`py-5 px-4 sm:px-6 border-b border-slate-100 ${isUser ? 'bg-white' : 'bg-slate-50/70'}`}>
      <div className="mx-auto max-w-4xl flex gap-4 text-left">
        {/* Avatar */}
        <div className="shrink-0">
          {isUser ? (
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-800 text-white font-semibold text-xs">
              <User className="h-4 w-4" />
            </div>
          ) : (
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white font-semibold text-xs shadow-xs">
              <Bot className="h-4.5 w-4.5" />
            </div>
          )}
        </div>

        {/* Message Content */}
        <div className="flex-1 min-w-0 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-900">
              {isUser ? 'You' : 'EduAssist AI'}
            </span>
            <span className="text-[10px] text-slate-400 font-mono">{message.timestamp}</span>
          </div>

          {/* Fallback Warning Badge */}
          {message.isFallback && (
            <div className="rounded-lg bg-amber-50 border border-amber-200 p-2.5 flex items-center gap-2 text-xs text-amber-800 font-medium">
              <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
              <span>Information not found in official institutional documents.</span>
            </div>
          )}

          {/* Text Content */}
          <div className="text-sm text-slate-800 leading-relaxed whitespace-pre-line font-normal space-y-2">
            {message.content}
          </div>

          {/* Sources Citation Section */}
          {!isUser && message.sources && message.sources.length > 0 && (
            <div className="pt-2 border-t border-slate-200/60 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-blue-600" />
                  Sources:
                </span>
                <button
                  onClick={() => onOpenSources(message.sources)}
                  className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline"
                >
                  View Details
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {message.sources.map((src, idx) => (
                  <button
                    key={idx}
                    onClick={() => onOpenSources(message.sources)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-blue-300 hover:bg-blue-50 transition-colors shadow-2xs"
                  >
                    <FileText className="h-3.5 w-3.5 text-blue-600" />
                    <span>📄 {src.document || src.docTitle}</span>
                    <span className="text-blue-700 font-semibold">(Page {src.page})</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Action Toolbar for AI message */}
          {!isUser && (
            <div className="pt-2 flex items-center gap-3 text-xs text-slate-500">
              <button
                onClick={handleCopy}
                className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-900 transition-colors"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>

              {isLast && (
                <button
                  onClick={onRegenerate}
                  className="inline-flex items-center gap-1 text-slate-500 hover:text-blue-600 transition-colors"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Regenerate</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;
