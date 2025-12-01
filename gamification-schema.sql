-- =============================================
-- 게임화 시스템 스키마
-- =============================================

-- 1. 게임화 통계 테이블
CREATE TABLE IF NOT EXISTS gamification_stats (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID REFERENCES students(id) ON DELETE CASCADE UNIQUE,
  current_xp INTEGER DEFAULT 0,
  current_level INTEGER DEFAULT 1,
  total_xp INTEGER DEFAULT 0,
  streak_days INTEGER DEFAULT 0,
  last_activity_date DATE,
  total_sessions INTEGER DEFAULT 0,
  total_questions INTEGER DEFAULT 0,
  achievements_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. 뱃지 마스터 테이블
CREATE TABLE IF NOT EXISTS badges (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT NOT NULL,
  rarity TEXT NOT NULL CHECK (rarity IN ('common', 'rare', 'epic', 'legendary')),
  unlock_condition JSONB NOT NULL, -- { type: 'session_count' | 'streak' | 'questions' | 'understanding', value: number }
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. 사용자 뱃지 테이블
CREATE TABLE IF NOT EXISTS user_badges (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  badge_id TEXT REFERENCES badges(id) ON DELETE CASCADE,
  unlocked_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(student_id, badge_id)
);

-- 4. 도전과제 마스터 테이블
CREATE TABLE IF NOT EXISTS challenges (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('daily', 'weekly', 'challenge')),
  max_progress INTEGER NOT NULL,
  xp_reward INTEGER NOT NULL,
  reset_period TEXT CHECK (reset_period IN ('daily', 'weekly', 'never')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. 사용자 도전과제 진행 상황
CREATE TABLE IF NOT EXISTS user_challenges (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  challenge_id TEXT REFERENCES challenges(id) ON DELETE CASCADE,
  progress INTEGER DEFAULT 0,
  completed BOOLEAN DEFAULT FALSE,
  completed_at TIMESTAMP WITH TIME ZONE,
  last_reset_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(student_id, challenge_id)
);

-- =============================================
-- 인덱스
-- =============================================

CREATE INDEX IF NOT EXISTS idx_gamification_stats_student_id ON gamification_stats(student_id);
CREATE INDEX IF NOT EXISTS idx_user_badges_student_id ON user_badges(student_id);
CREATE INDEX IF NOT EXISTS idx_user_challenges_student_id ON user_challenges(student_id);
CREATE INDEX IF NOT EXISTS idx_user_challenges_completed ON user_challenges(completed);

-- =============================================
-- RLS 정책
-- =============================================

ALTER TABLE gamification_stats ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students can view own gamification stats"
  ON gamification_stats FOR SELECT
  USING (
    student_id IN (
      SELECT id FROM students WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Students can update own gamification stats"
  ON gamification_stats FOR UPDATE
  USING (
    student_id IN (
      SELECT id FROM students WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Students can insert own gamification stats"
  ON gamification_stats FOR INSERT
  WITH CHECK (
    student_id IN (
      SELECT id FROM students WHERE user_id = auth.uid()
    )
  );

ALTER TABLE user_badges ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students can view own badges"
  ON user_badges FOR SELECT
  USING (
    student_id IN (
      SELECT id FROM students WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Students can insert own badges"
  ON user_badges FOR INSERT
  WITH CHECK (
    student_id IN (
      SELECT id FROM students WHERE user_id = auth.uid()
    )
  );

ALTER TABLE user_challenges ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students can view own challenges"
  ON user_challenges FOR SELECT
  USING (
    student_id IN (
      SELECT id FROM students WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Students can update own challenges"
  ON user_challenges FOR UPDATE
  USING (
    student_id IN (
      SELECT id FROM students WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Students can insert own challenges"
  ON user_challenges FOR INSERT
  WITH CHECK (
    student_id IN (
      SELECT id FROM students WHERE user_id = auth.uid()
    )
  );

-- Badges와 Challenges는 모두가 읽을 수 있음
ALTER TABLE badges ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view badges" ON badges FOR SELECT USING (true);

ALTER TABLE challenges ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view challenges" ON challenges FOR SELECT USING (true);

-- =============================================
-- 트리거 함수
-- =============================================

-- updated_at 자동 업데이트
CREATE TRIGGER update_gamification_stats_updated_at
  BEFORE UPDATE ON gamification_stats
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_challenges_updated_at
  BEFORE UPDATE ON user_challenges
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- =============================================
-- 초기 데이터 (뱃지)
-- =============================================

INSERT INTO badges (id, name, description, icon, rarity, unlock_condition) VALUES
  ('first_session', '첫 걸음', '첫 학습 세션 완료', '🎯', 'common', '{"type": "session_count", "value": 1}'),
  ('week_streak', '일주일 연속', '7일 연속 학습', '🔥', 'rare', '{"type": "streak", "value": 7}'),
  ('question_master', '질문왕', '100개 질문 완료', '❓', 'rare', '{"type": "questions", "value": 100}'),
  ('deep_thinker', '깊은 사색가', '고급 모드 10회 완료', '🧠', 'epic', '{"type": "advanced_sessions", "value": 10}'),
  ('socrates_spirit', '엔클레이브의 영혼', '스스로 질문하기 시작함', '👑', 'legendary', '{"type": "self_questions", "value": 50}'),
  ('subject_master', '과목 마스터', '한 과목 20회 학습', '📚', 'epic', '{"type": "subject_sessions", "value": 20}'),
  ('perfect_understanding', '완벽한 이해', '이해도 90% 이상 10회', '💎', 'legendary', '{"type": "high_understanding", "value": 10}'),
  ('early_bird', '일찍 일어나는 새', '오전 7시 전 학습 5회', '🌅', 'rare', '{"type": "early_sessions", "value": 5}')
ON CONFLICT (id) DO NOTHING;

-- =============================================
-- 초기 데이터 (도전과제)
-- =============================================

INSERT INTO challenges (id, name, description, type, max_progress, xp_reward, reset_period) VALUES
  ('daily_goal', '오늘의 목표', '30분 학습하기', 'daily', 30, 50, 'daily'),
  ('weekly_sessions', '주간 미션', '이번 주 5회 학습', 'weekly', 5, 200, 'weekly'),
  ('understanding_challenge', '완벽한 이해', '이해도 85% 이상 달성', 'challenge', 85, 100, 'never'),
  ('question_streak', '질문 연속', '15개 질문에 답하기', 'challenge', 15, 75, 'never')
ON CONFLICT (id) DO NOTHING;
