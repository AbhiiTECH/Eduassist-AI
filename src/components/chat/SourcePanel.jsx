import React from 'react';
import { X, FileText, CheckCircle2, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Badge from '../common/Badge';

export const SourcePanel = ({ isOpen, onClose, sources }) => {
  const navigate = useNavigate();

  if (!isOpen || !sources || sources.length === 0) return null;

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-96 bg-white border-l border-slate-200 shadow-2xl flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-blue-600" />
          <h3 className="text-sm font-bold text-slate-900">Grounded Source Citations</h3>
        </div>
        <button
          onClick={onClose}
          className="rounded-lg p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700 transition-colors"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        <p className="text-xs text-slate-500 leading-relaxed">
          The following official institutional documents were retrieved from the FAISS vector database to ground this answer:
        </p>

        {sources.map((src, idx) => {
          const docName = src.document || src.docTitle || "Institutional Document.pdf";
          return (
            <div
              key={idx}
              className="rounded-xl border border-slate-200 p-4 space-y-3 bg-white hover:border-blue-300 transition-colors text-left"
            >
              <div className="flex items-center justify-between">
                <Badge variant="primary">{src.category || 'Official Doc'}</Badge>
                <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3" />
                  {src.matchScore || 'Verified Source'}
                </span>
              </div>

              <div>
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5 break-all">
                  <FileText className="h-4 w-4 text-blue-600 shrink-0" />
                  📄 {docName}
                </h4>
                <p className="text-xs text-blue-700 font-semibold mt-1">Page Number: Page {src.page}</p>
              </div>

              <div className="pt-2 flex items-center justify-between border-t border-slate-100">
                <span className="text-[11px] text-slate-400 font-mono">FAISS Vector Chunk</span>
                <button
                  onClick={() => {
                    onClose();
                    navigate(`/search?query=${encodeURIComponent(docName)}`);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline"
                >
                  <span>Open Document</span>
                  <ExternalLink className="h-3 w-3" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-slate-200 bg-slate-50 text-center">
        <p className="text-[11px] text-slate-500">
          EduAssist RAG Engine v1.0 • FAISS + Gemini Grounded Pipeline
        </p>
      </div>
    </div>
  );
};

export default SourcePanel;
