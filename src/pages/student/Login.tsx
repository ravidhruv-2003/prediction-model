import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { GraduationCap, AlertCircle, Loader2 } from 'lucide-react';

export default function StudentLogin() {
  const navigate = useNavigate();
  const [registerNumber, setRegisterNumber] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Step 1: Query the profiles table to get the email associated with this register number
      // We do this using the supabase service, but the user is not authenticated yet.
      // Wait, RLS prevents reading profiles if not authenticated.
      // So, authentication MUST happen via email or phone. 
      // The requirement says: "Username: Register Number"
      // Since Supabase Auth doesn't support custom fields for login out of the box without a custom auth server or using email,
      // the standard workaround is to map the register number to an email format like `<register_number>@student.mzc.edu` behind the scenes,
      // or use a custom edge function for auth.
      
      // Let's assume the email format is: register_number + "@student.edu"
      const fakeEmail = `${registerNumber.toLowerCase().trim()}@student.edu`;
      
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: fakeEmail,
        password: password,
      });

      if (signInError) {
        throw signInError;
      }

      if (data.user) {
        // We let the AuthProvider handle the role routing, or we navigate directly
        navigate('/student/dashboard');
      }
    } catch (err: any) {
      setError(err.message || 'Invalid register number or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#050505] font-sans text-white selection:bg-accent selection:text-black">
      {/* Left side - Massive Typography */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 border-r-2 border-white/10 relative overflow-hidden">
        {/* Animated Marquee Background */}
        <div className="absolute inset-0 opacity-5 pointer-events-none flex flex-col justify-around overflow-hidden whitespace-nowrap">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="animate-marquee flex gap-4 text-[10rem] font-black uppercase leading-none tracking-tighter" style={{ animationDuration: `${20 + i * 5}s`, animationDirection: i % 2 === 0 ? 'normal' : 'reverse' }}>
              <span>STUDENT LOGIN</span>
              <span className="text-outline">STUDENT LOGIN</span>
            </div>
          ))}
        </div>
        
        <div className="relative z-10">
          <div className="inline-flex h-20 w-20 items-center justify-center bg-accent text-black mb-12">
            <GraduationCap className="h-10 w-10" />
          </div>
          <h1 className="text-7xl xl:text-8xl font-black uppercase tracking-tighter leading-none">
            Welcome<br/>
            <span className="text-accent">Back.</span>
          </h1>
        </div>
        
        <div className="relative z-10 max-w-sm">
          <p className="text-xl font-bold text-slate-400 uppercase tracking-widest leading-relaxed">
            Access your performance predictions and track your progress.
          </p>
        </div>
      </div>

      {/* Right side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 lg:p-24 relative">
        <div className="w-full max-w-md space-y-12 animate-fade-in relative z-10">
          
          {/* Mobile Header (Hidden on Desktop) */}
          <div className="lg:hidden text-center mb-12">
            <div className="mx-auto inline-flex h-20 w-20 items-center justify-center bg-accent text-black mb-8">
              <GraduationCap className="h-10 w-10" />
            </div>
            <h1 className="text-5xl font-black uppercase tracking-tighter leading-none mb-4">
              Welcome<br/><span className="text-accent">Back.</span>
            </h1>
          </div>

          <form className="space-y-8" onSubmit={handleLogin}>
            <div className="space-y-6">
              <div className="group relative">
                <label htmlFor="register-number" className="block text-sm font-black uppercase tracking-widest text-slate-400 mb-2 group-focus-within:text-accent transition-colors">
                  Register Number
                </label>
                <input
                  id="register-number"
                  name="registerNumber"
                  type="text"
                  required
                  className="block w-full bg-transparent border-0 border-b-4 border-white/20 py-4 text-white placeholder:text-slate-700 focus:ring-0 focus:border-accent text-2xl font-bold transition-all duration-300 uppercase tracking-wider"
                  placeholder="e.g. 911723104087"
                  value={registerNumber}
                  onChange={(e) => setRegisterNumber(e.target.value)}
                />
              </div>
              <div className="group relative">
                <label htmlFor="password" className="block text-sm font-black uppercase tracking-widest text-slate-400 mb-2 group-focus-within:text-accent transition-colors">
                  Password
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
                  'ENTER SYSTEM'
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
    </div>
  );
}
