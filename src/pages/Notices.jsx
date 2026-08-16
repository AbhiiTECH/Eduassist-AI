import React from 'react';
import { Bell, Calendar, Filter, Eye, AlertCircle, FileText, Search, RefreshCw } from 'lucide-react';
import AppLayout from '../layouts/AppLayout';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import Input from '../components/common/Input';
import Modal from '../components/common/Modal';
import { useNotices } from '../context/NoticeContext';

export const Notices = () => {
  const {
    notices,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    categories,
    activeNoticeModal,
    setActiveNoticeModal,
    isLoadingNotices,
  } = useNotices();

  return (
    <AppLayout>
      <div className="space-y-8 text-left max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Academic Notices & Announcements</h1>
            <p className="text-xs text-slate-500 mt-1">
              Official circulars, examination timetables, and administrative updates stored in PostgreSQL.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 border border-amber-200">
              <Bell className="h-3.5 w-3.5 text-amber-600" />
              <span>Official Notice Board ({notices.length})</span>
            </span>
          </div>
        </div>

        {/* Search & Category Filter Controls */}
        <div className="space-y-4">
          <div className="max-w-md flex items-center gap-2">
            <div className="flex-1">
              <Input
                id="search-notices"
                type="text"
                placeholder="Search notices by title, keyword, or department..."
                icon={Search}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            {isLoadingNotices && (
              <RefreshCw className="h-4 w-4 text-blue-600 animate-spin shrink-0" />
            )}
          </div>

          {/* Category Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-500 flex items-center gap-1 mr-2">
              <Filter className="h-3.5 w-3.5" />
              Filter By:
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

        {/* Notices Cards Grid */}
        {notices.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center space-y-3">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-500">
              <Bell className="h-6 w-6" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">No notices found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              There are no notices matching your search query or selected category.
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
              }}
            >
              Show All Notices
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {notices.map((notice) => (
              <div
                key={notice.id}
                className={`rounded-xl border p-5 transition-all hover:shadow-xs space-y-3 ${
                  notice.isImportant
                    ? 'border-amber-200 bg-amber-50/30 hover:border-amber-300'
                    : 'border-slate-200 bg-white hover:border-blue-300'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge variant={notice.isImportant ? 'warning' : 'primary'}>
                      {notice.category}
                    </Badge>
                    {notice.isImportant && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                        <AlertCircle className="h-3 w-3 text-rose-600" />
                        High Priority / Urgent
                      </span>
                    )}
                  </div>

                  <span className="text-xs text-slate-500 font-mono flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    {notice.date}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-slate-900 leading-snug">
                    {notice.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed mt-1 line-clamp-2">
                    {notice.description}
                  </p>
                </div>

                <div className="pt-2 flex items-center justify-between border-t border-slate-100">
                  <span className="text-[11px] font-medium text-slate-400">
                    Issued by: <strong className="text-slate-700">{notice.issuedBy}</strong>
                  </span>

                  <Button
                    variant="outline"
                    size="sm"
                    icon={Eye}
                    onClick={() => setActiveNoticeModal(notice)}
                  >
                    View Details
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Detailed Notice Modal */}
        <Modal
          isOpen={!!activeNoticeModal}
          onClose={() => setActiveNoticeModal(null)}
          title={activeNoticeModal?.title || "Notice Details"}
        >
          {activeNoticeModal && (
            <div className="space-y-4 text-left">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <Badge variant={activeNoticeModal.isImportant ? 'warning' : 'primary'}>
                  {activeNoticeModal.category}
                </Badge>
                <span className="text-xs text-slate-500 font-mono">
                  Posted: {activeNoticeModal.date}
                </span>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Full Circular Content</h4>
                <div className="rounded-xl bg-slate-50 p-4 border border-slate-200 text-sm text-slate-800 leading-relaxed font-normal">
                  {activeNoticeModal.fullContent}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Issuing Authority</h4>
                <p className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                  <FileText className="h-4 w-4 text-blue-600" />
                  {activeNoticeModal.issuedBy}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end">
                <Button variant="outline" size="sm" onClick={() => setActiveNoticeModal(null)}>
                  Close Notice
                </Button>
              </div>
            </div>
          )}
        </Modal>
      </div>
    </AppLayout>
  );
};

export default Notices;
