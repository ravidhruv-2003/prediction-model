-- Allow students to insert into aptitude_topics
CREATE POLICY "Students can insert their own aptitude records"
  ON public.aptitude_topics
  FOR INSERT
  WITH CHECK (student_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()));

-- Allow students to insert into programming_performance
CREATE POLICY "Students can insert their own programming records"
  ON public.programming_performance
  FOR INSERT
  WITH CHECK (student_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()));
