import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import { KeyRound, AlertCircle, Loader2 } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';

export default function ChangePassword() {
  const navigate = useNavigate();
  const { refreshProfile } = useAuth();
  
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.');
      return;
    }

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setLoading(true);

    try {
      // Supabase update user password
      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword
      });

      if (updateError) {
        throw updateError;
      }

      // Update the profile to set must_change_password to false
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { error: profileError } = await supabase
          .from('profiles')
          .update({ must_change_password: false })
          .eq('auth_user_id', user.id);
          
        if (profileError) {
           throw profileError;
        }
      }

      // Refresh the context so it knows the user doesn't need to change password anymore
      await refreshProfile();
      
      // Navigate to dashboard
      navigate('/student/dashboard');
      
    } catch (err: any) {
      setError(err.message || 'Failed to update password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-64px)] items-center justify-center p-4 sm:p-8 animate-fade-in">
      <div className="absolute inset-0 bg-dark-bg pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-status-warning/10 rounded-full blur-[128px]"></div>
      </div>
      
      <Card className="w-full max-w-md relative z-10 border-dark-border p-8 sm:p-10">
        <div className="mb-8">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-xl bg-status-warning/10 border border-status-warning/20 shadow-[0_0_15px_rgba(251,191,36,0.15)] mb-6">
            <KeyRound className="h-8 w-8 text-status-warning" />
          </div>
          <h2 className="text-center text-3xl font-bold tracking-tight text-text-primary">
            Change Password
          </h2>
          <p className="mt-2 text-center text-sm text-text-secondary leading-relaxed">
            For security reasons, you must change your default password before accessing your dashboard.
          </p>
        </div>
        
        <form className="space-y-6" onSubmit={handleChangePassword}>
          <div className="space-y-4">
            <div>
              <label htmlFor="current-password" className="block text-sm font-medium text-text-secondary mb-1.5">
                Current Password
              </label>
              <input
                id="current-password"
                name="currentPassword"
                type="password"
                required
                className="block w-full rounded-xl border border-dark-border bg-dark-surface/50 py-2.5 px-4 text-text-primary placeholder:text-text-muted focus:border-status-info focus:ring-1 focus:ring-status-info transition-colors sm:text-sm"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
            </div>
            
            <div>
              <label htmlFor="new-password" className="block text-sm font-medium text-text-secondary mb-1.5">
                New Password
              </label>
              <input
                id="new-password"
                name="newPassword"
                type="password"
                required
                className="block w-full rounded-xl border border-dark-border bg-dark-surface/50 py-2.5 px-4 text-text-primary placeholder:text-text-muted focus:border-status-info focus:ring-1 focus:ring-status-info transition-colors sm:text-sm"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="confirm-password" className="block text-sm font-medium text-text-secondary mb-1.5">
                Confirm New Password
              </label>
              <input
                id="confirm-password"
                name="confirmPassword"
                type="password"
                required
                className="block w-full rounded-xl border border-dark-border bg-dark-surface/50 py-2.5 px-4 text-text-primary placeholder:text-text-muted focus:border-status-info focus:ring-1 focus:ring-status-info transition-colors sm:text-sm"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-3 rounded-xl bg-status-critical/10 border border-status-critical/20 p-4 text-sm text-status-critical animate-fade-in">
              <AlertCircle className="h-5 w-5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <Button
            type="submit"
            disabled={loading}
            className="w-full justify-center"
            size="lg"
          >
            {loading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              'Update Password'
            )}
          </Button>
        </form>
      </Card>
    </div>
  );
}
