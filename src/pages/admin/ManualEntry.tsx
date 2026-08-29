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

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-3 mb-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-900">
          <FileEdit className="h-6 w-6 text-white" />
        </div>
        <div>
          <h2 className="text-xl font-bold leading-7 text-slate-900">Manual Data Entry</h2>
          <p className="text-sm text-slate-500">Add or edit student performance records manually.</p>
        </div>
      </div>

      {!selectedStudent ? (
        <div className="bg-white shadow-sm ring-1 ring-slate-200 rounded-xl p-6">
          <div className="max-w-md">
            <label htmlFor="search" className="block text-sm font-medium leading-6 text-slate-900">
              Select a Student
            </label>
            <div className="relative mt-2 flex items-center">
              <input
                type="text"
                name="search"
                id="search"
                placeholder="Search by name or register number..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="block w-full rounded-md border-0 py-1.5 pr-10 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 focus:ring-2 focus:ring-inset focus:ring-slate-900 sm:text-sm sm:leading-6 px-3"
              />
              <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                <Search className="h-4 w-4 text-slate-400" />
              </div>
            </div>
          </div>
          
          <div className="mt-6 border-t border-slate-100 pt-4">
            <ul className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
              {students
                .filter(s => s.name?.toLowerCase().includes(searchQuery.toLowerCase()) || s.register_number?.includes(searchQuery))
                .map((student) => (
                <li 
                  key={student.id} 
                  className="flex justify-between gap-x-6 py-4 hover:bg-slate-50 cursor-pointer px-4 rounded-md"
                  onClick={() => handleSelectStudent(student)}
                >
                  <div className="flex min-w-0 gap-x-4">
                    <div className="min-w-0 flex-auto">
                      <p className="text-sm font-semibold leading-6 text-slate-900">{student.name}</p>
                      <p className="mt-1 truncate text-xs leading-5 text-slate-500">{student.register_number} • {student.department}</p>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <button className="text-sm font-medium text-blue-600">Select</button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          <div className="bg-white shadow-sm ring-1 ring-slate-200 rounded-xl p-6 flex justify-between items-center">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">{selectedStudent.name}</h3>
              <p className="text-sm text-slate-500">{selectedStudent.register_number} • {selectedStudent.department} • {selectedStudent.year}</p>
            </div>
            <button 
              onClick={() => setSelectedStudent(null)}
              className="text-sm font-medium text-slate-600 hover:text-slate-900"
            >
              Change Student
            </button>
          </div>

          {/* Aptitude Section */}
          <div className="bg-white shadow-sm ring-1 ring-slate-200 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
              <h3 className="text-base font-semibold text-slate-900">Aptitude Performance</h3>
              <button 
                onClick={addAptitudeRow}
                className="inline-flex items-center gap-x-1.5 rounded-md bg-white px-2.5 py-1.5 text-sm font-semibold text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 hover:bg-slate-50"
              >
                <Plus className="-ml-0.5 h-4 w-4" />
                Add Topic
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-300">
                <thead>
                  <tr>
                    <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-slate-900">Topic</th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-slate-900">Score</th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-slate-900">Max Score</th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-slate-900">Covered</th>
                    <th scope="col" className="relative py-3.5 pl-3 pr-4 sm:pr-6"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {aptitudeData.map((row, index) => (
                    <tr key={index}>
                      <td className="whitespace-nowrap py-2 pl-4 pr-3 text-sm">
                        <input
                          list={`aptitude-topics-${index}`}
                          value={row.topic}
                          onChange={(e) => handleAptitudeChange(index, 'topic', e.target.value)}
                          placeholder="Select or type topic"
                          className="block w-full rounded-md border-0 py-1.5 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 focus:ring-2 focus:ring-inset focus:ring-primary-600 sm:text-sm sm:leading-6 px-2"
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
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 text-sm">
                        <input
                          type="number"
                          value={row.score}
                          onChange={(e) => handleAptitudeChange(index, 'score', parseFloat(e.target.value))}
                          className="block w-24 rounded-md border-0 py-1.5 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 sm:text-sm sm:leading-6 px-2"
                        />
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 text-sm">
                        <input
                          type="number"
                          value={row.max_score}
                          onChange={(e) => handleAptitudeChange(index, 'max_score', parseFloat(e.target.value))}
                          className="block w-24 rounded-md border-0 py-1.5 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 sm:text-sm sm:leading-6 px-2"
                        />
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 text-sm">
                        <input
                          type="checkbox"
                          checked={row.covered}
                          onChange={(e) => handleAptitudeChange(index, 'covered', e.target.checked)}
                          className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-600"
                        />
                      </td>
                      <td className="relative whitespace-nowrap py-2 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                        <button onClick={() => removeAptitudeRow(index)} className="text-red-600 hover:text-red-900">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {aptitudeData.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-4 text-center text-sm text-slate-500">No aptitude records found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Programming Section */}
          <div className="bg-white shadow-sm ring-1 ring-slate-200 rounded-xl overflow-hidden">
             <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
              <h3 className="text-base font-semibold text-slate-900">Programming Performance</h3>
              <button 
                onClick={addProgrammingRow}
                className="inline-flex items-center gap-x-1.5 rounded-md bg-white px-2.5 py-1.5 text-sm font-semibold text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 hover:bg-slate-50"
              >
                <Plus className="-ml-0.5 h-4 w-4" />
                Add Record
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-300">
                <thead>
                  <tr>
                    <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-slate-900">Language</th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-slate-900">Questions Solved</th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-slate-900">Score</th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-slate-900">Max Score</th>
                    <th scope="col" className="relative py-3.5 pl-3 pr-4 sm:pr-6"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {programmingData.map((row, index) => (
                    <tr key={index}>
                      <td className="whitespace-nowrap py-2 pl-4 pr-3 text-sm">
                        <input
                          list={`programming-languages-${index}`}
                          value={row.language}
                          onChange={(e) => handleProgrammingChange(index, 'language', e.target.value)}
                          placeholder="Select or type language"
                          className="block w-full rounded-md border-0 py-1.5 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 sm:text-sm sm:leading-6 px-2"
                        />
                        <datalist id={`programming-languages-${index}`}>
                          <option value="Java" />
                          <option value="Python" />
                          <option value="C" />
                          <option value="C++" />
                          <option value="JavaScript" />
                          <option value="C#" />
                        </datalist>
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 text-sm">
                        <input
                          type="number"
                          value={row.questions_solved}
                          onChange={(e) => handleProgrammingChange(index, 'questions_solved', parseInt(e.target.value))}
                          className="block w-24 rounded-md border-0 py-1.5 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 sm:text-sm sm:leading-6 px-2"
                        />
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 text-sm">
                        <input
                          type="number"
                          value={row.score_obtained}
                          onChange={(e) => handleProgrammingChange(index, 'score_obtained', parseFloat(e.target.value))}
                          className="block w-24 rounded-md border-0 py-1.5 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 sm:text-sm sm:leading-6 px-2"
                        />
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 text-sm">
                        <input
                          type="number"
                          value={row.max_score}
                          onChange={(e) => handleProgrammingChange(index, 'max_score', parseFloat(e.target.value))}
                          className="block w-24 rounded-md border-0 py-1.5 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 sm:text-sm sm:leading-6 px-2"
                        />
                      </td>
                      <td className="relative whitespace-nowrap py-2 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                        <button onClick={() => removeProgrammingRow(index)} className="text-red-600 hover:text-red-900">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {programmingData.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-4 text-center text-sm text-slate-500">No programming records found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {success && (
            <div className="flex items-center gap-x-2 rounded-md bg-green-50 p-3 text-sm text-green-700">
              <CheckCircle2 className="h-5 w-5 flex-shrink-0" />
              <span>{success}</span>
            </div>
          )}

          <div className="flex justify-end gap-x-4">
             <button
                type="button"
                onClick={handleSave}
                disabled={loading}
                className="inline-flex justify-center rounded-md bg-slate-900 px-8 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 disabled:opacity-50"
              >
                {loading ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : null}
                {loading ? 'Saving & Predicting...' : 'Save Data & Recalculate'}
              </button>
          </div>
        </div>
      )}
    </div>
  );
}
