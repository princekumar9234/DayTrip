import { NavLink } from 'react-router-dom';
import { Home, MapPin, Calendar, User, Globe, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { path: '/',            icon: Home,     label: 'Home'     },
  { path: '/map',         icon: MapPin,   label: 'Map'      },
  { path: '/translator',  icon: Globe,    label: 'Translate'},
  { path: '/my-bookings', icon: Calendar, label: 'Bookings' },
  { path: '/profile',     icon: User,     label: 'Profile'  },
];

const BottomNav = () => {
  const { logout } = useAuth();
  
  return (
    <>
    {/* ── Mobile Bottom Nav (all items) ── */}
    <nav className="bottom-nav fixed bottom-0 left-0 right-0 z-50 lg:hidden" id="bottom-nav">
      <div className="w-full">
        <div className="flex justify-around items-center h-[68px] px-2">
          {navItems.filter(n => n.path !== '/profile').map(({ path, icon: Icon, label }) => (
            <NavLink
              key={path}
              to={path}
              end={path === '/'}
              className={({ isActive }) =>
                `nav-item flex flex-col items-center justify-center gap-1 flex-1 h-full ${isActive ? 'active' : 'text-dim/40'}`
              }
            >
              {({ isActive }) => (
                <>
                  <div className="nav-icon-wrap">
                    <Icon className="w-5 h-5 transition-all" style={isActive ? { color: '#818cf8' } : {}} />
                  </div>
                  <span className="text-[10px] font-semibold tracking-wide transition-all" style={isActive ? { color: '#818cf8' } : {}}>
                    {label}
                  </span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </div>
    </nav>

    {/* ── Desktop Top Navbar: Only Profile ── */}
    <nav
      className="flex fixed top-0 left-0 right-0 z-50 items-center justify-between px-4 lg:px-8 h-16 glass border-b border-white/5"
      style={{
        background: 'var(--glass-bg)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        borderBottom: '1px solid var(--glass-border)',
      }}
      id="desktop-topbar"
    >
      {/* Logo */}
      <div className="flex items-center gap-2">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center shadow-lg shadow-primary-500/20" style={{ background: 'linear-gradient(135deg,#6366f1,#a855f7)' }}>
          <MapPin className="w-5 h-5 text-white" />
        </div>
        <span className="font-black text-main text-xl tracking-tight">Day<span className="gradient-text">Trip</span></span>
      </div>

      {/* Profile & Logout */}
      <div className="flex items-center gap-3">
        <NavLink
          to="/profile"
          className={({ isActive }) =>
            `flex items-center gap-3 px-5 py-2.5 rounded-2xl text-sm font-bold transition-all ${isActive ? '' : 'text-dim hover:text-main hover:bg-adaptive/50 border border-transparent hover:border-adaptive'}`
          }
          style={({ isActive }) =>
            isActive ? { background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.3)', color: '#818cf8', boxShadow: '0 4px 12px rgba(99,102,241,0.1)' } : {}
          }
        >
          {({ isActive }) => (
            <>
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black shadow-sm ${isActive ? 'text-white' : 'text-main bg-adaptive border border-adaptive'}`}
                style={isActive ? { background: 'linear-gradient(135deg,#6366f1,#a855f7)' } : {}}
              >
                <User className={isActive ? 'w-4 h-4' : 'w-4 h-4 opacity-70'} />
              </div>
              <span>Profile</span>
            </>
          )}
        </NavLink>

        {/* Logout Button added here */}
        <button 
          onClick={logout}
          className="w-10 h-10 rounded-2xl flex items-center justify-center bg-adaptive border border-adaptive text-dim hover:text-rose-500 hover:bg-rose-500/5 transition-all shadow-sm ml-2"
          title="Logout"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </div>
    </nav>

    {/* ── Desktop Footer Nav (all items) ── */}
    <footer
      className="hidden lg:block fixed bottom-0 left-0 right-0 z-50 text-center"
      style={{
        background: 'var(--glass-bg)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        borderTop: '1px solid var(--glass-border)',
      }}
      id="desktop-footer"
    >
      <div className="w-full px-8 h-14 flex items-center justify-center gap-6">
        {navItems.filter(n => n.path !== '/profile').map(({ path, icon: Icon, label }) => (
          <NavLink
            key={path}
            to={path}
            end={path === '/'}
            className={({ isActive }) =>
              `flex items-center gap-2.5 px-6 py-2.5 rounded-2xl text-sm font-bold transition-all ${
                isActive ? '' : 'text-dim/60 hover:text-main hover:bg-adaptive/50 border border-transparent hover:border-adaptive'
              }`
            }
            style={({ isActive }) =>
              isActive ? { background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.3)', color: '#818cf8', boxShadow: '0 4px 12px rgba(99,102,241,0.1)' } : {}
            }
          >
            <Icon className="w-4.5 h-4.5" />
            {label}
          </NavLink>
        ))}
      </div>
    </footer>
    </>
  );
};

export default BottomNav;
