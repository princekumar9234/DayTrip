import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBooking } from '../context/BookingContext';
import {
  ArrowLeft, MapPin, Calendar, Clock, FileText, Loader2, CheckCircle,
  Star, ChevronRight, Phone, Shield, Navigation, Zap, Crown, Car,
  Search, X
} from 'lucide-react';

/* ─── Data ─────────────────────────────────────── */
const guides = [
  {
    id: 'g1', name: 'Aditya Sharma', rating: 4.9, trips: 320, price: 500,
    type: 'Local Guide', badge: null, avatar: '🧑‍💼', lang: 'Hindi, English',
    specialty: 'Historical Sites', verified: true,
    desc: 'Born & raised local with 8 years of experience.',
  },
  {
    id: 'g2', name: 'Priya Kapoor', rating: 4.8, trips: 215, price: 800,
    type: 'Cultural Expert', badge: 'Top Rated', avatar: '👩‍🏫', lang: 'English, Tamil',
    specialty: 'Art & Culture', verified: true,
    desc: 'Certified heritage guide & linguist.',
  },
  {
    id: 'g3', name: 'Rahul Verma', rating: 4.7, trips: 410, price: 1200,
    type: 'Professional', badge: 'Popular', avatar: '🧑‍🎓', lang: 'Hindi, English, French',
    specialty: 'Food & Markets', verified: true,
    desc: 'Professional guide with European training.',
  },
  {
    id: 'g4', name: 'Sneha Reddy', rating: 5.0, trips: 180, price: 2000,
    type: 'Premium Expert', badge: '⭐ Elite', avatar: '👩‍✈️', lang: 'English, Telugu, Kannada',
    specialty: 'Adventure & Trek', verified: true,
    desc: 'Elite guide - perfect for premium experiences.',
  },
  {
    id: 'g5', name: 'Vikram Singh', rating: 4.6, trips: 520, price: 600,
    type: 'Driver + Guide', badge: null, avatar: '🧑‍✈️', lang: 'Hindi, English',
    specialty: 'City Tours', verified: true,
    desc: 'Full-day chauffeur & city navigator.',
  },
];

const durations = [2, 4, 6, 8];
const popularDestinations = ['Taj Mahal, Agra', 'Red Fort, Delhi', 'Jaipur City Tour', 'Varanasi Ghats', 'Mysore Palace'];

/* ─── Sub-components ─────────────────────────────── */
const StepDot = ({ step, active, done }) => (
  <div className="flex flex-col items-center gap-1">
    <div
      className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all"
      style={
        done ? { background: 'linear-gradient(135deg,#22c55e,#16a34a)', color: 'white' }
          : active ? { background: 'linear-gradient(135deg,#6366f1,#a855f7)', color: 'white', boxShadow: '0 0 16px rgba(99,102,241,0.5)' }
            : { background: 'rgba(99, 102, 241, 0.08)', color: 'var(--text-secondary)', border: '1px solid var(--glass-border)' }
      }
    >
      {done ? <CheckCircle className="w-4 h-4" /> : step}
    </div>
  </div>
);

const GuideCard = ({ guide, selected, onSelect }) => (
  <button
    onClick={() => onSelect(guide)}
    className="w-full text-left transition-all rounded-2xl p-4"
    style={{
      background: selected ? 'rgba(99,102,241,0.12)' : 'var(--card-bg)',
      border: selected ? '1.5px solid rgba(99,102,241,0.5)' : '1px solid var(--glass-border)',
      boxShadow: selected ? '0 0 20px rgba(99,102,241,0.15)' : 'none',
    }}
  >
    <div className="flex items-start gap-3">
      {/* Avatar */}
      <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0"
        style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)' }}>
        {guide.avatar}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <h3 className="font-bold text-main text-sm">{guide.name}</h3>
          {guide.verified && <span className="text-xs text-blue-500 font-bold">✓ Verified</span>}
          {guide.badge && (
            <span className="text-xs px-2.5 py-1 rounded-full font-black uppercase tracking-wider shadow-sm"
              style={{ background: 'rgba(251,191,36,0.15)', color: '#fbbf24', border: '1px solid rgba(251,191,36,0.3)' }}>
              {guide.badge}
            </span>
          )}
        </div>
        <p className="text-dim text-xs mt-1 font-medium">{guide.type} · {guide.specialty}</p>
        <p className="text-main/60 text-[10px] font-black uppercase tracking-[0.2em] mt-1.5">🌐 {guide.lang}</p>

        <div className="flex items-center gap-3 mt-3">
          <div className="flex items-center gap-1">
            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
            <span className="text-main text-xs font-bold">{guide.rating}</span>
          </div>
          <span className="text-dim text-[10px] font-black uppercase tracking-widest opacity-60">{guide.trips} trips</span>
          <span className="text-emerald-500 text-[10px] font-black uppercase tracking-widest opacity-80">~8 min away</span>
        </div>
      </div>

      {/* Price */}
      <div className="text-right flex-shrink-0">
        <p className="font-black text-main py-1 px-2.5 rounded-lg bg-adaptive/50">₹{guide.price}</p>
        <p className="text-dim text-[10px] font-black uppercase tracking-widest mt-1">/hour</p>
        {selected && <CheckCircle className="w-5 h-5 text-primary-400 mt-2 ml-auto" />}
      </div>
    </div>

    {/* Desc */}
    <p className="text-dim text-xs mt-3 pl-[68px] leading-relaxed opacity-90">{guide.desc}</p>
  </button>
);

