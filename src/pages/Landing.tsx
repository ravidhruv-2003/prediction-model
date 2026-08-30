import React from 'react';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, Code, BarChart3, ArrowRight } from 'lucide-react';
import { Button } from '../components/ui/Button';

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-dark-bg font-sans text-text-primary selection:bg-status-info selection:text-white">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        {/* Ambient background glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-5xl h-[500px] bg-status-info/10 blur-[120px] rounded-full pointer-events-none"></div>
        
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="pt-24 pb-20 text-center lg:pt-36">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-status-info/10 border border-status-info/20 text-status-info text-sm font-medium mb-8 animate-fade-in">
              <span className="flex h-2 w-2 rounded-full bg-status-info animate-pulse"></span>
              AI-Powered Analytics
            </div>
            <h1 className="mx-auto max-w-5xl text-5xl font-bold tracking-tight sm:text-7xl mb-8 leading-[1.1]">
              Student Performance Prediction &{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-status-info to-purple-500">
                Domain Recommendation
              </span>
            </h1>
            <p className="mx-auto max-w-2xl text-xl text-text-secondary leading-relaxed mb-12">
              Analyze aptitude and programming performance to identify strengths, improvement areas, and data-driven technical domain recommendations.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Button
                variant="primary"
                onClick={() => navigate('/student/login')}
                className="px-8 py-4 text-base gap-2"
              >
                Student Login
                <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Button>
              <Button
                variant="secondary"
                onClick={() => navigate('/admin/login')}
                className="px-8 py-4 text-base"
              >
                Admin Access
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-24 relative z-10">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div className="group rounded-2xl bg-dark-surface-secondary border border-dark-border p-8 hover:border-status-info/50 transition-colors duration-300 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-status-info/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="relative z-10">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-status-info/10 text-status-info mb-6 border border-status-info/20 group-hover:scale-110 transition-transform duration-300">
                <GraduationCap className="h-7 w-7" />
              </div>
              <h3 className="text-xl font-bold text-text-primary mb-3">Aptitude Analysis</h3>
              <p className="text-text-secondary leading-relaxed">
                Evaluate logical reasoning, numerical ability, and pattern recognition to identify core foundational strengths.
              </p>
            </div>
          </div>
          
          <div className="group rounded-2xl bg-dark-surface-secondary border border-dark-border p-8 hover:border-purple-500/50 transition-colors duration-300 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="relative z-10">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-purple-500/10 text-purple-400 mb-6 border border-purple-500/20 group-hover:scale-110 transition-transform duration-300">
                <Code className="h-7 w-7" />
              </div>
              <h3 className="text-xl font-bold text-text-primary mb-3">Programming Analysis</h3>
              <p className="text-text-secondary leading-relaxed">
                Assess coding proficiency across multiple languages and problem-solving comfort levels using AI models.
              </p>
            </div>
          </div>

          <div className="group rounded-2xl bg-dark-surface-secondary border border-dark-border p-8 hover:border-status-success/50 transition-colors duration-300 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-status-success/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="relative z-10">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-status-success/10 text-status-success mb-6 border border-status-success/20 group-hover:scale-110 transition-transform duration-300">
                <BarChart3 className="h-7 w-7" />
              </div>
              <h3 className="text-xl font-bold text-text-primary mb-3">Domain Recommendation</h3>
              <p className="text-text-secondary leading-relaxed">
                Receive data-driven career path recommendations with personalized improvement suggestions.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
