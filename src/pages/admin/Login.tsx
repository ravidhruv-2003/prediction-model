import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { ShieldCheck, AlertCircle, Loader2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';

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
    <div className="flex min-h-screen bg-dark-bg font-sans text-text-primary">
      {/* Left side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 lg:p-24 relative z-10">
        <div className="w-full max-w-md space-y-12 animate-fade-in relative z-10">
          
          {/* Mobile Header (Hidden on Desktop) */}
          <div className="lg:hidden text-center mb-12">
            <div className="mx-auto inline-flex h-16 w-16 items-center justify-center bg-dark-surface-secondary border border-dark-border rounded-2xl text-status-info mb-6">
              <ShieldCheck className="h-8 w-8" />
            </div>
            <h1 className="text-4xl font-bold tracking-tight mb-2">
              Admin Portal
            </h1>
          </div>

          <form className="space-y-8" onSubmit={handleLogin}>
            <div className="space-y-6">
              <div className="group relative">
                <label htmlFor="email" className="block text-sm font-medium text-text-secondary mb-2 group-focus-within:text-status-info transition-colors">
                  Administrator Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  className="block w-full bg-dark-surface-secondary border border-dark-border rounded-xl py-4 px-4 text-text-primary placeholder:text-text-muted focus:ring-1 focus:ring-status-info focus:border-status-info transition-all duration-300"
                  placeholder="admin@institution.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="group relative">
                <label htmlFor="password" className="block text-sm font-medium text-text-secondary mb-2 group-focus-within:text-status-info transition-colors">
                  Access Code
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  className="block w-full bg-dark-surface-secondary border border-dark-border rounded-xl py-4 px-4 text-text-primary placeholder:text-text-muted focus:ring-1 focus:ring-status-info focus:border-status-info transition-all duration-300"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-x-3 bg-status-critical/10 border border-status-critical/20 rounded-lg p-4 animate-fade-in">
                <AlertCircle className="h-5 w-5 text-status-critical shrink-0" />
                <span className="text-sm font-medium text-status-critical">{error}</span>
              </div>
            )}

            <div className="pt-4">
              <Button
                variant="primary"
                type="submit"
                disabled={loading}
                className="w-full py-4 text-base font-semibold tracking-wide"
              >
                {loading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  'AUTHORIZE ACCESS'
                )}
              </Button>
            </div>
            
            <div className="text-center pt-8">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="text-sm font-medium text-text-muted hover:text-text-primary transition-colors"
              >
                RETURN HOME
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Right side - Typography/Design */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-center p-12 lg:p-24 border-l border-dark-border bg-dark-surface relative overflow-hidden">
        {/* Ambient glow effect */}
        <div className="absolute inset-0 bg-gradient-to-br from-status-info/10 via-transparent to-status-warning/5 pointer-events-none"></div>
        
        <div className="relative z-10 flex flex-col items-start max-w-lg">
          <div className="inline-flex h-20 w-20 items-center justify-center bg-dark-surface-secondary border border-dark-border rounded-2xl text-status-info mb-10 shadow-lg shadow-status-info/20">
            <ShieldCheck className="h-10 w-10" />
          </div>
          <h1 className="text-6xl xl:text-7xl font-bold tracking-tight leading-[1.1] mb-6">
            System<br/>
            <span className="text-status-info">Control.</span>
          </h1>
          <p className="text-xl text-text-secondary leading-relaxed">
            Manage student records, configure system parameters, and monitor prediction analytics.
          </p>
        </div>
      </div>
    </div>
  );
}
