import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import type { Database } from '../../types/supabase';
import { 
  Trophy, Brain, Code2, Target, AlertTriangle, 
  ChevronRight, Lightbulb, Loader2 
} from 'lucide-react';
import { Link } from 'react-router-dom';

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

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
      </div>
    );
  }

  if (!prediction) {
    return (
      <div className="bg-white p-8 rounded-2xl shadow-sm ring-1 ring-slate-200 text-center max-w-2xl mx-auto mt-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 mb-6">
          <AlertTriangle className="h-8 w-8 text-amber-600" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">No Prediction Data Yet</h2>
        <p className="text-slate-600 mb-6">
          Your performance data hasn't been uploaded or processed yet. 
          Please check back later or contact your administrator.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header section */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Welcome back, {profile?.name?.split(' ')[0]}</h1>
        <p className="mt-1 text-sm text-slate-500">Here is an overview of your current performance profile.</p>
      </div>

      {/* Summary Banner */}
      <div className="bg-gradient-to-br from-primary-900 to-primary-800 rounded-2xl shadow-lg overflow-hidden">
        <div className="px-6 py-8 sm:px-8 flex items-center justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-x-1.5 rounded-full bg-primary-400/20 px-3 py-1 text-sm font-medium text-primary-100 ring-1 ring-inset ring-primary-400/30 mb-4">
              <Trophy className="h-4 w-4" /> Profile Assessment
            </span>
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {prediction.prediction_summary}
            </h2>
            <p className="mt-4 text-lg leading-8 text-primary-100">
              Based on your recent tests, your recommended technical domain is <span className="font-semibold text-white">{prediction.recommended_domain}</span>.
            </p>
          </div>
          <div className="hidden lg:block opacity-20">
            <Target className="h-48 w-48 text-white" />
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="bg-white overflow-hidden rounded-2xl shadow-sm ring-1 ring-slate-200 p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
             <div className="p-2 bg-blue-50 rounded-lg">
                <Brain className="h-6 w-6 text-blue-600" />
             </div>
             <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ring-1 ring-inset ${
               prediction.aptitude_status === 'Excellent' || prediction.aptitude_status === 'Strong' ? 'bg-green-50 text-green-700 ring-green-600/20' :
               prediction.aptitude_status === 'Needs Improvement' ? 'bg-red-50 text-red-700 ring-red-600/10' :
               'bg-yellow-50 text-yellow-800 ring-yellow-600/20'
             }`}>
               {prediction.aptitude_status}
             </span>
          </div>
          <h3 className="text-sm font-medium text-slate-500">Aptitude Score</h3>
          <p className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">{prediction.aptitude_score}%</p>
          <div className="mt-auto pt-4">
             <p className="text-xs text-slate-500">Strongest: <span className="font-medium text-slate-900">{prediction.strongest_aptitude_topic || 'N/A'}</span></p>
          </div>
        </div>

        <div className="bg-white overflow-hidden rounded-2xl shadow-sm ring-1 ring-slate-200 p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
             <div className="p-2 bg-emerald-50 rounded-lg">
                <Code2 className="h-6 w-6 text-emerald-600" />
             </div>
             <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ring-1 ring-inset ${
               prediction.programming_status === 'Excellent' || prediction.programming_status === 'Strong' ? 'bg-green-50 text-green-700 ring-green-600/20' :
               prediction.programming_status === 'Needs Improvement' ? 'bg-red-50 text-red-700 ring-red-600/10' :
               'bg-yellow-50 text-yellow-800 ring-yellow-600/20'
             }`}>
               {prediction.programming_status}
             </span>
          </div>
          <h3 className="text-sm font-medium text-slate-500">Programming Comfort</h3>
          <p className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">{prediction.comfortable_language || 'N/A'}</p>
          <div className="mt-auto pt-4">
             <p className="text-xs text-slate-500">Secondary: <span className="font-medium text-slate-900">{prediction.secondary_language || 'N/A'}</span></p>
          </div>
        </div>

        <div className="bg-white overflow-hidden rounded-2xl shadow-sm ring-1 ring-slate-200 p-6 flex flex-col sm:col-span-2">
          <div className="flex items-center justify-between mb-4">
             <div className="p-2 bg-purple-50 rounded-lg">
                <Target className="h-6 w-6 text-purple-600" />
             </div>
             <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ring-1 ring-inset ${
               prediction.confidence === 'HIGH' ? 'bg-green-50 text-green-700 ring-green-600/20' :
               prediction.confidence === 'MEDIUM' ? 'bg-blue-50 text-blue-700 ring-blue-700/10' :
               'bg-slate-50 text-slate-600 ring-slate-500/10'
             }`}>
               {prediction.confidence} CONFIDENCE
             </span>
          </div>
          <h3 className="text-sm font-medium text-slate-500">Recommended Domain</h3>
          <p className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">{prediction.recommended_domain || 'N/A'}</p>
          <div className="mt-auto pt-4 flex gap-2 flex-wrap">
             {prediction.secondary_domains?.slice(0, 3).map((d, i) => (
               <span key={i} className="inline-flex items-center rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600">
                 {d}
               </span>
             ))}
          </div>
        </div>
      </div>

      {/* Action Links */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link to="/student/aptitude" className="group bg-white p-6 rounded-2xl shadow-sm ring-1 ring-slate-200 hover:ring-primary-500 transition-all flex items-center justify-between">
           <div className="flex items-center gap-4">
             <div className="h-12 w-12 rounded-full bg-blue-50 flex items-center justify-center group-hover:bg-primary-50 transition-colors">
               <Brain className="h-6 w-6 text-blue-600 group-hover:text-primary-600" />
             </div>
             <div>
               <h3 className="text-lg font-semibold text-slate-900">Aptitude Deep Dive</h3>
               <p className="text-sm text-slate-500">View detailed topic-by-topic breakdown</p>
             </div>
           </div>
           <ChevronRight className="h-5 w-5 text-slate-400 group-hover:text-primary-600 transition-colors" />
        </Link>
        
        <Link to="/student/improvement" className="group bg-white p-6 rounded-2xl shadow-sm ring-1 ring-slate-200 hover:ring-primary-500 transition-all flex items-center justify-between">
           <div className="flex items-center gap-4">
             <div className="h-12 w-12 rounded-full bg-amber-50 flex items-center justify-center group-hover:bg-primary-50 transition-colors">
               <Lightbulb className="h-6 w-6 text-amber-600 group-hover:text-primary-600" />
             </div>
             <div>
               <h3 className="text-lg font-semibold text-slate-900">Improvement Plan</h3>
               <p className="text-sm text-slate-500">Get personalized suggestions to improve</p>
             </div>
           </div>
           <ChevronRight className="h-5 w-5 text-slate-400 group-hover:text-primary-600 transition-colors" />
        </Link>
      </div>

    </div>
  );
}
