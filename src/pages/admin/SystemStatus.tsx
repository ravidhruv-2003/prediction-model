import React from 'react';
import { Activity, Server, Database, Cloud, CheckCircle2 } from 'lucide-react';

export default function SystemStatus() {
  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center space-x-3 mb-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100">
          <Activity className="h-6 w-6 text-green-600" />
        </div>
        <div>
          <h2 className="text-xl font-bold leading-7 text-slate-900">System Status</h2>
          <p className="text-sm text-slate-500">Monitor the health of platform services.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm ring-1 ring-slate-200 flex flex-col items-center text-center">
           <div className="h-16 w-16 rounded-full bg-green-50 flex items-center justify-center mb-4">
              <Database className="h-8 w-8 text-green-600" />
           </div>
           <h3 className="text-lg font-semibold text-slate-900">Supabase Database</h3>
           <p className="text-sm text-slate-500 mt-1 mb-4">Postgres database and Auth</p>
           <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-800">
              <CheckCircle2 className="h-4 w-4" /> Operational
           </span>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm ring-1 ring-slate-200 flex flex-col items-center text-center">
           <div className="h-16 w-16 rounded-full bg-green-50 flex items-center justify-center mb-4">
              <Server className="h-8 w-8 text-green-600" />
           </div>
           <h3 className="text-lg font-semibold text-slate-900">Edge Functions</h3>
           <p className="text-sm text-slate-500 mt-1 mb-4">PDF Parsing & AI Inference</p>
           <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-800">
              <CheckCircle2 className="h-4 w-4" /> Operational
           </span>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm ring-1 ring-slate-200 flex flex-col items-center text-center">
           <div className="h-16 w-16 rounded-full bg-green-50 flex items-center justify-center mb-4">
              <Cloud className="h-8 w-8 text-green-600" />
           </div>
           <h3 className="text-lg font-semibold text-slate-900">Gemini API</h3>
           <p className="text-sm text-slate-500 mt-1 mb-4">generativelanguage.googleapis.com</p>
           <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-800">
              <CheckCircle2 className="h-4 w-4" /> Operational
           </span>
        </div>
      </div>
    </div>
  );
}