/* ─── Main Component ─────────────────────────────── */
const Booking = () => {
  const navigate = useNavigate();
  const { createBooking, loading } = useBooking();
  const [step, setStep] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [formData, setFormData] = useState({
    location: '',
    date: new Date().toISOString().split('T')[0],
    duration: 4,
    notes: '',
    guide: null,
  });

  const handleChange = (field, value) => setFormData(prev => ({ ...prev, [field]: value }));

  const handleSubmit = async () => {
    const result = await createBooking({
      guideName: formData.guide?.name || '',
      location: formData.location,
      date: formData.date,
      duration: formData.duration,
      notes: formData.notes,
      price: formData.guide ? formData.guide.price * formData.duration : 0,
      guideType: formData.guide?.type || 'local',
    });
    if (result.success) setStep(4);
  };

  const totalPrice = formData.guide ? formData.guide.price * formData.duration : 0;
  const today = new Date().toISOString().split('T')[0];

  /* ── Step 1: Destination ── */
  const renderStep1 = () => (
    <div className="space-y-5 animate-slide-up">
      <div>
        <h2 className="text-xl font-bold text-main mb-1">Where are you going?</h2>
        <p className="text-dim text-sm">Enter your destination to find nearby guides</p>
      </div>

      {/* Search bar */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dim/30" />
        <input
          id="booking-location"
          type="text"
          value={formData.location}
          onChange={e => handleChange('location', e.target.value)}
          placeholder="e.g., Taj Mahal, Agra"
          className="input-premium pl-12 pr-10"
        />
        {formData.location && (
          <button onClick={() => handleChange('location', '')} className="absolute right-4 top-1/2 -translate-y-1/2 text-dim/30 hover:text-main/60">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Popular destinations */}
      <div>
        <p className="text-[10px] text-dim uppercase font-black tracking-[0.2em] mb-3 opacity-80">Popular Destinations</p>
        <div className="flex flex-wrap gap-2">
          {popularDestinations.map(dest => (
            <button
              key={dest}
              onClick={() => handleChange('location', dest)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full text-xs transition-all font-bold"
              style={{
                background: formData.location === dest ? 'rgba(99,102,241,0.2)' : 'var(--input-bg)',
                border: formData.location === dest ? '1px solid rgba(99,102,241,0.5)' : '1px solid var(--input-border)',
                color: formData.location === dest ? '#818cf8' : 'var(--text-secondary)',
              }}
            >
              <MapPin className="w-3 h-3" />{dest.split(',')[0]}
            </button>
          ))}
        </div>
      </div>

      {/* Date + Duration row */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-[10px] font-black text-dim uppercase tracking-[0.2em] mb-2 opacity-80">Date</label>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dim opacity-50" />
            <input
              id="booking-date"
              type="date"
              value={formData.date}
              min={today}
              onChange={e => handleChange('date', e.target.value)}
              className="input-premium pl-10 text-sm"
            />
          </div>
        </div>
        <div>
          <label className="block text-[10px] font-black text-dim uppercase tracking-[0.2em] mb-2 opacity-80">Duration</label>
          <div className="grid grid-cols-4 gap-2">
            {durations.map(h => (
              <button key={h} onClick={() => handleChange('duration', h)}
                className="py-3 rounded-xl text-xs font-black transition-all"
                style={
                  formData.duration === h
                    ? { background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', color: 'white', boxShadow: '0 8px 20px rgba(99,102,241,0.4)' }
                    : { background: 'var(--input-bg)', color: 'var(--text-secondary)', border: '1px solid var(--input-border)' }
                }
              >{h}H</button>
            ))}
          </div>
        </div>
      </div>

      <button
        id="booking-next-1"
        onClick={() => setStep(2)}
        disabled={!formData.location || !formData.date}
        className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-40"
        style={{ borderRadius: '14px', padding: '14px' }}
      >
        Find Guides Near Me <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  );

  /* ── Step 2: Choose Guide ── */
  const renderStep2 = () => (
    <div className="space-y-4 animate-slide-up">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-main">Choose Your Guide</h2>
          <p className="text-dim text-xs mt-0.5">
            <MapPin className="inline w-3 h-3 mr-1" />{formData.location}
          </p>
        </div>
        <div className="flex items-center gap-1 text-xs text-emerald-400 font-semibold"
          style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.2)', borderRadius: '20px', padding: '4px 10px' }}>
          <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
          {guides.length} available
        </div>
      </div>

      {/* Guide list */}
      <div className="space-y-3">
        {guides.map(guide => (
          <GuideCard key={guide.id} guide={guide} selected={formData.guide?.id === guide.id} onSelect={g => handleChange('guide', g)} />
        ))}
      </div>

      {/* Notes */}
      <div>
        <label className="block text-xs font-semibold text-dim uppercase tracking-wider mb-2">
          <FileText className="inline w-3.5 h-3.5 mr-1" />Special Requests (Optional)
        </label>
        <textarea
          value={formData.notes}
          onChange={e => handleChange('notes', e.target.value)}
          placeholder="Any special requirements or requests?"
          rows={2}
          className="input-premium resize-none text-sm"
        />
      </div>

      {formData.guide && (
        <div className="rounded-2xl p-4" style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)' }}>
          <div className="flex justify-between text-sm text-dim mb-1">
            <span>{formData.guide.name} · {formData.duration}h</span>
            <span>₹{formData.guide.price}/h × {formData.duration}h</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-main font-semibold">Total</span>
            <span className="text-2xl font-bold gradient-text">₹{totalPrice}</span>
          </div>
        </div>
      )}

      <button
        id="booking-next-2"
        onClick={() => setStep(3)}
        disabled={!formData.guide}
        className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-40"
        style={{ borderRadius: '14px', padding: '14px' }}
      >
        Continue to Confirm <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  );

  /* ── Step 3: Confirm ── */
  const renderStep3 = () => (
    <div className="space-y-5 animate-slide-up">
      <div>
        <h2 className="text-xl font-bold text-main">Confirm Booking</h2>
        <p className="text-dim text-sm mt-0.5">Review your details before confirming</p>
      </div>

      {/* Summary card */}
      <div className="glass-card p-5 space-y-4">
        {/* Guide row */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-xl flex-shrink-0"
            style={{ background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.2)' }}>
            {formData.guide.avatar}
          </div>
          <div>
            <p className="font-bold text-main">{formData.guide.name}</p>
            <p className="text-dim text-xs">{formData.guide.type}</p>
          </div>
          <div className="ml-auto flex items-center gap-1">
            <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
            <span className="text-white font-semibold text-sm">{formData.guide.rating}</span>
          </div>
        </div>

        <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }} />

        {/* Details */}
        {[
          { icon: MapPin, label: 'Destination', value: formData.location },
          { icon: Calendar, label: 'Date', value: new Date(formData.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) },
          { icon: Clock, label: 'Duration', value: `${formData.duration} hours` },
          { icon: Phone, label: 'Languages', value: formData.guide.lang },
        ].map(({ icon: Icon, label, value }) => (
          <div key={label} className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.15)' }}>
              <Icon className="w-4 h-4 text-primary-400" />
            </div>
            <div>
              <p className="text-dim text-xs">{label}</p>
              <p className="text-main text-sm font-medium">{value}</p>
            </div>
          </div>
        ))}

        <div className="border-t border-adaptive" />

        <div className="flex justify-between items-center">
          <span className="text-dim text-sm">Total Amount</span>
          <span className="text-2xl font-bold gradient-text">₹{totalPrice}</span>
        </div>
      </div>

      {/* Guarantee badges */}
      <div className="grid grid-cols-3 gap-2 text-center">
        {[
          { icon: Shield, label: 'Insured', color: '#6366f1' },
          { icon: Zap, label: 'Instant Confirm', color: '#f59e0b' },
          { icon: Crown, label: 'Best Price', color: '#10b981' },
        ].map(({ icon: Icon, label, color }) => (
          <div key={label} className="rounded-xl py-3 px-2"
            style={{ background: `${color}12`, border: `1px solid ${color}20` }}>
            <Icon className="w-5 h-5 mx-auto mb-1" style={{ color }} />
            <p className="text-xs font-semibold" style={{ color }}>{label}</p>
          </div>
        ))}
      </div>

      <button
        id="booking-confirm"
        onClick={handleSubmit}
        disabled={loading}
        className="btn-primary w-full flex items-center justify-center gap-2"
        style={{ borderRadius: '14px', padding: '16px' }}
      >
        {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Confirm &amp; Book ₹{totalPrice}</>}
      </button>
    </div>
  );

  /* ── Step 4: Success ── */
  const renderStep4 = () => (
    <div className="text-center py-8 animate-fade-scale">
      <div
        className="w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6"
        style={{ background: 'linear-gradient(135deg, #22c55e, #16a34a)', boxShadow: '0 0 40px rgba(34,197,94,0.4)' }}
      >
        <CheckCircle className="w-12 h-12 text-white" />
      </div>
      <h2 className="text-2xl font-bold text-main mb-1">Booking Confirmed! 🎉</h2>
      <p className="text-dim mb-2">{formData.guide?.name} will contact you shortly.</p>
      <p className="text-xs text-dim opacity-40 font-mono mb-8">REF: #{Date.now().toString(36).toUpperCase()}</p>

      <div className="glass-card p-4 mb-6 text-left">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg"
            style={{ background: 'rgba(99,102,241,0.12)' }}>
            {formData.guide?.avatar}
          </div>
          <div>
            <p className="text-main font-semibold text-sm">{formData.guide?.name}</p>
            <p className="text-dim text-xs">{formData.location} · {formData.duration}h · ₹{totalPrice}</p>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <button onClick={() => navigate('/my-bookings')} className="btn-primary w-full" style={{ borderRadius: '14px', padding: '14px' }}>
          View My Bookings
        </button>
        <button onClick={() => navigate('/')}
          className="w-full py-4 rounded-2xl text-sm font-semibold transition-all bg-adaptive border border-adaptive text-dim hover:bg-adaptive/80">
          Back to Home
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-mesh pb-28 lg:pb-20">
      {/* Header */}
      {step < 4 && (
        <div className="sticky top-0 lg:top-16 z-20 glass border-b border-white/5">
          <div className="flex items-center gap-3 px-5 py-4">
            <button
              onClick={() => step === 1 ? navigate('/') : setStep(step - 1)}
              className="w-10 h-10 rounded-xl flex items-center justify-center transition-all hover:bg-white/10"
              style={{ background: 'rgba(99, 102, 241, 0.07)', border: '1px solid var(--glass-border)' }}
            >
              <ArrowLeft className="w-5 h-5 text-main" />
            </button>
            <div className="flex-1">
              <h1 className="text-base font-bold text-main">Book a Guide</h1>
              <p className="text-dim text-xs">Step {step} of 3</p>
            </div>

            {/* Step bubbles */}
            <div className="flex items-center gap-2">
              {[1, 2, 3].map(s => <StepDot key={s} step={s} active={step === s} done={step > s} />)}
            </div>
          </div>

          {/* Progress bar */}
          <div className="h-0.5 bg-adaptive">
            <div className="h-full transition-all duration-500" style={{ width: `${(step / 3) * 100}%`, background: 'linear-gradient(90deg,#6366f1,#a855f7)' }} />
          </div>
        </div>
      )}

      <div className="px-5 py-6 max-w-2xl mx-auto">
        {step === 1 && renderStep1()}
        {step === 2 && renderStep2()}
        {step === 3 && renderStep3()}
        {step === 4 && renderStep4()}
      </div>
    </div>
  );
};

export default Booking;
