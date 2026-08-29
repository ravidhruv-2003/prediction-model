import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import { Lightbulb, Loader2, ArrowUpRight, TrendingUp, CheckCircle2 } from 'lucide-react';

export default function ImprovementPlan() {
  const { profile } = useAuth();
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (profile) {
      fetchSuggestions();
    }
  }, [profile]);

  const fetchSuggestions = async () => {
    const { data } = await supabase
      .from('improvement_suggestions')
      .select('*')
      .eq('student_id', profile!.id)
      .order('priority', { ascending: false }); // HIGH, MEDIUM, LOW sorting might need custom logic, but this is simple

    if (data) {
      // Custom sort: HIGH first, then MEDIUM, then LOW
      const sorted = [...data].sort((a, b) => {
        const p = { 'HIGH': 3, 'MEDIUM': 2, 'LOW': 1 } as any;
        return (p[b.priority] || 0) - (p[a.priority] || 0);
      });
      setSuggestions(sorted);
    }
    setLoading(false);
  };

  if (loading) {
    return <div className="flex justify-center p-12"><Loader2 className="h-8 w-8 animate-spin text-primary-600" /></div>;
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center space-x-3 mb-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100">
          <Lightbulb className="h-6 w-6 text-amber-600" />
        </div>
        <div>
          <h2 className="text-xl font-bold leading-7 text-slate-900">Improvement Plan</h2>
          <p className="text-sm text-slate-500">Personalized recommendations to boost your performance.</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm ring-1 ring-slate-200 overflow-hidden">
        {suggestions.length > 0 ? (
          <ul className="divide-y divide-slate-100">
            {suggestions.map((item, idx) => (
              <li key={idx} className="p-6 hover:bg-slate-50 transition-colors flex gap-6">
                <div className="shrink-0 mt-1">
                   {item.priority === 'HIGH' ? (
                     <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100">
                       <TrendingUp className="h-5 w-5 text-red-600" />
                     </div>
                   ) : item.priority === 'MEDIUM' ? (
                     <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100">
                       <ArrowUpRight className="h-5 w-5 text-amber-600" />
                     </div>
                   ) : (
                     <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100">
                       <Lightbulb className="h-5 w-5 text-blue-600" />
                     </div>
                   )}
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                      item.category === 'Aptitude' ? 'bg-indigo-100 text-indigo-700' : 'bg-emerald-100 text-emerald-700'
                    }`}>
                      {item.category}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                      item.priority === 'HIGH' ? 'bg-red-100 text-red-700' : item.priority === 'MEDIUM' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-700'
                    }`}>
                      {item.priority} PRIORITY
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-slate-900">{item.topic}</h3>
                  <p className="mt-1 text-sm text-slate-600">{item.suggestion}</p>
                </div>
              </li>
            ))}
          </ul>
        ) : (
           <div className="p-12 text-center">
             <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 mb-4">
               <CheckCircle2 className="h-6 w-6 text-green-500" />
             </div>
             <h3 className="text-lg font-medium text-slate-900">You're on track!</h3>
             <p className="mt-1 text-sm text-slate-500">No high-priority improvement suggestions at this time.</p>
           </div>
        )}
      </div>
    </div>
  );
}
