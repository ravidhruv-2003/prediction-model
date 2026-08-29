import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { 
  ArrowLeft, Brain, Code2, Target, Loader2, Trophy, AlertTriangle, User
} from 'lucide-react';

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

  if (loading) {
    return <div className="flex justify-center p-12"><Loader2 className="h-8 w-8 animate-spin text-slate-900" /></div>;
  }

  if (!profile) {
    return (
      <div className="text-center p-12">
        <h2 className="text-xl font-bold text-slate-900">Student not found</h2>
        <Link to="/admin/students" className="mt-4 inline-block text-blue-600 hover:underline">Back to Students</Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      <div className="flex items-center gap-4">
        <Link to="/admin/students" className="p-2 rounded-full hover:bg-slate-100 transition-colors">
          <ArrowLeft className="h-5 w-5 text-slate-600" />
        </Link>
        <div>
          <h2 className="text-2xl font-bold text-slate-900">{profile.name}</h2>
          <p className="text-sm text-slate-500">Reg: {profile.register_number} {profile.department ? `| ${profile.department}` : ''}</p>
        </div>
      </div>

      {!prediction ? (
        <div className="bg-white p-8 rounded-2xl shadow-sm ring-1 ring-slate-200 text-center max-w-2xl mx-auto mt-10">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 mb-6">
            <AlertTriangle className="h-8 w-8 text-amber-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">No Prediction Data</h2>
          <p className="text-slate-600">This student hasn't had their data processed yet.</p>
        </div>
      ) : (
        <>
          {/* Summary Banner */}
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl shadow-lg overflow-hidden">
            <div className="px-6 py-8 sm:px-8 flex items-center justify-between">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-x-1.5 rounded-full bg-slate-700/50 px-3 py-1 text-sm font-medium text-slate-200 ring-1 ring-inset ring-slate-600 mb-4">
                  <Trophy className="h-4 w-4" /> AI Prediction Profile
                </span>
                <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  {prediction.prediction_summary}
                </h2>
                <p className="mt-4 text-lg leading-8 text-slate-300">
                  Recommended Technical Domain: <span className="font-semibold text-white">{prediction.recommended_domain}</span>
                </p>
              </div>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <div className="bg-white overflow-hidden rounded-2xl shadow-sm ring-1 ring-slate-200 p-6 flex flex-col">
              <div className="flex items-center justify-between mb-4">
                 <div className="p-2 bg-blue-50 rounded-lg">
                    <Brain className="h-6 w-6 text-blue-600" />
                 </div>
                 <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ring-1 ring-inset ${
                   prediction.aptitude_status === 'Excellent' || prediction.aptitude_status === 'Strong' ? 'bg-green-50 text-green-700 ring-green-600/20' :
                   prediction.aptitude_status === 'Needs Improvement' ? 'bg-red-50 text-red-700 ring-red-600/10' :
                   'bg-yellow-50 text-yellow-800 ring-yellow-600/20'
                 }`}>
                   {prediction.aptitude_status}
                 </span>
              </div>
              <h3 className="text-sm font-medium text-slate-500">Aptitude Score</h3>
              <p className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">{prediction.aptitude_score}%</p>
              <div className="mt-auto pt-4 flex justify-between text-xs text-slate-500">
                 <span>Strongest: <span className="font-medium text-slate-900">{prediction.strongest_aptitude_topic || 'N/A'}</span></span>
              </div>
            </div>

            <div className="bg-white overflow-hidden rounded-2xl shadow-sm ring-1 ring-slate-200 p-6 flex flex-col">
              <div className="flex items-center justify-between mb-4">
                 <div className="p-2 bg-emerald-50 rounded-lg">
                    <Code2 className="h-6 w-6 text-emerald-600" />
                 </div>
                 <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ring-1 ring-inset ${
                   prediction.programming_status === 'Excellent' || prediction.programming_status === 'Strong' ? 'bg-green-50 text-green-700 ring-green-600/20' :
                   prediction.programming_status === 'Needs Improvement' ? 'bg-red-50 text-red-700 ring-red-600/10' :
                   'bg-yellow-50 text-yellow-800 ring-yellow-600/20'
                 }`}>
                   {prediction.programming_status}
                 </span>
              </div>
              <h3 className="text-sm font-medium text-slate-500">Programming Comfort</h3>
              <p className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">{prediction.comfortable_language || 'N/A'}</p>
              <div className="mt-auto pt-4 flex justify-between text-xs text-slate-500">
                 <span>Secondary: <span className="font-medium text-slate-900">{prediction.secondary_language || 'N/A'}</span></span>
              </div>
            </div>

            <div className="bg-white overflow-hidden rounded-2xl shadow-sm ring-1 ring-slate-200 p-6 flex flex-col sm:col-span-2">
              <div className="flex items-center justify-between mb-4">
                 <div className="p-2 bg-purple-50 rounded-lg">
                    <Target className="h-6 w-6 text-purple-600" />
                 </div>
                 <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ring-1 ring-inset ${
                   prediction.confidence === 'HIGH' ? 'bg-green-50 text-green-700 ring-green-600/20' :
                   prediction.confidence === 'MEDIUM' ? 'bg-blue-50 text-blue-700 ring-blue-700/10' :
                   'bg-slate-50 text-slate-600 ring-slate-500/10'
                 }`}>
                   {prediction.confidence} CONFIDENCE
                 </span>
              </div>
              <h3 className="text-sm font-medium text-slate-500">Domain Recommendation</h3>
              <p className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">{prediction.recommended_domain || 'N/A'}</p>
              <div className="mt-auto pt-4 flex gap-2 flex-wrap">
                 {prediction.secondary_domains?.map((d: string, i: number) => (
                   <span key={i} className="inline-flex items-center rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600">
                     {d}
                   </span>
                 ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
