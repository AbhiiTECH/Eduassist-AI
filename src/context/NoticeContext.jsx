import React, { createContext, useContext, useState, useEffect } from 'react';
import { MOCK_NOTICES } from '../services/mockData';
import { noticeApi } from '../services/api';

const NoticeContext = createContext();

export const NOTICE_CATEGORIES = ["All", "Important", "Examination", "Academic", "General"];

export const NoticeProvider = ({ children }) => {
  const [notices, setNotices] = useState(MOCK_NOTICES);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [activeNoticeModal, setActiveNoticeModal] = useState(null);
  const [isLoadingNotices, setIsLoadingNotices] = useState(false);

  const fetchNotices = async () => {
    setIsLoadingNotices(true);
    try {
      const res = await noticeApi.getNotices(selectedCategory);
      if (res.data && Array.isArray(res.data) && res.data.length > 0) {
        const formatted = res.data.map(n => ({
          id: n.id,
          title: n.title,
          description: n.description,
          fullContent: n.fullContent || n.description,
          category: n.category || "General",
          date: n.date || "Aug 2026",
          isImportant: n.isImportant || n.is_important || false,
          issuedBy: n.issuedBy || "Academic Office"
        }));
        setNotices(formatted);
      } else if (selectedCategory === "All") {
        setNotices(MOCK_NOTICES);
      } else {
        setNotices([]);
      }
    } catch (e) {
      console.warn("[NoticeContext] Backend notices offline, using local fallback filter:", e.message);
      const filtered = MOCK_NOTICES.filter((notice) => {
        if (selectedCategory === "All") return true;
        if (selectedCategory === "Important") return notice.isImportant;
        return notice.category.toLowerCase() === selectedCategory.toLowerCase();
      });
      setNotices(filtered);
    } finally {
      setIsLoadingNotices(false);
    }
  };

  useEffect(() => {
    fetchNotices();
  }, [selectedCategory]);

  const displayNotices = notices.filter(n => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      n.title.toLowerCase().includes(q) ||
      n.description.toLowerCase().includes(q) ||
      n.category.toLowerCase().includes(q)
    );
  });

  return (
    <NoticeContext.Provider
      value={{
        notices: displayNotices,
        totalNotices: notices.length,
        searchQuery,
        setSearchQuery,
        selectedCategory,
        setSelectedCategory,
        activeNoticeModal,
        setActiveNoticeModal,
        categories: NOTICE_CATEGORIES,
        isLoadingNotices,
        fetchNotices,
      }}
    >
      {children}
    </NoticeContext.Provider>
  );
};

export const useNotices = () => {
  const context = useContext(NoticeContext);
  if (!context) {
    throw new Error('useNotices must be used within a NoticeProvider');
  }
  return context;
};
