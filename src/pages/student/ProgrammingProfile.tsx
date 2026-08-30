import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import { Code2, Loader2, Trophy, Flame } from 'lucide-react';
import { 
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip
} from 'recharts';
import { Card } from '../../components/ui/Card';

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
    if (!profile) return;
    
    const { data: records, error } = await supabase
      .from('programming_performance')
      .select('*')
      .eq('student_id', profile.id);

    if (error) {
      console.error('Error fetching programming data:', error);
    } else if (records && records.length > 0) {
      // Aggregate by language
      const langMap = new Map();
      let maxQ = 0;
      records.forEach(r => {
        const d = langMap.get(r.language) || { q: 0, s: 0, count: 0 };
        d.q += r.questions_solved;
        d.s += r.max_score > 0 ? (r.score_obtained / r.max_score) * 100 : 0;
        d.count += 1;
        langMap.set(r.language, d);
        if (d.q > maxQ) maxQ = d.q;
      });

      const formatted = Array.from(langMap.entries()).map(([lang, d]) => {
        const perf = d.count > 0 ? d.s / d.count : 0;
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
    } else {
      setData([]);
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center p-12">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-status-success" />
          <p className="text-sm font-medium text-text-muted animate-pulse">Loading programming profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div className="flex items-center space-x-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-status-success/10 border border-status-success/20 shadow-[0_0_15px_rgba(34,197,94,0.15)]">
            <Code2 className="h-6 w-6 text-status-success" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-text-primary tracking-tight">Programming Profile</h2>
            <p className="text-sm text-text-muted mt-1">Your language comfort levels based on practice and test scores.</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 flex flex-col">
          <h3 className="text-lg font-semibold text-text-primary mb-2">Language Comfort Matrix</h3>
          <p className="text-sm text-text-muted mb-6">Computed using a weighted average of your performance (70%) and practice volume (30%).</p>
          
          {data.length > 0 ? (
            <div className="h-80 w-full flex-1">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data}>
                  <PolarGrid stroke="#334155" opacity={0.5} />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#e2e8f0', fontSize: 13, fontWeight: 500 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f111a', border: '1px solid #1e293b', borderRadius: '12px', color: '#f8fafc' }}
                    formatter={(value: number) => [`${value}%`, 'Comfort Score']}
                    itemStyle={{ color: '#f8fafc' }}
                  />
                  <Radar name="Comfort Score" dataKey="A" stroke="#22c55e" fill="#22c55e" fillOpacity={0.2} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          ) : (
             <div className="h-64 flex items-center justify-center text-text-muted">No programming data available.</div>
          )}
        </Card>

        <div className="space-y-6">
          {data.slice(0, 3).map((lang, idx) => (
            <Card key={idx} className="relative overflow-hidden group">
               <div className="absolute inset-0 bg-gradient-to-br from-status-success/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
               {idx === 0 && <div className="absolute top-0 right-0 p-4"><Trophy className="h-6 w-6 text-status-warning drop-shadow-[0_0_8px_rgba(251,191,36,0.3)]" /></div>}
               <h4 className="text-sm font-medium text-status-success">
                 {idx === 0 ? 'Top Language' : idx === 1 ? 'Secondary Language' : 'Tertiary Language'}
               </h4>
               <p className="mt-1 text-3xl font-bold text-text-primary tracking-tight">{lang.subject}</p>
               
               <div className="mt-5 pt-5 border-t border-dark-border grid grid-cols-2 gap-4">
                 <div>
                   <p className="text-xs text-text-muted flex items-center gap-1"><Flame className="h-3 w-3 text-status-warning" /> Practice</p>
                   <p className="text-lg font-semibold text-text-primary">{lang.questions} qs</p>
                 </div>
                 <div>
                   <p className="text-xs text-text-muted">Avg Score</p>
                   <p className="text-lg font-semibold text-text-primary">{lang.performance}%</p>
                 </div>
               </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
