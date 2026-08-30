import React from 'react';
import { Settings as SettingsIcon, Save, Key, User, Shield } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';

export default function Settings() {
  const inputClass = "block w-full rounded-md border border-dark-border bg-dark-bg py-1.5 px-3 text-text-primary placeholder:text-text-muted focus:ring-1 focus:ring-status-info focus:border-status-info sm:text-sm transition-colors";
  const disabledInputClass = "block w-full rounded-md border border-dark-border bg-dark-surface-secondary py-1.5 px-3 text-text-muted sm:text-sm cursor-not-allowed opacity-70";

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-fade-in pb-12">
      <div className="flex items-center space-x-4 mb-8">
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-dark-surface border border-dark-border">
          <SettingsIcon className="h-6 w-6 text-text-primary" />
        </div>
        <div>
          <h2 className="text-2xl font-semibold leading-7 text-text-primary tracking-tight">Platform Settings</h2>
          <p className="text-sm text-text-muted mt-1">Manage application preferences and security.</p>
        </div>
      </div>

      <Card noPadding>
        <div className="px-6 py-4 border-b border-dark-border flex items-center gap-2 bg-dark-surface-secondary">
          <User className="h-5 w-5 text-text-secondary" />
          <h3 className="text-lg font-semibold text-text-primary">Profile Settings</h3>
        </div>
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1.5">Admin Name</label>
              <div>
                <input type="text" defaultValue="Admin User" className={inputClass} />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1.5">Email Address</label>
              <div>
                <input type="email" defaultValue="admin@example.com" disabled className={disabledInputClass} />
              </div>
            </div>
          </div>
          <div className="pt-4 border-t border-dark-border mt-6">
             <Button variant="primary" className="gap-2">
                <Save className="h-4 w-4" /> Save Profile
             </Button>
          </div>
        </div>
      </Card>

      <Card noPadding>
        <div className="px-6 py-4 border-b border-dark-border flex items-center gap-2 bg-dark-surface-secondary">
          <Shield className="h-5 w-5 text-text-secondary" />
          <h3 className="text-lg font-semibold text-text-primary">Security & API</h3>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1.5">Gemini API Key</label>
            <p className="text-xs text-text-muted mb-3">This is configured in the Supabase Dashboard Edge Function Secrets, not here.</p>
            <div className="relative rounded-md">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <Key className="h-4 w-4 text-text-muted" />
              </div>
              <input type="password" defaultValue="************************" disabled className={`${disabledInputClass} pl-10`} />
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
