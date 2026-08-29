import React from 'react';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, Code, BarChart3, ArrowRight } from 'lucide-react';

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="pt-20 pb-16 text-center lg:pt-32">
            <h1 className="mx-auto max-w-4xl font-display text-5xl font-medium tracking-tight text-slate-900 sm:text-7xl">
              Student Performance Prediction &{' '}
              <span className="text-primary-600">Domain Recommendation System</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg tracking-tight text-slate-700">
              Analyze aptitude and programming performance to identify strengths, improvement areas and suitable technical domains.
            </p>
            <div className="mt-10 flex justify-center gap-x-6">
              <button
                onClick={() => navigate('/student/login')}
                className="group inline-flex items-center justify-center rounded-full bg-primary-600 px-8 py-3 text-sm font-semibold text-white hover:bg-primary-500 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 active:bg-primary-800 active:text-primary-100 transition-all shadow-md"
              >
                Student Login
                <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </button>
              <button
                onClick={() => navigate('/admin/login')}
                className="group inline-flex items-center justify-center rounded-full px-8 py-3 text-sm font-semibold text-slate-900 ring-1 ring-slate-200 hover:bg-slate-50 hover:ring-slate-300 transition-all"
              >
                Admin Login
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div className="rounded-2xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
              <GraduationCap className="h-6 w-6" />
            </div>
            <h3 className="mt-6 text-lg font-semibold text-slate-900">Aptitude Analysis</h3>
            <p className="mt-2 text-slate-600">
              Evaluate logical reasoning, numerical ability, and pattern recognition to identify core foundational strengths.
            </p>
          </div>
          
          <div className="rounded-2xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
              <Code className="h-6 w-6" />
            </div>
            <h3 className="mt-6 text-lg font-semibold text-slate-900">Programming Analysis</h3>
            <p className="mt-2 text-slate-600">
              Assess coding proficiency across multiple languages and problem-solving comfort levels.
            </p>
          </div>

          <div className="rounded-2xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-green-600">
              <BarChart3 className="h-6 w-6" />
            </div>
            <h3 className="mt-6 text-lg font-semibold text-slate-900">Domain Recommendation</h3>
            <p className="mt-2 text-slate-600">
              Receive data-driven career path recommendations with personalized improvement suggestions.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
