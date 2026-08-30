import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { FileEdit, Plus, Trash2, Loader2, Search, CheckCircle2 } from 'lucide-react';
import type { Database } from '../../types/supabase';
import { 
  calculateAptitudeScore, 
  calculateLanguageComfort, 
  findStrongTopics, 
  findWeakTopics, 
  recommendDomains, 
  calculateConfidence, 
  generateOverallProfile,
  generateSuggestions 
} from '../../services/predictionService';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Table, Thead, Tbody, Tr, Th, Td } from '../../components/ui/Table';

type Profile = Database['public']['Tables']['profiles']['Row'];

export default function ManualEntry() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<Profile | null>(null);
  const [students, setStudents] = useState<Profile[]>([]);
  
  const [aptitudeData, setAptitudeData] = useState<any[]>([]);
  const [programmingData, setProgrammingData] = useState<any[]>([]);

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    const { data } = await supabase.from('profiles').select('*').eq('role', 'student');
    if (data) setStudents(data);
  };

  const handleSelectStudent = async (student: Profile) => {
    setSelectedStudent(student);
    setSuccess('');
    
    // Fetch their existing data
    const { data: aptData } = await supabase.from('aptitude_topics').select('*').eq('student_id', student.id);
    const { data: progData } = await supabase.from('programming_performance').select('*').eq('student_id', student.id);
    
    setAptitudeData(aptData || []);
    setProgrammingData(progData || []);
  };

  const addAptitudeRow = () => {
    setAptitudeData([...aptitudeData, { topic: '', level: 'Beginner', attempts: 1, score: 0, max_score: 100, result: 'Pass', covered: true }]);
  };

  const removeAptitudeRow = (index: number) => {
    const newData = [...aptitudeData];
    newData.splice(index, 1);
    setAptitudeData(newData);
  };

  const handleAptitudeChange = (index: number, field: string, value: any) => {
    const newData = [...aptitudeData];
    newData[index][field] = value;
    setAptitudeData(newData);
  };

  const addProgrammingRow = () => {
    setProgrammingData([...programmingData, { language: 'Java', level_id: 'L1', level_name: 'Basic', questions_solved: 0, score_obtained: 0, max_score: 100 }]);
  };

  const removeProgrammingRow = (index: number) => {
    const newData = [...programmingData];
    newData.splice(index, 1);
    setProgrammingData(newData);
  };

  const handleProgrammingChange = (index: number, field: string, value: any) => {
    const newData = [...programmingData];
    newData[index][field] = value;
    setProgrammingData(newData);
  };

  const handleSave = async () => {
    if (!selectedStudent) return;
    setLoading(true);
    setSuccess('');

    try {
      // 1. Delete existing data for this student
      const { error: delAptErr } = await supabase.from('aptitude_topics').delete().eq('student_id', selectedStudent.id);
      if (delAptErr) throw delAptErr;

      const { error: delProgErr } = await supabase.from('programming_performance').delete().eq('student_id', selectedStudent.id);
      if (delProgErr) throw delProgErr;

      // 2. Insert new data
      if (aptitudeData.length > 0) {
        const { error: insAptErr } = await supabase.from('aptitude_topics').insert(
          aptitudeData.map(a => {
            const { id, percentage, created_at, updated_at, ...rest } = a;
            return { ...rest, student_id: selectedStudent.id };
          })
        );
        if (insAptErr) throw insAptErr;
      }
      
      if (programmingData.length > 0) {
        const { error: insProgErr } = await supabase.from('programming_performance').insert(
          programmingData.map(p => {
            const { id, percentage, created_at, updated_at, ...rest } = p;
            return { ...rest, student_id: selectedStudent.id };
          })
        );
        if (insProgErr) throw insProgErr;
      }

      // 3. Trigger Recalculation (Fallback to client-side logic if Edge Function fails)
      try {
        const { error } = await supabase.functions.invoke('predict-student', {
          body: { student_id: selectedStudent.id }
        });
        if (error) throw error;
      } catch (err) {
        console.log("Edge function failed, running client-side fallback...");
        // Client-side fallback computation
        const aptResult = calculateAptitudeScore(aptitudeData);
        const progResult = calculateLanguageComfort(programmingData);
        const domains = recommendDomains(progResult.topLanguage?.language || null);
        
        const prediction = {
          student_id: selectedStudent.id,
          aptitude_score: aptResult.score,
          aptitude_status: aptResult.status,
          programming_score: progResult.topLanguage?.comfortScore || 0,
          programming_status: progResult.topLanguage?.status || 'NOT COVERED',
          strongest_aptitude_topic: findStrongTopics(aptitudeData)[0]?.topic || null,
          weakest_aptitude_topic: findWeakTopics(aptitudeData)[0]?.topic || null,
          comfortable_language: progResult.topLanguage?.language || null,
          secondary_language: progResult.secondaryLanguage?.language || null,
          weakest_language: progResult.weakestLanguage?.language || null,
          recommended_domain: domains.recommended,
          secondary_domains: domains.secondary,
          confidence: calculateConfidence(aptResult.coveredCount, progResult.languages.length, progResult.languages.reduce((sum, l) => sum + l.questionsSolved, 0)),
          prediction_summary: generateOverallProfile(aptResult.score, progResult.topLanguage?.comfortScore || 0)
        };
        
        await supabase.from('predictions').upsert(prediction, { onConflict: 'student_id' });
        
        // Also save suggestions
        await supabase.from('improvement_suggestions').delete().eq('student_id', selectedStudent.id);
        const suggestions = generateSuggestions(findWeakTopics(aptitudeData, 3), progResult);
        if (suggestions.length > 0) {
          await supabase.from('improvement_suggestions').insert(
            suggestions.map(s => ({ ...s, student_id: selectedStudent.id }))
          );
        }
      }

      setSuccess('Data saved successfully and prediction recalculated.');
    } catch (error) {
      console.error('Error saving data:', error);
      alert('Failed to save data. Please check console for details.');
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "block w-full rounded-md border border-dark-border bg-dark-bg py-1.5 px-3 text-text-primary placeholder:text-text-muted focus:ring-1 focus:ring-status-info focus:border-status-info sm:text-sm transition-colors";

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      <div className="flex items-center space-x-4 mb-8">
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-dark-surface border border-dark-border">
          <FileEdit className="h-6 w-6 text-text-primary" />
        </div>
        <div>
          <h2 className="text-2xl font-semibold leading-7 text-text-primary tracking-tight">Manual Data Entry</h2>
          <p className="text-sm text-text-muted mt-1">Add or edit student performance records manually.</p>
        </div>
      </div>

      {!selectedStudent ? (
        <Card>
          <div className="max-w-md">
            <label htmlFor="search" className="block text-sm font-medium text-text-secondary mb-1.5">
              Select a Student
            </label>
            <div className="relative">
              <input
                type="text"
                name="search"
                id="search"
                placeholder="Search by name or register number..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={inputClass}
              />
              <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                <Search className="h-4 w-4 text-text-muted" />
              </div>
            </div>
          </div>
          
          <div className="mt-6 border-t border-dark-border pt-4">
            <ul className="divide-y divide-dark-border max-h-96 overflow-y-auto pr-2">
              {students
                .filter(s => s.name?.toLowerCase().includes(searchQuery.toLowerCase()) || s.register_number?.includes(searchQuery))
                .map((student) => (
                <li 
                  key={student.id} 
                  className="flex justify-between items-center py-3 px-4 hover:bg-dark-surface-secondary cursor-pointer rounded-md transition-colors group"
                  onClick={() => handleSelectStudent(student)}
                >
                  <div className="flex min-w-0 gap-x-4">
                    <div className="min-w-0 flex-auto">
                      <p className="text-sm font-semibold text-text-primary group-hover:text-status-info transition-colors">{student.name}</p>
                      <p className="mt-1 truncate text-xs text-text-muted">{student.register_number} • {student.department}</p>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <span className="text-xs font-medium text-status-info opacity-0 group-hover:opacity-100 transition-opacity">Select</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </Card>
      ) : (
        <div className="space-y-6">
          <Card className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-semibold text-text-primary">{selectedStudent.name}</h3>
              <p className="text-sm text-text-muted mt-1">{selectedStudent.register_number} • {selectedStudent.department} • {selectedStudent.year}</p>
            </div>
            <Button 
              variant="secondary"
              size="sm"
              onClick={() => setSelectedStudent(null)}
            >
              Change Student
            </Button>
          </Card>

          {/* Aptitude Section */}
          <Card noPadding className="overflow-hidden">
            <div className="px-6 py-4 border-b border-dark-border bg-dark-surface-secondary flex justify-between items-center">
              <h3 className="text-base font-semibold text-text-primary">Aptitude Performance</h3>
              <Button 
                variant="primary"
                size="sm"
                onClick={addAptitudeRow}
                className="gap-1.5"
              >
                <Plus className="h-4 w-4" />
                Add Topic
              </Button>
            </div>
            <Table>
              <Thead>
                <Tr>
                  <Th>Topic</Th>
                  <Th>Score</Th>
                  <Th>Max Score</Th>
                  <Th>Covered</Th>
                  <Th className="text-right">Actions</Th>
                </Tr>
              </Thead>
              <Tbody>
                {aptitudeData.map((row, index) => (
                  <Tr key={index}>
                    <Td>
                      <input
                        list={`aptitude-topics-${index}`}
                        value={row.topic}
                        onChange={(e) => handleAptitudeChange(index, 'topic', e.target.value)}
                        placeholder="Select or type topic"
                        className={inputClass}
                      />
                      <datalist id={`aptitude-topics-${index}`}>
                        <option value="Number System" />
                        <option value="Alphabet Series" />
                        <option value="Percentage" />
                        <option value="Number Series" />
                        <option value="Coding Decoding" />
                        <option value="Direction Sense" />
                        <option value="Odd One Out" />
                        <option value="Ranking Test" />
                        <option value="Statement & Conclusion" />
                      </datalist>
                    </Td>
                    <Td>
                      <input
                        type="number"
                        value={row.score}
                        onChange={(e) => handleAptitudeChange(index, 'score', parseFloat(e.target.value))}
                        className={`${inputClass} w-24`}
                      />
                    </Td>
                    <Td>
                      <input
                        type="number"
                        value={row.max_score}
                        onChange={(e) => handleAptitudeChange(index, 'max_score', parseFloat(e.target.value))}
                        className={`${inputClass} w-24`}
                      />
                    </Td>
                    <Td>
                      <input
                        type="checkbox"
                        checked={row.covered}
                        onChange={(e) => handleAptitudeChange(index, 'covered', e.target.checked)}
                        className="h-4 w-4 rounded border-dark-border bg-dark-bg text-status-info focus:ring-status-info focus:ring-offset-dark-surface"
                      />
                    </Td>
                    <Td className="text-right">
                      <Button variant="ghost" size="sm" onClick={() => removeAptitudeRow(index)} className="text-status-critical hover:bg-status-critical/10 p-1.5 h-auto">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </Td>
                  </Tr>
                ))}
                {aptitudeData.length === 0 && (
                  <Tr>
                    <Td colSpan={5} className="py-8 text-center text-sm text-text-muted">No aptitude records found.</Td>
                  </Tr>
                )}
              </Tbody>
            </Table>
          </Card>

          {/* Programming Section */}
          <Card noPadding className="overflow-hidden">
             <div className="px-6 py-4 border-b border-dark-border bg-dark-surface-secondary flex justify-between items-center">
              <h3 className="text-base font-semibold text-text-primary">Programming Performance</h3>
              <Button 
                variant="primary"
                size="sm"
                onClick={addProgrammingRow}
                className="gap-1.5"
              >
                <Plus className="h-4 w-4" />
                Add Record
              </Button>
            </div>
            <Table>
              <Thead>
                <Tr>
                  <Th>Language</Th>
                  <Th>Questions Solved</Th>
                  <Th>Score</Th>
                  <Th>Max Score</Th>
                  <Th className="text-right">Actions</Th>
                </Tr>
              </Thead>
              <Tbody>
                {programmingData.map((row, index) => (
                  <Tr key={index}>
                    <Td>
                      <input
                        list={`programming-languages-${index}`}
                        value={row.language}
                        onChange={(e) => handleProgrammingChange(index, 'language', e.target.value)}
                        placeholder="Select or type language"
                        className={inputClass}
                      />
                      <datalist id={`programming-languages-${index}`}>
                        <option value="Java" />
                        <option value="Python" />
                        <option value="C" />
                        <option value="C++" />
                        <option value="JavaScript" />
                        <option value="C#" />
                      </datalist>
                    </Td>
                    <Td>
                      <input
                        type="number"
                        value={row.questions_solved}
                        onChange={(e) => handleProgrammingChange(index, 'questions_solved', parseInt(e.target.value))}
                        className={`${inputClass} w-32`}
                      />
                    </Td>
                    <Td>
                      <input
                        type="number"
                        value={row.score_obtained}
                        onChange={(e) => handleProgrammingChange(index, 'score_obtained', parseFloat(e.target.value))}
                        className={`${inputClass} w-24`}
                      />
                    </Td>
                    <Td>
                      <input
                        type="number"
                        value={row.max_score}
                        onChange={(e) => handleProgrammingChange(index, 'max_score', parseFloat(e.target.value))}
                        className={`${inputClass} w-24`}
                      />
                    </Td>
                    <Td className="text-right">
                      <Button variant="ghost" size="sm" onClick={() => removeProgrammingRow(index)} className="text-status-critical hover:bg-status-critical/10 p-1.5 h-auto">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </Td>
                  </Tr>
                ))}
                {programmingData.length === 0 && (
                  <Tr>
                    <Td colSpan={5} className="py-8 text-center text-sm text-text-muted">No programming records found.</Td>
                  </Tr>
                )}
              </Tbody>
            </Table>
          </Card>

          {success && (
            <div className="flex items-center gap-x-2 rounded-md bg-status-success/10 border border-status-success/20 p-3 text-sm text-status-success">
              <CheckCircle2 className="h-5 w-5 flex-shrink-0" />
              <span>{success}</span>
            </div>
          )}

          <div className="flex justify-end pt-4">
             <Button
                variant="primary"
                onClick={handleSave}
                disabled={loading}
                className="gap-2 px-8"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                {loading ? 'Saving & Predicting...' : 'Save Data & Recalculate'}
              </Button>
          </div>
        </div>
      )}
    </div>
  );
}
