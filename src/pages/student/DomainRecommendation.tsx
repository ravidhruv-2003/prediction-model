import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import { Target, Loader2, ArrowRight } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';

export default function DomainRecommendation() {
  const { profile } = useAuth();
  const [prediction, setPrediction] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (profile) {
      fetchPrediction();
    }
  }, [profile]);

  const fetchPrediction = async () => {
    const { data } = await supabase
      .from('predictions')
      .select('*')
      .eq('student_id', profile!.id)
      .single();

    if (data) {
      setPrediction(data);
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center p-12">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-status-info" />
          <p className="text-sm font-medium text-text-muted animate-pulse">Loading domain recommendations...</p>
        </div>
      </div>
    );
  }

  if (!prediction || !prediction.recommended_domain) {
    return (
      <Card className="p-12 text-center text-text-muted max-w-4xl mx-auto border border-dark-border">
        No domain recommendation available yet.
      </Card>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-fade-in pb-12">
      <div className="flex items-center space-x-4 mb-8">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-status-info/10 border border-status-info/20 shadow-[0_0_15px_rgba(56,189,248,0.15)]">
          <Target className="h-6 w-6 text-status-info" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-text-primary tracking-tight">Career & Domain Recommendation</h2>
          <p className="text-sm text-text-muted mt-1">Based on your aptitude and programming performance.</p>
        </div>
      </div>

      <Card noPadding className="overflow-hidden relative group">
        <div className="absolute inset-0 bg-gradient-to-b from-status-info/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
        <div className="px-6 py-12 sm:px-12 border-b border-dark-border text-center relative z-10">
           <Badge variant="outline" status="info" className="mb-6 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest">
              Primary Recommendation
           </Badge>
           <h2 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-status-info to-purple-400 tracking-tight mb-6">
             {prediction.recommended_domain}
           </h2>
           <p className="text-text-secondary max-w-2xl mx-auto leading-relaxed">
             This domain matches your strong foundation in <span className="text-text-primary font-medium">{prediction.strongest_aptitude_topic || 'logical reasoning'}</span> and your comfort with <span className="text-text-primary font-medium">{prediction.comfortable_language || 'programming'}</span>. 
             Focusing your efforts here will yield the highest return on investment for your career.
           </p>
        </div>

        {prediction.secondary_domains && prediction.secondary_domains.length > 0 && (
          <div className="bg-dark-surface-secondary px-6 py-8 sm:px-12 relative z-10">
            <h3 className="text-xs font-bold text-text-muted mb-6 uppercase tracking-widest">Alternative Paths (Secondary Domains)</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
               {prediction.secondary_domains.map((domain: string, idx: number) => (
                 <div key={idx} className="bg-dark-surface p-5 rounded-xl border border-dark-border flex items-center justify-between group/item cursor-default hover:border-status-info/50 hover:bg-status-info/5 transition-all duration-300">
                    <span className="font-medium text-text-secondary group-hover/item:text-status-info transition-colors">{domain}</span>
                    <ArrowRight className="h-4 w-4 text-text-muted group-hover/item:text-status-info transform group-hover/item:translate-x-1 transition-all" />
                 </div>
               ))}
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
