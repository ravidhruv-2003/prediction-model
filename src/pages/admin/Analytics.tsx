import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { Loader2, TrendingUp, Target, Brain } from 'lucide-react';
import { Card } from '../../components/ui/Card';

export default function Analytics() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>({
    domainDistribution: [],
    aptitudeAvg: 0,
    programmingAvg: 0
  });

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4'];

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
    return (
      <div className="flex h-full items-center justify-center p-12">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-status-info" />
          <p className="text-sm font-medium text-text-muted animate-pulse">Loading analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      <div className="flex items-center space-x-4 mb-8">
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-dark-surface border border-dark-border">
          <TrendingUp className="h-6 w-6 text-text-primary" />
        </div>
        <div>
          <h2 className="text-2xl font-semibold leading-7 text-text-primary tracking-tight">System Analytics</h2>
          <p className="text-sm text-text-muted mt-1">Aggregate platform insights and performance distribution.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="flex flex-col">
          <div className="flex items-center gap-3 mb-6">
             <div className="bg-dark-surface-secondary p-2 rounded-md border border-dark-border">
               <Target className="h-5 w-5 text-status-info" />
             </div>
             <h3 className="text-lg font-semibold text-text-primary">Domain Distribution</h3>
          </div>
          {data.domainDistribution.length > 0 ? (
            <div className="flex-1 flex flex-col justify-between">
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.domainDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={5}
                      dataKey="value"
                      stroke="none"
                      cornerRadius={4}
                    >
                      {data.domainDistribution.map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'var(--color-surface)', 
                        borderColor: 'var(--color-border)', 
                        borderRadius: '0.5rem',
                        color: 'var(--color-text-primary)'
                      }}
                      itemStyle={{ color: 'var(--color-text-primary)' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-6 flex flex-wrap justify-center gap-4">
                 {data.domainDistribution.map((entry: any, index: number) => (
                    <div key={index} className="flex items-center gap-2 text-sm text-text-secondary bg-dark-surface-secondary px-3 py-1.5 rounded-full border border-dark-border">
                       <span className="h-3 w-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                       <span className="font-medium">{entry.name}</span> 
                       <span className="text-text-muted ml-1">({entry.value})</span>
                    </div>
                 ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 text-text-muted bg-dark-surface-secondary rounded-lg border border-dark-border border-dashed">
               <Target className="h-12 w-12 mb-4 opacity-20" />
               <p className="font-medium text-text-secondary">No Data Available</p>
            </div>
          )}
        </Card>

        <Card className="flex flex-col">
          <div className="flex items-center gap-3 mb-6">
             <div className="bg-dark-surface-secondary p-2 rounded-md border border-dark-border">
               <Brain className="h-5 w-5 text-status-warning" />
             </div>
             <h3 className="text-lg font-semibold text-text-primary">Average Scores</h3>
          </div>
          <div className="flex-1 flex flex-col justify-center gap-10 py-6">
             <div className="group">
               <div className="flex mb-3 items-end justify-between">
                 <span className="text-sm font-medium text-text-secondary group-hover:text-text-primary transition-colors">
                   Global Aptitude Average
                 </span>
                 <span className="text-2xl font-bold text-text-primary">
                   {data.aptitudeAvg}%
                 </span>
               </div>
               <div className="h-2.5 w-full bg-dark-surface-secondary rounded-full overflow-hidden border border-dark-border">
                 <div 
                    style={{ width: `${data.aptitudeAvg}%` }} 
                    className="h-full bg-status-info rounded-full transition-all duration-1000 ease-out"
                 ></div>
               </div>
             </div>
             
             <div className="group">
               <div className="flex mb-3 items-end justify-between">
                 <span className="text-sm font-medium text-text-secondary group-hover:text-text-primary transition-colors">
                   Global Programming Average
                 </span>
                 <span className="text-2xl font-bold text-text-primary">
                   {data.programmingAvg}%
                 </span>
               </div>
               <div className="h-2.5 w-full bg-dark-surface-secondary rounded-full overflow-hidden border border-dark-border">
                 <div 
                    style={{ width: `${data.programmingAvg}%` }} 
                    className="h-full bg-status-warning rounded-full transition-all duration-1000 ease-out"
                 ></div>
               </div>
             </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
