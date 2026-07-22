import { Outlet } from 'react-router-dom';

export default function AuthLayout() {
  return (
    <div className="min-h-screen bg-surface flex items-center justify-center px-4 py-8">
      <Outlet />
    </div>
  );
}
