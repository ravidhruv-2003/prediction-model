import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Users, LayoutDashboard, Brain, Code2, Loader2, Target, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Metric } from '../../components/ui/Metric';
import { Card } from '../../components/ui/Card';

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
    return (
      <div className="flex h-full items-center justify-center p-12">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-status-info" />
          <p className="text-sm font-medium text-text-muted animate-pulse">Initializing dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4 mb-8">
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-dark-surface border border-dark-border">
          <LayoutDashboard className="h-6 w-6 text-text-primary" />
        </div>
        <div>
          <h2 className="text-2xl font-semibold leading-7 text-text-primary tracking-tight">System Overview</h2>
          <p className="text-sm text-text-muted mt-1">Real-time monitoring of student performance metrics.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Metric 
          title="Total Students" 
          value={stats.totalStudents} 
          icon={<Users className="h-5 w-5" />}
          subtitle="Registered users"
        />
        <Metric 
          title="Aptitude Data" 
          value={stats.totalAptitudeTests} 
          icon={<Brain className="h-5 w-5" />}
          subtitle="Completed assessments"
        />
        <Metric 
          title="Programming Data" 
          value={stats.totalProgrammingTests} 
          icon={<Code2 className="h-5 w-5" />}
          subtitle="Completed assessments"
        />
        <Card className="flex flex-col relative overflow-hidden group">
          <div className="flex justify-between items-start mb-4">
            <h3 className="text-sm font-semibold text-text-secondary tracking-wide">Primary Domain</h3>
            <div className="text-text-muted group-hover:text-text-primary transition-colors">
              <Target className="h-5 w-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-3">
            <span className="text-xl font-bold text-text-primary tracking-tight truncate">{stats.topDomain}</span>
          </div>
          <p className="mt-2 text-xs text-text-muted truncate">Most recommended area</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-6">
        <Card>
           <h3 className="text-sm font-semibold text-text-primary mb-4 flex items-center">
             <LayoutDashboard className="h-4 w-4 mr-2 text-status-info" />
             Quick Actions
           </h3>
           <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Link to="/admin/students/new" className="group flex flex-col items-start p-4 bg-dark-surface-secondary rounded-lg hover:bg-dark-elevated transition-colors border border-transparent hover:border-dark-border">
                 <div className="flex items-center justify-between w-full mb-3">
                   <div className="p-2 bg-dark-bg rounded-md border border-dark-border">
                     <Users className="h-5 w-5 text-text-primary" />
                   </div>
                   <ArrowRight className="h-4 w-4 text-text-muted group-hover:text-text-primary group-hover:translate-x-1 transition-all" />
                 </div>
                 <span className="font-medium text-text-primary text-sm">Add Student</span>
                 <span className="text-xs text-text-muted mt-1">Register a new profile</span>
              </Link>
              <Link to="/admin/manual-entry" className="group flex flex-col items-start p-4 bg-dark-surface-secondary rounded-lg hover:bg-dark-elevated transition-colors border border-transparent hover:border-dark-border">
                 <div className="flex items-center justify-between w-full mb-3">
                   <div className="p-2 bg-dark-bg rounded-md border border-dark-border">
                     <Brain className="h-5 w-5 text-text-primary" />
                   </div>
                   <ArrowRight className="h-4 w-4 text-text-muted group-hover:text-text-primary group-hover:translate-x-1 transition-all" />
                 </div>
                 <span className="font-medium text-text-primary text-sm">Manual Entry</span>
                 <span className="text-xs text-text-muted mt-1">Input performance data</span>
              </Link>
           </div>
        </Card>
      </div>
    </div>
  );
}
