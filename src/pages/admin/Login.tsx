import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { ShieldCheck, AlertCircle, Loader2 } from 'lucide-react';

export default function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) {
        throw signInError;
      }

      if (data.user) {
        navigate('/admin/dashboard');
      }
    } catch (err: any) {
      setError(err.message || 'Invalid admin credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#050505] font-sans text-white selection:bg-accent selection:text-black">
      {/* Left side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 lg:p-24 relative z-10">
        <div className="w-full max-w-md space-y-12 animate-fade-in relative z-10">
          
          {/* Mobile Header (Hidden on Desktop) */}
          <div className="lg:hidden text-center mb-12">
            <div className="mx-auto inline-flex h-20 w-20 items-center justify-center bg-accent text-black mb-8">
              <ShieldCheck className="h-10 w-10" />
            </div>
            <h1 className="text-5xl font-black uppercase tracking-tighter leading-none mb-4">
              Admin<br/><span className="text-accent">Portal.</span>
            </h1>
          </div>

          <form className="space-y-8" onSubmit={handleLogin}>
            <div className="space-y-6">
              <div className="group relative">
                <label htmlFor="email" className="block text-sm font-black uppercase tracking-widest text-slate-400 mb-2 group-focus-within:text-accent transition-colors">
                  Administrator Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  className="block w-full bg-transparent border-0 border-b-4 border-white/20 py-4 text-white placeholder:text-slate-700 focus:ring-0 focus:border-accent text-2xl font-bold transition-all duration-300 tracking-wider"
                  placeholder="admin@institution.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="group relative">
                <label htmlFor="password" className="block text-sm font-black uppercase tracking-widest text-slate-400 mb-2 group-focus-within:text-accent transition-colors">
                  Access Code
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  className="block w-full bg-transparent border-0 border-b-4 border-white/20 py-4 text-white placeholder:text-slate-700 focus:ring-0 focus:border-accent text-2xl font-bold transition-all duration-300"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-x-4 bg-red-950/50 border-l-4 border-red-500 p-4 animate-fade-in">
                <AlertCircle className="h-6 w-6 text-red-500 shrink-0" />
                <span className="text-sm font-bold text-red-200 uppercase tracking-wide">{error}</span>
              </div>
            )}

            <div className="pt-4">
              <button
                type="submit"
                disabled={loading}
                className="brutalist-button w-full text-xl"
              >
                {loading ? (
                  <Loader2 className="h-8 w-8 animate-spin" />
                ) : (
                  'AUTHORIZE ACCESS'
                )}
              </button>
            </div>
            
            <div className="text-center pt-8">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="text-sm font-black uppercase tracking-widest text-slate-500 hover:text-white transition-colors border-b-2 border-transparent hover:border-white pb-1"
              >
                RETURN HOME
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Right side - Massive Typography */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 border-l-2 border-white/10 relative overflow-hidden bg-[#0a0a0a]">
        {/* Animated Marquee Background */}
        <div className="absolute inset-0 opacity-5 pointer-events-none flex flex-col justify-around overflow-hidden whitespace-nowrap">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="animate-marquee flex gap-4 text-[10rem] font-black uppercase leading-none tracking-tighter" style={{ animationDuration: `${20 + i * 5}s`, animationDirection: i % 2 === 0 ? 'reverse' : 'normal' }}>
              <span>ADMIN ACCESS</span>
              <span className="text-outline">RESTRICTED AREA</span>
            </div>
          ))}
        </div>
        
        <div className="relative z-10 flex flex-col items-end text-right">
          <div className="inline-flex h-20 w-20 items-center justify-center bg-accent text-black mb-12">
            <ShieldCheck className="h-10 w-10" />
          </div>
          <h1 className="text-7xl xl:text-8xl font-black uppercase tracking-tighter leading-none">
            System<br/>
            <span className="text-accent">Control.</span>
          </h1>
        </div>
        
        <div className="relative z-10 max-w-sm self-end text-right">
          <p className="text-xl font-bold text-slate-400 uppercase tracking-widest leading-relaxed">
            Manage student records and system configurations.
          </p>
        </div>
      </div>
    </div>
  );
}
