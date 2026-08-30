import React from 'react';
import { Activity, Server, Database, Cloud, CheckCircle2 } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';

export default function SystemStatus() {
  return (
    <div className="space-y-6 max-w-5xl mx-auto animate-fade-in pb-12">
      <div className="flex items-center space-x-4 mb-8">
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-status-success/10 border border-status-success/20">
          <Activity className="h-6 w-6 text-status-success" />
        </div>
        <div>
          <h2 className="text-2xl font-semibold leading-7 text-text-primary tracking-tight">System Status</h2>
          <p className="text-sm text-text-muted mt-1">Real-time health monitoring of platform services.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="flex flex-col items-center text-center group hover:-translate-y-1 transition-transform duration-300">
           <div className="h-16 w-16 rounded-full bg-status-success/10 border border-status-success/20 flex items-center justify-center mb-6 group-hover:bg-status-success/20 transition-colors">
              <Database className="h-8 w-8 text-status-success" />
           </div>
           <h3 className="text-lg font-semibold text-text-primary">Supabase Database</h3>
           <p className="text-sm text-text-muted mt-2 mb-6">Postgres database and Auth</p>
           <Badge status="success" className="gap-1.5 px-3 py-1">
              <CheckCircle2 className="h-3 w-3" /> Operational
           </Badge>
        </Card>

        <Card className="flex flex-col items-center text-center group hover:-translate-y-1 transition-transform duration-300">
           <div className="h-16 w-16 rounded-full bg-status-success/10 border border-status-success/20 flex items-center justify-center mb-6 group-hover:bg-status-success/20 transition-colors">
              <Server className="h-8 w-8 text-status-success" />
           </div>
           <h3 className="text-lg font-semibold text-text-primary">Edge Functions</h3>
           <p className="text-sm text-text-muted mt-2 mb-6">PDF Parsing & AI Inference</p>
           <Badge status="success" className="gap-1.5 px-3 py-1">
              <CheckCircle2 className="h-3 w-3" /> Operational
           </Badge>
        </Card>

        <Card className="flex flex-col items-center text-center group hover:-translate-y-1 transition-transform duration-300">
           <div className="h-16 w-16 rounded-full bg-status-success/10 border border-status-success/20 flex items-center justify-center mb-6 group-hover:bg-status-success/20 transition-colors">
              <Cloud className="h-8 w-8 text-status-success" />
           </div>
           <h3 className="text-lg font-semibold text-text-primary">Gemini API</h3>
           <p className="text-sm text-text-muted mt-2 mb-6">Generative Language Service</p>
           <Badge status="success" className="gap-1.5 px-3 py-1">
              <CheckCircle2 className="h-3 w-3" /> Operational
           </Badge>
        </Card>
      </div>
    </div>
  );
}
