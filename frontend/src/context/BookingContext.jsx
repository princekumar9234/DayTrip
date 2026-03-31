import { createContext, useContext, useState, useCallback, useEffect } from "react";
import axios from "axios";
import { useAuth } from "./AuthContext";

const BookingContext = createContext();

const API_URL = "/api";

export const BookingProvider = ({ children }) => {
  const { isDemoMode } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Persistence for Demo Mode
  useEffect(() => {
    if (isDemoMode) {
      const saved = localStorage.getItem("demo_bookings");
      if (saved) {
        try { setBookings(JSON.parse(saved)); } catch (e) { setBookings([]); }
      }
    }
  }, [isDemoMode]);

  const saveDemoBookings = (data) => {
    setBookings(data);
    localStorage.setItem("demo_bookings", JSON.stringify(data));
  };

  const getAuthHeaders = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
  });

  const fetchBookings = useCallback(async () => {
    if (isDemoMode) {
      setLoading(true);
      setTimeout(() => {
        const saved = localStorage.getItem("demo_bookings");
        setBookings(saved ? JSON.parse(saved) : []);
        setLoading(false);
      }, 500);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const response = await axios.get(`${API_URL}/bookings`, getAuthHeaders());
      setBookings(response.data);
    } catch (error) {
      setError(error.response?.data?.message || "Failed to fetch bookings");
    } finally {
      setLoading(false);
    }
  }, [isDemoMode]);

  const createBooking = async (bookingData) => {
    setLoading(true);
    setError(null);

    if (isDemoMode) {
      return new Promise((resolve) => {
        setTimeout(() => {
          const newBooking = {
            ...bookingData,
            _id: 'bk_' + Date.now().toString(),
            status: 'pending',
            createdAt: new Date().toISOString()
          };
          const updated = [newBooking, ...bookings];
          saveDemoBookings(updated);
          setLoading(false);
          resolve({ success: true, booking: newBooking });
        }, 800);
      });
    }

    try {
      const response = await axios.post(
        `${API_URL}/bookings`,
        bookingData,
        getAuthHeaders(),
      );
      setBookings((prev) => [response.data.booking, ...prev]);
      return { success: true, booking: response.data.booking };
    } catch (error) {
      const msg = error.response?.data?.message || "Failed to create booking";
      setError(msg);
      return { success: false, error: msg };
    } finally {
      setLoading(false);
    }
  };

  const updateBooking = async (id, bookingData) => {
    setLoading(true);

    if (isDemoMode) {
      const updated = bookings.map(b => b._id === id ? { ...b, ...bookingData } : b);
      saveDemoBookings(updated);
      setLoading(false);
      return { success: true };
    }

    try {
      const response = await axios.put(
        `${API_URL}/bookings/${id}`,
        bookingData,
        getAuthHeaders(),
      );
      setBookings((prev) =>
        prev.map((b) => (b._id === id ? response.data.booking : b)),
      );
      return { success: true };
    } catch (error) {
      return { success: false, error: error.response?.data?.message };
    } finally {
      setLoading(false);
    }
  };

  const cancelBooking = async (id) => {
    setLoading(true);

    if (isDemoMode) {
      const updated = bookings.filter(b => b._id !== id);
      saveDemoBookings(updated);
      setLoading(false);
      return { success: true };
    }

    try {
      await axios.delete(`${API_URL}/bookings/${id}`, getAuthHeaders());
      setBookings((prev) => prev.filter((b) => b._id !== id));
      return { success: true };
    } catch (error) {
      return { success: false, error: error.response?.data?.message };
    } finally {
      setLoading(false);
    }
  };

  return (
    <BookingContext.Provider
      value={{
        bookings,
        loading,
        error,
        fetchBookings,
        createBooking,
        updateBooking,
        cancelBooking,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
};

export const useBooking = () => useContext(BookingContext);
