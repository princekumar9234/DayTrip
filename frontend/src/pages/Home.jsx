import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  MapPin,
  Languages,
  AlertTriangle,
  Bot,
  Utensils,
  Landmark,
  ChevronRight,
  Search,
  Navigation,
  Globe,
  Bell,
} from 'lucide-react';

const Home = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const destinations = [
    { id: 'd1', name: 'Red Fort (Lal Qila)', city: 'Delhi',   img: '/assets/images/red_fort.png',        path: '/map' },
    { id: 'd2', name: 'Taj Mahal',           city: 'Agra',    img: '/assets/images/taj_mahal.png',       path: '/map' },
    { id: 'd3', name: 'Hawa Mahal',          city: 'Jaipur',  img: '/assets/images/hawa_mahal.png',      path: '/map' },
    { id: 'd4', name: 'Golden Temple',       city: 'Amritsar',img: '/assets/images/golden_temple.png',   path: '/map' },
    { id: 'd5', name: 'India Gate',          city: 'Delhi',   img: '/assets/images/india_gate.png',      path: '/map' },
    { id: 'd6', name: 'Mysore Palace',       city: 'Mysore',  img: '/assets/images/mysore_palace.png',   path: '/map' },
    { id: 'd7', name: 'Qutub Minar',         city: 'Delhi',   img: '/assets/images/qutub_minar.png',     path: '/map' },
    { id: 'd8', name: 'Gateway of India',    city: 'Mumbai',  img: '/assets/images/gateway_of_india.png',path: '/map' },
  ];

  const services = [
    { id: 'places',     name: 'Places',      icon: MapPin,        bgColor: 'bg-blue-50',     iconColor: 'text-blue-500',   path: '/map' },
    { id: 'navigator',  name: 'Navigator',   icon: Navigation,    bgColor: 'bg-emerald-50',  iconColor: 'text-emerald-500',path: '/map' },
    { id: 'translator', name: 'Translator',  icon: Languages,     bgColor: 'bg-violet-50',   iconColor: 'text-violet-500', path: '/translator' },
    { id: 'emergency',  name: 'Emergency',   icon: AlertTriangle, bgColor: 'bg-rose-50',     iconColor: 'text-rose-500',   path: '/emergency' },
    { id: 'booking',    name: 'Booking',     icon: Bot,           bgColor: 'bg-indigo-50',   iconColor: 'text-indigo-500', path: '/booking' },
    { id: 'food',       name: 'Food',        icon: Utensils,      bgColor: 'bg-orange-50',   iconColor: 'text-orange-500', path: '/map' },
  ];

  return (
    <div className="min-h-screen bg-adaptive pb-16 lg:pb-6">
      <div className="w-full pt-4 lg:pt-8">
        
        {/* ── Header Section ── */}
        <div className="flex justify-between items-start mb-8">
          <div className="animate-slide-up">
            <h1 className="text-4xl lg:text-5xl font-black text-main leading-tight tracking-tight">
              Explore the world
            </h1>
            <p className="text-dim text-lg font-medium mt-1">
              Hello, <span className="text-primary-500 font-bold">{user?.name?.split(' ')[0] || 'Traveler'}</span>
            </p>
          </div>
          {/* Logout button moved to Header */}
        </div>

        {/* ── Search Bar ── */}
        <div className="relative mb-10 group animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-dim transition-colors group-focus-within:text-primary-500" />
          <input 
            type="text" 
            placeholder="Search any city or place..." 
            className="w-full bg-input-bg border-input-border border-2 rounded-[24px] pl-16 pr-6 py-5 text-main text-lg placeholder:text-dim/40 focus:border-primary-500/50 focus:ring-4 focus:ring-primary-500/10 outline-none transition-all shadow-xl shadow-main/5"
          />
        </div>

        {/* ── Top Destinations ── */}
        <div className="mb-12 animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-black text-main uppercase tracking-wider">Top Destinations</h2>
            <button className="text-sm font-bold text-primary-500 hover:underline">See all</button>
          </div>
          
          <div className="flex gap-5 overflow-x-auto pb-6 -mx-5 px-5 scrollbar-hide snap-x">
            {destinations.map((dest) => (
              <div 
                key={dest.id}
                onClick={() => navigate(dest.path)}
                className="relative min-w-[280px] lg:min-w-[320px] aspect-[3/4] rounded-[40px] overflow-hidden group cursor-pointer snap-start shadow-2xl transition-transform hover:scale-[1.02]"
              >
                <img 
                  src={dest.img} 
                  alt={dest.name} 
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute bottom-8 left-8 right-8">
                  <div className="inline-block px-3 py-1 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-[10px] font-black text-white uppercase tracking-widest mb-2">
                    {dest.city}
                  </div>
                  <h3 className="text-2xl font-black text-white leading-tight">{dest.name}</h3>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Explore Services ── */}
        <div className="animate-slide-up" style={{ animationDelay: '0.3s' }}>
          <h2 className="text-xl font-black text-main uppercase tracking-wider mb-6">Explore Services</h2>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-5">
            {services.map((service) => (
              <button
                key={service.id}
                onClick={() => navigate(service.path)}
                className="glass-card flex flex-col items-center justify-center p-8 gap-4 border-adaptive group hover:border-primary-500/30"
              >
                <div className={`w-16 h-16 rounded-full ${service.bgColor} dark:bg-opacity-10 flex items-center justify-center transition-transform group-hover:scale-110 shadow-inner`}>
                  <service.icon className={`w-8 h-8 ${service.iconColor}`} />
                </div>
                <span className="text-base font-black text-main tracking-tight group-hover:text-primary-500 transition-colors uppercase tracking-widest">{service.name}</span>
              </button>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};

export default Home;
