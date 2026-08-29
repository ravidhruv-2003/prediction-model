import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { 
  LayoutDashboard, Users, UserPlus, Upload, 
  FileEdit, BarChart2, Settings, LogOut, Menu, X, Activity
} from 'lucide-react';
import clsx from 'clsx';

export default function AdminLayout() {
  const { signOut, profile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigation = [
    { name: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Students', href: '/admin/students', icon: Users },
    { name: 'Add Student', href: '/admin/students/new', icon: UserPlus },
    { name: 'Upload Data', href: '/admin/upload', icon: Upload },
    { name: 'Manual Entry', href: '/admin/manual-entry', icon: FileEdit },
    { name: 'System Status', href: '/admin/system-status', icon: Activity },
    { name: 'Analytics', href: '/admin/analytics', icon: BarChart2 },
    { name: 'Settings', href: '/admin/settings', icon: Settings },
  ];

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      {/* Mobile sidebar */}
      <div className={clsx("fixed inset-0 z-50 flex lg:hidden", mobileMenuOpen ? "visible" : "invisible")}>
        <div 
          className={clsx("fixed inset-0 bg-slate-900/80 transition-opacity", mobileMenuOpen ? "opacity-100" : "opacity-0")}
          onClick={() => setMobileMenuOpen(false)}
        />
        <div className={clsx("relative flex w-full max-w-xs flex-1 flex-col bg-slate-900 transition-transform", mobileMenuOpen ? "translate-x-0" : "-translate-x-full")}>
          <div className="flex h-16 shrink-0 items-center px-6">
            <span className="text-xl font-bold text-white tracking-tight">Admin Portal</span>
          </div>
          <div className="flex flex-1 flex-col overflow-y-auto pt-5 pb-4">
            <nav className="flex-1 space-y-1 px-4">
              {navigation.map((item) => {
                const isActive = location.pathname === item.href;
                return (
                  <button
                    key={item.name}
                    onClick={() => { navigate(item.href); setMobileMenuOpen(false); }}
                    className={clsx(
                      isActive ? 'bg-slate-800 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white',
                      'group flex w-full items-center rounded-md px-2 py-2 text-base font-medium transition-colors'
                    )}
                  >
                    <item.icon className={clsx(isActive ? 'text-white' : 'text-slate-400 group-hover:text-white', 'mr-4 h-6 w-6 shrink-0')} />
                    {item.name}
                  </button>
                );
              })}
            </nav>
          </div>
          <div className="flex shrink-0 border-t border-slate-800 p-4">
            <button onClick={handleLogout} className="group block w-full shrink-0">
              <div className="flex items-center">
                <div>
                  <div className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-slate-800">
                    <span className="text-sm font-medium text-white">{profile?.name?.charAt(0) || 'A'}</span>
                  </div>
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-white">{profile?.name || 'Administrator'}</p>
                  <p className="text-xs font-medium text-slate-400 group-hover:text-slate-300">Sign out</p>
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden lg:flex lg:w-64 lg:shrink-0">
        <div className="flex flex-col w-full bg-slate-900 border-r border-slate-800">
          <div className="flex h-16 shrink-0 items-center px-6 border-b border-slate-800">
            <span className="text-xl font-bold text-white tracking-tight">Admin Portal</span>
          </div>
          <div className="flex flex-1 flex-col overflow-y-auto pt-5 pb-4">
            <nav className="flex-1 space-y-1 px-4">
              {navigation.map((item) => {
                const isActive = location.pathname === item.href;
                return (
                  <button
                    key={item.name}
                    onClick={() => navigate(item.href)}
                    className={clsx(
                      isActive ? 'bg-slate-800 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white',
                      'group flex w-full items-center rounded-md px-2 py-2 text-sm font-medium transition-colors'
                    )}
                  >
                    <item.icon className={clsx(isActive ? 'text-white' : 'text-slate-400 group-hover:text-white', 'mr-3 h-5 w-5 shrink-0')} />
                    {item.name}
                  </button>
                );
              })}
            </nav>
          </div>
          <div className="flex shrink-0 border-t border-slate-800 p-4">
            <button onClick={handleLogout} className="group block w-full shrink-0">
              <div className="flex items-center">
                <div>
                  <div className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-slate-800">
                    <span className="text-sm font-medium text-white">{profile?.name?.charAt(0) || 'A'}</span>
                  </div>
                </div>
                <div className="ml-3 text-left">
                  <p className="text-sm font-medium text-white">{profile?.name || 'Administrator'}</p>
                  <p className="flex items-center text-xs font-medium text-slate-400 group-hover:text-slate-300">
                    <LogOut className="mr-1 h-3 w-3" /> Sign out
                  </p>
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Main content area */}
      <div className="flex flex-1 flex-col w-0 overflow-hidden">
        <div className="lg:hidden pl-1 pt-1 sm:pl-3 sm:pt-3 bg-white border-b border-slate-200">
          <div className="flex items-center justify-between py-2 px-4">
            <span className="text-lg font-bold text-slate-900 tracking-tight">Admin Portal</span>
            <button
              type="button"
              className="-ml-0.5 -mt-0.5 inline-flex h-12 w-12 items-center justify-center rounded-md text-slate-500 hover:text-slate-900 focus:outline-none"
              onClick={() => setMobileMenuOpen(true)}
            >
              <span className="sr-only">Open sidebar</span>
              <Menu className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>
        </div>
        <main className="flex-1 relative z-0 overflow-y-auto focus:outline-none">
          <div className="py-6">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <Outlet />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
