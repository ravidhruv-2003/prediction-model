import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Users, Search, Loader2, UserPlus, Trash2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export default function StudentsList() {
  const navigate = useNavigate();
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    const { data: profiles } = await supabase
      .from('profiles')
      .select('*')
      .eq('role', 'student')
      .order('name');
      
    // Optionally fetch predictions to show status, but keep it simple for now
    if (profiles) {
      setStudents(profiles);
    }
    setLoading(false);
  };

  const handleDelete = async (e: React.MouseEvent, id: string, name: string) => {
    e.stopPropagation();
    if (!window.confirm(`Are you sure you want to delete ${name}? This action cannot be undone.`)) {
      return;
    }
    
    setLoading(true);
    try {
      const { error } = await supabase.functions.invoke('delete-student', {
        body: { id }
      });
      
      if (error) {
        throw error;
      }
      
      // Refresh list
      await fetchStudents();
    } catch (err: any) {
      console.error(err);
      alert('Failed to delete student: ' + err.message);
      setLoading(false);
    }
  };

  const filteredStudents = students.filter(s => 
    s.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    s.register_number?.includes(searchQuery)
  );

  return (
    <div className="space-y-12 animate-fade-in font-sans pb-12">
      <div className="border-b-4 border-white/10 pb-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 opacity-10 pointer-events-none flex flex-col justify-around overflow-hidden whitespace-nowrap">
          <div className="animate-marquee flex gap-4 text-9xl font-black uppercase leading-none tracking-tighter" style={{ animationDuration: '40s' }}>
            <span>STUDENT DIRECTORY</span>
            <span className="text-outline">STUDENT DIRECTORY</span>
          </div>
        </div>
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="flex items-center gap-6">
            <div className="bg-accent p-6 text-black hidden md:block">
              <Users className="h-12 w-12" />
            </div>
            <div>
              <h2 className="text-5xl md:text-7xl font-black text-white tracking-tighter uppercase leading-none">Students<span className="text-accent">.</span></h2>
              <p className="mt-4 text-xl text-slate-400 font-bold tracking-widest uppercase">Manage all registered students.</p>
            </div>
          </div>
          <Link 
            to="/admin/students/new"
            className="brutalist-button flex items-center gap-2"
          >
            <UserPlus className="h-6 w-6" />
            ADD STUDENT
          </Link>
        </div>
      </div>

      <div className="brutalist-card p-0 overflow-hidden">
        <div className="p-8 border-b-4 border-white/10 bg-[#0a0a0a]">
          <div className="relative max-w-2xl group">
            <label htmlFor="search" className="block text-sm font-black uppercase tracking-widest text-slate-400 mb-2 group-focus-within:text-accent transition-colors">
              Search Database
            </label>
            <div className="relative">
              <input
                id="search"
                type="text"
                placeholder="Search by name or register number..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="block w-full bg-transparent border-0 border-b-4 border-white/20 py-4 pl-14 text-white placeholder:text-slate-700 focus:ring-0 focus:border-accent text-2xl font-bold transition-all duration-300 uppercase tracking-wider"
              />
              <div className="absolute inset-y-0 left-0 flex items-center pt-2 pointer-events-none">
                <Search className="h-8 w-8 text-slate-600 group-focus-within:text-accent transition-colors" />
              </div>
            </div>
          </div>
        </div>

        {loading ? (
           <div className="flex justify-center p-24"><Loader2 className="h-16 w-16 animate-spin text-accent" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y-4 divide-white/10">
              <thead className="bg-[#050505]">
                <tr>
                  <th scope="col" className="py-6 pl-8 pr-4 text-left text-sm font-black text-slate-400 uppercase tracking-widest">Name</th>
                  <th scope="col" className="px-4 py-6 text-left text-sm font-black text-slate-400 uppercase tracking-widest">Register Number</th>
                  <th scope="col" className="px-4 py-6 text-left text-sm font-black text-slate-400 uppercase tracking-widest">Department</th>
                  <th scope="col" className="px-4 py-6 text-left text-sm font-black text-slate-400 uppercase tracking-widest">Year</th>
                  <th scope="col" className="px-4 py-6 text-left text-sm font-black text-slate-400 uppercase tracking-widest">Status</th>
                  <th scope="col" className="px-4 py-6 text-right text-sm font-black text-slate-400 uppercase tracking-widest">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-white/5 bg-[#0f0f0f]">
                {filteredStudents.map((student) => (
                  <tr 
                    key={student.id} 
                    onClick={() => navigate(`/admin/students/${student.id}`)}
                    className="hover:bg-white hover:text-black transition-colors duration-200 cursor-pointer group"
                  >
                    <td className="whitespace-nowrap py-6 pl-8 pr-4 text-xl font-black uppercase tracking-tight group-hover:text-black">
                      {student.name}
                    </td>
                    <td className="whitespace-nowrap px-4 py-6 text-lg font-bold text-slate-400 group-hover:text-slate-800">{student.register_number}</td>
                    <td className="whitespace-nowrap px-4 py-6 text-lg font-bold text-slate-400 group-hover:text-slate-800">{student.department}</td>
                    <td className="whitespace-nowrap px-4 py-6 text-lg font-bold text-slate-400 group-hover:text-slate-800">{student.year}</td>
                    <td className="whitespace-nowrap px-4 py-6">
                       <span className={`inline-flex items-center border-2 px-4 py-1.5 text-xs font-black tracking-widest uppercase ${
                         student.auth_user_id ? 'bg-green-500/10 text-green-400 border-green-500/30 group-hover:bg-green-100 group-hover:text-green-800 group-hover:border-green-800' : 'bg-amber-500/10 text-amber-400 border-amber-500/30 group-hover:bg-amber-100 group-hover:text-amber-800 group-hover:border-amber-800'
                       }`}>
                         {student.auth_user_id ? 'Active' : 'Pending Auth'}
                       </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-6 text-right">
                      <button
                        onClick={(e) => handleDelete(e, student.id, student.name)}
                        className="text-red-500 hover:text-red-400 bg-red-500/10 hover:bg-red-500/20 p-2 rounded-md transition-colors"
                        title="Delete Student"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredStudents.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-24 text-center bg-[#050505]">
                      <div className="flex flex-col items-center justify-center text-slate-600">
                        <Users className="h-24 w-24 mb-6 opacity-20" />
                        <p className="text-3xl font-black uppercase tracking-tighter text-slate-500">No students found</p>
                        <p className="text-lg font-bold mt-4 tracking-widest uppercase text-slate-600">Try adjusting your search criteria</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
