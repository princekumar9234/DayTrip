import { createContext, useContext, useState, useCallback } from "react";
import axios from "axios";

const BookingContext = createContext();

const API_URL = "/api";

export const BookingProvider = ({ children }) => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const getAuthHeaders = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
  });

  const fetchBookings = useCallback(async () => {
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
  }, []);

  const createBooking = async (bookingData) => {
    try {
      setLoading(true);
      setError(null);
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
    try {
      setLoading(true);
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
    try {
      setLoading(true);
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
