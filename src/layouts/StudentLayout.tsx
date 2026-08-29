import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { 
  LayoutDashboard, Brain, Code2, Target,
  Settings, LogOut, Menu, X, Lightbulb
} from 'lucide-react';
import clsx from 'clsx';

export default function StudentLayout() {
  const { signOut, profile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigation = [
    { name: 'Dashboard', href: '/student/dashboard', icon: LayoutDashboard },
    { name: 'Aptitude Analysis', href: '/student/aptitude', icon: Brain },
    { name: 'Programming Profile', href: '/student/programming', icon: Code2 },
    { name: 'Domain Recommendation', href: '/student/domains', icon: Target },
    { name: 'Improvement Plan', href: '/student/improvement', icon: Lightbulb },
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
          className={clsx("fixed inset-0 bg-primary-900/80 transition-opacity", mobileMenuOpen ? "opacity-100" : "opacity-0")}
          onClick={() => setMobileMenuOpen(false)}
        />
        <div className={clsx("relative flex w-full max-w-xs flex-1 flex-col bg-primary-900 transition-transform", mobileMenuOpen ? "translate-x-0" : "-translate-x-full")}>
          <div className="flex h-16 shrink-0 items-center px-6">
            <span className="text-xl font-bold text-white tracking-tight">Student Portal</span>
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
                      isActive ? 'bg-primary-800 text-white' : 'text-primary-100 hover:bg-primary-800 hover:text-white',
                      'group flex w-full items-center rounded-md px-2 py-2 text-base font-medium transition-colors'
                    )}
                  >
                    <item.icon className={clsx(isActive ? 'text-white' : 'text-primary-300 group-hover:text-white', 'mr-4 h-6 w-6 shrink-0')} />
                    {item.name}
                  </button>
                );
              })}
            </nav>
          </div>
          <div className="flex shrink-0 border-t border-primary-800 p-4">
            <button onClick={handleLogout} className="group block w-full shrink-0">
              <div className="flex items-center">
                <div>
                  <div className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-primary-800 border border-primary-700">
                    <span className="text-sm font-medium text-white">{profile?.name?.charAt(0) || 'S'}</span>
                  </div>
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-white">{profile?.name || 'Student'}</p>
                  <p className="text-xs font-medium text-primary-300 group-hover:text-white">Sign out</p>
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden lg:flex lg:w-72 lg:shrink-0">
        <div className="flex flex-col w-full bg-primary-900 border-r border-primary-800 shadow-xl">
          <div className="flex h-16 shrink-0 items-center px-6 border-b border-primary-800 bg-primary-950/50">
            <span className="text-xl font-bold text-white tracking-tight">Student Portal</span>
          </div>
          
          <div className="px-6 py-6 border-b border-primary-800">
             <div className="flex items-center">
                <div className="h-12 w-12 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-lg font-bold shadow-inner">
                  {profile?.name?.charAt(0) || 'S'}
                </div>
                <div className="ml-4">
                  <h3 className="text-sm font-semibold text-white">{profile?.name || 'Student Name'}</h3>
                  <p className="text-xs text-primary-200 mt-1">{profile?.register_number || 'Register No'}</p>
                  <div className="flex mt-1 space-x-2">
                    <span className="inline-flex items-center rounded-full bg-primary-800 px-2 py-0.5 text-xs font-medium text-primary-100">
                      {profile?.department || 'Dept'}
                    </span>
                    <span className="inline-flex items-center rounded-full bg-primary-800 px-2 py-0.5 text-xs font-medium text-primary-100">
                      {profile?.year || 'Year'}
                    </span>
                  </div>
                </div>
             </div>
          </div>

          <div className="flex flex-1 flex-col overflow-y-auto pt-5 pb-4">
            <nav className="flex-1 space-y-2 px-4">
              {navigation.map((item) => {
                const isActive = location.pathname === item.href;
                return (
                  <button
                    key={item.name}
                    onClick={() => navigate(item.href)}
                    className={clsx(
                      isActive ? 'bg-primary-800 text-white shadow-sm ring-1 ring-primary-700' : 'text-primary-100 hover:bg-primary-800 hover:text-white',
                      'group flex w-full items-center rounded-lg px-3 py-2.5 text-sm font-medium transition-all'
                    )}
                  >
                    <item.icon className={clsx(isActive ? 'text-white' : 'text-primary-300 group-hover:text-white', 'mr-3 h-5 w-5 shrink-0')} />
                    {item.name}
                  </button>
                );
              })}
            </nav>
          </div>
          <div className="flex shrink-0 border-t border-primary-800 p-4">
            <button 
              onClick={handleLogout} 
              className="group flex w-full items-center rounded-lg px-3 py-2 text-sm font-medium text-primary-100 hover:bg-primary-800 hover:text-white transition-colors"
            >
              <LogOut className="mr-3 h-5 w-5 shrink-0 text-primary-300 group-hover:text-white" />
              Sign out
            </button>
          </div>
        </div>
      </div>

      {/* Main content area */}
      <div className="flex flex-1 flex-col w-0 overflow-hidden">
        <div className="lg:hidden pl-1 pt-1 sm:pl-3 sm:pt-3 bg-white border-b border-slate-200">
          <div className="flex items-center justify-between py-2 px-4">
            <span className="text-lg font-bold text-slate-900 tracking-tight">Student Portal</span>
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
        <main className="flex-1 relative z-0 overflow-y-auto focus:outline-none bg-slate-50/50">
          <div className="py-8">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <Outlet />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
