import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import { Brain, Loader2, CheckCircle2, XCircle, Plus, X } from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';

export default function AptitudeAnalysis() {
  const { profile } = useAuth();
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  
  // Form State
  const [topicName, setTopicName] = useState('');
  const [score, setScore] = useState('');
  const [maxScore, setMaxScore] = useState('');
  const [submitting, setSubmitting] = useState(false);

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

  const handleAddTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !topicName || !score || !maxScore) return;
    
    setSubmitting(true);
    
    const numScore = parseFloat(score);
    const numMaxScore = parseFloat(maxScore);
    const result = (numScore / numMaxScore) >= 0.5 ? 'Pass' : 'Fail';

    const { error } = await supabase
      .from('aptitude_topics')
      .insert({
        student_id: profile.id,
        topic: topicName,
        score: numScore,
        max_score: numMaxScore,
        result: result,
        level: 'Custom Entry',
        attempts: 1,
        covered: true
      });

    setSubmitting(false);

    if (error) {
      console.error('Error adding topic:', error);
      alert('Failed to add custom topic. Make sure you are logged in and authorized.');
    } else {
      setShowForm(false);
      setTopicName('');
      setScore('');
      setMaxScore('');
      fetchData(); // Refresh the chart
    }
  };

  if (loading) {
    return <div className="flex justify-center p-12"><Loader2 className="h-10 w-10 animate-spin text-primary-400" /></div>;
  }

  return (
    <div className="space-y-6 animate-fade-in relative z-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div className="flex items-center space-x-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-600/20 border border-primary-500/30 shadow-[0_0_15px_rgba(56,189,248,0.2)]">
            <Brain className="h-6 w-6 text-primary-400" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white tracking-tight">Aptitude Deep Dive</h2>
            <p className="text-sm text-slate-400">Detailed breakdown of your logical and analytical skills.</p>
          </div>
        </div>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="premium-button text-sm px-5 py-2.5 flex items-center gap-2 w-full sm:w-auto"
        >
          {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {showForm ? 'Cancel Entry' : 'Add Custom Topic'}
        </button>
      </div>

      {showForm && (
        <div className="premium-card p-6 animate-slide-up border-primary-500/50 shadow-[0_0_30px_rgba(56,189,248,0.15)] relative overflow-hidden">
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-32 h-32 rounded-full bg-primary-500/20 blur-3xl"></div>
          <h3 className="text-lg font-semibold text-white mb-4">Manual Entry</h3>
          <form onSubmit={handleAddTopic} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end relative z-10">
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-400 mb-1">Topic Name</label>
              <input 
                type="text" 
                required
                className="w-full bg-slate-950/50 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-colors"
                placeholder="e.g., Logical Reasoning"
                value={topicName}
                onChange={e => setTopicName(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Score Obtained</label>
              <input 
                type="number" 
                required min="0" step="0.1"
                className="w-full bg-slate-950/50 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-colors"
                placeholder="0"
                value={score}
                onChange={e => setScore(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Max Score</label>
              <input 
                type="number" 
                required min="1" step="0.1"
                className="w-full bg-slate-950/50 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-colors"
                placeholder="100"
                value={maxScore}
                onChange={e => setMaxScore(e.target.value)}
              />
            </div>
            <div className="md:col-span-4 flex justify-end mt-2">
              <button 
                type="submit" 
                disabled={submitting}
                className="premium-button text-sm px-6 py-2.5"
              >
                {submitting ? 'Saving...' : 'Save Entry'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="premium-card p-6">
        <h3 className="text-lg font-semibold text-white mb-6">Topic Performance (%)</h3>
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
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  contentStyle={{ backgroundColor: '#0f111a', border: '1px solid #334155', borderRadius: '12px', color: '#fff' }}
                  itemStyle={{ color: '#fff' }}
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
          <div className="text-center py-20 text-slate-500">No aptitude data available. Add a custom topic above!</div>
        )}
      </div>

      <div className="premium-card overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-700/50 bg-slate-800/20">
          <h3 className="text-lg font-semibold text-white">Topic Breakdown</h3>
        </div>
        <ul className="divide-y divide-slate-700/50">
          {data.map((item, idx) => (
            <li key={idx} className="px-6 py-4 flex items-center justify-between hover:bg-slate-800/40 transition-colors">
              <div className="flex items-center gap-4">
                {item.score >= 50 ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                ) : (
                  <XCircle className="h-5 w-5 text-rose-400" />
                )}
                <span className="font-medium text-slate-200">{item.name}</span>
              </div>
              <div className="flex items-center gap-4">
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${item.result === 'Pass' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'}`}>
                  {item.result}
                </span>
                <span className="font-bold text-white w-14 text-right bg-slate-950/50 py-1 rounded-lg border border-slate-700/50">{item.score}%</span>
              </div>
            </li>
          ))}
          {data.length === 0 && (
            <li className="px-6 py-8 text-center text-slate-500 text-sm">No topics recorded yet.</li>
          )}
        </ul>
      </div>
    </div>
  );
}
