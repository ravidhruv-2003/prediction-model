import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import { Target, Loader2, ArrowRight } from 'lucide-react';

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
    return <div className="flex justify-center p-12"><Loader2 className="h-8 w-8 animate-spin text-primary-600" /></div>;
  }

  if (!prediction || !prediction.recommended_domain) {
    return (
      <div className="p-12 text-center text-slate-500">
        No domain recommendation available yet.
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center space-x-3 mb-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100">
          <Target className="h-6 w-6 text-purple-600" />
        </div>
        <div>
          <h2 className="text-xl font-bold leading-7 text-slate-900">Career & Domain Recommendation</h2>
          <p className="text-sm text-slate-500">Based on your aptitude and programming performance.</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm ring-1 ring-slate-200 overflow-hidden">
        <div className="px-6 py-8 sm:px-8 border-b border-slate-100 text-center">
           <span className="inline-flex items-center rounded-full bg-purple-50 px-3 py-1 text-sm font-medium text-purple-700 ring-1 ring-inset ring-purple-600/20 mb-4">
              Primary Recommendation
           </span>
           <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight">
             {prediction.recommended_domain}
           </h2>
           <p className="mt-4 text-slate-500 max-w-2xl mx-auto">
             This domain matches your strong foundation in {prediction.strongest_aptitude_topic || 'logical reasoning'} and your comfort with {prediction.comfortable_language || 'programming'}. 
             Focusing your efforts here will yield the highest return on investment for your career.
           </p>
        </div>

        {prediction.secondary_domains && prediction.secondary_domains.length > 0 && (
          <div className="bg-slate-50 px-6 py-8 sm:px-8">
            <h3 className="text-sm font-semibold text-slate-900 mb-4 uppercase tracking-wider">Alternative Paths (Secondary Domains)</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
               {prediction.secondary_domains.map((domain: string, idx: number) => (
                 <div key={idx} className="bg-white p-4 rounded-xl shadow-sm ring-1 ring-slate-200 flex items-center justify-between group cursor-default hover:ring-purple-300 transition-colors">
                    <span className="font-medium text-slate-700 group-hover:text-purple-700 transition-colors">{domain}</span>
                    <ArrowRight className="h-4 w-4 text-slate-300 group-hover:text-purple-500 transition-colors" />
                 </div>
               ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
