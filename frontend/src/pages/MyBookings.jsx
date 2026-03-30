import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBooking } from '../context/BookingContext';
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Clock,
  User,
  AlertCircle,
  CheckCircle,
  Clock4,
  XCircle,
  Loader2,
  Trash2,
  Plus,
} from 'lucide-react';

const statusConfig = {
  pending:   { label: 'Pending',   cssClass: 'badge-pending',   icon: Clock4       },
  confirmed: { label: 'Confirmed', cssClass: 'badge-confirmed', icon: CheckCircle  },
  completed: { label: 'Completed', cssClass: 'badge-completed', icon: CheckCircle  },
  cancelled: { label: 'Cancelled', cssClass: 'badge-cancelled', icon: XCircle      },
};

const tabs = ['all', 'pending', 'confirmed', 'completed'];

const MyBookings = () => {
  const navigate = useNavigate();
  const { bookings, loading, error, fetchBookings, cancelBooking } = useBooking();
  const [activeTab, setActiveTab] = useState('all');
  const [cancellingId, setCancellingId] = useState(null);

  useEffect(() => { fetchBookings(); }, [fetchBookings]);

  const filteredBookings = activeTab === 'all'
    ? bookings
    : bookings.filter(b => b.status === activeTab);

  const handleCancel = async (id) => {
    setCancellingId(id);
    await cancelBooking(id);
    setCancellingId(null);
  };

  const formatDate = (dateString) =>
    new Date(dateString).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

  if (loading && bookings.length === 0) {
    return (
      <div className="min-h-screen bg-mesh flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-primary-400" />
          <p className="text-dim text-sm font-medium">Loading bookings…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-mesh pb-28">

      {/* ── Sticky Header ── */}
      <div className="sticky top-0 lg:top-16 z-20 glass border-b border-adaptive/50">
        {/* Title bar */}
        <div className="flex items-center gap-3 px-5 pt-4 pb-3">
          <button
            id="bookings-back-btn"
            onClick={() => navigate('/')}
            className="w-10 h-10 rounded-xl flex items-center justify-center transition-all hover:bg-white/10"
            style={{ background: 'rgba(99, 102, 241, 0.07)', border: '1px solid var(--glass-border)' }}
          >
            <ArrowLeft className="w-5 h-5 text-main" />
          </button>
          <h1 className="text-lg font-bold text-main flex-1">My Bookings</h1>
          <span className="text-xs text-dim opacity-40 font-bold uppercase tracking-widest">{bookings.length} total</span>
        </div>

        {/* Tabs */}
        <div className="flex px-5 pb-4 gap-2 overflow-x-auto no-scrollbar">
          {tabs.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className="px-5 py-2 rounded-full text-xs font-bold capitalize transition-all whitespace-nowrap"
              style={
                activeTab === tab
                  ? { background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', color: 'white', boxShadow: '0 4px 12px rgba(99,102,241,0.35)' }
                  : { background: 'var(--input-bg)', color: 'var(--text-secondary)', border: '1px solid var(--glass-border)' }
              }
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* ── Content ── */}
      <div className="px-5 py-6 space-y-4 max-w-2xl mx-auto">

        {error && (
          <div className="flex items-center gap-2 p-4 rounded-2xl text-sm text-red-400 font-medium"
            style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.18)' }}>
            <AlertCircle className="w-5 h-5 flex-shrink-0" /> {error}
          </div>
        )}

        {filteredBookings.length === 0 ? (
          /* ── Empty state ── */
          <div className="text-center py-20 animate-fade-scale">
            <div
              className="w-24 h-24 mx-auto mb-6 rounded-3xl flex items-center justify-center shadow-2xl"
              style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)' }}
            >
              <Calendar className="w-12 h-12 text-primary-400 opacity-60" />
            </div>
            <h3 className="text-main font-bold text-xl mb-1">No bookings yet</h3>
            <p className="text-dim text-sm mb-8 font-medium">Your upcoming adventures will appear here.</p>
            <button
              id="bookings-cta-btn"
              onClick={() => navigate('/booking')}
              className="btn-primary inline-flex items-center gap-2 px-8"
              style={{ borderRadius: '18px' }}
            >
              <Plus className="w-5 h-5" /> Book a Guide
            </button>
          </div>
        ) : (
          /* ── Booking Cards ── */
          filteredBookings.map(booking => {
            const status = statusConfig[booking.status] || statusConfig.pending;
            const StatusIcon = status.icon;

            return (
              <div key={booking._id} className="glass-card p-6 animate-fade-scale border-adaptive">

                {/* Status + ID */}
                <div className="flex items-center justify-between mb-5">
                  <span className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${status.cssClass}`}>
                    <StatusIcon className="w-3.5 h-3.5" />
                    {status.label}
                  </span>
                  <span className="text-[10px] font-bold font-mono text-dim opacity-30 tracking-widest italic">
                    #{booking._id.slice(-6).toUpperCase()}
                  </span>
                </div>

                {/* Location + Guide */}
                <div className="flex items-start gap-4 mb-5">
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0"
                    style={{ background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.25)' }}
                  >
                    <MapPin className="w-6 h-6 text-primary-400" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-main text-lg truncate tracking-tight">{booking.location}</p>
                    {booking.guideName && (
                      <p className="text-sm text-dim flex items-center gap-1.5 mt-0.5 font-medium">
                        <User className="w-3.5 h-3.5 opacity-40" /> {booking.guideName}
                      </p>
                    )}
                  </div>
                </div>

                {/* Meta row */}
                <div className="flex gap-5 text-xs text-dim font-medium mb-1 pl-1">
                  <span className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 opacity-40" /> {formatDate(booking.date)}
                  </span>
                  <span className="flex items-center gap-2">
                    <Clock className="w-4 h-4 opacity-40" /> {booking.duration}h session
                  </span>
                </div>

                {booking.notes && (
                  <p className="text-xs text-dim/60 mt-4 px-4 py-3 rounded-xl bg-adaptive/30 border border-adaptive font-medium leading-relaxed italic">
                    " {booking.notes} "
                  </p>
                )}

                {/* Price + Cancel */}
                <div className="flex items-center justify-between mt-5 pt-5 border-t border-adaptive">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-dim opacity-40 mb-0.5">Payment</p>
                    <p className="text-2xl font-black gradient-text">₹{booking.price}</p>
                  </div>

                  {booking.status === 'pending' && (
                    <button
                      onClick={() => handleCancel(booking._id)}
                      disabled={cancellingId === booking._id}
                      className="flex items-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-bold transition-all disabled:opacity-50 hover:bg-red-500/10 active:scale-95"
                      style={{
                        background: 'rgba(239,68,68,0.08)',
                        border: '1px solid rgba(239,68,68,0.15)',
                        color: '#f87171',
                      }}
                    >
                      {cancellingId === booking._id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default MyBookings;
