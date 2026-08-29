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
    <div className="flex h-screen overflow-hidden bg-[#050505] animate-fade-in font-sans">
      {/* Mobile sidebar */}
      <div className={clsx("fixed inset-0 z-50 flex lg:hidden", mobileMenuOpen ? "visible" : "invisible")}>
        <div 
          className={clsx("fixed inset-0 bg-black/90 transition-opacity", mobileMenuOpen ? "opacity-100" : "opacity-0")}
          onClick={() => setMobileMenuOpen(false)}
        />
        <div className={clsx("relative flex w-full max-w-xs flex-1 flex-col bg-[#0f0f0f] border-r-2 border-white/10 transition-transform", mobileMenuOpen ? "translate-x-0" : "-translate-x-full")}>
          <div className="flex h-20 shrink-0 items-center px-6 border-b-2 border-white/10 bg-[#050505]">
            <span className="text-2xl font-black text-white uppercase tracking-tighter">STUDENT<span className="text-accent">.</span></span>
          </div>
          <div className="flex flex-1 flex-col overflow-y-auto pt-5 pb-4">
            <nav className="flex-1 space-y-4 px-4 mt-6">
              {navigation.map((item) => {
                const isActive = location.pathname === item.href;
                return (
                  <button
                    key={item.name}
                    onClick={() => { navigate(item.href); setMobileMenuOpen(false); }}
                    className={clsx(
                      isActive ? 'text-accent border-l-4 border-accent pl-4' : 'text-slate-400 hover:text-white border-l-4 border-transparent pl-4 hover:border-white/30',
                      'group flex w-full items-center py-2 text-lg font-bold transition-all duration-200 uppercase tracking-wide'
                    )}
                  >
                    <item.icon className={clsx(isActive ? 'text-accent' : 'text-slate-500 group-hover:text-white', 'mr-4 h-6 w-6 shrink-0 transition-colors duration-200')} />
                    {item.name}
                  </button>
                );
              })}
            </nav>
          </div>
          <div className="flex shrink-0 border-t-2 border-white/10 p-4 bg-[#050505]">
            <button onClick={handleLogout} className="group block w-full shrink-0">
              <div className="flex items-center">
                <div>
                  <div className="inline-flex h-12 w-12 items-center justify-center bg-accent text-black">
                    <span className="text-xl font-black">{profile?.name?.charAt(0) || 'S'}</span>
                  </div>
                </div>
                <div className="ml-3 text-left">
                  <p className="text-sm font-black text-white uppercase tracking-wider">{profile?.name || 'Student'}</p>
                  <p className="text-xs font-bold text-slate-500 group-hover:text-accent transition-colors uppercase mt-1">Sign out</p>
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden lg:flex lg:w-80 lg:shrink-0">
        <div className="flex flex-col w-full bg-[#0a0a0a] border-r-2 border-white/10 relative overflow-hidden">
          
          <div className="flex h-24 shrink-0 items-center px-8 border-b-2 border-white/10 bg-[#050505] relative z-10">
            <span className="text-3xl font-black text-white uppercase tracking-tighter">STUDENT<span className="text-accent">.</span></span>
          </div>
          
          <div className="px-8 py-10 border-b-2 border-white/10 bg-[#0a0a0a] relative z-10">
             <div className="flex items-center group">
                <div className="h-16 w-16 bg-white text-black flex items-center justify-center text-3xl font-black group-hover:bg-accent group-hover:shadow-[4px_4px_0px_#ffffff] transition-all duration-300">
                  {profile?.name?.charAt(0) || 'S'}
                </div>
                <div className="ml-5">
                  <h3 className="text-lg font-black text-white tracking-wider uppercase">{profile?.name || 'Student'}</h3>
                  <p className="text-sm font-bold text-slate-400 mt-1">{profile?.register_number || 'Register No'}</p>
                  <div className="flex mt-3 space-x-2">
                    {profile?.department && (
                      <span className="inline-flex items-center bg-white/10 border border-white/20 px-2 py-1 text-[10px] font-black text-white uppercase tracking-widest">
                        {profile.department}
                      </span>
                    )}
                    {profile?.year && (
                      <span className="inline-flex items-center bg-accent/20 border border-accent/40 px-2 py-1 text-[10px] font-black text-accent uppercase tracking-widest">
                        {profile.year}
                      </span>
                    )}
                  </div>
                </div>
             </div>
          </div>

          <div className="flex flex-1 flex-col overflow-y-auto pt-10 pb-4 relative z-10">
            <nav className="flex-1 space-y-6 px-8">
              {navigation.map((item) => {
                const isActive = location.pathname === item.href;
                return (
                  <button
                    key={item.name}
                    onClick={() => navigate(item.href)}
                    className={clsx(
                      isActive ? 'text-accent border-l-4 border-accent pl-4' : 'text-slate-400 hover:text-white border-l-4 border-transparent pl-4 hover:border-white/30',
                      'group flex w-full items-center text-left text-sm font-black uppercase tracking-widest transition-all duration-200'
                    )}
                  >
                    <item.icon className={clsx(isActive ? 'text-accent' : 'text-slate-500 group-hover:text-white', 'mr-5 h-6 w-6 shrink-0 transition-colors duration-200')} />
                    {item.name}
                  </button>
                );
              })}
            </nav>
          </div>
          <div className="flex shrink-0 border-t-2 border-white/10 p-6 relative z-10 bg-[#050505]">
            <button 
              onClick={handleLogout} 
              className="group flex w-full items-center text-sm font-black text-slate-400 hover:text-accent uppercase tracking-widest transition-all duration-200"
            >
              <LogOut className="mr-5 h-6 w-6 shrink-0 text-slate-500 group-hover:text-accent transition-colors" />
              Sign out
            </button>
          </div>
        </div>
      </div>

      {/* Main content area */}
      <div className="flex flex-1 flex-col w-0 overflow-hidden relative">
        <div className="lg:hidden bg-[#050505] border-b-2 border-white/10 z-20">
          <div className="flex items-center justify-between py-4 px-6">
            <span className="text-xl font-black text-white uppercase tracking-tighter">STUDENT<span className="text-accent">.</span></span>
            <button
              type="button"
              className="-mr-2 inline-flex h-12 w-12 items-center justify-center text-white hover:text-accent focus:outline-none transition-colors"
              onClick={() => setMobileMenuOpen(true)}
            >
              <span className="sr-only">Open sidebar</span>
              <Menu className="h-8 w-8" aria-hidden="true" />
            </button>
          </div>
        </div>
        <main className="flex-1 relative z-0 overflow-y-auto focus:outline-none scroll-smooth">
          <div className="py-12 animate-slide-up">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <Outlet />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
