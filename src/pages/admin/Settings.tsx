import React from 'react';
import { Settings as SettingsIcon, Save, Key, User, Shield } from 'lucide-react';

export default function Settings() {
  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      <div className="flex items-center space-x-3 mb-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-900">
          <SettingsIcon className="h-6 w-6 text-white" />
        </div>
        <div>
          <h2 className="text-xl font-bold leading-7 text-slate-900">Platform Settings</h2>
          <p className="text-sm text-slate-500">Manage application preferences and security.</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm ring-1 ring-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center gap-2">
          <User className="h-5 w-5 text-slate-500" />
          <h3 className="text-lg font-semibold text-slate-900">Profile Settings</h3>
        </div>
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium leading-6 text-slate-900">Admin Name</label>
              <div className="mt-2">
                <input type="text" defaultValue="Admin User" className="block w-full rounded-md border-0 py-1.5 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 focus:ring-2 focus:ring-inset focus:ring-slate-900 sm:text-sm sm:leading-6" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium leading-6 text-slate-900">Email Address</label>
              <div className="mt-2">
                <input type="email" defaultValue="admin@example.com" disabled className="block w-full rounded-md border-0 py-1.5 text-slate-500 bg-slate-50 shadow-sm ring-1 ring-inset ring-slate-200 sm:text-sm sm:leading-6 cursor-not-allowed" />
              </div>
            </div>
          </div>
          <div className="pt-4">
             <button className="inline-flex items-center gap-2 rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-slate-800">
                <Save className="h-4 w-4" /> Save Profile
             </button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm ring-1 ring-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center gap-2">
          <Shield className="h-5 w-5 text-slate-500" />
          <h3 className="text-lg font-semibold text-slate-900">Security & API</h3>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium leading-6 text-slate-900">Gemini API Key</label>
            <p className="text-xs text-slate-500 mb-2">This is configured in the Supabase Dashboard Edge Function Secrets, not here.</p>
            <div className="mt-2 relative rounded-md shadow-sm">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <Key className="h-4 w-4 text-slate-400" />
              </div>
              <input type="password" defaultValue="************************" disabled className="block w-full rounded-md border-0 py-1.5 pl-10 text-slate-500 bg-slate-50 ring-1 ring-inset ring-slate-200 sm:text-sm sm:leading-6 cursor-not-allowed" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
