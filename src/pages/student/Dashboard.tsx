import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import type { Database } from '../../types/supabase';
import { 
  Trophy, Brain, Code2, Target, AlertTriangle, 
  ChevronRight, Lightbulb, Loader2 
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Metric } from '../../components/ui/Metric';

type Prediction = Database['public']['Tables']['predictions']['Row'];

export default function StudentDashboard() {
  const { profile } = useAuth();
  const [prediction, setPrediction] = useState<Prediction | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (profile) {
      fetchPrediction();
    }
  }, [profile]);

  const fetchPrediction = async () => {
    const { data, error } = await supabase
      .from('predictions')
      .select('*')
      .eq('student_id', profile!.id)
      .single();

    if (data) {
      setPrediction(data);
    }
    setLoading(false);
  };

  const getStatusType = (status: string) => {
    if (status === 'Excellent' || status === 'Strong' || status === 'HIGH') return 'success';
    if (status === 'Needs Improvement' || status === 'LOW') return 'critical';
    return 'warning';
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center p-12">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-status-info" />
          <p className="text-sm font-medium text-text-muted animate-pulse">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!prediction) {
    return (
      <Card className="text-center p-12 max-w-2xl mx-auto mt-10 border border-status-warning/20">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-status-warning/10 border border-status-warning/20 mb-6">
          <AlertTriangle className="h-8 w-8 text-status-warning" />
        </div>
        <h2 className="text-2xl font-bold text-text-primary mb-2">No Prediction Data Yet</h2>
        <p className="text-text-secondary mb-6">
          Your performance data hasn't been uploaded or processed yet. 
          Please check back later or contact your administrator.
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-4">
        <div>
          <h1 className="text-3xl font-bold text-text-primary tracking-tight">
            Welcome back, {profile?.name?.split(' ')[0]}
          </h1>
          <p className="mt-1 text-sm text-text-muted">Here is the latest AI analysis of your performance profile.</p>
        </div>
      </div>

      {/* Summary Banner */}
      <div className="bg-dark-surface-secondary border border-dark-border rounded-2xl overflow-hidden relative group">
        <div className="absolute -inset-1 bg-gradient-to-r from-status-info/20 via-status-warning/20 to-status-info/20 blur opacity-30 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
        <div className="relative px-6 py-10 sm:px-12 sm:py-14 flex items-center justify-between bg-dark-bg/80 backdrop-blur-xl">
          <div className="max-w-3xl">
            <Badge variant="outline" status="info" className="mb-6 gap-2 px-3 py-1.5 text-xs">
              <Trophy className="h-4 w-4" /> Profile Assessment
            </Badge>
            <h2 className="text-4xl sm:text-5xl font-bold tracking-tight text-text-primary mb-6 leading-[1.1]">
              {prediction.prediction_summary}
            </h2>
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 bg-dark-surface/50 border border-dark-border w-fit px-5 py-3 rounded-xl backdrop-blur-md">
              <span className="text-sm text-text-muted uppercase tracking-wider font-semibold">Recommended Domain</span>
              <div className="hidden sm:block h-5 w-px bg-dark-border"></div>
              <span className="font-bold text-text-primary text-xl text-transparent bg-clip-text bg-gradient-to-r from-status-info to-purple-400">
                {prediction.recommended_domain}
              </span>
            </div>
          </div>
          <div className="hidden lg:block opacity-10 transform group-hover:scale-110 group-hover:-rotate-12 transition-all duration-700">
            <Target className="h-64 w-64 text-status-info" />
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
        <Metric 
          title="Aptitude Score"
          value={`${Math.round(prediction.aptitude_score || 0)}%`}
          icon={<div className="p-2 bg-status-info/10 rounded-lg"><Brain className="h-5 w-5 text-status-info" /></div>}
          subtitle={`Strongest: ${prediction.strongest_aptitude_topic || 'N/A'} • ${prediction.aptitude_status}`}
        />

        <Metric 
          title="Programming Comfort"
          value={prediction.comfortable_language || 'N/A'}
          icon={<div className="p-2 bg-status-success/10 rounded-lg"><Code2 className="h-5 w-5 text-status-success" /></div>}
          subtitle={`Secondary: ${prediction.secondary_language || 'N/A'} • ${prediction.programming_status}`}
        />

        <Card className="flex flex-col xl:col-span-2 group relative overflow-hidden">
          <div className="absolute top-0 right-0 p-32 bg-status-warning/5 rounded-full blur-[100px] pointer-events-none group-hover:bg-status-warning/10 transition-colors duration-500"></div>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
               <div className="p-2.5 bg-status-warning/10 border border-status-warning/20 rounded-xl group-hover:scale-110 transition-transform duration-300">
                  <Target className="h-6 w-6 text-status-warning" />
               </div>
               <Badge status={getStatusType(prediction.confidence)}>
                 {prediction.confidence} CONFIDENCE
               </Badge>
            </div>
            <h3 className="text-sm font-medium text-text-secondary uppercase tracking-wider mb-1">Recommended Domain</h3>
            <p className="text-4xl font-bold text-text-primary tracking-tight truncate">{prediction.recommended_domain || 'N/A'}</p>
            <div className="mt-8 pt-6 border-t border-dark-border flex gap-2 flex-wrap">
               {prediction.secondary_domains?.slice(0, 3).map((d: string, i: number) => (
                 <span key={i} className="inline-flex items-center rounded-md bg-dark-surface border border-dark-border px-3 py-1.5 text-xs font-medium text-text-secondary hover:text-text-primary hover:border-dark-border-hover transition-colors cursor-default">
                   {d}
                 </span>
               ))}
            </div>
          </div>
        </Card>
      </div>

      {/* Action Links */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link to="/student/aptitude" className="group block">
          <Card className="h-full hover:border-status-info/50 transition-colors duration-300 relative overflow-hidden">
             <div className="absolute inset-0 bg-gradient-to-br from-status-info/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
             <div className="flex items-center justify-between relative z-10">
               <div className="flex items-center gap-5">
                 <div className="p-3.5 bg-dark-surface border border-dark-border rounded-xl group-hover:bg-status-info/10 group-hover:border-status-info/20 transition-colors duration-300">
                   <Brain className="h-6 w-6 text-text-secondary group-hover:text-status-info" />
                 </div>
                 <div>
                   <h3 className="text-lg font-semibold text-text-primary group-hover:text-status-info transition-colors">Aptitude Deep Dive</h3>
                   <p className="text-sm text-text-muted mt-0.5">View detailed breakdown</p>
                 </div>
               </div>
               <div className="p-2 text-text-secondary group-hover:text-status-info transition-colors">
                 <ChevronRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
               </div>
             </div>
          </Card>
        </Link>
        
        <Link to="/student/improvement" className="group block">
          <Card className="h-full hover:border-purple-500/50 transition-colors duration-300 relative overflow-hidden">
             <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
             <div className="flex items-center justify-between relative z-10">
               <div className="flex items-center gap-5">
                 <div className="p-3.5 bg-dark-surface border border-dark-border rounded-xl group-hover:bg-purple-500/10 group-hover:border-purple-500/20 transition-colors duration-300">
                   <Lightbulb className="h-6 w-6 text-text-secondary group-hover:text-purple-400" />
                 </div>
                 <div>
                   <h3 className="text-lg font-semibold text-text-primary group-hover:text-purple-400 transition-colors">Improvement Plan</h3>
                   <p className="text-sm text-text-muted mt-0.5">Get personalized suggestions</p>
                 </div>
               </div>
               <div className="p-2 text-text-secondary group-hover:text-purple-400 transition-colors">
                 <ChevronRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
               </div>
             </div>
          </Card>
        </Link>
      </div>

    </div>
  );
}
