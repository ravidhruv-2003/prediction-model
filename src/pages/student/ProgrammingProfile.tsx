import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import { Code2, Loader2, Trophy, Flame } from 'lucide-react';
import { 
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip
} from 'recharts';

export default function ProgrammingProfile() {
  const { profile } = useAuth();
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (profile) {
      fetchData();
    }
  }, [profile]);

  const fetchData = async () => {
    const { data: records } = await supabase
      .from('programming_performance')
      .select('*')
      .eq('student_id', profile!.id);

    if (records && records.length > 0) {
      // Aggregate by language
      const langMap = new Map();
      let maxQ = 0;
      records.forEach(r => {
        const d = langMap.get(r.language) || { q: 0, s: 0, count: 0 };
        d.q += r.questions_solved;
        d.s += (r.score_obtained / r.max_score) * 100;
        d.count += 1;
        langMap.set(r.language, d);
        if (d.q > maxQ) maxQ = d.q;
      });

      const formatted = Array.from(langMap.entries()).map(([lang, d]) => {
        const perf = d.s / d.count;
        const usage = maxQ > 0 ? (d.q / maxQ) * 100 : 0;
        const comfort = (0.7 * perf) + (0.3 * usage);
        return {
          subject: lang,
          A: Math.round(comfort),
          fullMark: 100,
          questions: d.q,
          performance: Math.round(perf)
        };
      }).sort((a, b) => b.A - a.A);

      setData(formatted);
    }
    setLoading(false);
  };

  if (loading) {
    return <div className="flex justify-center p-12"><Loader2 className="h-8 w-8 animate-spin text-primary-600" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-3 mb-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100">
          <Code2 className="h-6 w-6 text-emerald-600" />
        </div>
        <div>
          <h2 className="text-xl font-bold leading-7 text-slate-900">Programming Profile</h2>
          <p className="text-sm text-slate-500">Your language comfort levels based on practice and test scores.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm ring-1 ring-slate-200">
          <h3 className="text-lg font-semibold text-slate-900 mb-2">Language Comfort Matrix</h3>
          <p className="text-sm text-slate-500 mb-6">Computed using a weighted average of your performance (70%) and practice volume (30%).</p>
          
          {data.length > 0 ? (
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data}>
                  <PolarGrid stroke="#e2e8f0" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#475569', fontSize: 13, fontWeight: 500 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    formatter={(value: number) => [`${value}%`, 'Comfort Score']}
                  />
                  <Radar name="Comfort Score" dataKey="A" stroke="#10b981" fill="#10b981" fillOpacity={0.4} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          ) : (
             <div className="h-64 flex items-center justify-center text-slate-500">No programming data available.</div>
          )}
        </div>

        <div className="space-y-6">
          {data.slice(0, 3).map((lang, idx) => (
            <div key={idx} className="bg-white p-6 rounded-2xl shadow-sm ring-1 ring-slate-200 relative overflow-hidden">
               {idx === 0 && <div className="absolute top-0 right-0 p-4"><Trophy className="h-6 w-6 text-amber-500" /></div>}
               <h4 className="text-sm font-medium text-slate-500">
                 {idx === 0 ? 'Top Language' : idx === 1 ? 'Secondary Language' : 'Tertiary Language'}
               </h4>
               <p className="mt-1 text-2xl font-bold text-slate-900">{lang.subject}</p>
               
               <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-2 gap-4">
                 <div>
                   <p className="text-xs text-slate-500 flex items-center gap-1"><Flame className="h-3 w-3 text-orange-500" /> Practice</p>
                   <p className="text-sm font-semibold text-slate-900">{lang.questions} qs</p>
                 </div>
                 <div>
                   <p className="text-xs text-slate-500">Test Score</p>
                   <p className="text-sm font-semibold text-slate-900">{lang.performance}%</p>
                 </div>
               </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
