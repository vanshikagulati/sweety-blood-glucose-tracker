import { useState } from 'react';
import { Menu, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Sidebar from './Sidebar';
import SweetyLogo from './SweetyLogo';

export default function AppLayout({ children, onQuickAdd }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleQuickAdd = () => {
    if (onQuickAdd) {
      onQuickAdd();
    } else {
      navigate('/dashboard?action=add');
    }
  };

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <Sidebar
        user={user}
        onLogout={handleLogout}
        onQuickAdd={handleQuickAdd}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile header */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-pink-100/90 bg-white/90 px-4 py-3 backdrop-blur-md lg:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="rounded-xl border border-pink-100 bg-white p-2 text-sweety-navy shadow-xs hover:bg-pink-50"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <SweetyLogo size={34} compact />

          <button
            type="button"
            onClick={handleQuickAdd}
            className="inline-flex items-center gap-1 rounded-xl bg-lavender-600 px-3 py-2 text-xs font-semibold text-white shadow-soft hover:bg-lavender-700"
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </button>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
