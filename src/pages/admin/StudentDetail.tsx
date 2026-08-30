import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { 
  ArrowLeft, Brain, Code2, Target, Loader2, Trophy, AlertTriangle, User
} from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Metric } from '../../components/ui/Metric';
import { Button } from '../../components/ui/Button';

export default function StudentDetail() {
  const { id } = useParams<{ id: string }>();
  const [profile, setProfile] = useState<any>(null);
  const [prediction, setPrediction] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) fetchStudentData();
  }, [id]);

  const fetchStudentData = async () => {
    try {
      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', id)
        .single();
      
      const { data: predictionData } = await supabase
        .from('predictions')
        .select('*')
        .eq('student_id', id)
        .single();

      if (profileData) setProfile(profileData);
      if (predictionData) setPrediction(predictionData);
    } catch (err) {
      console.error("Error fetching student details", err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusType = (status: string) => {
    if (status === 'Excellent' || status === 'Strong' || status === 'HIGH') return 'success';
    if (status === 'Needs Improvement' || status === 'LOW') return 'critical';
    return 'warning';
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center p-12">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-status-info" />
          <p className="text-sm font-medium text-text-muted animate-pulse">Loading student profile...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <Card className="text-center p-12 max-w-md mx-auto mt-10">
        <h2 className="text-xl font-bold text-text-primary">Student not found</h2>
        <Link to="/admin/students" className="mt-6 inline-block">
           <Button variant="secondary">Back to Students</Button>
        </Link>
      </Card>
    );
  }

  return (
    <div className="space-y-6 pb-12 animate-fade-in">
      <div className="flex items-center gap-4 mb-8">
        <Link to="/admin/students" className="p-2 rounded-full hover:bg-dark-surface-secondary transition-colors border border-transparent hover:border-dark-border">
          <ArrowLeft className="h-5 w-5 text-text-secondary" />
        </Link>
        <div>
          <h2 className="text-2xl font-bold text-text-primary">{profile.name}</h2>
          <p className="text-sm text-text-muted mt-1">Reg: {profile.register_number} {profile.department ? `| ${profile.department}` : ''}</p>
        </div>
      </div>

      {!prediction ? (
        <Card className="text-center max-w-2xl mx-auto mt-10 py-12">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-status-warning/10 border border-status-warning/20 mb-6">
            <AlertTriangle className="h-8 w-8 text-status-warning" />
          </div>
          <h2 className="text-2xl font-bold text-text-primary mb-2">No Prediction Data</h2>
          <p className="text-text-secondary">This student hasn't had their data processed yet.</p>
        </Card>
      ) : (
        <>
          {/* Summary Banner */}
          <div className="bg-dark-surface-secondary border border-dark-border rounded-2xl overflow-hidden relative group">
            {/* Ambient glow effect */}
            <div className="absolute -inset-1 bg-gradient-to-r from-status-info/20 via-status-warning/20 to-status-info/20 blur opacity-30 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
            
            <div className="relative px-6 py-8 sm:px-8 flex items-center justify-between bg-dark-bg/80 backdrop-blur-xl">
              <div className="max-w-2xl">
                <Badge variant="outline" status="info" className="mb-4 gap-1.5">
                  <Trophy className="h-3.5 w-3.5" /> AI Prediction Profile
                </Badge>
                <h2 className="text-3xl font-bold tracking-tight text-text-primary sm:text-4xl leading-tight">
                  {prediction.prediction_summary}
                </h2>
                <div className="mt-6 flex items-center gap-3 bg-dark-surface/50 border border-dark-border w-fit px-4 py-2 rounded-lg">
                  <span className="text-sm text-text-muted uppercase tracking-wider font-semibold">Recommended Domain</span>
                  <div className="h-4 w-px bg-dark-border"></div>
                  <span className="font-bold text-text-primary text-lg">{prediction.recommended_domain}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <Metric 
              title="Aptitude Score"
              value={`${prediction.aptitude_score}%`}
              icon={<div className="p-2 bg-status-info/10 rounded-lg"><Brain className="h-5 w-5 text-status-info" /></div>}
              subtitle={`Strongest: ${prediction.strongest_aptitude_topic || 'N/A'} • ${prediction.aptitude_status}`}
            />
            
            <Metric 
              title="Programming Comfort"
              value={prediction.comfortable_language || 'N/A'}
              icon={<div className="p-2 bg-status-success/10 rounded-lg"><Code2 className="h-5 w-5 text-status-success" /></div>}
              subtitle={`Secondary: ${prediction.secondary_language || 'N/A'} • ${prediction.programming_status}`}
            />

            <Card className="flex flex-col sm:col-span-2 group">
              <div className="flex items-center justify-between mb-4">
                 <div className="p-2.5 bg-status-warning/10 border border-status-warning/20 rounded-xl group-hover:scale-110 transition-transform duration-300">
                    <Target className="h-6 w-6 text-status-warning" />
                 </div>
                 <Badge status={getStatusType(prediction.confidence)}>
                   {prediction.confidence} CONFIDENCE
                 </Badge>
              </div>
              <h3 className="text-sm font-medium text-text-secondary uppercase tracking-wider mb-1">Domain Recommendation</h3>
              <p className="text-3xl font-bold text-text-primary tracking-tight">{prediction.recommended_domain || 'N/A'}</p>
              <div className="mt-auto pt-6 flex gap-2 flex-wrap">
                 {prediction.secondary_domains?.map((d: string, i: number) => (
                   <span key={i} className="inline-flex items-center rounded-md bg-dark-surface-secondary border border-dark-border px-2.5 py-1 text-xs font-medium text-text-secondary">
                     {d}
                   </span>
                 ))}
              </div>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
