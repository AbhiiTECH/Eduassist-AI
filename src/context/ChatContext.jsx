import React, { createContext, useContext, useState, useEffect } from 'react';
import { MOCK_CHAT_HISTORIES, MOCK_RAG_RESPONSES, MOCK_OUT_OF_DOMAIN_RESPONSE } from '../services/mockData';
import { chatApi } from '../services/api';

const ChatContext = createContext();

export const SUGGESTED_QUESTIONS = [
  "What is the minimum attendance requirement?",
  "What time do hostel main gates close?",
  "What is the condonation policy for medical leave?",
  "What are the scholarship CGPA requirements?",
  "What is the fee for answer script re-checking?",
];

const INITIAL_WELCOME = {
  id: "msg-welcome",
  sender: "assistant",
  content: "Welcome to **EduAssist AI**! I am your student support assistant, grounded strictly in official institutional documents.\n\nHow can I help you today with academic regulations, examination schedules, hostel guidelines, or scholarship rules?",
  sources: [],
  timestamp: "10:00 AM",
};

export const ChatProvider = ({ children }) => {
  const [sessions, setSessions] = useState(MOCK_CHAT_HISTORIES);
  const [activeSessionId, setActiveSessionId] = useState(MOCK_CHAT_HISTORIES[0]?.id || "session-1");
  const [messagesMap, setMessagesMap] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [errorState, setErrorState] = useState(null);
  const [activeSources, setActiveSources] = useState(null);
  const [isSourcePanelOpen, setIsSourcePanelOpen] = useState(false);

  // Fetch real chat sessions from FastAPI backend
  const refreshSessions = async () => {
    try {
      const res = await chatApi.getSessions();
      if (res.data && Array.isArray(res.data) && res.data.length > 0) {
        setSessions(res.data);
        if (!res.data.some(s => s.id === activeSessionId)) {
          setActiveSessionId(res.data[0].id);
        }
      }
    } catch (e) {
      console.warn("[ChatContext] Backend sessions offline, using local sessions:", e.message);
    }
  };

  // Fetch real chat messages when active session changes
  const fetchMessagesForSession = async (sessionId) => {
    if (!sessionId) return;
    try {
      const res = await chatApi.getMessages(sessionId);
      if (res.data && Array.isArray(res.data)) {
        const formattedMsgs = res.data.map(m => ({
          id: m.id,
          sender: m.sender || (m.role === 'user' ? 'user' : 'assistant'),
          content: m.content,
          sources: m.sources || [],
          isFallback: m.is_fallback || false,
          timestamp: m.timestamp || '10:00 AM'
        }));
        setMessagesMap(prev => ({
          ...prev,
          [sessionId]: formattedMsgs.length > 0 ? formattedMsgs : [INITIAL_WELCOME]
        }));
      }
    } catch (e) {
      console.warn(`[ChatContext] Backend messages offline for ${sessionId}:`, e.message);
    }
  };

  useEffect(() => {
    refreshSessions();
  }, []);

  useEffect(() => {
    if (activeSessionId) {
      fetchMessagesForSession(activeSessionId);
    }
  }, [activeSessionId]);

  const activeMessages = messagesMap[activeSessionId] || [INITIAL_WELCOME];

  const createNewChat = async () => {
    setErrorState(null);
    try {
      const res = await chatApi.createSession("New Conversation");
      if (res.data && res.data.id) {
        const newSession = res.data;
        setSessions(prev => [newSession, ...prev]);
        setActiveSessionId(newSession.id);
        setMessagesMap(prev => ({
          ...prev,
          [newSession.id]: [INITIAL_WELCOME]
        }));
        setActiveSources(null);
        setIsSourcePanelOpen(false);
        return;
      }
    } catch (e) {
      console.warn("[ChatContext] Create session backend offline, creating local session:", e.message);
    }

    const newId = `session-${Date.now()}`;
    const newSession = {
      id: newId,
      title: "New Conversation",
      lastMessage: "Conversation started",
      updatedAt: "Just now",
      group: "Today",
      messagesCount: 1,
    };
    setSessions((prev) => [newSession, ...prev]);
    setMessagesMap((prev) => ({
      ...prev,
      [newId]: [INITIAL_WELCOME],
    }));
    setActiveSessionId(newId);
    setActiveSources(null);
    setIsSourcePanelOpen(false);
  };

  const renameSession = async (sessionId, newTitle) => {
    if (!newTitle || !newTitle.trim()) return;
    try {
      await chatApi.renameSession(sessionId, newTitle.trim());
    } catch (e) {
      console.warn(`[ChatContext] Rename backend error for ${sessionId}:`, e.message);
    }

    setSessions(prev =>
      prev.map(s => s.id === sessionId ? { ...s, title: newTitle.trim() } : s)
    );
  };

  const deleteSession = async (sessionId) => {
    try {
      await chatApi.deleteSession(sessionId);
    } catch (e) {
      console.warn(`[ChatContext] Delete session backend error for ${sessionId}:`, e.message);
    }

    setSessions((prev) => prev.filter((s) => s.id !== sessionId));
    setMessagesMap((prev) => {
      const copy = { ...prev };
      delete copy[sessionId];
      return copy;
    });

    if (activeSessionId === sessionId) {
      const remaining = sessions.filter((s) => s.id !== sessionId);
      if (remaining.length > 0) {
        setActiveSessionId(remaining[0].id);
      } else {
        createNewChat();
      }
    }
  };

  const clearCurrentChat = () => {
    setMessagesMap((prev) => ({
      ...prev,
      [activeSessionId]: [INITIAL_WELCOME],
    }));
    setActiveSources(null);
  };

  const sendMessage = async (queryText) => {
    if (!queryText || !queryText.trim() || isLoading) return;
    setErrorState(null);

    const text = queryText.trim();
    const tempUserMsg = {
      id: `user-msg-${Date.now()}`,
      sender: "user",
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessagesMap((prev) => ({
      ...prev,
      [activeSessionId]: [...(prev[activeSessionId] || []), tempUserMsg],
    }));

    setIsLoading(true);

    try {
      const res = await chatApi.query(text, activeSessionId);
      if (res.data) {
        const ragData = res.data;
        const realSessionId = ragData.session_id || activeSessionId;

        const aiMsg = {
          id: ragData.message_id || `ai-msg-${Date.now()}`,
          sender: "assistant",
          content: ragData.answer,
          sources: ragData.sources || [],
          isFallback: ragData.is_fallback || false,
          timestamp: ragData.timestamp || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };

        setMessagesMap((prev) => ({
          ...prev,
          [realSessionId]: [...(prev[realSessionId] || []), aiMsg],
        }));

        if (realSessionId !== activeSessionId) {
          setActiveSessionId(realSessionId);
        }

        setSessions((prev) =>
          prev.map((s) => {
            if (s.id === realSessionId || s.id === activeSessionId) {
              const newTitle = s.title === "New Conversation" ? text.slice(0, 45) + (text.length > 45 ? "..." : "") : s.title;
              return {
                ...s,
                id: realSessionId,
                title: newTitle,
                lastMessage: ragData.answer.slice(0, 60) + "...",
                updatedAt: "Just now",
              };
            }
            return s;
          })
        );
      }
    } catch (error) {
      console.warn("[ChatContext] Backend query error, using local RAG fallback:", error?.response?.data || error.message);
      setErrorState(error?.response?.data?.detail || "Network connection issue. Displaying local fallback context.");

      const lowerQuery = text.toLowerCase();
      let matched = MOCK_RAG_RESPONSES.find((item) =>
        item.keywords.some((kw) => lowerQuery.includes(kw))
      );
      const responseObj = matched || MOCK_OUT_OF_DOMAIN_RESPONSE;

      const aiMsg = {
        id: `ai-msg-${Date.now()}`,
        sender: "assistant",
        content: responseObj.answer,
        sources: responseObj.sources || [],
        isFallback: responseObj.isFallback || false,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessagesMap((prev) => ({
        ...prev,
        [activeSessionId]: [...(prev[activeSessionId] || []), aiMsg],
      }));
    } finally {
      setIsLoading(false);
    }
  };

  const regenerateResponse = () => {
    const currentMsgs = messagesMap[activeSessionId] || [];
    const lastUserMsg = [...currentMsgs].reverse().find((m) => m.sender === "user");
    if (lastUserMsg) {
      setMessagesMap((prev) => {
        const list = prev[activeSessionId] || [];
        if (list[list.length - 1]?.sender === "assistant") {
          return { ...prev, [activeSessionId]: list.slice(0, -1) };
        }
        return prev;
      });
      sendMessage(lastUserMsg.content);
    }
  };

  const openSourceModal = (sources) => {
    setActiveSources(sources);
    setIsSourcePanelOpen(true);
  };

  return (
    <ChatContext.Provider
      value={{
        sessions,
        activeSessionId,
        setActiveSessionId,
        activeMessages,
        isLoading,
        errorState,
        createNewChat,
        renameSession,
        deleteSession,
        clearCurrentChat,
        sendMessage,
        regenerateResponse,
        activeSources,
        isSourcePanelOpen,
        setIsSourcePanelOpen,
        openSourceModal,
        suggestedQuestions: SUGGESTED_QUESTIONS,
        refreshSessions,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
};
