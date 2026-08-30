import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import { Lightbulb, Loader2, ArrowUpRight, TrendingUp, CheckCircle2 } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';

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
    try {
      const generatedSuggestions: any[] = [];
      
      // Fetch Aptitude Data
      const { data: aptData } = await supabase
        .from('aptitude_topics')
        .select('*')
        .eq('student_id', profile!.id);
        
      if (aptData) {
        aptData.forEach(item => {
          const percentage = (item.score / (item.max_score || 1)) * 100;
          if (percentage < 60) {
            generatedSuggestions.push({
              category: 'Aptitude',
              topic: item.topic,
              priority: 'HIGH',
              suggestion: `Your score in ${item.topic} is quite low (${Math.round(percentage)}%). Focus on basic fundamentals and practice more problems.`
            });
          } else if (percentage < 80) {
            generatedSuggestions.push({
              category: 'Aptitude',
              topic: item.topic,
              priority: 'MEDIUM',
              suggestion: `You have a decent understanding of ${item.topic} (${Math.round(percentage)}%), but there's room for improvement. Try advanced level questions.`
            });
          }
        });
      }

      // Fetch Programming Data
      const { data: progData } = await supabase
        .from('programming_performance')
        .select('*')
        .eq('student_id', profile!.id);
        
      if (progData) {
        progData.forEach(item => {
          const percentage = (item.score_obtained / (item.max_score || 1)) * 100;
          if (percentage < 60) {
            generatedSuggestions.push({
              category: 'Programming',
              topic: item.language,
              priority: 'HIGH',
              suggestion: `Your performance in ${item.language} needs attention (${Math.round(percentage)}%). Start with basic syntax and core logic building exercises.`
            });
          } else if (percentage < 80) {
             generatedSuggestions.push({
              category: 'Programming',
              topic: item.language,
              priority: 'MEDIUM',
              suggestion: `Good progress in ${item.language} (${Math.round(percentage)}%). Focus on data structures and algorithm optimization to reach the next level.`
            });
          }
        });
      }

      // Custom sort: HIGH first, then MEDIUM, then LOW
      const sorted = generatedSuggestions.sort((a, b) => {
        const p = { 'HIGH': 3, 'MEDIUM': 2, 'LOW': 1 } as any;
        return (p[b.priority] || 0) - (p[a.priority] || 0);
      });
      
      setSuggestions(sorted);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center p-12">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-purple-500" />
          <p className="text-sm font-medium text-text-muted animate-pulse">Analyzing improvement areas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-fade-in pb-12">
      <div className="flex items-center space-x-4 mb-8">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-500/10 border border-purple-500/20 shadow-[0_0_15px_rgba(168,85,247,0.15)]">
          <Lightbulb className="h-6 w-6 text-purple-400" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-text-primary tracking-tight">Improvement Plan</h2>
          <p className="text-sm text-text-muted mt-1">Personalized recommendations to boost your performance.</p>
        </div>
      </div>

      <Card noPadding className="overflow-hidden">
        {suggestions.length > 0 ? (
          <ul className="divide-y divide-dark-border">
            {suggestions.map((item, idx) => (
              <li key={idx} className="p-6 hover:bg-dark-surface-secondary/50 transition-colors flex gap-6">
                <div className="shrink-0 mt-1">
                   {item.priority === 'HIGH' ? (
                     <div className="flex h-10 w-10 items-center justify-center rounded-full bg-status-critical/10 border border-status-critical/20">
                       <TrendingUp className="h-5 w-5 text-status-critical" />
                     </div>
                   ) : item.priority === 'MEDIUM' ? (
                     <div className="flex h-10 w-10 items-center justify-center rounded-full bg-status-warning/10 border border-status-warning/20">
                       <ArrowUpRight className="h-5 w-5 text-status-warning" />
                     </div>
                   ) : (
                     <div className="flex h-10 w-10 items-center justify-center rounded-full bg-status-info/10 border border-status-info/20">
                       <Lightbulb className="h-5 w-5 text-status-info" />
                     </div>
                   )}
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="outline" status={item.category === 'Aptitude' ? 'info' : 'success'} className="text-[10px] py-0.5">
                      {item.category}
                    </Badge>
                    <Badge status={item.priority === 'HIGH' ? 'critical' : item.priority === 'MEDIUM' ? 'warning' : 'default'} className="text-[10px] py-0.5">
                      {item.priority} PRIORITY
                    </Badge>
                  </div>
                  <h3 className="text-base font-semibold text-text-primary mb-1">{item.topic}</h3>
                  <p className="text-sm text-text-secondary leading-relaxed">{item.suggestion}</p>
                </div>
              </li>
            ))}
          </ul>
        ) : (
           <div className="p-16 text-center">
             <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-status-success/10 border border-status-success/20 mb-6">
               <CheckCircle2 className="h-8 w-8 text-status-success" />
             </div>
             <h3 className="text-xl font-bold text-text-primary mb-2">You're on track!</h3>
             <p className="text-text-secondary">No high-priority improvement suggestions at this time.</p>
           </div>
        )}
      </Card>
    </div>
  );
}
