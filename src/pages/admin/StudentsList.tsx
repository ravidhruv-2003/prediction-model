import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Users, Search, Loader2, UserPlus, Trash2, ArrowRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Table, Thead, Tbody, Tr, Th, Td } from '../../components/ui/Table';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';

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
    <div className="space-y-6 animate-fade-in pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-dark-surface border border-dark-border">
            <Users className="h-6 w-6 text-text-primary" />
          </div>
          <div>
            <h2 className="text-2xl font-semibold leading-7 text-text-primary tracking-tight">Student Directory</h2>
            <p className="text-sm text-text-muted mt-1">Manage and monitor all registered students.</p>
          </div>
        </div>
        <Link to="/admin/students/new">
          <Button variant="primary" className="gap-2">
            <UserPlus className="h-4 w-4" />
            Add Student
          </Button>
        </Link>
      </div>

      <Card noPadding className="overflow-hidden flex flex-col">
        <div className="p-4 border-b border-dark-border bg-dark-bg/50">
          <div className="relative max-w-md">
            <div className="relative">
              <input
                id="search"
                type="text"
                placeholder="Search by name or register number..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="block w-full bg-dark-surface border border-dark-border rounded-md py-2 pl-10 pr-3 text-text-primary placeholder:text-text-muted focus:ring-1 focus:ring-status-info focus:border-status-info sm:text-sm transition-colors duration-200"
              />
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <Search className="h-4 w-4 text-text-muted" />
              </div>
            </div>
          </div>
        </div>

        {loading ? (
           <div className="flex justify-center items-center p-24">
             <div className="flex flex-col items-center gap-4">
               <Loader2 className="h-8 w-8 animate-spin text-status-info" />
               <p className="text-sm text-text-muted animate-pulse">Loading directory...</p>
             </div>
           </div>
        ) : (
          <Table>
            <Thead>
              <Tr>
                <Th>Name</Th>
                <Th>Register Number</Th>
                <Th>Department</Th>
                <Th>Year</Th>
                <Th>Status</Th>
                <Th className="text-right">Actions</Th>
              </Tr>
            </Thead>
            <Tbody>
              {filteredStudents.map((student) => (
                <Tr 
                  key={student.id} 
                  onClick={() => navigate(`/admin/students/${student.id}`)}
                  className="cursor-pointer group"
                >
                  <Td className="font-medium text-text-primary flex items-center gap-3">
                    <div className="h-8 w-8 rounded bg-dark-surface border border-dark-border flex items-center justify-center text-xs font-semibold text-text-secondary group-hover:bg-dark-surface-secondary group-hover:text-text-primary transition-colors">
                      {student.name.charAt(0)}
                    </div>
                    {student.name}
                  </Td>
                  <Td>{student.register_number}</Td>
                  <Td>
                    {student.department && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-dark-surface border border-dark-border text-text-secondary">
                        {student.department}
                      </span>
                    )}
                  </Td>
                  <Td>{student.year}</Td>
                  <Td>
                     <Badge status={student.auth_user_id ? 'success' : 'warning'}>
                       {student.auth_user_id ? 'Active' : 'Pending Auth'}
                     </Badge>
                  </Td>
                  <Td className="text-right">
                    <div className="flex justify-end items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => handleDelete(e, student.id, student.name)}
                        className="text-text-muted hover:text-status-critical p-1.5 h-auto opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Delete Student"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                      <ArrowRight className="h-4 w-4 text-text-muted opacity-0 group-hover:opacity-100 group-hover:text-text-primary transition-all group-hover:translate-x-1" />
                    </div>
                  </Td>
                </Tr>
              ))}
              {filteredStudents.length === 0 && (
                <Tr>
                  <Td colSpan={6} className="py-24 text-center">
                    <div className="flex flex-col items-center justify-center text-text-muted">
                      <Users className="h-12 w-12 mb-4 opacity-20" />
                      <p className="text-lg font-medium text-text-secondary">No students found</p>
                      <p className="text-sm mt-1">Adjust your search criteria to find what you're looking for.</p>
                    </div>
                  </Td>
                </Tr>
              )}
            </Tbody>
          </Table>
        )}
      </Card>
    </div>
  );
}
