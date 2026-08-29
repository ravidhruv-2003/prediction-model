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
    <div className="space-y-12 animate-fade-in font-sans pb-12">
      {/* Header section with Marquee */}
      <div className="border-b-4 border-white/10 pb-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 opacity-10 pointer-events-none flex flex-col justify-around overflow-hidden whitespace-nowrap">
          <div className="animate-marquee flex gap-4 text-9xl font-black uppercase leading-none tracking-tighter" style={{ animationDuration: '40s' }}>
            <span>OVERVIEW OVERVIEW</span>
            <span className="text-outline">OVERVIEW OVERVIEW</span>
          </div>
        </div>
        <div className="relative z-10 flex items-end justify-between">
          <div>
            <h1 className="text-5xl md:text-7xl font-black text-white tracking-tighter uppercase leading-none">
              Welcome<br/>
              <span className="text-accent">{profile?.name?.split(' ')[0]}.</span>
            </h1>
            <p className="mt-6 text-xl text-slate-400 font-bold tracking-widest uppercase">Overview of your performance profile.</p>
          </div>
        </div>
      </div>

      {/* Summary Banner */}
      <div className="brutalist-card p-0 relative overflow-hidden group">
        <div className="absolute inset-0 bg-accent/5 pointer-events-none group-hover:bg-accent/10 transition-colors duration-500"></div>
        <div className="relative px-8 py-12 md:px-16 md:py-20 flex items-center justify-between z-10">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-x-2 bg-accent px-4 py-2 text-sm font-black text-black uppercase tracking-widest mb-8 border-2 border-transparent">
              <Trophy className="h-5 w-5" /> Profile Assessment
            </span>
            <h2 className="text-4xl md:text-6xl font-black tracking-tighter text-white mb-8 leading-none uppercase">
              {prediction.prediction_summary}
            </h2>
            <p className="text-xl md:text-2xl leading-relaxed text-slate-300 font-bold">
              Based on your recent tests, your recommended technical domain is <br/>
              <span className="inline-block mt-2 bg-white text-black px-4 py-2 uppercase tracking-widest">{prediction.recommended_domain}</span>
            </p>
          </div>
          <div className="hidden lg:block opacity-20 transform group-hover:scale-110 group-hover:-rotate-12 transition-all duration-700">
            <Target className="h-[300px] w-[300px] text-accent" />
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-4">
        <div className="brutalist-card p-8 flex flex-col group">
          <div className="flex items-center justify-between mb-8">
             <div className="bg-white p-4 group-hover:bg-accent transition-colors duration-300">
                <Brain className="h-8 w-8 text-black" />
             </div>
             <span className={`inline-flex items-center px-3 py-1.5 text-xs font-black tracking-widest uppercase border-2 ${
               prediction.aptitude_status === 'Excellent' || prediction.aptitude_status === 'Strong' ? 'bg-green-500/10 text-green-400 border-green-500/30' :
               prediction.aptitude_status === 'Needs Improvement' ? 'bg-red-500/10 text-red-400 border-red-500/30' :
               'bg-amber-500/10 text-amber-400 border-amber-500/30'
             }`}>
               {prediction.aptitude_status}
             </span>
          </div>
          <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest">Aptitude Score</h3>
          <p className="mt-2 text-6xl font-black tracking-tighter text-white">{Math.round(prediction.aptitude_score || 0)}<span className="text-4xl text-slate-500">%</span></p>
          <div className="mt-auto pt-8">
             <div className="border-t-2 border-white/10 pt-4">
               <p className="text-xs font-black text-slate-500 uppercase tracking-widest mb-1">Strongest</p>
               <p className="text-lg font-bold text-white truncate uppercase">{prediction.strongest_aptitude_topic || 'N/A'}</p>
             </div>
          </div>
        </div>

        <div className="brutalist-card p-8 flex flex-col group">
          <div className="flex items-center justify-between mb-8">
             <div className="bg-white p-4 group-hover:bg-accent transition-colors duration-300">
                <Code2 className="h-8 w-8 text-black" />
             </div>
             <span className={`inline-flex items-center px-3 py-1.5 text-xs font-black tracking-widest uppercase border-2 ${
               prediction.programming_status === 'Excellent' || prediction.programming_status === 'Strong' ? 'bg-green-500/10 text-green-400 border-green-500/30' :
               prediction.programming_status === 'Needs Improvement' ? 'bg-red-500/10 text-red-400 border-red-500/30' :
               'bg-amber-500/10 text-amber-400 border-amber-500/30'
             }`}>
               {prediction.programming_status}
             </span>
          </div>
          <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest">Prog. Comfort</h3>
          <p className="mt-2 text-5xl font-black tracking-tighter text-white truncate uppercase">{prediction.comfortable_language || 'N/A'}</p>
          <div className="mt-auto pt-8">
             <div className="border-t-2 border-white/10 pt-4">
               <p className="text-xs font-black text-slate-500 uppercase tracking-widest mb-1">Secondary</p>
               <p className="text-lg font-bold text-white truncate uppercase">{prediction.secondary_language || 'N/A'}</p>
             </div>
          </div>
        </div>

        <div className="brutalist-card p-8 flex flex-col xl:col-span-2 group">
          <div className="flex items-center justify-between mb-8">
             <div className="bg-white p-4 group-hover:bg-accent transition-colors duration-300">
                <Target className="h-8 w-8 text-black" />
             </div>
             <span className={`inline-flex items-center px-4 py-2 text-xs font-black tracking-widest uppercase border-2 ${
               prediction.confidence === 'HIGH' ? 'bg-green-500/10 text-green-400 border-green-500/30' :
               prediction.confidence === 'MEDIUM' ? 'bg-blue-500/10 text-blue-400 border-blue-500/30' :
               'bg-slate-800 text-slate-300 border-slate-600'
             }`}>
               {prediction.confidence} CONFIDENCE
             </span>
          </div>
          <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest">Recommended Domain</h3>
          <p className="mt-2 text-5xl font-black tracking-tighter text-white uppercase">{prediction.recommended_domain || 'N/A'}</p>
          <div className="mt-auto pt-8 flex gap-4 flex-wrap">
             {prediction.secondary_domains?.slice(0, 3).map((d, i) => (
               <span key={i} className="inline-flex items-center border-2 border-white/20 px-4 py-2 text-sm font-black text-slate-300 uppercase tracking-widest hover:border-accent hover:text-accent transition-colors cursor-default">
                 {d}
               </span>
             ))}
          </div>
        </div>
      </div>

      {/* Action Links */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Link to="/student/aptitude" className="brutalist-card p-8 group flex items-center justify-between hover:bg-white hover:text-black transition-colors duration-300">
           <div className="flex items-center gap-6">
             <div className="bg-white/10 p-5 group-hover:bg-black transition-colors duration-300">
               <Brain className="h-10 w-10 text-white group-hover:text-accent" />
             </div>
             <div>
               <h3 className="text-2xl font-black uppercase tracking-tight">Aptitude Deep Dive</h3>
               <p className="text-sm font-bold text-slate-400 group-hover:text-slate-600 mt-2 uppercase tracking-widest">View detailed breakdown</p>
             </div>
           </div>
           <div className="bg-white/10 p-4 group-hover:bg-black transition-colors duration-300">
             <ChevronRight className="h-8 w-8 text-white group-hover:text-accent group-hover:translate-x-1 transition-all" />
           </div>
        </Link>
        
        <Link to="/student/improvement" className="brutalist-card p-8 group flex items-center justify-between hover:bg-accent hover:text-black transition-colors duration-300">
           <div className="flex items-center gap-6">
             <div className="bg-white/10 p-5 group-hover:bg-black transition-colors duration-300">
               <Lightbulb className="h-10 w-10 text-white group-hover:text-accent" />
             </div>
             <div>
               <h3 className="text-2xl font-black uppercase tracking-tight">Improvement Plan</h3>
               <p className="text-sm font-bold text-slate-400 group-hover:text-slate-800 mt-2 uppercase tracking-widest">Get personalized suggestions</p>
             </div>
           </div>
           <div className="bg-white/10 p-4 group-hover:bg-black transition-colors duration-300">
             <ChevronRight className="h-8 w-8 text-white group-hover:text-accent group-hover:translate-x-1 transition-all" />
           </div>
        </Link>
      </div>

    </div>
  );
}
