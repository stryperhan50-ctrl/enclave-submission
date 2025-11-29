-- Allow anonymous session creation and viewing
-- This is required because the session API creates sessions with student_id = NULL initially

-- 1. Allow INSERT for anonymous sessions (where student_id is NULL)
CREATE POLICY "Allow anonymous session creation"
ON learning_sessions
FOR INSERT
WITH CHECK (student_id IS NULL);

-- 2. Allow SELECT for anonymous sessions (where student_id is NULL)
CREATE POLICY "Allow anonymous session select"
ON learning_sessions
FOR SELECT
USING (student_id IS NULL);

-- 3. Allow UPDATE for anonymous sessions (e.g. ending the session)
CREATE POLICY "Allow anonymous session update"
ON learning_sessions
FOR UPDATE
USING (student_id IS NULL);

-- 4. Allow INSERT for anonymous session messages
-- We allow inserting messages if the parent session has student_id IS NULL
CREATE POLICY "Allow anonymous message creation"
ON session_messages
FOR INSERT
WITH CHECK (
  session_id IN (
    SELECT id FROM learning_sessions WHERE student_id IS NULL
  )
);

-- 5. Allow SELECT for anonymous session messages
CREATE POLICY "Allow anonymous message select"
ON session_messages
FOR SELECT
USING (
  session_id IN (
    SELECT id FROM learning_sessions WHERE student_id IS NULL
  )
);
