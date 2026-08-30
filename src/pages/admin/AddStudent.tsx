import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { UserPlus, AlertCircle, Loader2, CheckCircle2 } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';

export default function AddStudent() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    registerNumber: '',
    department: '',
    year: '',
    email: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      // 1. Check if register number exists in our profiles
      const { data: existingProfile, error: checkError } = await supabase
        .from('profiles')
        .select('register_number')
        .eq('register_number', formData.registerNumber)
        .single();

      if (existingProfile) {
        throw new Error('A student with this register number already exists.');
      }

      if (checkError && checkError.code !== 'PGRST116') { // PGRST116 is "Row not found"
         throw checkError;
      }

      // 2. Call the Edge Function to securely create the auth user and profile
      const { error: insertError } = await supabase.functions.invoke('create-student', {
        body: formData
      });

      if (insertError) {
        console.error("Edge Function Error Details:", insertError);
        // Sometimes the error message is directly on insertError.message, or nested
        const errorMessage = insertError.message || "An unknown error occurred in the Edge Function";
        throw new Error(errorMessage);
      }

      setSuccess(`Student ${formData.name} added successfully! Their temporary password is 'MZCET@123'.`);
      setFormData({ name: '', registerNumber: '', department: '', year: '', email: '' });

    } catch (err: any) {
      setError(err.message || 'An error occurred while adding the student.');
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "block w-full rounded-md border border-dark-border bg-dark-bg py-2 px-3 text-text-primary placeholder:text-text-muted focus:ring-1 focus:ring-status-info focus:border-status-info sm:text-sm transition-colors";
  const labelClass = "block text-sm font-medium text-text-secondary mb-1.5";

  return (
    <div className="max-w-2xl mx-auto animate-fade-in pb-12">
      <Card>
        <div className="flex items-center space-x-4 mb-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-dark-surface-secondary border border-dark-border">
            <UserPlus className="h-6 w-6 text-text-primary" />
          </div>
          <div>
            <h2 className="text-xl font-semibold leading-7 text-text-primary">Add New Student</h2>
            <p className="text-sm text-text-muted mt-1">Register a new profile in the system.</p>
          </div>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 gap-x-6 gap-y-6 sm:grid-cols-6">
            
            <div className="sm:col-span-3">
              <label htmlFor="registerNumber" className={labelClass}>
                Register Number
              </label>
              <input
                type="text"
                name="registerNumber"
                id="registerNumber"
                required
                value={formData.registerNumber}
                onChange={handleChange}
                className={inputClass}
                placeholder="e.g. 711819104001"
              />
            </div>

            <div className="sm:col-span-3">
              <label htmlFor="name" className={labelClass}>
                Full Name
              </label>
              <input
                type="text"
                name="name"
                id="name"
                required
                value={formData.name}
                onChange={handleChange}
                className={inputClass}
                placeholder="John Doe"
              />
            </div>

            <div className="sm:col-span-6">
              <label htmlFor="email" className={labelClass}>
                Email Address
              </label>
              <input
                type="email"
                name="email"
                id="email"
                required
                value={formData.email}
                onChange={handleChange}
                className={inputClass}
                placeholder="student@example.com"
              />
            </div>

            <div className="sm:col-span-3">
              <label htmlFor="department" className={labelClass}>
                Department
              </label>
              <select
                id="department"
                name="department"
                required
                value={formData.department}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="" disabled>Select Department</option>
                <option value="CSE">CSE</option>
                <option value="IT">IT</option>
                <option value="ECE">ECE</option>
                <option value="EEE">EEE</option>
                <option value="MECH">MECH</option>
                <option value="AIDS">AIDS</option>
              </select>
            </div>

            <div className="sm:col-span-3">
              <label htmlFor="year" className={labelClass}>
                Year
              </label>
              <select
                id="year"
                name="year"
                required
                value={formData.year}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="" disabled>Select Year</option>
                <option value="1st Year">1st Year</option>
                <option value="2nd Year">2nd Year</option>
                <option value="3rd Year">3rd Year</option>
                <option value="4th Year">4th Year</option>
              </select>
            </div>
          </div>

          {error && (
            <div className="mt-4 flex items-center gap-x-2 rounded-md bg-status-critical/10 border border-status-critical/20 p-3 text-sm text-status-critical">
              <AlertCircle className="h-5 w-5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}
          
          {success && (
            <div className="mt-4 flex items-center gap-x-2 rounded-md bg-status-success/10 border border-status-success/20 p-3 text-sm text-status-success">
              <CheckCircle2 className="h-5 w-5 flex-shrink-0" />
              <span>{success}</span>
            </div>
          )}

          <div className="mt-8 flex items-center justify-end gap-x-4 border-t border-dark-border pt-6">
            <Button
              type="button"
              variant="ghost"
              onClick={() => navigate('/admin/students')}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={loading}
              className="gap-2"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {loading ? 'Saving...' : 'Save Student'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
