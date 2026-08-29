-- Create extension if it doesn't exist
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- TABLE 1: profiles
CREATE TABLE public.profiles (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  auth_user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  register_number TEXT UNIQUE,
  name TEXT,
  department TEXT,
  year TEXT,
  email TEXT,
  role TEXT CHECK (role IN ('admin','student')),
  must_change_password BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- TABLE 2: aptitude_topics
CREATE TABLE public.aptitude_topics (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  student_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  topic TEXT,
  level TEXT,
  attempts INTEGER DEFAULT 0,
  score NUMERIC DEFAULT 0,
  max_score NUMERIC DEFAULT 0,
  percentage NUMERIC GENERATED ALWAYS AS (
    CASE WHEN max_score > 0 THEN (score / max_score) * 100 ELSE 0 END
  ) STORED,
  result TEXT,
  covered BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- TABLE 3: programming_performance
CREATE TABLE public.programming_performance (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  student_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  language TEXT,
  level_id TEXT,
  level_name TEXT,
  questions_solved INTEGER DEFAULT 0,
  score_obtained NUMERIC DEFAULT 0,
  max_score NUMERIC DEFAULT 0,
  percentage NUMERIC GENERATED ALWAYS AS (
    CASE WHEN max_score > 0 THEN (score_obtained / max_score) * 100 ELSE 0 END
  ) STORED,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- TABLE 4: predictions
CREATE TABLE public.predictions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  student_id UUID UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  aptitude_score NUMERIC,
  aptitude_status TEXT,
  programming_score NUMERIC,
  programming_status TEXT,
  strongest_aptitude_topic TEXT,
  weakest_aptitude_topic TEXT,
  comfortable_language TEXT,
  secondary_language TEXT,
  weakest_language TEXT,
  recommended_domain TEXT,
  secondary_domains JSONB,
  confidence TEXT,
  prediction_summary TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- TABLE 5: improvement_suggestions
CREATE TABLE public.improvement_suggestions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  student_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  category TEXT,
  topic TEXT,
  priority TEXT,
  suggestion TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- TABLE 6: uploaded_files
CREATE TABLE public.uploaded_files (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  student_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  file_name TEXT,
  file_path TEXT,
  file_type TEXT,
  ocr_status TEXT,
  uploaded_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Row Level Security (RLS)

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.aptitude_topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.programming_performance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.predictions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.improvement_suggestions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.uploaded_files ENABLE ROW LEVEL SECURITY;

-- Helper Function to check if user is admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE auth_user_id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Profiles Policies
CREATE POLICY "Admins can do everything on profiles"
  ON public.profiles
  FOR ALL
  USING (public.is_admin());

CREATE POLICY "Users can view their own profile"
  ON public.profiles
  FOR SELECT
  USING (auth_user_id = auth.uid());

CREATE POLICY "Users can update their own profile password flag"
  ON public.profiles
  FOR UPDATE
  USING (auth_user_id = auth.uid())
  WITH CHECK (auth_user_id = auth.uid());

-- Aptitude Topics Policies
CREATE POLICY "Admins can do everything on aptitude_topics"
  ON public.aptitude_topics
  FOR ALL
  USING (public.is_admin());

CREATE POLICY "Students can view their own aptitude records"
  ON public.aptitude_topics
  FOR SELECT
  USING (student_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()));

-- Programming Performance Policies
CREATE POLICY "Admins can do everything on programming_performance"
  ON public.programming_performance
  FOR ALL
  USING (public.is_admin());

CREATE POLICY "Students can view their own programming records"
  ON public.programming_performance
  FOR SELECT
  USING (student_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()));

-- Predictions Policies
CREATE POLICY "Admins can do everything on predictions"
  ON public.predictions
  FOR ALL
  USING (public.is_admin());

CREATE POLICY "Students can view their own predictions"
  ON public.predictions
  FOR SELECT
  USING (student_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()));

-- Improvement Suggestions Policies
CREATE POLICY "Admins can do everything on improvement_suggestions"
  ON public.improvement_suggestions
  FOR ALL
  USING (public.is_admin());

CREATE POLICY "Students can view their own suggestions"
  ON public.improvement_suggestions
  FOR SELECT
  USING (student_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()));

-- Uploaded Files Policies
CREATE POLICY "Admins can do everything on uploaded_files"
  ON public.uploaded_files
  FOR ALL
  USING (public.is_admin());

CREATE POLICY "Students can view their own uploaded files"
  ON public.uploaded_files
  FOR SELECT
  USING (student_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()));

-- Triggers for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
   NEW.updated_at = timezone('utc'::text, now());
   RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_aptitude_topics_updated_at BEFORE UPDATE ON public.aptitude_topics FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_programming_performance_updated_at BEFORE UPDATE ON public.programming_performance FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_predictions_updated_at BEFORE UPDATE ON public.predictions FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
