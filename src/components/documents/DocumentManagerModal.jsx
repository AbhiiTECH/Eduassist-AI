import React, { useState } from 'react';
import { Upload, Trash2, RefreshCw, AlertCircle, FileText, CheckCircle2, ShieldAlert } from 'lucide-react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import Input from '../common/Input';
import Badge from '../common/Badge';
import { useDocuments } from '../../context/DocumentContext';

export const DocumentManagerModal = ({ isOpen, onClose }) => {
  const { documents, uploadDocument, deleteDocument, reprocessDocument, managerError } = useDocuments();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Academic');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState(null);

  const [isUploading, setIsUploading] = useState(false);
  const [processingDocId, setProcessingDocId] = useState(null);
  const [actionSuccess, setActionSuccess] = useState(null);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const selected = e.target.files[0];
      if (selected.type !== 'application/pdf' && !selected.name.endsWith('.pdf')) {
        alert("Only PDF files are supported for RAG indexing.");
        return;
      }
      setFile(selected);
      if (!title) {
        const cleanName = selected.name.replace(/\.pdf$/i, '').replace(/[-_]/g, ' ');
        setTitle(cleanName);
      }
    }
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      alert("Please select a PDF document to upload.");
      return;
    }

    setIsUploading(true);
    setActionSuccess(null);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', title);
    formData.append('category', category);
    formData.append('description', description || `${title} official institutional policy document.`);

    try {
      await uploadDocument(formData);
      setActionSuccess(`Successfully uploaded and indexed '${title}' into FAISS!`);
      setTitle('');
      setDescription('');
      setFile(null);
    } catch (err) {
      console.error("[DocumentManager] Upload failed:", err);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (docId, docTitle) => {
    if (!window.confirm(`Are you sure you want to delete '${docTitle}'? This will delete DB metadata, physical file, and FAISS vectors.`)) {
      return;
    }
    setProcessingDocId(docId);
    setActionSuccess(null);
    try {
      await deleteDocument(docId);
      setActionSuccess(`Deleted '${docTitle}' and unindexed vectors cleanly.`);
    } catch (err) {
      console.error("[DocumentManager] Delete failed:", err);
    } finally {
      setProcessingDocId(null);
    }
  };

  const handleReprocess = async (docId, docTitle) => {
    setProcessingDocId(docId);
    setActionSuccess(null);
    try {
      await reprocessDocument(docId);
      setActionSuccess(`Reprocessed embeddings & FAISS index for '${docTitle}'!`);
    } catch (err) {
      console.error("[DocumentManager] Reprocess failed:", err);
    } finally {
      setProcessingDocId(null);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="RAG Institutional Document Management"
    >
      <div className="space-y-6 text-left max-w-2xl">
        {/* Error Alert */}
        {managerError && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 flex items-center gap-2.5 text-xs text-rose-800 font-semibold">
            <ShieldAlert className="h-4 w-4 text-rose-600 shrink-0" />
            <span>{managerError}</span>
          </div>
        )}

        {/* Success Alert */}
        {actionSuccess && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 flex items-center gap-2.5 text-xs text-emerald-800 font-semibold">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>{actionSuccess}</span>
          </div>
        )}

        {/* 1. PDF Upload Section */}
        <div className="rounded-xl border border-blue-200 bg-blue-50/40 p-4 space-y-4">
          <div className="flex items-center justify-between border-b border-blue-200/60 pb-2">
            <h3 className="text-xs font-bold text-blue-900 uppercase tracking-wider flex items-center gap-1.5">
              <Upload className="h-4 w-4 text-blue-600" />
              Upload New Institutional PDF
            </h3>
            <span className="text-[10px] font-mono text-blue-700 font-semibold">Protected Manager Pipeline</span>
          </div>

          <form onSubmit={handleUploadSubmit} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Document Title"
                id="doc-title"
                type="text"
                placeholder="e.g. Academic Examination Regulations 2026"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-blue-500 focus:outline-none"
                >
                  <option value="Academic">Academic</option>
                  <option value="Examination">Examination</option>
                  <option value="Attendance">Attendance</option>
                  <option value="Fees">Fees</option>
                  <option value="Scholarships">Scholarships</option>
                  <option value="Hostel">Hostel</option>
                  <option value="Regulations">Regulations</option>
                </select>
              </div>
            </div>

            <Input
              label="Short Description"
              id="doc-desc"
              type="text"
              placeholder="Brief summary of policies contained..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />

            <div className="flex items-center gap-3">
              <label className="flex-1 cursor-pointer rounded-lg border border-dashed border-slate-300 bg-white px-3 py-2 text-xs text-slate-600 hover:border-blue-500 transition-colors flex items-center gap-2">
                <FileText className="h-4 w-4 text-blue-600" />
                <span className="truncate">{file ? file.name : "Choose PDF File..."}</span>
                <input type="file" accept=".pdf" onChange={handleFileChange} className="hidden" />
              </label>

              <Button
                type="submit"
                variant="primary"
                size="sm"
                icon={isUploading ? RefreshCw : Upload}
                disabled={isUploading}
              >
                {isUploading ? "Ingesting..." : "Upload & Index"}
              </Button>
            </div>
          </form>
        </div>

        {/* 2. Manage Uploaded Documents Table */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Indexed Institutional Documents ({documents.length})
          </h3>

          <div className="max-h-64 overflow-y-auto rounded-xl border border-slate-200 divide-y divide-slate-100 bg-white">
            {documents.map((doc) => {
              const isProcessing = processingDocId === doc.id;
              return (
                <div key={doc.id} className="p-3 flex items-center justify-between gap-3 text-xs">
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 truncate">{doc.title}</span>
                      <Badge variant="primary">{doc.category}</Badge>
                    </div>
                    <p className="text-[11px] text-slate-400 font-mono">
                      {doc.filename || doc.title} • {doc.fileSize} • {doc.totalPages} Pages
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => handleReprocess(doc.id, doc.title)}
                      disabled={isProcessing}
                      className="rounded p-1.5 text-slate-500 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                      title="Reprocess Vectors"
                    >
                      <RefreshCw className={`h-3.5 w-3.5 ${isProcessing ? 'animate-spin' : ''}`} />
                    </button>

                    <button
                      onClick={() => handleDelete(doc.id, doc.title)}
                      disabled={isProcessing}
                      className="rounded p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                      title="Delete Document"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 flex justify-end">
          <Button variant="outline" size="sm" onClick={onClose}>
            Close Interface
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default DocumentManagerModal;
