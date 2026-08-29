import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import { Brain, Loader2, CheckCircle2, XCircle } from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';

export default function AptitudeAnalysis() {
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
      .from('aptitude_topics')
      .select('*')
      .eq('student_id', profile!.id)
      .eq('covered', true)
      .order('score', { ascending: false });

    if (records) {
      const formatted = records.map(r => ({
        name: r.topic,
        score: Math.round((r.score / r.max_score) * 100),
        result: r.result
      }));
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
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
          <Brain className="h-6 w-6 text-blue-600" />
        </div>
        <div>
          <h2 className="text-xl font-bold leading-7 text-slate-900">Aptitude Deep Dive</h2>
          <p className="text-sm text-slate-500">Detailed breakdown of your logical and analytical skills.</p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm ring-1 ring-slate-200">
        <h3 className="text-lg font-semibold text-slate-900 mb-6">Topic Performance (%)</h3>
        {data.length > 0 ? (
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 40 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748b', fontSize: 12 }}
                  angle={-45}
                  textAnchor="end"
                />
                <YAxis 
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748b', fontSize: 12 }}
                  domain={[0, 100]}
                />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="score" radius={[4, 4, 0, 0]}>
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.score >= 70 ? '#10b981' : entry.score >= 50 ? '#f59e0b' : '#ef4444'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="text-center py-12 text-slate-500">No aptitude data available.</div>
        )}
      </div>

      <div className="bg-white rounded-2xl shadow-sm ring-1 ring-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h3 className="text-lg font-semibold text-slate-900">Topic Breakdown</h3>
        </div>
        <ul className="divide-y divide-slate-100">
          {data.map((item, idx) => (
            <li key={idx} className="px-6 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
              <div className="flex items-center gap-4">
                {item.score >= 60 ? (
                  <CheckCircle2 className="h-5 w-5 text-green-500" />
                ) : (
                  <XCircle className="h-5 w-5 text-red-500" />
                )}
                <span className="font-medium text-slate-900">{item.name}</span>
              </div>
              <div className="flex items-center gap-4">
                <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${item.result === 'Pass' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                  {item.result}
                </span>
                <span className="font-bold text-slate-900 w-12 text-right">{item.score}%</span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
