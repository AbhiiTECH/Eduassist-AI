import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, FileText, Bot, Eye, Calendar, Sparkles, Filter, Download, Settings, RefreshCw } from 'lucide-react';
import AppLayout from '../layouts/AppLayout';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import Input from '../components/common/Input';
import Modal from '../components/common/Modal';
import DocumentManagerModal from '../components/documents/DocumentManagerModal';
import { useDocuments } from '../context/DocumentContext';
import { useChat } from '../context/ChatContext';

export const DocSearch = () => {
  const navigate = useNavigate();
  const {
    documents,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    categories,
    activeDocModal,
    setActiveDocModal,
    isLoadingDocs,
  } = useDocuments();

  const { createNewChat, sendMessage } = useChat();
  const [isManagerModalOpen, setIsManagerModalOpen] = useState(false);

  const handleAskAI = (doc) => {
    createNewChat();
    const prompt = `Can you explain the key official rules in "${doc.title}"?`;
    setTimeout(() => {
      sendMessage(prompt);
      navigate('/chat');
    }, 150);
  };

  const handleDownload = (doc) => {
    const fileUrl = doc.filename ? `http://127.0.0.1:8000/data/uploads/${doc.filename}` : '#';
    window.open(fileUrl, '_blank');
  };

  return (
    <AppLayout>
      <div className="space-y-8 text-left max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              Institutional Document Knowledge Base
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Search, filter, and inspect official university PDF policies indexed by the EduAssist RAG vector engine.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 border border-blue-200">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{documents.length} Indexed Documents</span>
            </span>

            <Button
              variant="outline"
              size="sm"
              icon={Settings}
              onClick={() => setIsManagerModalOpen(true)}
            >
              Manage RAG Docs
            </Button>
          </div>
        </div>

        {/* Search & Category Filter Controls */}
        <div className="space-y-4">
          <div className="max-w-2xl flex items-center gap-2">
            <div className="flex-1">
              <Input
                id="search-docs"
                type="text"
                placeholder="Search by keyword, regulation title, examination rules..."
                icon={Search}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            {isLoadingDocs && (
              <RefreshCw className="h-4 w-4 text-blue-600 animate-spin shrink-0" />
            )}
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-500 flex items-center gap-1 mr-2">
              <Filter className="h-3.5 w-3.5" />
              Categories:
            </span>
            {categories.map((cat) => {
              const isActive = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-blue-600 text-white font-semibold shadow-xs'
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Document Cards Grid */}
        {documents.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center space-y-3">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
              <Search className="h-6 w-6" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">No matching documents found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              No institutional documents matched your criteria. Try adjusting your search query or category filters.
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
              }}
            >
              Reset Filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {documents.map((doc) => (
              <div
                key={doc.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition-all hover:border-blue-300 hover:shadow-sm group"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Badge variant="primary">{doc.category}</Badge>
                    <span className="text-[10px] font-mono text-slate-400">
                      {doc.fileFormat} • {doc.fileSize}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 leading-snug line-clamp-2 group-hover:text-blue-600 transition-colors">
                    {doc.title}
                  </h3>

                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                    {doc.description}
                  </p>
                </div>

                <div className="pt-6 mt-4 border-t border-slate-100 space-y-4">
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      Updated: {doc.updatedDate}
                    </span>
                    <span>{doc.totalPages} Pages</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      icon={Eye}
                      onClick={() => setActiveDocModal(doc)}
                    >
                      View Details
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      icon={Bot}
                      onClick={() => handleAskAI(doc)}
                    >
                      Ask AI
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* View Document Detail Modal */}
        <Modal
          isOpen={!!activeDocModal}
          onClose={() => setActiveDocModal(null)}
          title={activeDocModal?.title || "Document Details"}
        >
          {activeDocModal && (
            <div className="space-y-4 text-left">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <Badge variant="primary">{activeDocModal.category}</Badge>
                <span className="text-xs text-slate-500 font-mono">
                  {activeDocModal.fileFormat} • {activeDocModal.fileSize} • {activeDocModal.totalPages} Pages
                </span>
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Description</h4>
                <p className="text-sm text-slate-700 leading-relaxed">{activeDocModal.description}</p>
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Issuing Authority</h4>
                <p className="text-sm font-semibold text-slate-900">{activeDocModal.author || "Academic Registrar"}</p>
              </div>

              <div className="rounded-xl bg-slate-50 p-4 border border-slate-200 space-y-2">
                <h4 className="text-xs font-bold text-blue-900 uppercase tracking-wider flex items-center gap-1.5">
                  <FileText className="h-4 w-4 text-blue-600" />
                  Official Vector Index Excerpt
                </h4>
                <p className="text-xs text-slate-700 leading-relaxed font-mono italic">
                  "{activeDocModal.excerpt}"
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                <button
                  onClick={() => handleDownload(activeDocModal)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
                >
                  <Download className="h-4 w-4" />
                  <span>Download Original PDF</span>
                </button>

                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={() => setActiveDocModal(null)}>
                    Close
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    icon={Bot}
                    onClick={() => {
                      const d = activeDocModal;
                      setActiveDocModal(null);
                      handleAskAI(d);
                    }}
                  >
                    Ask AI About This Doc
                  </Button>
                </div>
              </div>
            </div>
          )}
        </Modal>

        {/* Document Manager Modal */}
        <DocumentManagerModal
          isOpen={isManagerModalOpen}
          onClose={() => setIsManagerModalOpen(false)}
        />
      </div>
    </AppLayout>
  );
};

export default DocSearch;
