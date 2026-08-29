import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Loader2, TrendingUp, Users, Target, Brain } from 'lucide-react';

export default function Analytics() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>({
    domainDistribution: [],
    aptitudeAvg: 0,
    programmingAvg: 0
  });

  const COLORS = ['#0f172a', '#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ef4444'];

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const { data: predictions } = await supabase.from('predictions').select('*');
      
      if (predictions && predictions.length > 0) {
        // Domain Distribution
        const domainCounts = predictions.reduce((acc: any, curr: any) => {
          const domain = curr.recommended_domain || 'Unknown';
          acc[domain] = (acc[domain] || 0) + 1;
          return acc;
        }, {});

        const domainDistribution = Object.keys(domainCounts).map(name => ({
          name, value: domainCounts[name]
        })).sort((a, b) => b.value - a.value);

        // Averages
        const validApt = predictions.filter(p => p.aptitude_score > 0);
        const validProg = predictions.filter(p => p.programming_score > 0);
        
        const aptitudeAvg = validApt.length > 0 
          ? validApt.reduce((sum, p) => sum + p.aptitude_score, 0) / validApt.length 
          : 0;
          
        const programmingAvg = validProg.length > 0 
          ? validProg.reduce((sum, p) => sum + p.programming_score, 0) / validProg.length 
          : 0;

        setData({
          domainDistribution,
          aptitudeAvg: Math.round(aptitudeAvg),
          programmingAvg: Math.round(programmingAvg)
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="flex justify-center p-12"><Loader2 className="h-8 w-8 animate-spin text-slate-900" /></div>;
  }

  return (
    <div className="space-y-12 animate-fade-in font-sans pb-12">
      <div className="border-b-4 border-white/10 pb-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 opacity-10 pointer-events-none flex flex-col justify-around overflow-hidden whitespace-nowrap">
          <div className="animate-marquee flex gap-4 text-9xl font-black uppercase leading-none tracking-tighter" style={{ animationDuration: '40s' }}>
            <span>SYSTEM METRICS</span>
            <span className="text-outline">SYSTEM METRICS</span>
          </div>
        </div>
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="flex items-center gap-6">
            <div className="bg-accent p-6 text-black hidden md:block">
              <TrendingUp className="h-12 w-12" />
            </div>
            <div>
              <h2 className="text-5xl md:text-7xl font-black text-white tracking-tighter uppercase leading-none">Analytics<span className="text-accent">.</span></h2>
              <p className="mt-4 text-xl text-slate-400 font-bold tracking-widest uppercase">Aggregate platform insights.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="brutalist-card p-8 group">
          <h3 className="text-2xl font-black text-white mb-8 flex items-center gap-4 uppercase tracking-tighter">
             <div className="bg-white p-3 text-black group-hover:bg-accent transition-colors">
               <Target className="h-6 w-6" />
             </div>
             Domain Distribution
          </h3>
          {data.domainDistribution.length > 0 ? (
            <div>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.domainDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={80}
                      outerRadius={120}
                      paddingAngle={4}
                      dataKey="value"
                      stroke="none"
                    >
                      {data.domainDistribution.map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ borderRadius: '0px', border: '4px solid #ccff00', backgroundColor: '#050505', color: '#fff', textTransform: 'uppercase', fontWeight: '900', letterSpacing: '0.05em' }}
                      itemStyle={{ fontWeight: '900', color: '#ccff00' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-8 flex flex-wrap justify-center gap-4">
                 {data.domainDistribution.map((entry: any, index: number) => (
                    <div key={index} className="flex items-center gap-3 text-sm font-black text-slate-300 uppercase tracking-widest border-2 border-white/20 px-4 py-2 hover:border-accent hover:text-accent transition-colors">
                       <span className="h-4 w-4" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                       {entry.name} <span className="text-slate-500">[{entry.value}]</span>
                    </div>
                 ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 text-slate-600 bg-[#0a0a0a]">
               <Target className="h-16 w-16 mb-4 opacity-20" />
               <p className="font-black text-xl uppercase tracking-widest">No Data Available</p>
            </div>
          )}
        </div>

        <div className="brutalist-card p-8 group">
          <h3 className="text-2xl font-black text-white mb-8 flex items-center gap-4 uppercase tracking-tighter">
             <div className="bg-white p-3 text-black group-hover:bg-accent transition-colors">
               <Brain className="h-6 w-6" />
             </div>
             Average Scores
          </h3>
          <div className="h-72 flex flex-col justify-center gap-12">
             <div className="group/bar">
               <div className="flex mb-4 items-center justify-between">
                 <span className="text-sm font-black uppercase tracking-widest text-slate-400 group-hover/bar:text-accent transition-colors">
                   Global Aptitude Avg
                 </span>
                 <span className="text-3xl font-black text-white">
                   {data.aptitudeAvg}%
                 </span>
               </div>
               <div className="h-4 bg-[#0a0a0a] border-2 border-white/10">
                 <div style={{ width: `${data.aptitudeAvg}%` }} className="h-full bg-accent transition-all duration-1000 ease-out"></div>
               </div>
             </div>
             
             <div className="group/bar">
               <div className="flex mb-4 items-center justify-between">
                 <span className="text-sm font-black uppercase tracking-widest text-slate-400 group-hover/bar:text-white transition-colors">
                   Global Programming Avg
                 </span>
                 <span className="text-3xl font-black text-white">
                   {data.programmingAvg}%
                 </span>
               </div>
               <div className="h-4 bg-[#0a0a0a] border-2 border-white/10">
                 <div style={{ width: `${data.programmingAvg}%` }} className="h-full bg-white transition-all duration-1000 ease-out"></div>
               </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
