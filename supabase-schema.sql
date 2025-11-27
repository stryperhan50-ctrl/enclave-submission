-- =============================================
-- 소크라테스 AI 플랫폼 - Supabase 스키마
-- =============================================

-- 1. 사용자 프로필 (역할 확장)
CREATE TABLE user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('student', 'teacher', 'parent')),
  avatar_url TEXT,
  school_name TEXT,
  grade TEXT,
  subject TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. 학생 테이블
CREATE TABLE students (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES user_profiles(id) ON DELETE CASCADE,
  grade TEXT NOT NULL,
  school_name TEXT NOT NULL,
  preferred_mode TEXT CHECK (preferred_mode IN ('beginner', 'intermediate', 'advanced')),
  learning_style TEXT CHECK (learning_style IN ('visual', 'auditory', 'kinesthetic')),
  total_sessions INTEGER DEFAULT 0,
  total_minutes INTEGER DEFAULT 0,
  avg_understanding DECIMAL(3,2) DEFAULT 0.50,
  avg_engagement DECIMAL(3,2) DEFAULT 0.50,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. 선생님 테이블
CREATE TABLE teachers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES user_profiles(id) ON DELETE CASCADE,
  school_name TEXT NOT NULL,
  subject TEXT NOT NULL,
  total_students INTEGER DEFAULT 0,
  total_classes INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. 학부모 테이블
CREATE TABLE parents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES user_profiles(id) ON DELETE CASCADE,
  phone_number TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. 학부모-자녀 관계
CREATE TABLE parent_children (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  parent_id UUID REFERENCES parents(id) ON DELETE CASCADE,
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  relationship TEXT NOT NULL, -- 'father', 'mother', 'guardian'
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(parent_id, student_id)
);

-- 6. 반(클래스) 테이블
CREATE TABLE classes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  teacher_id UUID REFERENCES teachers(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  grade TEXT NOT NULL,
  subject TEXT NOT NULL,
  student_count INTEGER DEFAULT 0,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. 반-학생 관계
CREATE TABLE class_students (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  class_id UUID REFERENCES classes(id) ON DELETE CASCADE,
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  enrolled_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(class_id, student_id)
);

-- 8. 학습 세션
CREATE TABLE learning_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  mode TEXT NOT NULL CHECK (mode IN ('beginner', 'intermediate', 'advanced', 'educator')),
  topic TEXT,
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  ended_at TIMESTAMP WITH TIME ZONE,
  duration_minutes INTEGER,
  message_count INTEGER DEFAULT 0,
  avg_understanding DECIMAL(3,2),
  avg_engagement DECIMAL(3,2),
  ai_notes TEXT
);

-- 9. 세션 메시지
CREATE TABLE session_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID REFERENCES learning_sessions(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  content TEXT NOT NULL,
  vectors JSONB, -- { cognitiveLoad, emotion, understanding, engagement }
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 10. 학습 진도
CREATE TABLE learning_progress (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  session_id UUID REFERENCES learning_sessions(id),
  topic TEXT NOT NULL,
  completion DECIMAL(3,2) DEFAULT 0, -- 0.00 ~ 1.00
  understanding_score DECIMAL(3,2),
  engagement_score DECIMAL(3,2),
  mastery_level TEXT CHECK (mastery_level IN ('low', 'medium', 'high')),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 11. 질문 세트 (선생님 커스텀)
CREATE TABLE question_sets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  teacher_id UUID REFERENCES teachers(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  grade TEXT NOT NULL,
  subject TEXT NOT NULL,
  topic TEXT NOT NULL,
  questions JSONB NOT NULL, -- [{ question, hints, difficulty }]
  usage_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 12. 리포트
CREATE TABLE reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  teacher_id UUID REFERENCES teachers(id),
  report_type TEXT NOT NULL CHECK (report_type IN ('weekly', 'monthly', 'custom')),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  total_sessions INTEGER,
  total_minutes INTEGER,
  avg_understanding DECIMAL(3,2),
  avg_engagement DECIMAL(3,2),
  topics_studied JSONB,
  improvement DECIMAL(3,2),
  ai_summary TEXT,
  recommendations TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 13. 알림
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES user_profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('session', 'progress', 'report', 'system')),
  is_read BOOLEAN DEFAULT FALSE,
  link TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- 인덱스 (성능 최적화)
-- =============================================

CREATE INDEX idx_students_user_id ON students(user_id);
CREATE INDEX idx_teachers_user_id ON teachers(user_id);
CREATE INDEX idx_parents_user_id ON parents(user_id);
CREATE INDEX idx_sessions_student_id ON learning_sessions(student_id);
CREATE INDEX idx_sessions_started_at ON learning_sessions(started_at);
CREATE INDEX idx_messages_session_id ON session_messages(session_id);
CREATE INDEX idx_progress_student_id ON learning_progress(student_id);
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);

-- =============================================
-- RLS (Row Level Security) 정책
-- =============================================

-- 1. user_profiles
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON user_profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON user_profiles FOR UPDATE
  USING (auth.uid() = id);

-- 2. students
ALTER TABLE students ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students can view own data"
  ON students FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Teachers can view their students"
  ON students FOR SELECT
  USING (
    id IN (
      SELECT cs.student_id 
      FROM class_students cs
      JOIN classes c ON c.id = cs.class_id
      JOIN teachers t ON t.id = c.teacher_id
      WHERE t.user_id = auth.uid()
    )
  );

CREATE POLICY "Parents can view their children"
  ON students FOR SELECT
  USING (
    id IN (
      SELECT pc.student_id
      FROM parent_children pc
      JOIN parents p ON p.id = pc.parent_id
      WHERE p.user_id = auth.uid()
    )
  );

-- 3. learning_sessions
ALTER TABLE learning_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students can view own sessions"
  ON learning_sessions FOR SELECT
  USING (
    student_id IN (
      SELECT id FROM students WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Students can insert own sessions"
  ON learning_sessions FOR INSERT
  WITH CHECK (
    student_id IN (
      SELECT id FROM students WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Teachers can view their students' sessions"
  ON learning_sessions FOR SELECT
  USING (
    student_id IN (
      SELECT cs.student_id 
      FROM class_students cs
      JOIN classes c ON c.id = cs.class_id
      JOIN teachers t ON t.id = c.teacher_id
      WHERE t.user_id = auth.uid()
    )
  );

CREATE POLICY "Parents can view children's sessions"
  ON learning_sessions FOR SELECT
  USING (
    student_id IN (
      SELECT pc.student_id
      FROM parent_children pc
      JOIN parents p ON p.id = pc.parent_id
      WHERE p.user_id = auth.uid()
    )
  );

-- 4. session_messages
ALTER TABLE session_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view messages from their sessions"
  ON session_messages FOR SELECT
  USING (
    session_id IN (
      SELECT id FROM learning_sessions
      WHERE student_id IN (
        SELECT id FROM students WHERE user_id = auth.uid()
      )
    )
    OR
    session_id IN (
      SELECT ls.id FROM learning_sessions ls
      JOIN students s ON s.id = ls.student_id
      JOIN class_students cs ON cs.student_id = s.id
      JOIN classes c ON c.id = cs.class_id
      JOIN teachers t ON t.id = c.teacher_id
      WHERE t.user_id = auth.uid()
    )
    OR
    session_id IN (
      SELECT ls.id FROM learning_sessions ls
      JOIN students s ON s.id = ls.student_id
      JOIN parent_children pc ON pc.student_id = s.id
      JOIN parents p ON p.id = pc.parent_id
      WHERE p.user_id = auth.uid()
    )
  );

CREATE POLICY "Students can insert messages to own sessions"
  ON session_messages FOR INSERT
  WITH CHECK (
    session_id IN (
      SELECT id FROM learning_sessions
      WHERE student_id IN (
        SELECT id FROM students WHERE user_id = auth.uid()
      )
    )
  );

-- 5. notifications
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own notifications"
  ON notifications FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Users can update own notifications"
  ON notifications FOR UPDATE
  USING (user_id = auth.uid());

-- =============================================
-- 트리거 함수 (자동 업데이트)
-- =============================================

-- 1. updated_at 자동 업데이트
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_user_profiles_updated_at
  BEFORE UPDATE ON user_profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_learning_progress_updated_at
  BEFORE UPDATE ON learning_progress
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 2. 세션 종료 시 통계 업데이트
CREATE OR REPLACE FUNCTION update_student_stats_on_session_end()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.ended_at IS NOT NULL AND OLD.ended_at IS NULL THEN
    UPDATE students
    SET 
      total_sessions = total_sessions + 1,
      total_minutes = total_minutes + NEW.duration_minutes,
      avg_understanding = (
        SELECT AVG(avg_understanding)
        FROM learning_sessions
        WHERE student_id = NEW.student_id
          AND avg_understanding IS NOT NULL
      ),
      avg_engagement = (
        SELECT AVG(avg_engagement)
        FROM learning_sessions
        WHERE student_id = NEW.student_id
          AND avg_engagement IS NOT NULL
      )
    WHERE id = NEW.student_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_stats_on_session_end
  AFTER UPDATE ON learning_sessions
  FOR EACH ROW
  EXECUTE FUNCTION update_student_stats_on_session_end();

-- 3. 반 학생 수 자동 업데이트
CREATE OR REPLACE FUNCTION update_class_student_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE classes
    SET student_count = student_count + 1
    WHERE id = NEW.class_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE classes
    SET student_count = student_count - 1
    WHERE id = OLD.class_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_class_count_on_student_add
  AFTER INSERT ON class_students
  FOR EACH ROW
  EXECUTE FUNCTION update_class_student_count();

CREATE TRIGGER update_class_count_on_student_remove
  AFTER DELETE ON class_students
  FOR EACH ROW
  EXECUTE FUNCTION update_class_student_count();

-- =============================================
-- 샘플 데이터 (테스트용)
-- =============================================

-- 주의: 실제 프로덕션에서는 제거하세요!

-- 샘플 사용자는 Supabase Auth를 통해 생성 후
-- user_profiles에 역할 정보 추가해야 합니다.

-- 예시:
-- INSERT INTO user_profiles (id, email, full_name, role, school_name, grade)
-- VALUES 
--   ('uuid-1', 'student@example.com', '김민준', 'student', '서울중학교', '중1'),
--   ('uuid-2', 'teacher@example.com', '김선생님', 'teacher', '서울중학교', null),
--   ('uuid-3', 'parent@example.com', '김학부모', 'parent', null, null);