import { Outlet, useLocation } from 'react-router-dom';
import BottomNav from './BottomNav';
import EmergencySOS from './EmergencySOS';

const Layout = () => {
  const location = useLocation();
  const hideSOS = ['/map', '/translator'].includes(location.pathname);
  const isMap = location.pathname === '/map';

  return (
    <div className="min-h-screen">
      {/* Map takes full screen — no container padding */}
      {isMap ? (
        <Outlet />
      ) : (
        <main className="animate-fade-in pb-24 lg:pb-20 lg:pt-24 w-full px-5 lg:px-8">
          <Outlet />
        </main>
      )}
      {!hideSOS && <EmergencySOS />}
      <BottomNav />
    </div>
  );
};

export default Layout;
