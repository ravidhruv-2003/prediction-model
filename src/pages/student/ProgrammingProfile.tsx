import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import { Code2, Loader2, Trophy, Flame, Plus, X } from 'lucide-react';
import { 
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip
} from 'recharts';

export default function ProgrammingProfile() {
  const { profile } = useAuth();
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  // Form State
  const [language, setLanguage] = useState('');
  const [questions, setQuestions] = useState('');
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

  const handleAddLanguage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !language || !questions || !score || !maxScore) return;
    
    setSubmitting(true);
    
    const numQ = parseInt(questions, 10);
    const numScore = parseFloat(score);
    const numMaxScore = parseFloat(maxScore);

    const { error } = await supabase
      .from('programming_performance')
      .insert({
        student_id: profile.id,
        language: language,
        questions_solved: numQ,
        score_obtained: numScore,
        max_score: numMaxScore,
        level_name: 'Custom Practice'
      });

    setSubmitting(false);

    if (error) {
      console.error('Error adding programming record:', error);
      alert('Failed to log practice. Make sure you are logged in and authorized.');
    } else {
      setShowForm(false);
      setLanguage('');
      setQuestions('');
      setScore('');
      setMaxScore('');
      fetchData(); // Refresh chart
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
            <Code2 className="h-6 w-6 text-primary-400" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white tracking-tight">Programming Profile</h2>
            <p className="text-sm text-slate-400">Your language comfort levels based on practice and test scores.</p>
          </div>
        </div>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="premium-button text-sm px-5 py-2.5 flex items-center gap-2 w-full sm:w-auto"
        >
          {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {showForm ? 'Cancel Entry' : 'Log Practice'}
        </button>
      </div>

      {showForm && (
        <div className="premium-card p-6 animate-slide-up border-primary-500/50 shadow-[0_0_30px_rgba(56,189,248,0.15)] relative overflow-hidden mb-6">
          <div className="absolute top-0 left-0 -ml-16 -mt-16 w-32 h-32 rounded-full bg-primary-500/20 blur-3xl"></div>
          <h3 className="text-lg font-semibold text-white mb-4">Manual Practice Log</h3>
          <form onSubmit={handleAddLanguage} className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end relative z-10">
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-400 mb-1">Language</label>
              <input 
                type="text" 
                required
                className="w-full bg-slate-950/50 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-colors"
                placeholder="e.g., Python, Java"
                value={language}
                onChange={e => setLanguage(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Questions Solved</label>
              <input 
                type="number" 
                required min="0" step="1"
                className="w-full bg-slate-950/50 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-colors"
                placeholder="0"
                value={questions}
                onChange={e => setQuestions(e.target.value)}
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
            <div className="md:col-span-5 flex justify-end mt-2">
              <button 
                type="submit" 
                disabled={submitting}
                className="premium-button text-sm px-6 py-2.5"
              >
                {submitting ? 'Saving...' : 'Save Practice'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 premium-card p-6 flex flex-col">
          <h3 className="text-lg font-semibold text-white mb-2">Language Comfort Matrix</h3>
          <p className="text-sm text-slate-400 mb-6">Computed using a weighted average of your performance (70%) and practice volume (30%).</p>
          
          {data.length > 0 ? (
            <div className="h-80 w-full flex-1">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data}>
                  <PolarGrid stroke="#334155" opacity={0.5} />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#e2e8f0', fontSize: 13, fontWeight: 500 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f111a', border: '1px solid #334155', borderRadius: '12px', color: '#fff' }}
                    formatter={(value: number) => [`${value}%`, 'Comfort Score']}
                    itemStyle={{ color: '#fff' }}
                  />
                  <Radar name="Comfort Score" dataKey="A" stroke="#38bdf8" fill="#38bdf8" fillOpacity={0.4} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          ) : (
             <div className="h-64 flex items-center justify-center text-slate-500">No programming data available. Log practice above!</div>
          )}
        </div>

        <div className="space-y-6">
          {data.slice(0, 3).map((lang, idx) => (
            <div key={idx} className="premium-card p-6 relative overflow-hidden group">
               <div className="absolute inset-0 bg-gradient-to-br from-primary-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
               {idx === 0 && <div className="absolute top-0 right-0 p-4"><Trophy className="h-6 w-6 text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.5)]" /></div>}
               <h4 className="text-sm font-medium text-primary-300">
                 {idx === 0 ? 'Top Language' : idx === 1 ? 'Secondary Language' : 'Tertiary Language'}
               </h4>
               <p className="mt-1 text-3xl font-bold text-white tracking-tight">{lang.subject}</p>
               
               <div className="mt-5 pt-5 border-t border-slate-700/50 grid grid-cols-2 gap-4">
                 <div>
                   <p className="text-xs text-slate-400 flex items-center gap-1"><Flame className="h-3 w-3 text-orange-400" /> Practice</p>
                   <p className="text-lg font-semibold text-slate-200">{lang.questions} qs</p>
                 </div>
                 <div>
                   <p className="text-xs text-slate-400">Avg Score</p>
                   <p className="text-lg font-semibold text-slate-200">{lang.performance}%</p>
                 </div>
               </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
