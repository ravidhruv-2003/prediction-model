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
    <div className="flex h-screen overflow-hidden bg-dark-bg animate-fade-in font-sans text-text-primary">
      {/* Mobile sidebar */}
      <div className={clsx("fixed inset-0 z-50 flex lg:hidden", mobileMenuOpen ? "visible" : "invisible")}>
        <div 
          className={clsx("fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity", mobileMenuOpen ? "opacity-100" : "opacity-0")}
          onClick={() => setMobileMenuOpen(false)}
        />
        <div className={clsx("relative flex w-full max-w-xs flex-1 flex-col bg-dark-surface border-r border-dark-border transition-transform", mobileMenuOpen ? "translate-x-0" : "-translate-x-full")}>
          <div className="flex h-16 shrink-0 items-center px-6 border-b border-dark-border bg-dark-bg">
            <span className="text-xl font-semibold text-text-primary tracking-tight">Admin<span className="text-status-info">.</span></span>
          </div>
          <div className="flex flex-1 flex-col overflow-y-auto pt-5 pb-4">
            <nav className="flex-1 space-y-2 px-4 mt-4">
              {navigation.map((item) => {
                const isActive = location.pathname === item.href;
                return (
                  <button
                    key={item.name}
                    onClick={() => { navigate(item.href); setMobileMenuOpen(false); }}
                    className={clsx(
                      isActive ? 'bg-dark-surface-secondary text-text-primary border-l-2 border-status-info' : 'text-text-secondary hover:text-text-primary hover:bg-dark-surface-secondary/50 border-l-2 border-transparent',
                      'group flex w-full items-center px-3 py-2 text-sm font-medium transition-colors duration-200 rounded-r-md'
                    )}
                  >
                    <item.icon strokeWidth={1.5} className={clsx(isActive ? 'text-status-info' : 'text-text-muted group-hover:text-text-primary', 'mr-3 h-5 w-5 shrink-0 transition-colors duration-200')} />
                    {item.name}
                  </button>
                );
              })}
            </nav>
          </div>
          <div className="flex shrink-0 border-t border-dark-border p-4 bg-dark-bg">
            <button onClick={handleLogout} className="group block w-full shrink-0">
              <div className="flex items-center">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded bg-dark-surface-secondary text-text-primary border border-dark-border">
                  <span className="text-sm font-semibold">{profile?.name?.charAt(0) || 'A'}</span>
                </div>
                <div className="ml-3 text-left">
                  <p className="text-sm font-medium text-text-primary">{profile?.name || 'Admin'}</p>
                  <p className="text-xs text-text-muted group-hover:text-text-primary transition-colors mt-0.5">Sign out</p>
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden lg:flex lg:w-64 lg:shrink-0">
        <div className="flex flex-col w-full bg-dark-bg border-r border-dark-border relative overflow-hidden">
          
          <div className="flex h-16 shrink-0 items-center px-6 border-b border-dark-border bg-dark-bg relative z-10">
            <span className="text-xl font-semibold text-text-primary tracking-tight">Admin Console</span>
          </div>
          
          <div className="px-6 py-6 border-b border-dark-border bg-dark-bg relative z-10">
             <div className="flex items-center group">
                <div className="h-10 w-10 rounded bg-dark-surface border border-dark-border text-text-primary flex items-center justify-center text-sm font-semibold transition-all duration-300">
                  {profile?.name?.charAt(0) || 'A'}
                </div>
                <div className="ml-4 overflow-hidden">
                  <h3 className="text-sm font-semibold text-text-primary truncate">{profile?.name || 'Administrator'}</h3>
                  <div className="flex mt-1">
                    <span className="inline-flex items-center text-[11px] font-medium text-status-info">
                      System Admin
                    </span>
                  </div>
                </div>
             </div>
          </div>

          <div className="flex flex-1 flex-col overflow-y-auto pt-6 pb-4 relative z-10">
            <nav className="flex-1 space-y-1 px-3">
              <div className="px-3 mb-2 text-xs font-semibold text-text-muted uppercase tracking-wider">Overview</div>
              {navigation.slice(0, 3).map((item) => {
                const isActive = location.pathname === item.href;
                return (
                  <button
                    key={item.name}
                    onClick={() => navigate(item.href)}
                    className={clsx(
                      isActive ? 'bg-dark-surface-secondary text-text-primary' : 'text-text-secondary hover:text-text-primary hover:bg-dark-surface-secondary/50',
                      'group flex w-full items-center px-3 py-2 text-sm font-medium rounded-md transition-colors duration-200'
                    )}
                  >
                    <item.icon strokeWidth={1.5} className={clsx(isActive ? 'text-text-primary' : 'text-text-muted group-hover:text-text-primary', 'mr-3 h-5 w-5 shrink-0 transition-colors duration-200')} />
                    {item.name}
                  </button>
                );
              })}
              
              <div className="px-3 mt-6 mb-2 text-xs font-semibold text-text-muted uppercase tracking-wider">Management</div>
              {navigation.slice(3).map((item) => {
                const isActive = location.pathname === item.href;
                return (
                  <button
                    key={item.name}
                    onClick={() => navigate(item.href)}
                    className={clsx(
                      isActive ? 'bg-dark-surface-secondary text-text-primary' : 'text-text-secondary hover:text-text-primary hover:bg-dark-surface-secondary/50',
                      'group flex w-full items-center px-3 py-2 text-sm font-medium rounded-md transition-colors duration-200'
                    )}
                  >
                    <item.icon strokeWidth={1.5} className={clsx(isActive ? 'text-text-primary' : 'text-text-muted group-hover:text-text-primary', 'mr-3 h-5 w-5 shrink-0 transition-colors duration-200')} />
                    {item.name}
                  </button>
                );
              })}
            </nav>
          </div>
          <div className="flex shrink-0 border-t border-dark-border p-4 relative z-10 bg-dark-bg">
            <button 
              onClick={handleLogout} 
              className="group flex w-full items-center px-3 py-2 text-sm font-medium text-text-secondary hover:text-text-primary hover:bg-dark-surface-secondary/50 rounded-md transition-colors duration-200"
            >
              <LogOut strokeWidth={1.5} className="mr-3 h-5 w-5 shrink-0 text-text-muted group-hover:text-text-primary transition-colors" />
              Sign out
            </button>
          </div>
        </div>
      </div>

      {/* Main content area */}
      <div className="flex flex-1 flex-col w-0 overflow-hidden relative bg-dark-bg">
        <div className="lg:hidden bg-dark-bg border-b border-dark-border z-20">
          <div className="flex items-center justify-between py-3 px-4">
            <span className="text-lg font-semibold text-text-primary tracking-tight">Admin Console</span>
            <button
              type="button"
              className="-mr-2 inline-flex h-10 w-10 items-center justify-center rounded-md text-text-secondary hover:text-text-primary focus:outline-none transition-colors"
              onClick={() => setMobileMenuOpen(true)}
            >
              <span className="sr-only">Open sidebar</span>
              <Menu className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>
        </div>
        <main className="flex-1 relative z-0 overflow-y-auto focus:outline-none scroll-smooth">
          <div className="py-8 animate-fade-in-up">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <Outlet />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
