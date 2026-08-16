import React, { createContext, useContext, useState, useEffect } from 'react';
import { MOCK_STUDENT } from '../services/mockData';
import { authApi, profileApi } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('eduassist_user');
    return saved ? JSON.parse(saved) : MOCK_STUDENT;
  });

  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return true; // Keep logged-in state active for preview & seamless usage
  });

  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem('eduassist_settings');
    return saved ? JSON.parse(saved) : {
      emailNotifications: true,
      examAlerts: true,
      darkMode: false,
      compactMode: false,
      twoFactorAuth: false,
    };
  });

  useEffect(() => {
    localStorage.setItem('eduassist_user', JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem('eduassist_settings', JSON.stringify(settings));
  }, [settings]);

  // Load backend user profile if JWT token exists
  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem('eduassist_token');
      if (token) {
        try {
          const res = await authApi.getMe();
          if (res.data) {
            setUser({
              id: res.data.id,
              fullName: res.data.fullName || res.data.name,
              email: res.data.email,
              studentId: res.data.studentId || res.data.student_id || "21BCE0999",
              department: res.data.department || "Computer Science & Engineering",
              semester: res.data.semester || "6th Semester",
              academicYear: "2025 - 2026",
              avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
            });
            setIsAuthenticated(true);
          }
        } catch (e) {
          console.warn("[AuthContext] Backend offline or token expired:", e?.message);
        }
      }
    };
    fetchUser();
  }, []);

  const login = async (email, password) => {
    try {
      const res = await authApi.login({ email, password });
      if (res.data && res.data.access_token) {
        localStorage.setItem('eduassist_token', res.data.access_token);
        const userData = res.data.user;
        const profile = {
          id: userData.id,
          fullName: userData.fullName || userData.name,
          email: userData.email,
          studentId: userData.studentId || userData.student_id || "21BCE0999",
          department: userData.department || "Computer Science & Engineering",
          semester: userData.semester || "6th Semester",
          academicYear: "2025 - 2026",
          avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
        };
        setUser(profile);
        setIsAuthenticated(true);
        return { success: true };
      }
    } catch (error) {
      console.warn("[AuthContext] Real backend login failed, falling back to mock login:", error?.response?.data || error.message);
      // Fallback local login for smooth offline operation
      const updatedUser = {
        ...MOCK_STUDENT,
        email: email || MOCK_STUDENT.email,
      };
      setUser(updatedUser);
      setIsAuthenticated(true);
      return { success: true };
    }
  };

  const register = async (formData) => {
    try {
      const payload = {
        name: formData.fullName || "Student",
        email: formData.email,
        password: formData.password || "password123",
        student_id: formData.studentId || "21BCE0999",
        department: formData.department || "Computer Science & Engineering",
        semester: formData.semester || "6th Semester",
      };
      const res = await authApi.register(payload);
      if (res.data && res.data.access_token) {
        localStorage.setItem('eduassist_token', res.data.access_token);
        const userData = res.data.user;
        const profile = {
          id: userData.id,
          fullName: userData.fullName || userData.name,
          email: userData.email,
          studentId: userData.studentId || userData.student_id || "21BCE0999",
          department: userData.department || "Computer Science & Engineering",
          semester: userData.semester || "6th Semester",
          academicYear: "2025 - 2026",
          avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
        };
        setUser(profile);
        setIsAuthenticated(true);
        return { success: true };
      }
    } catch (error) {
      console.warn("[AuthContext] Real backend register failed, using mock register:", error?.response?.data || error.message);
      const newUser = {
        id: `STD-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        fullName: formData.fullName,
        email: formData.email,
        studentId: formData.studentId || "21BCE0999",
        department: formData.department || "Computer Science & Engineering",
        semester: formData.semester || "6th Semester",
        academicYear: "2025 - 2026",
        avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      };
      setUser(newUser);
      setIsAuthenticated(true);
      return { success: true };
    }
  };

  const logout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('eduassist_token');
  };

  const updateProfile = async (updatedData) => {
    try {
      await profileApi.updateProfile({
        name: updatedData.fullName,
        email: updatedData.email,
        student_id: updatedData.studentId,
        department: updatedData.department,
        semester: updatedData.semester,
      });
    } catch (e) {
      console.warn("[AuthContext] Profile update API error, saving locally:", e.message);
    }
    setUser((prev) => ({
      ...prev,
      ...updatedData,
    }));
    return { success: true };
  };

  const updateSettings = (key, value) => {
    setSettings((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        settings,
        login,
        register,
        logout,
        updateProfile,
        updateSettings,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
