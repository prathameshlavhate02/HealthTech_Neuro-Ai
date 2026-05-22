import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Activity, LogOut, LayoutDashboard, User } from 'lucide-react';

export const Navbar = () => {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogoutClick = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-white/10 bg-slate-950/60 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 text-2xl font-black tracking-tight text-white hover:opacity-90">
            <Activity className="h-6 w-6 text-health-400 animate-pulse" />
            <span>
              MediScan <span className="bg-gradient-to-r from-health-400 to-cyan-400 bg-clip-text text-transparent">AI</span>
            </span>
          </Link>

          {/* Nav Items */}
          <div className="flex items-center gap-4">
            <Link to="/" className="text-sm font-medium text-slate-300 hover:text-white transition-colors">
              Home
            </Link>

            {token ? (
              <>
                <Link
                  to="/dashboard"
                  className="flex items-center gap-1 text-sm font-medium text-slate-300 hover:text-white transition-colors"
                >
                  <LayoutDashboard className="h-4 w-4 text-health-400" />
                  <span>Dashboard</span>
                </Link>
                <div className="h-4 w-px bg-white/20"></div>
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-health-900 border border-health-500 text-sm font-bold text-health-200">
                    {user?.name ? user.name[0].toUpperCase() : <User className="h-4 w-4" />}
                  </div>
                  <span className="hidden text-xs font-semibold text-slate-300 sm:inline-block max-w-[100px] truncate">
                    {user?.name}
                  </span>
                </div>
                <button
                  onClick={handleLogoutClick}
                  className="flex items-center gap-1 rounded-lg border border-red-500/30 bg-red-950/20 px-3 py-1.5 text-xs font-medium text-red-400 hover:bg-red-900/30 hover:text-red-300 transition-all"
                >
                  <LogOut className="h-3 w-3" />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="rounded-lg border border-white/10 bg-slate-900/60 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800 transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="rounded-lg bg-gradient-to-r from-health-600 to-cyan-600 px-4 py-2 text-sm font-medium text-white hover:from-health-500 hover:to-cyan-500 shadow-glow-blue transition-all"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};
export default Navbar;
