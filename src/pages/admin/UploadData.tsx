import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Upload, FileImage, FileText, AlertCircle, Loader2, CheckCircle2 } from 'lucide-react';
import Tesseract from 'tesseract.js';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';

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
      if (file.type.startsWith('image/')) {
        setSuccess('Processing image with OCR... This may take a minute.');
        const result = await Tesseract.recognize(
          file,
          'eng',
          { logger: m => console.log(m) }
        );
        setExtractedText(result.data.text);
        setSuccess('OCR Complete! In a full implementation, this text would be sent to the parser.');
      } else {
        const fileExt = file.name.split('.').pop();
        const fileName = `upload_${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
        const filePath = `${fileName}`;

        setSuccess('Uploading PDF to storage...');
        const { error: uploadError } = await supabase.storage
          .from('uploads')
          .upload(filePath, file);

        if (uploadError) throw uploadError;
        
        setSuccess('Upload successful! Sending to Gemini AI for intelligent parsing and student identification...');
        
        const { data: parseData, error: parseError } = await supabase.functions.invoke('parse-pdf', {
          body: { filePath }
        });

        if (parseError) {
          console.error("Edge Function Error Details:", parseError);
          // Sometimes the Edge Function returns the error in the context response
          if (parseError.context && parseError.context.status !== 200) {
              const errBody = await parseError.context.json().catch(() => ({}));
              throw new Error(`Edge Function Failed: ${errBody.error || parseError.message}`);
          }
          throw parseError;
        }

        setSuccess('Success! Gemini AI successfully extracted the scores and generated a new prediction profile!');
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An error occurred during upload.');
      setSuccess('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in pb-12">
      <div className="flex items-center space-x-4 mb-8">
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-dark-surface border border-dark-border">
          <Upload className="h-6 w-6 text-text-primary" />
        </div>
        <div>
          <h2 className="text-2xl font-semibold leading-7 text-text-primary tracking-tight">Upload Data</h2>
          <p className="text-sm text-text-muted mt-1">Upload images (OCR supported) or CSV/PDF files containing student performance data.</p>
        </div>
      </div>

      <Card>
        <div className="text-center">
          <div className="flex justify-center">
            <label
              htmlFor="file-upload"
              className="relative cursor-pointer w-full group"
            >
              <div className="border-2 border-dashed border-dark-border bg-dark-surface-secondary rounded-lg p-12 text-center group-hover:bg-dark-surface group-hover:border-status-info transition-all duration-300">
                {file ? (
                   file.type.startsWith('image/') ? <FileImage className="mx-auto h-12 w-12 text-status-info" /> : <FileText className="mx-auto h-12 w-12 text-status-info" />
                ) : (
                  <Upload className="mx-auto h-12 w-12 text-text-muted group-hover:text-status-info transition-colors" />
                )}
                
                <div className="mt-4 flex justify-center text-sm leading-6">
                  <span className="text-status-info font-medium">{file ? file.name : 'Upload a scorecard'}</span>
                  <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleFileChange} accept="image/*,.pdf,.csv" />
                </div>
                <p className="text-xs text-text-muted mt-1">PNG, JPG, PDF, or CSV up to 10MB</p>
              </div>
            </label>
          </div>
        </div>

        {error && (
          <div className="mt-6 flex items-center gap-x-2 rounded-md bg-status-critical/10 border border-status-critical/20 p-3 text-sm text-status-critical">
            <AlertCircle className="h-5 w-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}
        
        {success && (
          <div className="mt-6 flex items-center gap-x-2 rounded-md bg-status-info/10 border border-status-info/20 p-3 text-sm text-status-info">
            {loading ? <Loader2 className="h-5 w-5 flex-shrink-0 animate-spin" /> : <CheckCircle2 className="h-5 w-5 flex-shrink-0" />}
            <span>{success}</span>
          </div>
        )}

        <div className="mt-8 flex justify-end border-t border-dark-border pt-6">
          <Button
            variant="primary"
            onClick={handleUpload}
            disabled={!file || loading}
            className="gap-2 px-8"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {loading ? 'Processing...' : 'Upload & Auto-Process'}
          </Button>
        </div>
      </Card>

      {extractedText && (
        <Card>
          <h3 className="text-sm font-semibold text-text-primary mb-4">OCR Extracted Text (Raw)</h3>
          <div className="bg-dark-bg border border-dark-border text-text-secondary p-4 rounded-md text-sm font-mono overflow-auto max-h-96 whitespace-pre-wrap">
            {extractedText}
          </div>
        </Card>
      )}
    </div>
  );
}
