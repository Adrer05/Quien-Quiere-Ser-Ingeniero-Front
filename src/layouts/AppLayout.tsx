import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import BottomNav from '../components/BottomNav';

export default function AppLayout() {
  return (
    <div className="min-h-screen flex">
      <Sidebar />
      <div className="relative flex-1 md:ml-64 pb-20 md:pb-0 min-h-screen">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url('/login-bg.jpg')" }} />
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
        <main className="relative">
          <Outlet />
        </main>
      </div>
      <BottomNav />
    </div>
  );
}
