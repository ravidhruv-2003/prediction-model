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
      
      // Let's assume the email format is: register_number + "@student.local"
      const fakeEmail = `${registerNumber.toLowerCase().trim()}@student.local`;
      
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
    <div className="flex min-h-screen items-center justify-center bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8 rounded-2xl bg-white p-10 shadow-xl ring-1 ring-slate-200">
        <div>
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary-50">
            <GraduationCap className="h-8 w-8 text-primary-600" />
          </div>
          <h2 className="mt-6 text-center text-3xl font-bold tracking-tight text-slate-900">
            Student Login
          </h2>
          <p className="mt-2 text-center text-sm text-slate-600">
            Sign in to view your performance predictions
          </p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleLogin}>
          <div className="space-y-4 rounded-md shadow-sm">
            <div>
              <label htmlFor="register-number" className="sr-only">
                Register Number
              </label>
              <input
                id="register-number"
                name="registerNumber"
                type="text"
                required
                className="relative block w-full rounded-md border-0 py-1.5 text-slate-900 ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:z-10 focus:ring-2 focus:ring-inset focus:ring-primary-600 sm:text-sm sm:leading-6 px-3"
                placeholder="Register Number (e.g. 911723104087)"
                value={registerNumber}
                onChange={(e) => setRegisterNumber(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="password" className="sr-only">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                className="relative block w-full rounded-md border-0 py-1.5 text-slate-900 ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:z-10 focus:ring-2 focus:ring-inset focus:ring-primary-600 sm:text-sm sm:leading-6 px-3"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-x-2 rounded-md bg-red-50 p-3 text-sm text-red-700">
              <AlertCircle className="h-5 w-5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <button
              type="submit"
              disabled={loading}
              className="group relative flex w-full justify-center rounded-md bg-primary-600 px-3 py-2 text-sm font-semibold text-white hover:bg-primary-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                'Sign in'
              )}
            </button>
          </div>
          
          <div className="text-center">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="text-sm font-medium text-primary-600 hover:text-primary-500"
            >
              Back to Home
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
