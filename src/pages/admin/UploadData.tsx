import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Upload, FileImage, FileText, AlertCircle, Loader2, CheckCircle2 } from 'lucide-react';
import Tesseract from 'tesseract.js';

export default function UploadData() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [extractedText, setExtractedText] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError('');
      setSuccess('');
      setExtractedText('');
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Please select a file to upload.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');
    setExtractedText('');

    try {
      // 1. Process with OCR if it's an image
      if (file.type.startsWith('image/')) {
        setSuccess('Processing image with OCR... This may take a minute.');
        
        const result = await Tesseract.recognize(
          file,
          'eng',
          { logger: m => console.log(m) }
        );
        
        setExtractedText(result.data.text);
        setSuccess('OCR Complete! The raw text is below. To make use of this data, you would normally send it to an Edge Function to parse into DB records.');
      } else {
        // Just upload it to Supabase storage if it's a generic file like PDF or CSV
        // Create bucket 'uploads' in Supabase dashboard first!
        const fileExt = file.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('uploads')
          .upload(filePath, file);

        if (uploadError) {
          throw uploadError;
        }
        
        setSuccess('File uploaded to Supabase Storage successfully. Waiting for background parsing (Not implemented in free tier without triggers).');
      }

    } catch (err: any) {
      setError(err.message || 'An error occurred during upload.');
      setSuccess('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center space-x-3 mb-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-900">
          <Upload className="h-6 w-6 text-white" />
        </div>
        <div>
          <h2 className="text-xl font-bold leading-7 text-slate-900">Upload Data</h2>
          <p className="text-sm text-slate-500">Upload images (OCR supported) or CSV/PDF files containing student performance data.</p>
        </div>
      </div>

      <div className="bg-white shadow-sm ring-1 ring-slate-200 rounded-xl p-8">
        <div className="text-center">
          <div className="mt-4 flex text-sm leading-6 text-slate-600 justify-center">
            <label
              htmlFor="file-upload"
              className="relative cursor-pointer rounded-md bg-white font-semibold text-primary-600 focus-within:outline-none focus-within:ring-2 focus-within:ring-primary-600 focus-within:ring-offset-2 hover:text-primary-500"
            >
              <div className="border-2 border-dashed border-slate-300 rounded-lg p-12 text-center hover:bg-slate-50 transition-colors">
                {file ? (
                   file.type.startsWith('image/') ? <FileImage className="mx-auto h-12 w-12 text-slate-300" /> : <FileText className="mx-auto h-12 w-12 text-slate-300" />
                ) : (
                  <Upload className="mx-auto h-12 w-12 text-slate-300" />
                )}
                
                <div className="mt-4 flex justify-center text-sm leading-6 text-slate-600">
                  <span className="text-primary-600 font-semibold">{file ? file.name : 'Upload a file'}</span>
                  <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleFileChange} accept="image/*,.pdf,.csv" />
                </div>
                <p className="text-xs leading-5 text-slate-500 mt-1">PNG, JPG, PDF, or CSV up to 10MB</p>
              </div>
            </label>
          </div>
        </div>

        {error && (
          <div className="mt-4 flex items-center gap-x-2 rounded-md bg-red-50 p-3 text-sm text-red-700">
            <AlertCircle className="h-5 w-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}
        
        {success && (
          <div className="mt-4 flex items-center gap-x-2 rounded-md bg-blue-50 p-3 text-sm text-blue-700">
            {loading ? <Loader2 className="h-5 w-5 flex-shrink-0 animate-spin" /> : <CheckCircle2 className="h-5 w-5 flex-shrink-0" />}
            <span>{success}</span>
          </div>
        )}

        <div className="mt-8 flex justify-end border-t border-slate-100 pt-6">
          <button
            onClick={handleUpload}
            disabled={!file || loading}
            className="inline-flex justify-center rounded-md bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 disabled:opacity-50"
          >
            {loading ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : null}
            {loading ? 'Processing...' : 'Upload & Process'}
          </button>
        </div>
      </div>

      {extractedText && (
        <div className="bg-white shadow-sm ring-1 ring-slate-200 rounded-xl p-8">
          <h3 className="text-sm font-semibold text-slate-900 mb-4">OCR Extracted Text (Raw)</h3>
          <div className="bg-slate-900 text-slate-300 p-4 rounded-md text-sm font-mono overflow-auto max-h-96 whitespace-pre-wrap">
            {extractedText}
          </div>
        </div>
      )}
    </div>
  );
}
