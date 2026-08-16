import React, { createContext, useContext, useState, useEffect } from 'react';
import { MOCK_DOCUMENTS } from '../services/mockData';
import { documentApi } from '../services/api';

const DocumentContext = createContext();

export const CATEGORIES = [
  "All",
  "Academic",
  "Examination",
  "Attendance",
  "Fees",
  "Scholarships",
  "Hostel",
  "Regulations"
];

export const DocumentProvider = ({ children }) => {
  const [documents, setDocuments] = useState(MOCK_DOCUMENTS);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeDocModal, setActiveDocModal] = useState(null);
  const [isLoadingDocs, setIsLoadingDocs] = useState(false);
  const [managerError, setManagerError] = useState(null);

  const fetchDocuments = async () => {
    setIsLoadingDocs(true);
    try {
      let res;
      if (searchQuery.trim()) {
        res = await documentApi.searchDocuments(searchQuery, selectedCategory);
      } else {
        res = await documentApi.getDocuments(selectedCategory);
      }

      if (res.data && Array.isArray(res.data) && res.data.length > 0) {
        const formatted = res.data.map(d => ({
          id: d.id,
          title: d.title,
          category: d.category || "Official Doc",
          description: d.description || "Official institutional regulations document.",
          author: "Academic Registrar",
          updatedDate: d.updated_date || "Aug 2026",
          fileSize: d.file_size || "1.2 MB",
          fileFormat: "PDF",
          totalPages: d.total_pages || 1,
          excerpt: d.excerpt || d.description,
          filename: d.filename
        }));
        setDocuments(formatted);
      } else if (!searchQuery.trim() && selectedCategory === 'All') {
        setDocuments(MOCK_DOCUMENTS);
      } else {
        setDocuments([]);
      }
    } catch (e) {
      console.warn("[DocumentContext] Backend docs offline, using local fallback filter:", e.message);
      const filtered = MOCK_DOCUMENTS.filter((doc) => {
        const matchesCategory = selectedCategory === 'All' || doc.category.toLowerCase() === selectedCategory.toLowerCase();
        const matchesQuery =
          doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          doc.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          doc.category.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesQuery;
      });
      setDocuments(filtered);
    } finally {
      setIsLoadingDocs(false);
    }
  };

  const uploadDocument = async (formData) => {
    setManagerError(null);
    try {
      const res = await documentApi.uploadDocument(formData);
      if (res.data) {
        await fetchDocuments();
        return { success: true, data: res.data };
      }
    } catch (err) {
      const errMsg = err?.response?.data?.detail || "Document upload failed.";
      setManagerError(errMsg);
      throw new Error(errMsg);
    }
  };

  const deleteDocument = async (docId) => {
    setManagerError(null);
    try {
      await documentApi.deleteDocument(docId);
      setDocuments(prev => prev.filter(d => d.id !== docId));
      return { success: true };
    } catch (err) {
      const errMsg = err?.response?.data?.detail || "Failed to delete document.";
      setManagerError(errMsg);
      throw new Error(errMsg);
    }
  };

  const reprocessDocument = async (docId) => {
    setManagerError(null);
    try {
      const res = await documentApi.reprocessDocument(docId);
      await fetchDocuments();
      return { success: true, data: res.data };
    } catch (err) {
      const errMsg = err?.response?.data?.detail || "Failed to reprocess document.";
      setManagerError(errMsg);
      throw new Error(errMsg);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchDocuments();
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery, selectedCategory]);

  return (
    <DocumentContext.Provider
      value={{
        documents,
        totalDocs: documents.length,
        searchQuery,
        setSearchQuery,
        selectedCategory,
        setSelectedCategory,
        activeDocModal,
        setActiveDocModal,
        categories: CATEGORIES,
        isLoadingDocs,
        managerError,
        fetchDocuments,
        uploadDocument,
        deleteDocument,
        reprocessDocument,
      }}
    >
      {children}
    </DocumentContext.Provider>
  );
};

export const useDocuments = () => {
  const context = useContext(DocumentContext);
  if (!context) {
    throw new Error('useDocuments must be used within a DocumentProvider');
  }
  return context;
};
