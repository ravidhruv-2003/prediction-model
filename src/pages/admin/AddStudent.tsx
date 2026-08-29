import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { UserPlus, AlertCircle, Loader2, CheckCircle2 } from 'lucide-react';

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

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white shadow-sm ring-1 ring-slate-200 sm:rounded-xl md:col-span-2">
        <div className="px-4 py-6 sm:p-8">
          <div className="flex items-center space-x-3 mb-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-50">
              <UserPlus className="h-6 w-6 text-primary-600" />
            </div>
            <h2 className="text-xl font-bold leading-7 text-slate-900">Add New Student</h2>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 gap-x-6 gap-y-6 sm:grid-cols-6">
              
              <div className="sm:col-span-3">
                <label htmlFor="registerNumber" className="block text-sm font-medium leading-6 text-slate-900">
                  Register Number
                </label>
                <div className="mt-2">
                  <input
                    type="text"
                    name="registerNumber"
                    id="registerNumber"
                    required
                    value={formData.registerNumber}
                    onChange={handleChange}
                    className="block w-full rounded-md border-0 py-1.5 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-primary-600 sm:text-sm sm:leading-6 px-3"
                  />
                </div>
              </div>

              <div className="sm:col-span-3">
                <label htmlFor="name" className="block text-sm font-medium leading-6 text-slate-900">
                  Full Name
                </label>
                <div className="mt-2">
                  <input
                    type="text"
                    name="name"
                    id="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    className="block w-full rounded-md border-0 py-1.5 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-primary-600 sm:text-sm sm:leading-6 px-3"
                  />
                </div>
              </div>

              <div className="sm:col-span-6">
                <label htmlFor="email" className="block text-sm font-medium leading-6 text-slate-900">
                  Email Address
                </label>
                <div className="mt-2">
                  <input
                    type="email"
                    name="email"
                    id="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className="block w-full rounded-md border-0 py-1.5 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-primary-600 sm:text-sm sm:leading-6 px-3"
                  />
                </div>
              </div>

              <div className="sm:col-span-3">
                <label htmlFor="department" className="block text-sm font-medium leading-6 text-slate-900">
                  Department
                </label>
                <div className="mt-2">
                  <select
                    id="department"
                    name="department"
                    required
                    value={formData.department}
                    onChange={handleChange}
                    className="block w-full rounded-md border-0 py-1.5 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 focus:ring-2 focus:ring-inset focus:ring-primary-600 sm:max-w-xs sm:text-sm sm:leading-6 px-3"
                  >
                    <option value="">Select Department</option>
                    <option value="CSE">CSE</option>
                    <option value="IT">IT</option>
                    <option value="ECE">ECE</option>
                    <option value="EEE">EEE</option>
                    <option value="MECH">MECH</option>
                    <option value="AIDS">AIDS</option>
                  </select>
                </div>
              </div>

              <div className="sm:col-span-3">
                <label htmlFor="year" className="block text-sm font-medium leading-6 text-slate-900">
                  Year
                </label>
                <div className="mt-2">
                  <select
                    id="year"
                    name="year"
                    required
                    value={formData.year}
                    onChange={handleChange}
                    className="block w-full rounded-md border-0 py-1.5 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 focus:ring-2 focus:ring-inset focus:ring-primary-600 sm:max-w-xs sm:text-sm sm:leading-6 px-3"
                  >
                    <option value="">Select Year</option>
                    <option value="1st Year">1st Year</option>
                    <option value="2nd Year">2nd Year</option>
                    <option value="3rd Year">3rd Year</option>
                    <option value="4th Year">4th Year</option>
                  </select>
                </div>
              </div>
            </div>

            {error && (
              <div className="mt-4 flex items-center gap-x-2 rounded-md bg-red-50 p-3 text-sm text-red-700">
                <AlertCircle className="h-5 w-5 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}
            
            {success && (
              <div className="mt-4 flex items-center gap-x-2 rounded-md bg-green-50 p-3 text-sm text-green-700">
                <CheckCircle2 className="h-5 w-5 flex-shrink-0" />
                <span>{success}</span>
              </div>
            )}

            <div className="mt-8 flex items-center justify-end gap-x-6 border-t border-slate-900/10 pt-6">
              <button
                type="button"
                onClick={() => navigate('/admin/students')}
                className="text-sm font-semibold leading-6 text-slate-900 hover:text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex justify-center rounded-md bg-slate-900 px-6 py-2 text-sm font-semibold text-white shadow-sm hover:bg-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 disabled:opacity-50"
              >
                {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Save Student'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
