import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Users, LayoutDashboard, Brain, Code2, Loader2, Target } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalAptitudeTests: 0,
    totalProgrammingTests: 0,
    topDomain: 'N/A'
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      // Get student count
      const { count: studentCount } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .eq('role', 'student');

      // Get predictions
      const { data: predictions } = await supabase
        .from('predictions')
        .select('*');

      let domainCount: any = {};
      let topDomain = 'N/A';
      let maxD = 0;

      if (predictions) {
        predictions.forEach(p => {
           if (p.recommended_domain) {
             domainCount[p.recommended_domain] = (domainCount[p.recommended_domain] || 0) + 1;
             if (domainCount[p.recommended_domain] > maxD) {
               maxD = domainCount[p.recommended_domain];
               topDomain = p.recommended_domain;
             }
           }
        });
      }

      setStats({
        totalStudents: studentCount || 0,
        totalAptitudeTests: predictions?.filter(p => p.aptitude_status !== 'NOT COVERED').length || 0,
        totalProgrammingTests: predictions?.filter(p => p.programming_status !== 'NOT COVERED').length || 0,
        topDomain
      });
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
    <div className="space-y-6">
      <div className="flex items-center space-x-3 mb-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-900">
          <LayoutDashboard className="h-6 w-6 text-white" />
        </div>
        <div>
          <h2 className="text-xl font-bold leading-7 text-slate-900">Admin Dashboard</h2>
          <p className="text-sm text-slate-500">Overview of the student performance system.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="bg-white overflow-hidden rounded-2xl shadow-sm ring-1 ring-slate-200 p-6 flex items-center justify-between">
          <div>
             <h3 className="text-sm font-medium text-slate-500">Total Students</h3>
             <p className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">{stats.totalStudents}</p>
          </div>
          <div className="p-3 bg-blue-50 rounded-lg">
             <Users className="h-8 w-8 text-blue-600" />
          </div>
        </div>

        <div className="bg-white overflow-hidden rounded-2xl shadow-sm ring-1 ring-slate-200 p-6 flex items-center justify-between">
          <div>
             <h3 className="text-sm font-medium text-slate-500">Aptitude Data</h3>
             <p className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">{stats.totalAptitudeTests}</p>
          </div>
          <div className="p-3 bg-amber-50 rounded-lg">
             <Brain className="h-8 w-8 text-amber-600" />
          </div>
        </div>

        <div className="bg-white overflow-hidden rounded-2xl shadow-sm ring-1 ring-slate-200 p-6 flex items-center justify-between">
          <div>
             <h3 className="text-sm font-medium text-slate-500">Prog. Data</h3>
             <p className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">{stats.totalProgrammingTests}</p>
          </div>
          <div className="p-3 bg-emerald-50 rounded-lg">
             <Code2 className="h-8 w-8 text-emerald-600" />
          </div>
        </div>

        <div className="bg-white overflow-hidden rounded-2xl shadow-sm ring-1 ring-slate-200 p-6 flex flex-col justify-center">
          <h3 className="text-sm font-medium text-slate-500 mb-2">Most Rec. Domain</h3>
          <div className="flex items-center gap-2">
            <Target className="h-5 w-5 text-purple-600" />
            <span className="text-lg font-bold text-slate-900 truncate">{stats.topDomain}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
        <div className="bg-white p-6 rounded-2xl shadow-sm ring-1 ring-slate-200">
           <h3 className="text-lg font-semibold text-slate-900 mb-4">Quick Actions</h3>
           <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Link to="/admin/students/new" className="flex flex-col items-center justify-center p-6 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors border border-slate-200">
                 <Users className="h-8 w-8 text-slate-700 mb-2" />
                 <span className="font-medium text-slate-900">Add Student</span>
              </Link>
              <Link to="/admin/manual-entry" className="flex flex-col items-center justify-center p-6 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors border border-slate-200">
                 <Brain className="h-8 w-8 text-slate-700 mb-2" />
                 <span className="font-medium text-slate-900">Manual Entry</span>
              </Link>
           </div>
        </div>
      </div>
    </div>
  );
}
