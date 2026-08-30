import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import { Brain, Loader2, CheckCircle2, XCircle } from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';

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
    if (!profile) return;
    
    const { data: records, error } = await supabase
      .from('aptitude_topics')
      .select('*')
      .eq('student_id', profile.id)
      .eq('covered', true)
      .order('score', { ascending: false });

    if (error) {
      console.error('Error fetching aptitude data:', error);
    } else if (records) {
      const formatted = records.map(r => ({
        name: r.topic,
        score: r.max_score > 0 ? Math.round((r.score / r.max_score) * 100) : 0,
        result: r.result || (r.max_score > 0 && (r.score / r.max_score) >= 0.5 ? 'Pass' : 'Fail')
      }));
      setData(formatted);
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center p-12">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-status-info" />
          <p className="text-sm font-medium text-text-muted animate-pulse">Loading analysis...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div className="flex items-center space-x-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-status-info/10 border border-status-info/20 shadow-[0_0_15px_rgba(56,189,248,0.15)]">
            <Brain className="h-6 w-6 text-status-info" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-text-primary tracking-tight">Aptitude Deep Dive</h2>
            <p className="text-sm text-text-muted mt-1">Detailed breakdown of your logical and analytical skills.</p>
          </div>
        </div>
      </div>

      <Card>
        <h3 className="text-lg font-semibold text-text-primary mb-6">Topic Performance (%)</h3>
        {data.length > 0 ? (
          <div className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 20, right: 10, left: -20, bottom: 60 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.3} />
                <XAxis 
                  dataKey="name" 
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                  angle={-45}
                  textAnchor="end"
                  dy={10}
                />
                <YAxis 
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                  domain={[0, 100]}
                />
                <Tooltip 
                  cursor={{ fill: 'rgba(255,255,255,0.02)' }}
                  contentStyle={{ backgroundColor: '#0f111a', border: '1px solid #1e293b', borderRadius: '12px', color: '#f8fafc' }}
                  itemStyle={{ color: '#f8fafc' }}
                />
                <Bar dataKey="score" radius={[6, 6, 0, 0]} maxBarSize={50}>
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.score >= 70 ? '#10b981' : entry.score >= 50 ? '#f59e0b' : '#ef4444'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="text-center py-20 text-text-muted">No aptitude data available.</div>
        )}
      </Card>

      <Card noPadding>
        <div className="px-6 py-5 border-b border-dark-border bg-dark-surface-secondary">
          <h3 className="text-lg font-semibold text-text-primary">Topic Breakdown</h3>
        </div>
        <ul className="divide-y divide-dark-border">
          {data.map((item, idx) => (
            <li key={idx} className="px-6 py-4 flex items-center justify-between hover:bg-dark-surface-secondary/50 transition-colors">
              <div className="flex items-center gap-4">
                {item.score >= 50 ? (
                  <CheckCircle2 className="h-5 w-5 text-status-success" />
                ) : (
                  <XCircle className="h-5 w-5 text-status-critical" />
                )}
                <span className="font-medium text-text-primary">{item.name}</span>
              </div>
              <div className="flex items-center gap-4">
                <Badge status={item.result === 'Pass' ? 'success' : 'critical'}>
                  {item.result}
                </Badge>
                <span className="font-bold text-text-primary w-14 text-right bg-dark-bg py-1 px-2 rounded-lg border border-dark-border">{item.score}%</span>
              </div>
            </li>
          ))}
          {data.length === 0 && (
            <li className="px-6 py-8 text-center text-text-muted text-sm">No topics recorded yet.</li>
          )}
        </ul>
      </Card>
    </div>
  );
}
