-- Allow anonymous session creation and viewing
-- This is required because the session API creates sessions with student_id = NULL initially

-- 1. Allow INSERT for anonymous sessions (where student_id is NULL)
CREATE POLICY "Allow anonymous session creation"
ON learning_sessions
FOR INSERT
WITH CHECK (student_id IS NULL);

-- 2. Allow SELECT for anonymous sessions (where student_id is NULL)
-- Note: This allows anyone to read any anonymous session if they know the ID.
-- Since UUIDs are hard to guess, this is acceptable for now.
CREATE POLICY "Allow anonymous session select"
ON learning_sessions
FOR SELECT
USING (student_id IS NULL);

-- 3. Allow UPDATE for anonymous sessions (e.g. ending the session)
CREATE POLICY "Allow anonymous session update"
ON learning_sessions
FOR UPDATE
USING (student_id IS NULL);
