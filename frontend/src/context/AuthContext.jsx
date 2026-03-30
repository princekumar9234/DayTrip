import { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";
import {
  signInWithGoogle,
  signInWithFacebook,
  resetPassword,
} from "../config/firebase.js";

const AuthContext = createContext();

const API_URL = "/api";
const DEMO_MODE = true;

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isDemoMode, setIsDemoMode] = useState(DEMO_MODE);

  useEffect(() => {
    const demoUser = localStorage.getItem("demoUser");
    if (demoUser) {
      setUser(JSON.parse(demoUser));
    }
    setLoading(false);
  }, []);

  const getDemoUsers = () => {
    const users = localStorage.getItem("demoUsers");
    return users ? JSON.parse(users) : [];
  };

  const saveDemoUsers = (users) => {
    localStorage.setItem("demoUsers", JSON.stringify(users));
  };

  const login = async (email, password) => {
    try {
      setError(null);
      if (isDemoMode) {
        const users = getDemoUsers();
        const foundUser = users.find(
          (u) => u.email === email && u.password === password,
        );
        if (foundUser) {
          const { password, ...userWithoutPassword } = foundUser;
          setUser(userWithoutPassword);
          localStorage.setItem("demoUser", JSON.stringify(userWithoutPassword));
          return { success: true };
        } else {
          setError("Invalid email or password");
          return { success: false, error: "Invalid email or password" };
        }
      }
      const response = await axios.post(`${API_URL}/auth/login`, {
        email,
        password,
      });
      const { token, ...userData } = response.data;
      localStorage.setItem("token", token);
      setUser(userData);
      return { success: true };
    } catch (error) {
      setError(error.response?.data?.message || "Login failed");
      return { success: false, error: error.response?.data?.message };
    }
  };

  const register = async (name, email, password, phone) => {
    try {
      setError(null);
      if (isDemoMode) {
        const users = getDemoUsers();
        if (users.find((u) => u.email === email)) {
          setError("User already exists");
          return { success: false, error: "User already exists" };
        }
        const newUser = {
          _id: Date.now().toString(),
          name,
          email,
          password,
          phone,
          avatar: "",
          createdAt: new Date().toISOString(),
        };
        users.push(newUser);
        saveDemoUsers(users);
        const { password: _, ...userWithoutPassword } = newUser;
        setUser(userWithoutPassword);
        localStorage.setItem("demoUser", JSON.stringify(userWithoutPassword));
        return { success: true };
      }
      const response = await axios.post(`${API_URL}/auth/register`, {
        name,
        email,
        password,
        phone,
      });
      const { token, ...userData } = response.data;
      localStorage.setItem("token", token);
      setUser(userData);
      return { success: true };
    } catch (error) {
      setError(error.response?.data?.message || "Registration failed");
      return { success: false, error: error.response?.data?.message };
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("demoUser");
    setUser(null);
  };

  const updateProfile = async (profileData) => {
    try {
      if (isDemoMode && user) {
        const updatedUser = { ...user, ...profileData };
        setUser(updatedUser);
        localStorage.setItem("demoUser", JSON.stringify(updatedUser));
        const users = getDemoUsers();
        const updatedUsers = users.map((u) =>
          u._id === user._id ? { ...u, ...profileData } : u,
        );
        saveDemoUsers(updatedUsers);
        return { success: true };
      }
      const token = localStorage.getItem("token");
      const response = await axios.put(`${API_URL}/auth/profile`, profileData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUser(response.data);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.response?.data?.message };
    }
  };

  const forgotPassword = async (email) => {
    try {
      setError(null);
      if (isDemoMode) {
        const users = getDemoUsers();
        const userExists = users.find((u) => u.email === email);
        if (!userExists) {
          return { success: false, error: "No account found with this email" };
        }
        return {
          success: true,
          message: "Password reset instructions sent to your email (Demo Mode)",
        };
      }
      await resetPassword(email);
      return {
        success: true,
        message: "Password reset email sent. Check your inbox.",
      };
    } catch (error) {
      const msg = error.message || "Failed to send reset email";
      setError(msg);
      return { success: false, error: msg };
    }
  };

  const socialLogin = async (provider) => {
    try {
      setError(null);

      if (isDemoMode) {
        const mockUser = {
          _id: Date.now().toString(),
          name: `Demo ${provider} User`,
          email: `demo.${provider.toLowerCase()}@example.com`,
          avatar: `https://ui-avatars.com/api/?name=Demo+User&background=random`,
          phone: "",
          provider: provider,
          createdAt: new Date().toISOString(),
        };
        setUser(mockUser);
        localStorage.setItem("demoUser", JSON.stringify(mockUser));
        return { success: true };
      }

      let result;
      if (provider === "Google") {
        result = await signInWithGoogle();
      } else if (provider === "Facebook") {
        result = await signInWithFacebook();
      }

      const firebaseUser = result.user;
      const userData = {
        name: firebaseUser.displayName,
        email: firebaseUser.email,
        avatar: firebaseUser.photoURL,
        provider: provider,
        uid: firebaseUser.uid,
      };

      const response = await axios.post(`${API_URL}/auth/social`, userData);
      const { token, ...backendUser } = response.data;
      localStorage.setItem("token", token);
      setUser(backendUser);
      return { success: true };
    } catch (error) {
      const msg = error.message || `${provider} login failed`;
      setError(msg);
      return { success: false, error: msg };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        login,
        register,
        logout,
        updateProfile,
        forgotPassword,
        socialLogin,
        isAuthenticated: !!user,
        isDemoMode,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
